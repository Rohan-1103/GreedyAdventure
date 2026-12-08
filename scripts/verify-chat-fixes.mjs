import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const base=process.env.TEST_BASE_URL??'http://127.0.0.1:3000';
const browser=await chromium.launch({channel:'msedge',headless:true});
try{for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:900}});let callbacks=0;
 const receipt={id:'saved-booking',packageTitle:'Verified package',destination:'Pattaya',priceDisplay:'฿9,500',jumpDate:'2027-12-07',jumpersCount:1,status:'confirmed'};
 await page.route('**/api/sessions/*',r=>r.fulfill({json:{id:'test',messages:[{id:'receipt',role:'assistant',parts:[{type:'tool-openBookingCard',toolCallId:'done',state:'output-available',input:{packageId:'test'},output:receipt}]},{id:'pending',role:'assistant',parts:[{type:'tool-openBookingCard',toolCallId:'pending',state:'input-available',input:{packageId:'test'}}]},{id:'error',role:'assistant',parts:[{type:'tool-offerHumanContact',toolCallId:'contact',state:'output-error',input:{reason:'Please help with a conversion'},errorText:'Tool call failed'}]}]}}));
 await page.route('**/api/packages/*',r=>r.fulfill({json:{id:'test',title:'Test package',inclusions:[]}}));
 await page.route('**/api/confirmations?*',r=>r.fulfill({json:r.request().url().includes('pending')?{booking:receipt}:{}}));
 await page.route('**/api/callbacks',r=>{callbacks++;return r.fulfill({json:{id:'callback',status:'pending'}});});
 await page.addInitScript(()=>localStorage.setItem('ga_currency_preference',JSON.stringify({country:'',currency:null})));
 await page.goto(base);await page.getByRole('button',{name:'Ask about your jump',exact:true}).click();
 await page.getByRole('heading',{name:'Contact Greedy Adventures',exact:true}).waitFor();assert.equal(await page.getByRole('heading',{name:'Thank you for choosing Greedy Adventures!',exact:true}).count(),2);
 assert.equal(await page.getByText('Your request is saved. Final availability and operator acceptance still need confirmation. No payment has been taken.',{exact:true}).count(),0);assert.equal(await page.getByText('Tool call failed',{exact:true}).count(),0);
 const phone=page.getByLabel('Phone / WhatsApp',{exact:true});const country=page.getByLabel('Phone country code');await page.getByLabel('Your name',{exact:true}).fill('Test Visitor');
 for(const [code,valid] of [['IN','9999999999'],['US','2133734253'],['AE','501234567']]){
  await phone.fill('');await country.selectOption(code);await phone.pressSequentially('abc');assert.equal(await phone.inputValue(),'');
  await phone.fill(valid.slice(0,-1));await page.getByRole('button',{name:'Request Callback',exact:true}).click();assert.equal(callbacks,0);assert.equal(await phone.evaluate(e=>e.checkValidity()),false);
  await phone.fill('');await phone.fill(valid+'99');assert.equal(await phone.inputValue(),'');
  await phone.fill(valid);assert.equal(await phone.evaluate(e=>e.checkValidity()),true);await phone.pressSequentially('123abc');assert.equal(await phone.inputValue(),valid);assert.equal(callbacks,0);
 }
 await phone.fill('');await country.selectOption('IN');await phone.fill('9999999999');await country.selectOption('AE');assert.equal(await phone.evaluate(e=>e.checkValidity()),false);await phone.fill('501234567');assert.equal(await phone.evaluate(e=>e.checkValidity()),true);
 await page.screenshot({path:`output/verification/chat-fixes-${width}.png`});assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await page.close();
}console.log('PASS: desktop/mobile letter and country-length rejection, country-switch revalidation, zero invalid submissions, both restored booking receipts and failed-contact-tool recovery. Mocked APIs.');}finally{await browser.close();}
