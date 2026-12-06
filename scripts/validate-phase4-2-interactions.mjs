import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3200';
const cdpOrigin = process.env.CDP_ORIGIN ?? 'http://127.0.0.1:9222';
const screenshotDir = process.env.SCREENSHOT_DIR;
const downloadDir = process.env.DOWNLOAD_DIR;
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
  await send('Browser.grantPermissions', {
    origin: baseUrl,
    permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'],
  }).catch(() => undefined);
  if (downloadDir) {
    await mkdir(downloadDir, { recursive: true });
    await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true });
  }
  const evaluate = async (expression) => {
    const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (response.exceptionDetails) throw new Error(response.exceptionDetails.text);
    return response.result.value;
  };
  return { target, socket, send, evaluate, errors };
}

async function setViewport(session, width) {
  const mobile = width < 900;
  await session.send('Emulation.setDeviceMetricsOverride', {
    width, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile,
  });
  await session.send('Emulation.setTouchEmulationEnabled', mobile
    ? { enabled: true, maxTouchPoints: 1 }
    : { enabled: false });
}

async function navigate(session) {
  await session.send('Page.navigate', { url: `${baseUrl}/engine` });
  for (let index = 0; index < 80; index += 1) {
    if ((await session.evaluate('document.readyState')) === 'complete') break;
    await sleep(50);
  }
  await sleep(350);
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
    format: 'png', captureBeyondViewport: true,
    clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 },
  });
  const path = `${screenshotDir}/${name}.png`;
  await writeFile(path, Buffer.from(result.data, 'base64'));
  return path;
}

async function layoutCheck(session, width) {
  await setViewport(session, width);
  await navigate(session);
  const state = await session.evaluate(`({
    fixture: Boolean(document.querySelector('[data-testid="phase4-2-engine-fixture"]')),
    h1s: document.querySelectorAll('main h1').length,
    overflow: document.documentElement.scrollWidth > innerWidth,
    ad: Boolean(document.querySelector('aside[aria-label="Advertisement"]')),
    idle: Boolean(document.querySelector('[data-state="idle"]')),
    labels: [...document.querySelectorAll('main input, main select')].every((control) => Boolean(control.labels?.length)),
    decimalModes: [...document.querySelectorAll('#engine-amount, #engine-rate, #engine-fixed')].map((input) => input.inputMode),
  })`);
  assert.equal(state.fixture, true);
  assert.equal(state.h1s, 1);
  assert.equal(state.overflow, false, `${width}px has no overflow`);
  assert.equal(state.ad, false);
  assert.equal(state.idle, true);
  assert.equal(state.labels, true);
  assert.deepEqual(state.decimalModes, ['decimal', 'decimal', 'decimal']);
  return { width, layout: true, overflow: false };
}

async function calculateForward(session, expectedNet = '$970.70', expectedFee = '$29.30') {
  await setValue(session, '#engine-amount', '1000.00');
  await setValue(session, '#engine-rate', '2.9');
  await setValue(session, '#engine-fixed', '0.30');
  await click(session, 'form button[type="submit"]');
  const state = await session.evaluate(`({
    ready: Boolean(document.querySelector('[data-state="ready"]')),
    text: document.querySelector('[data-state="ready"]')?.innerText,
    rows: document.querySelectorAll('table tbody tr').length,
    chart: document.querySelectorAll('ul li[data-tone]').length,
  })`);
  assert.equal(state.ready, true);
  assert.ok(state.text.includes(expectedNet));
  assert.ok(state.text.includes(expectedFee));
  assert.equal(state.rows, 2);
  assert.ok(state.chart >= 3);
}

async function interactionCheck(session, width) {
  await setViewport(session, width);
  await navigate(session);

  await session.evaluate("document.querySelector('#engine-amount').focus()");
  await session.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'a', code: 'KeyA', modifiers: 2, windowsVirtualKeyCode: 65 });
  await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key: 'a', code: 'KeyA', modifiers: 2, windowsVirtualKeyCode: 65 });
  await session.send('Input.insertText', { text: '1000.00' });
  assert.equal(await session.evaluate("document.querySelector('#engine-amount').value"), '1000.00');

  await selectValue(session, '#engine-currency', 'USD');
  await calculateForward(session);
  await click(session, '[aria-label="Result actions"] button:nth-child(1)');
  assert.equal(await session.evaluate("document.querySelector('[role=status]')?.textContent.trim()"), 'Result copied.');
  await click(session, '[aria-label="Result actions"] button:nth-child(3)');
  assert.equal(await session.evaluate("document.querySelector('[role=status]')?.textContent.trim()"), 'CSV file prepared.');

  await click(session, 'input[value="reverse"] + span');
  await setValue(session, '#engine-amount', '100');
  await click(session, 'form button[type="submit"]');
  const reverse = await session.evaluate("document.querySelector('[data-state=\"ready\"]')?.innerText");
  assert.ok(reverse.includes('$103.30'));
  assert.ok(reverse.includes('$100.00'));

  await setValue(session, '#engine-amount', '');
  await click(session, 'form button[type="submit"]');
  assert.equal(await session.evaluate("document.querySelector('[role=alert]')?.innerText.includes('required')"), true);

  await click(session, 'form button[type="button"]');
  await click(session, 'input[value="reverse"] + span');
  await click(session, 'label:has(#engine-capped)');
  await setValue(session, '#engine-amount', '100');
  await click(session, 'form button[type="submit"]');
  assert.equal(await session.evaluate("document.querySelector('[role=alert]')?.innerText.includes('supported only for uncapped')"), true);

  await click(session, 'form button[type="button"]');
  await setValue(session, '#engine-amount', '1');
  await setValue(session, '#engine-fixed', '2');
  await click(session, 'form button[type="submit"]');
  assert.equal(await session.evaluate("document.querySelector('[data-state=warning]') !== null"), true);

  await click(session, 'form button[type="button"]');
  await selectValue(session, '#engine-currency', 'INR');
  await calculateForward(session, '\u20b9970.70', '\u20b929.30');
  assert.equal(await session.evaluate("document.querySelector('[data-state=ready]')?.innerText.includes('₹')"), true);
  assert.equal(await session.evaluate('document.documentElement.scrollWidth > innerWidth'), false);

  if (width === 390) await capture(session, 'calculation-engine-fixture-mobile-390px');
  if (width === 1440) await capture(session, 'calculation-engine-fixture-desktop-1440px');
  return { width, forward: true, reverse: true, invalid: true, warning: true, unsupported: true, actions: true };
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
