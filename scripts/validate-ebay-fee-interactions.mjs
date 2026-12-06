import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';

const baseUrl = process.env.BASE_URL ?? 'http://127.0.0.1:3200';
const cdpOrigin = process.env.CDP_ORIGIN ?? 'http://127.0.0.1:9222';
const screenshotDir = process.env.SCREENSHOT_DIR;
const downloadDir = process.env.DOWNLOAD_DIR;
const widths = [320, 375, 390, 640, 768, 1024, 1440];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function createSession() {
  const target = await fetch(`${cdpOrigin}/json/new?${encodeURIComponent('about:blank')}`, { method: 'PUT' }).then((response) => response.json());
  const socket = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
  let id = 0;
  const pending = new Map();
  const errors = [];
  socket.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id) {
      const waiter = pending.get(message.id); if (!waiter) return; pending.delete(message.id);
      if (message.error) waiter.reject(new Error(message.error.message)); else waiter.resolve(message.result); return;
    }
    if (message.method === 'Runtime.exceptionThrown') errors.push(message.params.exceptionDetails.text);
    if (message.method === 'Runtime.consoleAPICalled' && message.params.type === 'error') errors.push(message.params.args.map((arg) => arg.value ?? arg.description).join(' '));
    if (message.method === 'Log.entryAdded' && message.params.entry.level === 'error') errors.push(message.params.entry.text);
  });
  const send = (method, params = {}) => new Promise((resolve, reject) => { id += 1; pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
  await Promise.all([send('Page.enable'), send('Runtime.enable'), send('Log.enable')]);
  await send('Browser.grantPermissions', { origin: baseUrl, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] }).catch(() => undefined);
  if (downloadDir) { await mkdir(downloadDir, { recursive: true }); await send('Browser.setDownloadBehavior', { behavior: 'allow', downloadPath: downloadDir, eventsEnabled: true }); }
  const evaluate = async (expression) => { const response = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true }); if (response.exceptionDetails) throw new Error(response.exceptionDetails.text); return response.result.value; };
  return { target, socket, send, evaluate, errors };
}

async function setViewport(session, width) {
  const mobile = width < 900;
  await session.send('Emulation.setDeviceMetricsOverride', { width, height: mobile ? 844 : 900, deviceScaleFactor: 1, mobile });
  await session.send('Emulation.setTouchEmulationEnabled', mobile ? { enabled: true, maxTouchPoints: 1 } : { enabled: false });
}
async function navigate(session) {
  await session.send('Page.navigate', { url: `${baseUrl}/ebay` });
  for (let i = 0; i < 100; i += 1) { if (await session.evaluate("document.readyState === 'complete'")) break; await sleep(50); }
  await sleep(300);
}
async function click(session, selector) {
  const point = await session.evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); if(!e)return null; e.scrollIntoView({block:'center'}); const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2}; })()`);
  assert(point, `Element exists: ${selector}`);
  await session.send('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
  await session.send('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
  await session.send('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point }); await sleep(250);
}
async function setValue(session, selector, value) {
  await session.evaluate(`(() => { const e=document.querySelector(${JSON.stringify(selector)}); const p=e.tagName==='SELECT'?HTMLSelectElement.prototype:HTMLInputElement.prototype; Object.getOwnPropertyDescriptor(p,'value').set.call(e,${JSON.stringify(value)}); e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true})); })()`); await sleep(80);
}
async function capture(session, name) {
  if (!screenshotDir) return;
  await mkdir(screenshotDir, { recursive: true }); const metrics = await session.send('Page.getLayoutMetrics'); const size = metrics.cssContentSize;
  const image = await session.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: size.width, height: size.height, scale: 1 } });
  await writeFile(`${screenshotDir}/${name}.png`, Buffer.from(image.data, 'base64'));
}

async function layout(session, width) {
  await setViewport(session, width); await navigate(session);
  const state = await session.evaluate(`({ fixture:!!document.querySelector('[data-testid="ebay-fee-calculator"]'), h1:document.querySelectorAll('main h1').length, overflow:document.documentElement.scrollWidth>innerWidth, ads:document.querySelectorAll('[aria-label="Advertisement"]').length, labels:[...document.querySelectorAll('main input,main select')].every(e=>e.labels?.length), decimal:[...document.querySelectorAll('#ebay-price,#ebay-productCost')].map(e=>e.inputMode), noindex:document.querySelector('meta[name=robots]')?.content, canonical:document.querySelector('link[rel=canonical]')?.href, schemaTypes:[...document.querySelectorAll('script[type="application/ld+json"]')].map(s=>JSON.parse(s.textContent)['@type']) })`);
  assert.equal(state.fixture, true); assert.equal(state.h1, 1); assert.equal(state.overflow, false, `${width}px overflow`); assert.equal(state.ads, 0); assert.equal(state.labels, true); assert.deepEqual(state.decimal, ['decimal', 'decimal']); assert.match(state.noindex ?? '', /noindex/); assert.equal(state.canonical, 'https://gyaanbucks.com/tools/business/ebay-seller-fee-profit'); assert.deepEqual(state.schemaTypes.sort(), ['BreadcrumbList', 'FAQPage', 'WebApplication', 'WebPage'].sort());
  return { width, overflow: false, labels: true, adsHidden: true };
}

async function interactions(session,width) {
 await setViewport(session,width); await navigate(session);
 await click(session,'form button[type=submit]');
 let text=await session.evaluate("document.querySelector('[data-state=ready]')?.innerText"); assert.match(text,/\$31\.00/);assert.match(text,/\$14\.00/);assert.match(text,/\$64\.12/);
 await setValue(session,'#ebay-tier','store');await setValue(session,'#ebay-price','3000');await click(session,'form button[type=submit]');
 text=await session.evaluate("document.querySelector('[data-state=ready]')?.innerText");assert.match(text,/\$329\.65/);
 await setValue(session,'#ebay-price','');await click(session,'form button[type=submit]');assert.equal(await session.evaluate("!!document.querySelector('[data-state=error]')"),true);
 await click(session,'form button[type=button]');assert.equal(await session.evaluate("!!document.querySelector('[data-state=idle]')"),true);
 await click(session,'form button[type=submit]');assert.equal(await session.evaluate('document.documentElement.scrollWidth>innerWidth'),false);
 assert.deepEqual(await session.evaluate("[...document.querySelectorAll('[aria-label=\"Result actions\"] button')].map(b=>b.textContent)"),['Copy result','Share page','Export CSV']);
 if(width===390||width===1440)await capture(session,`ebay-fee-${width}px`);
 return {width,calculation:true,storeTier:true,invalid:true,reset:true,actionControls:true};
}
const session=await createSession();const results=[];
try {for(const width of widths)results.push(await layout(session,width));for(const width of [390,1440])results.push(await interactions(session,width));const relevant=session.errors.filter(message=>!/favicon|Failed to load resource|ERR_BLOCKED_BY_CLIENT|googletagmanager|pagead2/.test(message));assert.deepEqual(relevant,[]);console.log(JSON.stringify({passed:true,results},null,2));}finally{session.socket.close();await fetch(`${cdpOrigin}/json/close/${session.target.id}`).catch(()=>undefined);}
