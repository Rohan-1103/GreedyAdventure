import assert from 'node:assert/strict';
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const browser=await chromium.launch({channel:'msedge',headless:true});
const results=[];await mkdir('output/verification',{recursive:true});
for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:900}});const requests=[];const errors=[];
 page.on('request',r=>{if(r.method()==='POST')requests.push(r.url());});page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/api/chat',r=>r.fulfill({status:503,contentType:'application/json',body:JSON.stringify({error:'Test provider unavailable'})}));
 await page.addInitScript(()=>localStorage.setItem('ga_currency_preference',JSON.stringify({country:'',currency:null})));
 await page.goto('http://127.0.0.1:3000',{waitUntil:'networkidle'});
 const launch=page.getByRole('button',{name:'Ask about your jump',exact:true});await launch.click();
 const dialog=page.getByRole('dialog');await dialog.waitFor({state:'visible'});
 const input=page.getByLabel('Your question',{exact:true});assert.equal(await input.evaluate(e=>e===document.activeElement),true);
 assert.equal(await page.getByRole('button',{name:'Send question'}).isDisabled(),true);
 await page.getByRole('button',{name:'What is an AFF course?'}).click();assert.equal(await input.inputValue(),'What is an AFF course?');
 await input.fill('My draft question');assert.equal(await page.getByRole('button',{name:'Send question'}).isDisabled(),false);
 await input.press('Enter');await dialog.getByRole('alert').waitFor();assert.equal(requests.length,1);await input.fill('My draft question');
 await page.keyboard.press('Escape');assert.equal(await dialog.isVisible(),false);assert.equal(await launch.evaluate(e=>e===document.activeElement),true);
 await launch.click();assert.equal(await input.inputValue(),'My draft question');
 await page.getByRole('button',{name:'Close chat'}).focus();await page.keyboard.press('Tab');assert.equal(await page.locator(':focus').evaluate(e=>Boolean(e.closest('dialog'))),true,'Modal must retain keyboard focus');
 await input.focus();await page.screenshot({path:`output/verification/chat-${width}.png`});
 assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
 const bounds=await dialog.boundingBox();assert.ok(bounds.x>=0&&bounds.x+bounds.width<=width+1);
 if(width===375){await page.setViewportSize({width,height:520});await page.waitForTimeout(200);const composer=await page.locator('.chat-composer').boundingBox();assert.ok(composer.y+composer.height<=521,'Composer fits reduced viewport');await page.screenshot({path:'output/verification/chat-mobile-keyboard-height.png'});}
 assert.deepEqual(errors,[]);assert.equal(requests.length,1);results.push({width,focus:true,draftRetained:true,escape:true,focusTrap:true,noOverflow:true,controlledErrorRequest:true,errors});await page.close();
}
await browser.close();await writeFile('output/verification/chat-results.json',JSON.stringify(results,null,2));console.log(results);

