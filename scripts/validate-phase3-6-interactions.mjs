import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3100';
const cdpOrigin = process.env.CDP_ORIGIN ?? 'http://127.0.0.1:9222';
const screenshotDir = process.env.SCREENSHOT_DIR;
const widths = [320, 375, 390, 640, 768, 1024, 1440];
const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function createSession() {
  const target = await fetch(`${cdpOrigin}/json/new?${encodeURIComponent('about:blank')}`, { method: 'PUT' }).then((response) => response.json());
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    socket.addEventListener('open', resolve, { once: true });
    socket.addEventListener('error', reject, { once: true });
  });
  let commandId = 0;
  const pending = new Map();
  const runtimeErrors = [];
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
    if (message.method === 'Runtime.exceptionThrown') runtimeErrors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') {
      runtimeErrors.push(message.params.args.map((argument) => argument.value ?? argument.description).join(' '));
    }
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') {
      runtimeErrors.push(message.params.entry.text);
    }
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => {
    commandId += 1;
    pending.set(commandId, { resolve, reject });
    socket.send(JSON.stringify({ id: commandId, method, params }));
  });
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable')]);
  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
    if (result.exceptionDetails) throw new Error(result.exceptionDetails.text);
    return result.result.value;
  };
  return { target, socket, send, evaluate, runtimeErrors };
}

async function setViewport(session, width) {
  const mobile = width < 900;
  await session.send('Emulation.setDeviceMetricsOverride', {
    width,
    height: mobile ? 844 : 900,
    deviceScaleFactor: 1,
    mobile,
  });
  await session.send('Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 1 } : { enabled: false });
}

async function navigate(session, path) {
  await session.send('Page.navigate', { url: `${baseUrl}${path}` });
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if ((await session.evaluate('document.readyState')) === 'complete') break;
    await sleep(50);
  }
  await sleep(300);
}

async function waitFor(session, expression, timeout = 5000) {
  const started = Date.now();
  while (Date.now() - started < timeout) {
    if (await session.evaluate(expression)) return true;
    await sleep(75);
  }
  return false;
}

async function center(session, selector) {
  const point = await session.evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element) return null;
    element.scrollIntoView({ block: 'center', inline: 'center' });
    const rect = element.getBoundingClientRect();
    return rect.width && rect.height ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 } : null;
  })()`);
  assert(point, `Expected visible element: ${selector}`);
  return point;
}

async function activate(session, selector, mobile) {
  const point = await center(session, selector);
  if (mobile) {
    await session.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: point.x, y: point.y }] });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  } else {
    await session.send('Input.dispatchMouseEvent', { type: 'mousePressed', x: point.x, y: point.y, button: 'left', clickCount: 1 });
    await session.send('Input.dispatchMouseEvent', { type: 'mouseReleased', x: point.x, y: point.y, button: 'left', clickCount: 1 });
  }
  await sleep(150);
}

async function pressKey(session, key, code = key) {
  const keyCodes = { ArrowDown: 40, ArrowUp: 38, Escape: 27, Home: 36, End: 35 };
  await session.send('Input.dispatchKeyEvent', { type: 'rawKeyDown', key, code, windowsVirtualKeyCode: keyCodes[key] });
  await session.send('Input.dispatchKeyEvent', { type: 'keyUp', key, code, windowsVirtualKeyCode: keyCodes[key] });
  await sleep(100);
}

async function screenshot(session, name, fullPage = false) {
  if (!screenshotDir) return null;
  await mkdir(screenshotDir, { recursive: true });
  const parameters = { format: 'png', captureBeyondViewport: fullPage };
  if (fullPage) {
    const metrics = await session.send('Page.getLayoutMetrics');
    const content = metrics.cssContentSize ?? metrics.contentSize;
    parameters.clip = { x: 0, y: 0, width: content.width, height: content.height, scale: 1 };
  }
  const captured = await session.send('Page.captureScreenshot', parameters);
  const path = `${screenshotDir}/${name}.png`;
  await writeFile(path, Buffer.from(captured.data, 'base64'));
  return path;
}

async function assertLayout(session, width, label) {
  const state = await session.evaluate(`(() => {
    const targets = [...document.querySelectorAll('main a, main button, main input, main select')].filter((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden';
    });
    return {
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      minimumTargetHeight: targets.length ? Math.min(...targets.map((element) => element.getBoundingClientRect().height)) : null,
    };
  })()`);
  assert.ok(state.scrollWidth <= state.innerWidth, `${label} ${width}px has no horizontal overflow`);
  assert.ok(state.minimumTargetHeight === null || state.minimumTargetHeight >= 43.5, `${label} ${width}px interactive targets`);
}

async function testNavigation(session, width) {
  const mobile = width < 900;
  await setViewport(session, width);
  await navigate(session, '/');
  if (mobile) {
    await activate(session, 'button[aria-label="Open navigation menu"]', true);
    const state = await session.evaluate(`({
      categoryCount: document.querySelectorAll('#mobile-navigation .${'placeholder'}').length,
      categoryLinks: document.querySelectorAll('#mobile-navigation a[href^="/categories/"]').length,
      planned: /Platform & Marketplace Fees|Creator & Social Media Economy|Stripe Fee Calculator/.test(document.querySelector('#mobile-navigation')?.innerText ?? ''),
      minHeight: Math.min(...[...document.querySelectorAll('#mobile-navigation a')].map((element) => element.getBoundingClientRect().height)),
    })`);
    assert.equal(state.categoryLinks, 5, `${width}px mobile published category links`);
    assert.equal(state.planned, false, `${width}px mobile unpublished content hidden`);
    assert.ok(state.minHeight >= 44, `${width}px mobile navigation touch targets`);
    if (width === 390) await screenshot(session, 'navigation-mobile-390px');
    await pressKey(session, 'Escape');
    assert.equal(await session.evaluate("Boolean(document.querySelector('#mobile-navigation'))"), false);
    assert.equal(await session.evaluate("document.activeElement?.getAttribute('aria-label') === 'Open navigation menu'"), true);
  } else {
    const button = 'button[aria-controls="calculator-navigation"]';
    await session.evaluate(`document.querySelector(${JSON.stringify(button)})?.focus()`);
    await pressKey(session, 'ArrowDown');
    assert.equal(await waitFor(session, "Boolean(document.querySelector('#calculator-navigation'))"), true);
    const state = await session.evaluate(`({
      mode: document.querySelector('#calculator-navigation')?.getAttribute('data-navigation-mode'),
      groups: document.querySelectorAll('[data-navigation-group]').length,
      categoryLinks: document.querySelectorAll('[data-navigation-group] > a:first-child').length,
      planned: /Platform & Marketplace Fees|Creator & Social Media Economy|Stripe Fee Calculator/.test(document.querySelector('#calculator-navigation')?.innerText ?? ''),
      focusedInside: document.querySelector('#calculator-navigation')?.contains(document.activeElement),
      rect: (() => { const r = document.querySelector('#calculator-navigation')?.getBoundingClientRect(); return r ? { left: r.left, right: r.right, width: r.width } : null; })(),
    })`);
    assert.equal(state.mode, 'general');
    assert.equal(state.groups, 5);
    assert.equal(state.categoryLinks, 5);
    assert.equal(state.planned, false);
    assert.equal(state.focusedInside, true, `${width}px ArrowDown opens and focuses dropdown`);
    assert.ok(state.rect.left >= 0 && state.rect.right <= width, `${width}px dropdown stays in viewport`);
    const firstFocus = await session.evaluate('document.activeElement?.textContent');
    await pressKey(session, 'ArrowDown');
    assert.notEqual(await session.evaluate('document.activeElement?.textContent'), firstFocus, `${width}px dropdown arrow navigation`);
    if (width === 1440) await screenshot(session, 'navigation-desktop-dropdown-1440px');
    await pressKey(session, 'Escape');
    assert.equal(await session.evaluate("Boolean(document.querySelector('#calculator-navigation'))"), false);
    assert.equal(await session.evaluate("document.activeElement?.getAttribute('aria-controls') === 'calculator-navigation'"), true);

    await activate(session, button, false);
    await session.evaluate(`document.querySelector('main')?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }))`);
    await sleep(150);
    assert.equal(await session.evaluate("Boolean(document.querySelector('#calculator-navigation'))"), false, `${width}px outside click closes dropdown`);
  }
  await assertLayout(session, width, 'navigation');
  return { width, navigation: true, mobile };
}

async function testToolsPage(session, width) {
  await setViewport(session, width);
  await navigate(session, '/tools');
  const state = await session.evaluate(`({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    mode: document.querySelector('main')?.getAttribute('data-tools-mode'),
    cards: document.querySelectorAll('[data-directory-calculator]').length,
    groups: document.querySelectorAll('[data-directory-group]').length,
    breadcrumbItems: document.querySelectorAll('nav[aria-label="Breadcrumb"] li').length,
    breadcrumbSchemas: document.querySelectorAll('script[type="application/ld+json"][id*="breadcrumb"]').length,
    planned: /Stripe Fee Calculator|Platform & Marketplace Fees|Creator Economy/.test(document.body.innerText),
    ad: Boolean(document.querySelector('aside[aria-label="Advertisement"]')),
  })`);
  assert.deepEqual(state, {
    h1: 'All Published Calculators', mode: 'general', cards: 11, groups: 5,
    breadcrumbItems: 2, breadcrumbSchemas: 1, planned: false, ad: false,
  });
  await assertLayout(session, width, 'tools');
  if (width === 390 || width === 1440) await screenshot(session, `tools-directory-${width}px`, true);
  return { width, tools: true };
}

async function testDirectoryFilters(session, width) {
  const mobile = width < 900;
  await setViewport(session, width);
  await navigate(session, '/tools');
  await activate(session, '#directory-search', mobile);
  await session.send('Input.insertText', { text: 'MORT' });
  assert.equal(await waitFor(session, "document.querySelectorAll('[data-directory-calculator]').length === 1"), true);
  assert.equal(await session.evaluate("document.querySelector('[data-directory-calculator]')?.getAttribute('data-directory-calculator')"), 'mortgage-calculator');
  await activate(session, 'button[aria-label="Clear directory search"]', mobile);
  assert.equal(await waitFor(session, "document.querySelectorAll('[data-directory-calculator]').length === 11"), true);
  await session.evaluate(`(() => {
    const select = document.querySelector('#directory-category');
    select.value = 'education';
    select.dispatchEvent(new Event('change', { bubbles: true }));
  })()`);
  assert.equal(await waitFor(session, "document.querySelectorAll('[data-directory-calculator]').length === 2"), true);
  assert.deepEqual(await session.evaluate("[...document.querySelectorAll('[data-directory-calculator]')].map((element) => element.getAttribute('data-directory-calculator'))"), ['school-admission-age', 'upsc-age']);
  await activate(session, '#directory-search', mobile);
  await session.send('Input.insertText', { text: 'not-a-real-tool' });
  assert.equal(await waitFor(session, "Boolean(document.querySelector('[role=\"status\"]'))"), true);
  await activate(session, '[role="status"] button', mobile);
  assert.equal(await waitFor(session, "document.querySelectorAll('[data-directory-calculator]').length === 11"), true);
  assert.equal(await session.evaluate('location.pathname + location.search'), '/tools');
  return { width, directorySearch: true, categoryFilter: true, reset: true };
}

async function testCategoriesPage(session, width) {
  await setViewport(session, width);
  await navigate(session, '/categories');
  const state = await session.evaluate(`({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    mode: document.querySelector('main')?.getAttribute('data-categories-mode'),
    cards: document.querySelectorAll('[data-category-card]').length,
    countTotal: [...document.querySelectorAll('[data-category-card]')].reduce((sum, card) => sum + Number.parseInt(card.innerText.match(/(\\d+) calculator/)?.[1] ?? '0', 10), 0),
    breadcrumbItems: document.querySelectorAll('nav[aria-label="Breadcrumb"] li').length,
    planned: /Platform & Marketplace Fees|Creator & Social Media Economy|Stripe Fee Calculator/.test(document.body.innerText),
    ad: Boolean(document.querySelector('aside[aria-label="Advertisement"]')),
  })`);
  assert.deepEqual(state, { h1: 'Calculator Categories', mode: 'general', cards: 5, countTotal: 11, breadcrumbItems: 2, planned: false, ad: false });
  await assertLayout(session, width, 'categories');
  if (width === 390 || width === 1440) await screenshot(session, `categories-overview-${width}px`, true);
  if (width === 390) {
    await activate(session, '[data-category-card="age-date-time"]', true);
    assert.equal(await waitFor(session, "location.pathname === '/categories/age-date'"), true, 'Category card navigation works');
  }
  return { width, categories: true };
}

async function testCategoryPage(session, width) {
  await setViewport(session, width);
  await navigate(session, '/categories/age-date');
  const state = await session.evaluate(`({
    h1: document.querySelector('main h1')?.textContent?.trim(),
    calculators: document.querySelectorAll('[data-category-calculator]').length,
    breadcrumbItems: document.querySelectorAll('nav[aria-label="Breadcrumb"] li').length,
    breadcrumbSchemas: document.querySelectorAll('script[type="application/ld+json"][id*="breadcrumb"]').length,
    faqSchemas: document.querySelectorAll('script[type="application/ld+json"][id*="faq"]').length,
    related: document.querySelectorAll('main a[href^="/categories/"]').length,
    ad: Boolean(document.querySelector('aside[aria-label="Advertisement"]')),
  })`);
  assert.equal(state.h1, 'Age, Date & Time');
  assert.equal(state.calculators, 6);
  assert.equal(state.breadcrumbItems, 3);
  assert.equal(state.breadcrumbSchemas, 1);
  assert.equal(state.faqSchemas, 1);
  assert.ok(state.related >= 4);
  assert.equal(state.ad, false);
  await assertLayout(session, width, 'category');
  if (width === 390 || width === 1440) await screenshot(session, `category-age-date-${width}px`, true);
  if (width === 390) {
    await activate(session, 'nav[aria-label="Breadcrumb"] a[href="/categories"]', true);
    assert.equal(await waitFor(session, "location.pathname === '/categories'"), true, 'Breadcrumb navigation works');
  }
  return { width, category: true };
}

const session = await createSession();
const results = [];
try {
  for (const width of widths) results.push(await testNavigation(session, width));
  for (const width of widths) results.push(await testToolsPage(session, width));
  results.push(await testDirectoryFilters(session, 390));
  results.push(await testDirectoryFilters(session, 1440));
  for (const width of widths) results.push(await testCategoriesPage(session, width));
  for (const width of widths) results.push(await testCategoryPage(session, width));
  const relevantErrors = session.runtimeErrors.filter((message) => !message.includes('favicon') && !message.includes('ERR_BLOCKED_BY_CLIENT') && !message.includes('Failed to load resource'));
  assert.deepEqual(relevantErrors, [], 'No runtime, hydration or console errors');
  console.log(JSON.stringify({ passed: true, results }, null, 2));
} finally {
  session.socket.close();
  await fetch(`${cdpOrigin}/json/close/${session.target.id}`).catch(() => undefined);
}
