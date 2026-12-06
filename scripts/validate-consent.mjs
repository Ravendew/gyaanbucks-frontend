import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const port=Number(process.argv[2]||3200);const live=process.argv[3]==='tracking';
const browser=await chromium.launch();
try{const context=await browser.newContext();let ga=0,ads=0;
 await context.route(/https:\/\/(www\.googletagmanager\.com|.*googlesyndication\.com|.*google-analytics\.com)\//,async route=>{const url=route.request().url();if(url.includes('googlesyndication'))ads++;else ga++;await route.fulfill({status:200,contentType:'application/javascript',body:''});});
 const page=await context.newPage();await page.goto(`http://127.0.0.1:${port}/`);await page.getByRole('button',{name:'Allow analytics'}).waitFor();await page.waitForTimeout(500);assert.equal(ga,0);assert.equal(ads,0);
 await page.getByRole('button',{name:'Reject optional analytics'}).click();await page.reload();await page.getByRole('button',{name:'Privacy settings'}).waitFor();assert.equal(ga,0);
 await page.getByRole('button',{name:'Privacy settings'}).click();await page.getByRole('button',{name:'Allow analytics'}).click();await page.waitForTimeout(700);assert.equal(ga,live?1:0);assert.equal(ads,0);
 await page.getByRole('button',{name:'Privacy settings'}).click();await page.getByRole('button',{name:'Reject optional analytics'}).click();await page.waitForTimeout(800);await page.getByRole('button',{name:'Privacy settings'}).waitFor();assert.equal(ga,live?1:0);assert.equal(ads,0);console.log(JSON.stringify({mode:live?'tracking':'qa',passed:true,gaRequestsIntercepted:ga,adsRequestsIntercepted:ads}));
}finally{await browser.close();}
