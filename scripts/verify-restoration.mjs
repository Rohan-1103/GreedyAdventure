import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser=await chromium.launch({channel:'msedge',headless:true});
for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:900}});let posts=0;
 const receipt={id:'existing-booking',packageTitle:'Existing confirmed package',destination:'Pattaya',priceDisplay:'฿9,500',jumpDate:'2027-12-07',jumpersCount:1,status:'confirmed'};
 await page.route('**/api/sessions/*',r=>r.fulfill({json:{id:'test-session',messages:[{id:'u',role:'user',parts:[{type:'text',text:'My saved question'}]},{id:'a',role:'assistant',parts:[{type:'tool-openBookingCard',toolCallId:'restore-test',state:'input-available',input:{packageId:'test-package'}}]},{id:'b',role:'assistant',parts:[{type:'tool-offerHumanContact',toolCallId:'callback-test',state:'output-available',input:{reason:'Unknown policy'},output:{question:'Unknown policy',url:'https://greedyadventures.com/#contact'}}]}]}}));
 await page.route('**/api/confirmations?*',r=>r.fulfill({json:r.request().url().includes('callback%3A')?{callback:{id:'existing-callback',status:'pending'}}:{booking:receipt}}));
 await page.route('**/api/packages/*',r=>r.fulfill({json:{id:'test-package',title:'Test package',inclusions:[]}}));
 page.on('request',r=>{if(r.method()==='POST')posts++;});
 await page.addInitScript(()=>localStorage.setItem('ga_currency_preference',JSON.stringify({country:'',currency:null})));
 await page.goto('http://127.0.0.1:3000');await page.getByRole('button',{name:'Ask about your jump',exact:true}).click();await page.getByText('Reference: existing-booking',{exact:true}).waitFor();await page.getByText('Reference: existing-callback',{exact:true}).waitFor();assert.equal(await page.getByRole('button',{name:'Confirm Booking',exact:true}).count(),0);assert.equal(posts,0);
 await page.reload();await page.getByRole('button',{name:'Ask about your jump',exact:true}).click();await page.getByText('Reference: existing-booking',{exact:true}).waitFor();assert.equal(posts,0);assert.equal(await page.evaluate(()=>localStorage.getItem('ga_session_id')),'test-session');await page.screenshot({path:`output/verification/restored-${width}.png`});await page.close();
}
await browser.close();console.log('PASS: restored full UI tool parts, lost-response receipt reconciliation, saved callback, local session ID, desktop/mobile reload with zero POSTs. Mocked API.');
