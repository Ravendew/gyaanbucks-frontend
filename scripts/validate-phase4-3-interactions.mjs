import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3200';
const cdpOrigin = process.env.CDP_ORIGIN ?? 'http://127.0.0.1:9222';
const screenshotDir = process.env.SCREENSHOT_DIR;
const widths = [320, 390, 768, 1024, 1440];
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function createSession() {
  const target = await fetch(`${cdpOrigin}/json/new?${encodeURIComponent('about:blank')}`, { method: 'PUT' }).then((response) => response.json());
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let id = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const waiter = pending.get(message.id);
      if (!waiter) return;
      pending.delete(message.id);
      if (message.error) waiter.reject(new Error(message.error.message));
      else waiter.resolve(message.result);
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      errors.push(message.params.args.map((argument) => argument.value ?? argument.description).join(' '));
    }
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    id += 1;
    pending.set(id, { resolve, reject });
    socket.send(JSON.stringify({ id, method, params }));
  });
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable')]);
  const evaluate = async (expression) => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  };
  return { socket, send, evaluate, errors };
}

async function setViewport(session, width) {
  await session.send('Emulation.setDeviceMetricsOverride', {
    width, height: width < 900 ? 844 : 900, deviceScaleFactor: 1, mobile: width < 900,
  });
  await session.send('Emulation.setTouchEmulationEnabled', width < 900
    ? { enabled: true, maxTouchPoints: 1 }
    : { enabled: false });
}

async function navigate(session) {
  await session.send('Page.navigate', { url: `${baseUrl}/publication` });
  for (let index = 0; index < 80; index += 1) {
    if ((await session.evaluate('document.readyState')) === 'complete') break;
    await sleep(50);
  }
  await sleep(300);
}

async function capture(session, name) {
  if (!screenshotDir) return;
  await mkdir(screenshotDir, { recursive: true });
  const metrics = await session.send('Page.getLayoutMetrics');
  const size = metrics.cssContentSize ?? metrics.contentSize;
  const shot = await session.send('Page.captureScreenshot', {
    format: 'png', captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 },
  });
  await writeFile(`${screenshotDir}/${name}.png`, Buffer.from(shot.data, 'base64'));
}

const session = await createSession();
const results = [];
try {
  for (const width of widths) {
    await setViewport(session, width);
    await navigate(session);
    const state = await session.evaluate(`(() => {
      const schemas = [...document.querySelectorAll('script[type="application/ld+json"]')];
      return {
        fixture: Boolean(document.querySelector('[data-testid="phase4-3-publication-fixture"]')),
        overflow: document.documentElement.scrollWidth > innerWidth,
        h1s: document.querySelectorAll('main h1').length,
        canonical: document.querySelector('link[rel="canonical"]')?.href,
        robots: document.querySelector('meta[name="robots"]')?.content,
        ogUrl: document.querySelector('meta[property="og:url"]')?.content,
        twitter: document.querySelector('meta[name="twitter:card"]')?.content,
        schemaCount: schemas.length,
        schemaValid: schemas.every((node) => { try { JSON.parse(node.textContent); return true; } catch { return false; } }),
        breadcrumbCount: schemas.filter((node) => { try { return JSON.parse(node.textContent)['@type'] === 'BreadcrumbList'; } catch { return false; } }).length,
        tocValid: [...document.querySelectorAll('nav[aria-label="On this calculator page"] a')].every((link) => document.querySelector(link.getAttribute('href'))),
        source: Boolean(document.querySelector('a[href="https://example.test/synthetic-publication-fixture"]')),
        faq: document.querySelector('#calculator-faq-title')?.parentElement?.querySelectorAll('details').length ?? 0,
        mortgageRelated: Boolean(document.querySelector('a[href="/tools/mortgage-calculator"]')),
        stripeLeak: Boolean(document.querySelector('a[href*="stripe-fee"]')),
        gateRejected: document.querySelector('[data-testid="gate-status"]')?.textContent?.includes('false'),
        ad: Boolean(document.querySelector('aside[aria-label="Advertisement"]')),
      };
    })()`);
    assert.equal(state.fixture, true);
    assert.equal(state.overflow, false);
    assert.equal(state.h1s, 1);
    assert.equal(state.canonical, 'https://gyaanbucks.com/tools/business/synthetic-publication-fixture');
    assert.match(state.robots, /noindex/);
    assert.equal(state.ogUrl, state.canonical);
    assert.equal(state.twitter, 'summary');
    assert.equal(state.schemaValid, true);
    assert(state.schemaCount >= 2);
    assert.equal(state.breadcrumbCount, 1);
    assert.equal(state.tocValid, true);
    assert.equal(state.source, true);
    assert.equal(state.faq, 1);
    assert.equal(state.mortgageRelated, true);
    assert.equal(state.stripeLeak, false);
    assert.equal(state.gateRejected, true);
    assert.equal(state.ad, false);
    if (width === 390) await capture(session, 'phase4-3-publication-fixture-mobile-390px');
    if (width === 1440) await capture(session, 'phase4-3-publication-fixture-desktop-1440px');
    results.push({ width, overflow: false, metadata: true, schema: true, content: true, gateRejected: true });
  }
  const relevantErrors = session.errors.filter((message) =>
    !message.includes('favicon') && !message.includes('Failed to load resource') && !message.includes('ERR_BLOCKED_BY_CLIENT')
  );
  assert.deepEqual(relevantErrors, []);
  console.log(JSON.stringify({ passed: true, results }, null, 2));
} finally {
  session.socket.close();
}
