import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3200';
const cdpOrigin = process.env.CDP_ORIGIN ?? 'http://127.0.0.1:9222';
const screenshotDir = process.env.SCREENSHOT_DIR;
const downloadDir = process.env.DOWNLOAD_DIR;
const widths = [320, 375, 390, 640, 768, 1024, 1440];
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
  await send('Browser.grantPermissions', {
    origin: baseUrl,
    permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'],
  }).catch(() => undefined);
  if (downloadDir) {
    await mkdir(downloadDir, { recursive: true });
    await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
  }
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  return { target, socket, send, evaluate, errors };
}

async function setViewport(session, width) {
  const mobile = width < 900;
  await session.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: mobile ? 844 : 900,
    deviceScaleFactor: 1,
    mobile,
  });
  await session.send('Emulation.setTouchEmulationEnabled', mobile
    ? { enabled: true, maxTouchPoints: 1 }
    : { enabled: false });
}

async function navigate(session) {
  await session.send('Page.navigate', { url: baseUrl });
  for (let index = 0; index < 80; index += 1) {
    if ((await session.evaluate('document.readyState')) === 'complete') break;
    await sleep(50);
  }
  await sleep(400);
}

async function click(session, selector) {
  const point = await session.evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element) return null;
    element.scrollIntoView({ block: 'center' });
    const rect = element.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  })()`);
  assert(point, `Element exists: ${selector}`);
  await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
  await session.send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
  await session.send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
  await sleep(120);
}

async function setValue(session, selector, value) {
  await session.evaluate(`(() => {
    const input = document.querySelector(${JSON.stringify(selector)});
    const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
    setter.call(input, ${JSON.stringify(value)});
    input.dispatchEvent(new InputEvent('input', { bubbles: true, inputType: 'insertText', data: ${JSON.stringify(value)} }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(80);
}

async function selectValue(session, selector, value) {
  await session.evaluate(`(() => {
    const select = document.querySelector(${JSON.stringify(selector)});
    const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set;
    setter.call(select, ${JSON.stringify(value)});
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  await sleep(80);
}

async function capture(session, name) {
  if (!screenshotDir) return null;
  await mkdir(screenshotDir, { recursive: true });
  const metrics = await session.send('Page.getLayoutMetrics');
  const size = metrics.cssContentSize ?? metrics.contentSize;
  const result = await session.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 },
  });
  const path = `${screenshotDir}/${name}.png`;
  await writeFile(path, Buffer.from(result.data, 'base64'));
  return path;
}

async function layoutCheck(session, width) {
  await setViewport(session, width);
  await navigate(session);
  const state = await session.evaluate(`(() => {
    const controls = [...document.querySelectorAll('main button, main select, main summary, main [class*="controlShell"], main label:has(input[type="radio"]), main label:has(input[type="checkbox"])')]
      .filter((element) => element.getBoundingClientRect().height > 0);
    return {
      fixture: Boolean(document.querySelector('[data-testid="phase4-1-fixture"]')),
      h1s: document.querySelectorAll('main h1').length,
      overflow: document.documentElement.scrollWidth > innerWidth,
      ad: Boolean(document.querySelector('aside[aria-label="Advertisement"]')),
      idle: document.querySelector('[data-state="idle"]')?.textContent.includes('Enter your values'),
      labels: [...document.querySelectorAll('main input, main select')].every((control) => Boolean(control.labels?.length)),
      decimalMode: document.querySelector('#fixture-revenue')?.inputMode,
      smallestControl: Math.min(...controls.map((element) => element.getBoundingClientRect().height)),
      smallControls: controls.filter((element) => element.getBoundingClientRect().height < 44).map((element) => ({
        tag: element.tagName,
        id: element.id,
        type: element.getAttribute('type'),
        text: element.textContent?.trim(),
        height: element.getBoundingClientRect().height,
      })),
    };
  })()`);
  assert.equal(state.fixture, true);
  assert.equal(state.h1s, 1);
  assert.equal(state.overflow, false, `${width}px has no page overflow`);
  assert.equal(state.ad, false, `${width}px disabled AdSlot has no DOM`);
  assert.equal(state.idle, true);
  assert.equal(state.labels, true);
  assert.equal(state.decimalMode, 'decimal');
  assert.ok(state.smallestControl >= 44, `${width}px visible interactive targets are at least 44px: ${JSON.stringify(state.smallControls)}`);
  return { width, overflow: false, accessibleControls: true };
}

async function interactionCheck(session, width) {
  await setViewport(session, width);
  await navigate(session);

  await session.evaluate("document.querySelector('#fixture-revenue').focus()");
  await session.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', code: 'KeyA', modifiers: 2, windowsVirtualKeyCode: 65 });
  await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', modifiers: 2, windowsVirtualKeyCode: 65 });
  await session.send('Input.insertText', { text: '12345.67' });
  assert.equal(await session.evaluate("document.querySelector('#fixture-revenue').value"), '12345.67', 'decimal typing preserved');

  await selectValue(session, '#fixture-currency', 'INR');
  await selectValue(session, '#fixture-jurisdiction', 'IN');
  assert.equal(await session.evaluate("document.querySelector('#fixture-currency').value"), 'INR');
  assert.equal(await session.evaluate("document.querySelector('#fixture-jurisdiction').value"), 'IN');

  await click(session, 'input[value="annual"] + span');
  assert.equal(await session.evaluate("document.querySelector('input[value=annual]').checked"), true);

  await session.evaluate("document.querySelector('button[type=submit]').focus()");
  await session.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', text: '\r', windowsVirtualKeyCode: 13 });
  await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
  await sleep(200);
  const calculated = await session.evaluate(`({
    ready: document.querySelector('[data-state="ready"]') !== null,
    primary: document.querySelector('[data-state="ready"] strong')?.textContent,
    chartRows: document.querySelectorAll('ul li[data-tone]').length,
    table: Boolean(document.querySelector('table')),
    overflow: document.documentElement.scrollWidth > innerWidth,
  })`);
  assert.equal(calculated.ready, true);
  assert.ok(calculated.primary?.includes('₹'));
  assert.ok(calculated.chartRows >= 2);
  assert.equal(calculated.table, true);
  assert.equal(calculated.overflow, false);

  await click(session, '[aria-label="Result actions"] button:nth-child(1)');
  await sleep(150);
  assert.equal(await session.evaluate("document.querySelector('[role=status]')?.textContent.trim()"), 'Result copied.');

  await session.evaluate("Object.defineProperty(navigator, 'share', { value: undefined, configurable: true })");
  const actionButtons = await session.evaluate("[...document.querySelectorAll('[aria-label=\"Result actions\"] button')].map((button) => button.textContent.trim())");
  assert.deepEqual(actionButtons, ['Copy result', 'Share page', 'Export CSV']);
  await click(session, '[aria-label="Result actions"] button:nth-child(2)');
  assert.equal(await session.evaluate("document.querySelector('[role=status]')?.textContent.trim()"), 'Calculator page link copied.');

  await click(session, '[aria-label="Result actions"] button:nth-child(3)');
  assert.equal(await session.evaluate("document.querySelector('[role=status]')?.textContent.trim()"), 'CSV file prepared.');

  await setValue(session, '#fixture-revenue', '');
  await setValue(session, '#fixture-cost-rate', '101');
  await setValue(session, '#fixture-transactions', '0');
  await click(session, 'button[type="submit"]');
  const invalid = await session.evaluate(`({
    state: document.querySelector('[data-state="error"]') !== null,
    alert: document.querySelector('[role="alert"]')?.textContent,
    errors: document.querySelectorAll('[aria-invalid="true"]').length,
    misleadingZero: document.querySelector('[data-state="error"]')?.textContent.includes('$0.00'),
  })`);
  assert.equal(invalid.state, true);
  assert.ok(invalid.alert?.includes('Values were not converted to zero'));
  assert.equal(invalid.errors, 3);
  assert.equal(invalid.misleadingZero, false);

  await click(session, 'form button[type="button"]');
  assert.equal(await session.evaluate("document.querySelector('[data-state=idle]') !== null"), true);
  assert.equal(await session.evaluate("document.querySelector('#fixture-revenue').value"), '12500.50');

  await click(session, 'button[type="submit"]');
  if (width === 390) await capture(session, 'calculator-ui-fixture-mobile-390px');
  if (width === 1440) await capture(session, 'calculator-ui-fixture-desktop-1440px');
  return { width, decimalTyping: true, currency: 'INR', jurisdiction: 'IN', actions: true, validation: true };
}

const session = await createSession();
const results = [];
try {
  for (const width of widths) results.push(await layoutCheck(session, width));
  results.push(await interactionCheck(session, 390));
  results.push(await interactionCheck(session, 1440));

  const relevantErrors = session.errors.filter((message) =>
    !message.includes('favicon') &&
    !message.includes('ERR_BLOCKED_BY_CLIENT') &&
    !message.includes('Failed to load resource') &&
    !message.includes('pagead2.googlesyndication.com') &&
    !message.includes('googletagmanager.com')
  );
  assert.deepEqual(relevantErrors, [], 'No relevant runtime, hydration or console errors');
  console.log(JSON.stringify({ passed: true, results }, null, 2));
} finally {
  session.socket.close();
  await fetch(`${cdpOrigin}/json/close/${session.target.id}`).catch(() => undefined);
}
