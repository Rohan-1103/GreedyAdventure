import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const base=process.env.VERIFY_BASE_URL??'http://127.0.0.1:3000';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 for(const width of [320,375,600,601,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  await page.goto(base,{waitUntil:'networkidle'});
  const header=page.locator('header.nav'),nav=page.getByRole('navigation',{name:'Primary'}),toggle=header.locator('.nav-toggle');
  assert.equal(await header.getByRole('link',{name:/sign in/i}).count(),0);
  assert.equal(await header.getByRole('link',{name:/Contact us/}).isVisible(),true);
  if(width<=600){
   assert.equal(await toggle.isVisible(),true);assert.equal(await nav.isVisible(),false);
   await toggle.focus();await page.keyboard.press('Enter');assert.equal(await toggle.getAttribute('aria-expanded'),'true');assert.equal(await nav.isVisible(),true);
   await page.keyboard.press('Escape');assert.equal(await nav.isVisible(),false);assert.equal(await toggle.evaluate(el=>el===document.activeElement),true);
   await toggle.click();await nav.getByRole('link',{name:'Destinations',exact:true}).click();assert.equal(new URL(page.url()).hash,'#destinations');assert.equal(await nav.isVisible(),false);
   await page.evaluate(()=>window.scrollTo(0,0));await toggle.click();await page.getByRole('heading',{level:1}).click();assert.equal(await nav.isVisible(),false);
   await toggle.click();await header.getByRole('link',{name:/Contact us/}).click();assert.equal(new URL(page.url()).hash,'#contact');assert.equal(await nav.isVisible(),false);
   await page.evaluate(()=>window.scrollTo(0,0));await toggle.click();await page.setViewportSize({width:900,height:900});await page.setViewportSize({width,height:900});assert.equal(await nav.isVisible(),false);
   await toggle.click();
  }else{assert.equal(await toggle.isVisible(),false);assert.equal(await nav.isVisible(),true);}
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  assert.equal(await header.locator('img').evaluate(img=>img.complete&&img.naturalWidth>0),true);
  await page.screenshot({path:`tmp/navigation-${width}.png`});await page.close();
 }
 console.log('PASS: 320/375/600px hamburger, 601/1440px desktop navigation, keyboard toggle/Escape focus, outside dismissal, anchor/contact navigation, resize reset, loaded logo, no sign-in and no overflow.');
}finally{await browser.close();}
