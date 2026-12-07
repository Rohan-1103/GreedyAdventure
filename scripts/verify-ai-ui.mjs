import {chromium} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const catalog=JSON.parse(await readFile('data/greedy-adventures.json','utf8'));
const browser=await chromium.launch({channel:'msedge',headless:true});
for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:900}});
 await page.route('**/api/chat',route=>{
 const events=[{type:'start',messageId:'assistant-test'},{type:'tool-input-available',toolCallId:'p',toolName:'showPackages',input:{}},{type:'tool-output-available',toolCallId:'p',output:{packages:[{...catalog.packages[0],experienceTitle:'Verified package',duration:'16 days'}]}},{type:'tool-input-available',toolCallId:'m',toolName:'showMedia',input:{}},{type:'tool-output-available',toolCallId:'m',output:{media:[{type:'image',url:catalog.experiences[0].imageUrl,alt:'Verified photo',sourceUrl:catalog.sourceUrl},{type:'video',url:'https://greedyadventures.com/media/reels/thailand_tandem2.mp4',alt:'Thailand tandem',sourceUrl:catalog.sourceUrl}]}},{type:'finish',finishReason:'stop'}];
 return route.fulfill({status:200,headers:{'Content-Type':'text/event-stream','x-vercel-ai-ui-message-stream':'v1'},body:events.map(e=>'data: '+JSON.stringify(e)+'\n\n').join('')+'data: [DONE]\n\n'});
 });
 await page.addInitScript(()=>localStorage.setItem('ga_currency_preference',JSON.stringify({country:'',currency:null})));
 await page.goto('http://127.0.0.1:3000');await page.getByRole('button',{name:'Ask about your jump',exact:true}).click();await page.getByLabel('Your question',{exact:true}).fill('Show packages and media');await page.getByRole('button',{name:'Send question'}).click();await page.locator('.chat-package').waitFor();assert.equal(await page.locator('.chat-media').count(),2);assert.equal(await page.locator('.chat-package strong').textContent(),catalog.packages[0].priceDisplay+' '+catalog.packages[0].currency+' / person');assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);const video=page.locator('.chat-media video');await video.evaluate(v=>v.play());await page.waitForTimeout(1000);assert.ok(await video.evaluate(v=>v.currentTime>0&&!v.error));await video.evaluate(v=>v.pause());await page.screenshot({path:`output/verification/ai-cards-${width}.png`});await page.close();
}
await browser.close();console.log('PASS: mocked AI SDK stream renders canonical package and image/video cards at desktop/mobile widths. This is not a live-model test.');

