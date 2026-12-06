import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3100';
const cdpOrigin = process.env.CDP_ORIGIN ?? 'http://127.0.0.1:9222';
const diagnoseOnly = process.env.DIAGNOSE_ONLY === '1';
const screenshotDir = process.env.SCREENSHOT_DIR;
const widths = diagnoseOnly ? [390, 1024] : [320, 375, 390, 640, 768, 1024, 1440];

const sleep = (milliseconds) =>
  new Promise((resolve) => setTimeout(resolve, milliseconds));

async function waitFor(session, expression, timeout = 5000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeout) {
    if (await session.evaluate(expression)) return true;
    await sleep(100);
  }
  return false;
}

async function createSession() {
  const target = await fetch(
    `${cdpOrigin}/json/new?${encodeURIComponent('about:blank')}`,
    { method: 'PUT' },
  ).then((response) => response.json());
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

    if (message.method === 'Runtime.exceptionThrown') {
      runtimeErrors.push(message.params.exceptionDetails.text);
    }
    if (
      message.method === 'Runtime.consoleAPICalled' &&
      message.params.type === 'error'
    ) {
      runtimeErrors.push(
        message.params.args.map((argument) => argument.value ?? argument.description).join(' '),
      );
    }
    if (
      message.method === 'Log.entryAdded' &&
      message.params.entry.level === 'error'
    ) {
      runtimeErrors.push(message.params.entry.text);
    }
  });

  const send = (method, params = {}) =>
    new Promise((resolve, reject) => {
      commandId += 1;
      pending.set(commandId, { resolve, reject });
      socket.send(JSON.stringify({ id: commandId, method, params }));
    });

  await Promise.all([
    send('Page.enable'),
    send('Runtime.enable'),
    send('Log.enable'),
    send('Network.enable'),
  ]);

  const evaluate = async (expression) => {
    const result = await send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (result.exceptionDetails) {
      throw new Error(result.exceptionDetails.text);
    }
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
  await session.send(
    'Emulation.setTouchEmulationEnabled',
    mobile ? { enabled: true, maxTouchPoints: 1 } : { enabled: false },
  );
}

async function navigate(session, path = '/') {
  await session.send('Page.navigate', { url: `${baseUrl}${path}` });
  for (let attempt = 0; attempt < 40; attempt += 1) {
    if ((await session.evaluate('document.readyState')) === 'complete') break;
    await sleep(50);
  }
  await sleep(500);
}

async function measureHomepageNavigation(session, width) {
  await setViewport(session, width);
  await session.send('Network.clearBrowserCache');
  await session.send('Network.setCacheDisabled', { cacheDisabled: true });
  await navigate(session);
  const metrics = await session.evaluate(`(() => {
    const navigation = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByName('first-contentful-paint')[0];
    const resources = performance.getEntriesByType('resource');
    return {
      responseStartMs: Math.round(navigation?.responseStart ?? 0),
      domContentLoadedMs: Math.round(navigation?.domContentLoadedEventEnd ?? 0),
      loadEventMs: Math.round(navigation?.loadEventEnd ?? 0),
      firstContentfulPaintMs: Math.round(paint?.startTime ?? 0),
      htmlTransferBytes: navigation?.transferSize ?? 0,
      resourceTransferBytes: resources.reduce((total, resource) => total + (resource.transferSize ?? 0), 0),
      resourceCount: resources.length,
    };
  })()`);
  await session.send('Network.setCacheDisabled', { cacheDisabled: false });
  return { width, localLabNavigation: metrics };
}

async function captureHomepageScreenshot(session, width) {
  if (!screenshotDir || ![390, 1440].includes(width)) return null;

  const metrics = await session.send('Page.getLayoutMetrics');
  const content = metrics.cssContentSize ?? metrics.contentSize;
  const screenshot = await session.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: true,
    clip: {
      x: 0,
      y: 0,
      width: content.width,
      height: content.height,
      scale: 1,
    },
  });
  await mkdir(screenshotDir, { recursive: true });
  const outputPath = `${screenshotDir}/homepage-${width}px.png`;
  await writeFile(outputPath, Buffer.from(screenshot.data, 'base64'));
  return outputPath;
}

async function elementCenter(session, selector) {
  const center = await session.evaluate(`(() => {
    const element = document.querySelector(${JSON.stringify(selector)});
    if (!element) return null;
    element.scrollIntoView({ block: 'center', inline: 'center' });
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    if (!rect.width || !rect.height || style.display === 'none' || style.visibility === 'hidden') {
      return null;
    }
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  })()`);
  assert(center, `Expected visible element: ${selector}`);
  return center;
}

async function activate(session, selector, mobile) {
  const point = await elementCenter(session, selector);
  if (mobile) {
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x: point.x, y: point.y }],
    });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    });
  } else {
    await session.send('Input.dispatchMouseEvent', {
      type: 'mousePressed',
      x: point.x,
      y: point.y,
      button: 'left',
      clickCount: 1,
    });
    await session.send('Input.dispatchMouseEvent', {
      type: 'mouseReleased',
      x: point.x,
      y: point.y,
      button: 'left',
      clickCount: 1,
    });
  }
  await sleep(120);
}

async function pressKey(session, key, code = key, text = undefined, location = 0) {
  const virtualKeyCodes = { Backspace: 8, Enter: 13, Escape: 27, Delete: 46 };
  const windowsVirtualKeyCode = virtualKeyCodes[key];
  await session.send('Input.dispatchKeyEvent', {
    type: text ? 'keyDown' : 'rawKeyDown',
    key,
    code,
    text,
    location,
    ...(windowsVirtualKeyCode ? { windowsVirtualKeyCode } : {}),
  });
  await session.send('Input.dispatchKeyEvent', {
    type: 'keyUp',
    key,
    code,
    location,
    ...(windowsVirtualKeyCode ? { windowsVirtualKeyCode } : {}),
  });
  await sleep(50);
}

async function testHeaderAtWidth(session, width) {
  const mobile = width < 900;
  await setViewport(session, width);
  await navigate(session);

  const dimensions = await session.evaluate(`({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth,
    headerHeight: Math.round(document.querySelector('header')?.getBoundingClientRect().height ?? 0)
  })`);
  assert.ok(
    dimensions.scrollWidth <= dimensions.innerWidth,
    `${width}px horizontal overflow`,
  );
  const expectedHeaderHeight = mobile ? 56 : 64;
  assert.ok(
    Math.abs(dimensions.headerHeight - expectedHeaderHeight) <= 1,
    `${width}px header height`,
  );

  const homepageState = await session.evaluate(`(() => {
    const h1 = document.querySelector('main h1');
    const featured = [...document.querySelectorAll('[data-homepage-card="featured"]')];
    const scopedTargets = [...document.querySelectorAll(
      '[data-homepage-section] a, .page_searchWrap__placeholder-does-not-match button'
    )];
    const visibleTargets = scopedTargets.filter((element) => {
      const rect = element.getBoundingClientRect();
      const style = getComputedStyle(element);
      return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden';
    });
    return {
      mode: document.querySelector('main')?.getAttribute('data-homepage-mode'),
      h1: h1?.textContent?.trim(),
      featuredCount: featured.length,
      featuredHrefs: featured.map((element) => element.getAttribute('href')),
      businessCategoriesPresent: Boolean(document.querySelector('[data-homepage-section="business-categories"]')),
      businessDirectoryPresent: Boolean(document.querySelector('[data-homepage-section="business-directory"]')),
      plannedCopyPresent: /Stripe Fee Calculator|Creator Economy|Platform & Marketplace Fees/.test(document.body.innerText),
      smallestScopedTargetHeight: visibleTargets.length
        ? Math.min(...visibleTargets.map((element) => element.getBoundingClientRect().height))
        : null,
    };
  })()`);
  assert.equal(homepageState.mode, 'general', `${width}px current homepage mode`);
  assert.equal(homepageState.h1, 'Free Online Calculators', `${width}px accurate current H1`);
  assert.equal(homepageState.featuredCount, 4, `${width}px featured calculator count`);
  assert.deepEqual(
    homepageState.featuredHrefs,
    [
      '/tools/age-calculator',
      '/tools/mortgage-calculator',
      '/tools/age-calculator/date-difference-calculator',
      '/tools/age-calculator/school-admission-age-calculator',
    ],
    `${width}px featured routes`,
  );
  assert.equal(homepageState.businessCategoriesPresent, false, `${width}px business categories hidden`);
  assert.equal(homepageState.businessDirectoryPresent, false, `${width}px business directory hidden`);
  assert.equal(homepageState.plannedCopyPresent, false, `${width}px planned business copy hidden`);
  assert.ok(
    homepageState.smallestScopedTargetHeight === null || homepageState.smallestScopedTargetHeight >= 44,
    `${width}px homepage directory and card touch targets`,
  );

  await activate(
    session,
    'button[aria-label="Open calculator search"]',
    mobile,
  );
  assert.equal(
    await session.evaluate("Boolean(document.querySelector('#header-calculator-search'))"),
    true,
    `${width}px search panel opens`,
  );
  assert.equal(
    await session.evaluate(
      "document.activeElement?.id === 'header-search-input'",
    ),
    true,
    `${width}px search autofocus`,
  );
  await session.send('Input.insertText', { text: 'mort' });
  await sleep(150);
  assert.equal(
    await session.evaluate(
      "Boolean(document.querySelector('#header-calculator-search a[href=\"/tools/mortgage-calculator\"]'))",
    ),
    true,
    `${width}px calculator search result`,
  );
  await activate(
    session,
    '#header-calculator-search a[href="/tools/mortgage-calculator"]',
    mobile,
  );
  assert.equal(
    await waitFor(session, "location.pathname === '/tools/mortgage-calculator'"),
    true,
    `${width}px search result navigates`,
  );
  await navigate(session);
  await activate(session, 'button[aria-label="Open calculator search"]', mobile);
  await pressKey(session, 'Escape', 'Escape');
  assert.equal(
    await session.evaluate("Boolean(document.querySelector('#header-calculator-search'))"),
    false,
    `${width}px search closes on Escape`,
  );
  assert.equal(
    await session.evaluate(
      "document.activeElement?.getAttribute('aria-label') === 'Open calculator search'",
    ),
    true,
    `${width}px search focus returns`,
  );

  if (mobile) {
    await activate(session, 'button[aria-label="Open navigation menu"]', true);
    assert.equal(
      await session.evaluate("Boolean(document.querySelector('#mobile-navigation'))"),
      true,
      `${width}px mobile menu opens`,
    );
    await activate(session, 'button[aria-label="Close navigation menu"]', true);
    assert.equal(
      await session.evaluate("Boolean(document.querySelector('#mobile-navigation'))"),
      false,
      `${width}px mobile menu closes`,
    );

    await activate(session, 'button[aria-label="Open navigation menu"]', true);
    await activate(session, '#mobile-navigation a[href="/tools"]', true);
    assert.equal(
      await waitFor(session, "location.pathname === '/tools'"),
      true,
      `${width}px mobile navigation link works`,
    );
    assert.equal(
      await session.evaluate("Boolean(document.querySelector('#mobile-navigation'))"),
      false,
      `${width}px mobile menu closes after navigation`,
    );
    await navigate(session);

    await activate(session, 'button[aria-label="Open calculator search"]', true);
    await activate(session, 'button[aria-label="Open navigation menu"]', true);
    assert.equal(
      await session.evaluate("Boolean(document.querySelector('#header-calculator-search'))"),
      false,
      `${width}px search and menu do not overlap`,
    );
    assert.equal(
      await session.evaluate("Boolean(document.querySelector('#mobile-navigation'))"),
      true,
      `${width}px menu replaces search`,
    );
    await pressKey(session, 'Escape', 'Escape');
  } else {
    await activate(session, 'button[aria-controls="calculator-navigation"]', false);
    assert.equal(
      await session.evaluate("Boolean(document.querySelector('#calculator-navigation'))"),
      true,
      `${width}px calculator menu opens`,
    );
    await pressKey(session, 'Escape', 'Escape');
    assert.equal(
      await session.evaluate("Boolean(document.querySelector('#calculator-navigation'))"),
      false,
      `${width}px calculator menu closes on Escape`,
    );
  }

  const screenshot = await captureHomepageScreenshot(session, width);

  return {
    width,
    mode: mobile ? 'mobile' : 'desktop',
    headerHeight: dimensions.headerHeight,
    overflow: false,
    screenshot,
  };
}

async function clearCalculator(session) {
  await session.evaluate(`(() => {
    const input = document.querySelector('input[aria-label="Calculator expression"]');
    input?.focus();
  })()`);
  await pressKey(session, 'Escape', 'Escape');
  await session.evaluate(`document.querySelector('input[aria-label="Calculator expression"]')?.select()`);
}

async function clickCalculatorKeys(session, width, labels) {
  for (const label of labels) {
    const selector = `button[data-calculator-key=${JSON.stringify(label)}]`;
    await activate(session, selector, width < 900);
  }
}

async function calculatorValue(session) {
  return session.evaluate(
    "document.querySelector('input[aria-label=\"Calculator expression\"]')?.value",
  );
}

async function testCalculatorKeyboard(session, width) {
  await setViewport(session, width);
  await navigate(session);
  assert.equal(
    await session.evaluate(
      "Boolean(document.querySelector('input[aria-label=\"Calculator expression\"]'))",
    ),
    true,
    'Calculator expression input exists',
  );
  assert.deepEqual(
    await session.evaluate(`(() => {
      const input = document.querySelector('input[aria-label="Calculator expression"]');
      const toggle = document.querySelector('button[data-virtual-keyboard]');
      return {
        inputMode: input?.inputMode,
        readOnly: input?.readOnly,
        toggleState: toggle?.getAttribute('data-virtual-keyboard'),
      };
    })()`),
    { inputMode: 'none', readOnly: false, toggleState: 'disabled' },
    'Calculator defaults to an editable input without the system keyboard',
  );

  await activate(session, 'button[data-virtual-keyboard="disabled"]', width < 900);
  assert.deepEqual(
    await session.evaluate(`(() => {
      const input = document.querySelector('input[aria-label="Calculator expression"]');
      return {
        inputMode: input?.inputMode,
        focused: document.activeElement === input,
        toggleState: document.querySelector('button[data-virtual-keyboard]')?.getAttribute('data-virtual-keyboard'),
      };
    })()`),
    { inputMode: 'decimal', focused: true, toggleState: 'enabled' },
    'Explicit keyboard control enables and focuses the editable input',
  );
  await session.send('Input.insertText', { text: '6+1' });
  await pressKey(session, 'Enter', 'Enter');
  assert.equal(await calculatorValue(session), '7', 'Optional keyboard input evaluates');
  await activate(session, 'button[data-virtual-keyboard="enabled"]', width < 900);
  assert.equal(
    await session.evaluate("document.querySelector('input[aria-label=\"Calculator expression\"]')?.inputMode"),
    'none',
    'Keyboard control restores the default suppressed mode',
  );

  await clearCalculator(session);
  await session.send('Input.insertText', { text: '2+3*4' });
  await pressKey(session, 'Enter', 'Enter');
  assert.equal(
    await session.evaluate(
      "document.querySelector('input[aria-label=\"Calculator expression\"]')?.value",
    ),
    '14',
    'Physical keyboard expression evaluates',
  );

  await clearCalculator(session);
  await session.send('Input.insertText', { text: '123' });
  await pressKey(session, 'Backspace', 'Backspace');
  assert.equal(
    await session.evaluate(
      "document.querySelector('input[aria-label=\"Calculator expression\"]')?.value",
    ),
    '12',
    'Backspace edits expression',
  );
  await pressKey(session, 'Escape', 'Escape');
  assert.equal(
    await session.evaluate(
      "document.querySelector('input[aria-label=\"Calculator expression\"]')?.value",
    ),
    '0',
    'Escape clears expression',
  );

  await pressKey(session, '7', 'Numpad7', '7', 3);
  await pressKey(session, '*', 'NumpadMultiply', '*', 3);
  await pressKey(session, '8', 'Numpad8', '8', 3);
  await pressKey(session, 'Enter', 'NumpadEnter', undefined, 3);
  assert.equal(
    await session.evaluate(
      "document.querySelector('input[aria-label=\"Calculator expression\"]')?.value",
    ),
    '56',
    'Numeric keypad input evaluates',
  );

  await clearCalculator(session);
  const pasteAccepted = await session.evaluate(`(() => {
    const input = document.querySelector('input[aria-label="Calculator expression"]');
    const data = new DataTransfer();
    data.setData('text/plain', '(6+2)/4');
    return input?.dispatchEvent(new ClipboardEvent('paste', { clipboardData: data, bubbles: true }));
  })()`);
  assert.equal(pasteAccepted, true, 'Valid pasted expression is accepted');
  await session.send('Input.insertText', { text: '(6+2)/4' });
  await pressKey(session, '=', 'Equal', '=');
  assert.equal(
    await session.evaluate("document.querySelector('input[aria-label=\"Calculator expression\"]')?.value"),
    '2',
    'Equals evaluates pasted expression',
  );

  await clearCalculator(session);
  await clickCalculatorKeys(session, width, ['2', '+', '3', '=']);
  assert.equal(
    await session.evaluate(
      "document.querySelector('input[aria-label=\"Calculator expression\"]')?.value",
    ),
    '5',
    'On-screen keys evaluate',
  );
  assert.equal(
    await session.evaluate("document.activeElement?.id === 'calculator-expression'"),
    false,
    'On-screen buttons do not automatically refocus the expression input',
  );

  await clearCalculator(session);
  await activate(session, 'button[data-calculator-key="7"]', width < 900);
  const keypadScrollPosition = await session.evaluate('window.scrollY');
  await activate(session, 'button[data-calculator-key="8"]', width < 900);
  assert.ok(
    Math.abs((await session.evaluate('window.scrollY')) - keypadScrollPosition) <= 1,
    'Adjacent calculator keys do not shift the page',
  );

  await clearCalculator(session);
  await clickCalculatorKeys(session, width, ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']);
  assert.equal(await calculatorValue(session), '123456789', 'Every number key works');
  await clickCalculatorKeys(session, width, ['Back']);
  assert.equal(await calculatorValue(session), '12345678', 'On-screen Backspace works');
  await clickCalculatorKeys(session, width, ['AC']);
  assert.equal(await calculatorValue(session), '0', 'On-screen clear works');

  for (const [labels, expected, label] of [
    [['1', '.', '5', '+', '2', '.', '5', '='], '4', 'decimal and addition'],
    [['7', '-', '3', '='], '4', 'subtraction'],
    [['6', '×', '7', '='], '42', 'multiplication'],
    [['8', '÷', '2', '='], '4', 'division'],
    [['5', '0', '%', '='], '0.5', 'percentage'],
  ]) {
    await clearCalculator(session);
    await clickCalculatorKeys(session, width, labels);
    assert.equal(await calculatorValue(session), expected, `On-screen ${label} works`);
  }

  await clearCalculator(session);
  await clickCalculatorKeys(session, width, ['8', '÷', '0', '=']);
  assert.equal(
    await session.evaluate("document.querySelector('[role=\"alert\"]')?.textContent"),
    'Division by zero is not defined.',
    'Division by zero gives clear feedback',
  );

  await activate(session, 'button[data-calculator-mode="advanced"]', width < 900);
  await clearCalculator(session);
  await clickCalculatorKeys(session, width, ['(', '2', '+', '3', ')', '×', '4', '=']);
  assert.equal(await calculatorValue(session), '20', 'On-screen parentheses work');

  await clearCalculator(session);
  await clickCalculatorKeys(session, width, ['sin', '3', '0', ')', '=']);
  assert.equal(
    await session.evaluate("document.querySelector('input[aria-label=\"Calculator expression\"]')?.value"),
    '0.5',
    'On-screen scientific function evaluates',
  );

  await activate(session, 'button[aria-label="Toggle degree and radian mode"]', width < 900);
  assert.equal(
    await session.evaluate("document.querySelector('button[aria-label=\"Toggle degree and radian mode\"]')?.textContent"),
    'RAD',
    'RAD mode activates',
  );
  await clearCalculator(session);
  await clickCalculatorKeys(session, width, ['sin', 'π', '÷', '2', ')', '=']);
  assert.equal(await calculatorValue(session), '1', 'RAD scientific calculation works');
  await activate(session, 'button[aria-label="Toggle degree and radian mode"]', width < 900);
  assert.equal(
    await session.evaluate("document.querySelector('button[aria-label=\"Toggle degree and radian mode\"]')?.textContent"),
    'DEG',
    'DEG mode restores',
  );

  await clearCalculator(session);
  await session.send('Input.insertText', { text: 'sin(30)' });
  await pressKey(session, 'Enter', 'Enter');
  assert.equal(
    await session.evaluate(
      "document.querySelector('input[aria-label=\"Calculator expression\"]')?.value",
    ),
    '0.5',
    'Scientific keyboard expression evaluates',
  );

  await clearCalculator(session);
  await activate(
    session,
    'button[aria-label="Open calculator search"]',
    width < 900,
  );
  await session.send('Input.insertText', { text: '1+2' });
  assert.equal(
    await session.evaluate(
      "document.querySelector('input[aria-label=\"Calculator expression\"]')?.value",
    ),
    '0',
    'Search typing does not change calculator',
  );
  assert.equal(
    await session.evaluate("document.querySelector('#header-search-input')?.value"),
    '1+2',
    'Search receives focused keyboard input',
  );
  assert.notEqual(
    await session.evaluate("document.querySelector('#header-search-input')?.getAttribute('inputmode')"),
    'none',
    'Search input keeps normal virtual-keyboard behavior',
  );
  await pressKey(session, 'Escape', 'Escape');

  assert.equal(
    await session.evaluate("Boolean(document.querySelector('aside[aria-label=\"Advertisement\"]'))"),
    false,
    'Disabled advertisement renders no visible or reserved slot',
  );

  return { width, keyboard: true, numpad: true, paste: true, onscreen: true, scientific: true, disabledAdBlankSpace: false };
}

const session = await createSession();
const results = [];
try {
  for (const width of widths) results.push(await testHeaderAtWidth(session, width));
  if (!diagnoseOnly) {
    results.push(await testCalculatorKeyboard(session, 390));
    results.push(await testCalculatorKeyboard(session, 1440));
    results.push(await measureHomepageNavigation(session, 390));
    results.push(await measureHomepageNavigation(session, 1440));
  }
  const relevantErrors = session.runtimeErrors.filter(
    (message) =>
      !message.includes('favicon') &&
      !message.includes('ERR_BLOCKED_BY_CLIENT') &&
      !message.includes('Failed to load resource'),
  );
  assert.deepEqual(relevantErrors, [], 'No runtime, hydration or console errors');
  console.log(JSON.stringify({ passed: true, diagnoseOnly, results }, null, 2));
} finally {
  session.socket.close();
  await fetch(`${cdpOrigin}/json/close/${session.target.id}`, { method: 'GET' }).catch(
    () => undefined,
  );
}
