import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3100';
const cdpOrigin = process.env.CDP_ORIGIN ?? 'http://127.0.0.1:9222';
const screenshotDir = process.env.SCREENSHOT_DIR;
const widths = [320, 375, 390, 640, 768, 1024, 1440];
const informationPages = [
  ['/about', 'Practical calculators with transparent scope'],
  ['/contact', 'Report an issue or send feedback'],
  ['/privacy', 'Privacy Policy'],
  ['/terms', 'Terms of Use'],
  ['/disclaimer', 'Disclaimer'],
  ['/cookie-policy', 'Cookie Policy'],
  ['/editorial-policy', 'Editorial Policy'],
  ['/calculation-methodology', 'Calculation Methodology'],
  ['/corrections-policy', 'Corrections Policy'],
];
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
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  return { target, socket, send, evaluate, errors };
}

async function viewport(session, width) {
  const mobile = width < 900;
  await session.send('Emulation.setDeviceMetricsOverride', { width, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile });
  await session.send('Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 1 } : { enabled: false });
}

async function navigate(session, path) {
  await session.send('Page.navigate', { url: `${baseUrl}${path}` });
  for (let i = 0; i < 60; i += 1) {
    if ((await session.evaluate('document.readyState')) === 'complete') break;
    await sleep(50);
  }
  await sleep(300);
}

async function capture(session, name, fullPage = false) {
  if (!screenshotDir) return null;
  await mkdir(screenshotDir, { recursive: true });
  const options = { format: 'png', captureBeyondViewport: fullPage };
  if (fullPage) {
    const metrics = await session.send('Page.getLayoutMetrics');
    const size = metrics.cssContentSize ?? metrics.contentSize;
    options.clip = { x: 0, y: 0, width: size.width, height: size.height, scale: 1 };
  }
  const result = await session.send('Page.captureScreenshot', options);
  const path = `${screenshotDir}/${name}.png`;
  await writeFile(path, Buffer.from(result.data, 'base64'));
  return path;
}

async function testFooter(session, width) {
  await viewport(session, width);
  await navigate(session, '/about');
  await session.evaluate("document.querySelector('footer')?.scrollIntoView({ block: 'start' })");
  await sleep(100);
  const mobile = width < 900;
  const state = await session.evaluate(`(() => {
    const footer = document.querySelector('footer');
    const details = [...footer.querySelectorAll('details')];
    const links = [...footer.querySelectorAll('a')];
    return {
      overflow: document.documentElement.scrollWidth > innerWidth,
      groups: details.length,
      businessNames: /Platform & Marketplace Fees|Creator & Social Media Economy/.test(footer.innerText),
      summaries: details.map((item) => item.querySelector('summary')?.textContent.trim()),
      hrefs: links.map((link) => link.getAttribute('href')),
      visibleLinks: links.filter((link) => link.getBoundingClientRect().height > 0).length,
      smallestVisibleTarget: Math.min(...links.filter((link) => link.getBoundingClientRect().height > 0).map((link) => link.getBoundingClientRect().height)),
      year: footer.innerText.includes('© 2026 GyaanBucks'),
      ad: Boolean(document.querySelector('aside[aria-label="Advertisement"]')),
    };
  })()`);
  assert.equal(state.overflow, false);
  assert.equal(state.groups, 3);
  assert.equal(state.businessNames, false);
  assert.deepEqual(state.summaries, ['Explore GyaanBucks', 'About & Resources', 'Legal & Privacy']);
  assert.equal(state.hrefs.includes('mailto:support@gyaanbucks.com'), true);
  assert.equal(state.hrefs.includes('/editorial-policy'), true);
  assert.equal(state.hrefs.includes('/calculation-methodology'), true);
  assert.equal(state.hrefs.includes('/corrections-policy'), true);
  assert.equal(state.hrefs.includes('/cookie-policy'), true);
  assert.equal(state.year, true);
  assert.equal(state.ad, false);

  if (mobile) {
    const summary = 'footer details:first-of-type summary';
    await session.evaluate(`document.querySelector(${JSON.stringify(summary)})?.focus()`);
    await session.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', text: '\r', windowsVirtualKeyCode: 13 });
    await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
    await sleep(100);
    assert.equal(await session.evaluate("document.querySelector('footer details:first-of-type')?.open"), true, `${width}px native footer disclosure opens by keyboard`);
    const targetHeight = await session.evaluate("Math.min(...[...document.querySelectorAll('footer details:first-of-type a')].map((link) => link.getBoundingClientRect().height))");
    assert.ok(targetHeight >= 44, `${width}px footer links meet touch target`);
    if (width === 390) await capture(session, 'footer-mobile-390px');
  } else {
    assert.ok(state.visibleLinks >= 18, `${width}px desktop footer links visible without accordion interaction`);
    assert.ok(state.smallestVisibleTarget >= 44, `${width}px desktop footer targets`);
    if (width === 1440) await capture(session, 'footer-desktop-1440px');
  }
  return { width, footer: true, mobile };
}

async function testInformationPages(session, width) {
  await viewport(session, width);
  const results = [];
  for (const [path, title] of informationPages) {
    await navigate(session, path);
    const state = await session.evaluate(`({
      h1s: document.querySelectorAll('main h1').length,
      h1: document.querySelector('main h1')?.textContent.trim(),
      canonical: document.querySelector('link[rel="canonical"]')?.href,
      breadcrumbs: document.querySelectorAll('nav[aria-label="Breadcrumb"] li').length,
      breadcrumbSchemas: document.querySelectorAll('script[type="application/ld+json"][id*="breadcrumb"]').length,
      updated: document.querySelector('main')?.innerText.includes('Last updated: 4 December 2026'),
      overflow: document.documentElement.scrollWidth > innerWidth,
      ad: Boolean(document.querySelector('aside[aria-label="Advertisement"]')),
      plannedBusiness: /52 available business calculators|Platform & Marketplace Fees/.test(document.body.innerText),
    })`);
    assert.equal(state.h1s, 1, `${path} has one H1`);
    assert.equal(state.h1, title, `${path} H1`);
    assert.equal(state.canonical, `https://gyaanbucks.com${path}`);
    assert.equal(state.breadcrumbs, 2);
    assert.equal(state.breadcrumbSchemas, 1);
    assert.equal(state.updated, true);
    assert.equal(state.overflow, false);
    assert.equal(state.ad, false);
    assert.equal(state.plannedBusiness, false);
    results.push(path);
  }

  await navigate(session, '/contact');
  const contact = await session.evaluate(`({
    mailto: document.querySelector('main a[href^="mailto:support@gyaanbucks.com"]')?.getAttribute('href'),
    forms: document.querySelectorAll('main form').length,
  })`);
  assert.ok(contact.mailto?.includes('subject=GyaanBucks%20website%20feedback'));
  assert.equal(contact.forms, 0);

  if (width === 390) {
    await capture(session, 'contact-mobile-390px', true);
    await navigate(session, '/privacy');
    await capture(session, 'privacy-mobile-390px', true);
    await session.evaluate("document.querySelector('nav[aria-label=\"Breadcrumb\"] a[href=\"/\"]')?.click()");
    await sleep(200);
    assert.equal(await session.evaluate('location.pathname'), '/', 'Breadcrumb home navigation works');
  }
  if (width === 1440) {
    await navigate(session, '/about');
    await capture(session, 'about-desktop-1440px', true);
    await navigate(session, '/privacy');
    await capture(session, 'privacy-desktop-1440px', true);
  }
  return { width, informationPages: results.length, contact: true };
}

const session = await createSession();
const results = [];
try {
  for (const width of widths) results.push(await testFooter(session, width));
  results.push(await testInformationPages(session, 390));
  results.push(await testInformationPages(session, 1440));

  const publicFooterPaths = [
    '/', '/tools', '/categories', '/about', '/contact', '/editorial-policy',
    '/calculation-methodology', '/corrections-policy', '/privacy', '/terms',
    '/disclaimer', '/cookie-policy',
  ];
  for (const path of publicFooterPaths) {
    assert.equal((await fetch(`${baseUrl}${path}`)).status, 200, `Footer path ${path}`);
  }

  const relevantErrors = session.errors.filter((message) =>
    !message.includes('favicon') &&
    !message.includes('ERR_BLOCKED_BY_CLIENT') &&
    !message.includes('Failed to load resource') &&
    !message.includes('pagead2.googlesyndication.com') &&
    !message.includes('googletagmanager.com')
  );
  assert.deepEqual(relevantErrors, [], 'No relevant runtime, hydration or console errors');
  console.log(JSON.stringify({ passed: true, results, footerPaths: `${publicFooterPaths.length}/12 return 200` }, null, 2));
} finally {
  session.socket.close();
  await fetch(`${cdpOrigin}/json/close/${session.target.id}`).catch(() => undefined);
}
