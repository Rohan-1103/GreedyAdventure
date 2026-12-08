import {chromium} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const catalog=JSON.parse(await readFile('data/greedy-adventures.json','utf8'));
const base=process.env.VERIFY_BASE_URL||'http://127.0.0.1:3000';
const prices=catalog.packages.map(p=>({...p,destination:catalog.destinations.find(d=>d.id===p.destinationId).name,experienceTitle:catalog.experiences.find(e=>e.id===p.experienceId).title}));
const browser=await chromium.launch({channel:'msedge',headless:true});
try{for(const width of [1440,375]){
 const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
 await page.route('**/api/sessions/*',r=>r.fulfill({json:{id:'test',messages:[]}}));
 await page.route('**/api/exchange-rates?*',r=>r.fulfill({json:{currency:'INR',rates:{USD:{rate:80,date:'2026-12-07'},THB:{rate:2,date:'2026-12-07'},AED:{rate:20,date:'2026-12-07'}}}}));
 await page.route('**/api/chat',r=>{
  const events=[{type:'start',messageId:'answer-'+Date.now()},{type:'text-start',id:'text'},{type:'text-delta',id:'text',delta:'## Verified prices\n\n**Native prices** stay visible.\n\n- Every package is listed.\n- [View the source](https://greedyadventures.com/)\n\n| Item | Currency |\n| --- | --- |\n| Package | THB |\n\n<script>alert("unsafe")</script>\n[Unsafe](javascript:alert(1))'},{type:'text-end',id:'text'},{type:'tool-input-available',toolName:'showPrices',toolCallId:'prices',input:{}},{type:'tool-output-available',toolCallId:'prices',output:{prices}},{type:'tool-input-available',toolName:'showPackages',toolCallId:'package',input:{}},{type:'tool-output-available',toolCallId:'package',output:{packages:[{...catalog.packages[0],experienceTitle:'Verified package',duration:'Verified duration'}]}},{type:'finish',finishReason:'stop'}];
  return r.fulfill({headers:{'Content-Type':'text/event-stream','x-vercel-ai-ui-message-stream':'v1'},body:events.map(e=>'data: '+JSON.stringify(e)+'\n\n').join('')+'data: [DONE]\n\n'});
 });
 await page.goto(base);await page.getByRole('button',{name:'Ask about your jump',exact:true}).click();
 await page.getByText('Where are you visiting from?',{exact:true}).waitFor();
 const send=page.getByRole('button',{name:'Send question'});assert.equal(await send.isEnabled(),false);
 await page.getByLabel('Country or region').selectOption('India');assert.equal(await page.getByLabel('Display currency').inputValue(),'INR');await page.getByRole('button',{name:'Continue',exact:true}).click();
 await page.getByLabel('Your question',{exact:true}).fill('Prices of all');await send.click();await page.locator('.chat-price-row').last().waitFor();
 assert.equal(await page.locator('.chat-price-row').count(),catalog.packages.length);
 assert.equal(await page.locator('.chat-markdown h2').textContent(),'Verified prices');assert.equal(await page.locator('.chat-markdown strong').textContent(),'Native prices');assert.equal(await page.locator('.chat-markdown li').count(),2);assert.equal(await page.locator('.chat-markdown table').count(),1);
 assert.equal(await page.locator('.chat-markdown script').count(),0);assert.equal(await page.locator('.chat-markdown a[href^="javascript:"]').count(),0);
 const first=page.locator('.chat-price-row').first();await first.locator('.chat-converted').filter({hasText:'≈'}).waitFor();const p=catalog.packages[0];const factor={USD:80,THB:2,AED:20,INR:1}[p.currency];assert.ok((await first.textContent()).includes(new Intl.NumberFormat('en',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(p.priceAmount*factor)));assert.ok((await first.textContent()).includes(p.priceDisplay));
 const actions=page.locator('.chat-package-actions');await actions.scrollIntoViewIfNeeded();const layout=await actions.evaluate(el=>{const a=el.querySelector('a').getBoundingClientRect(),b=el.querySelector('button').getBoundingClientRect();return {gap:b.left-a.right,aligned:Math.abs(a.y+a.height/2-b.y-b.height/2),radius:parseFloat(getComputedStyle(el.querySelector('button')).borderRadius),overflow:document.documentElement.scrollWidth>innerWidth};});assert.ok(layout.gap>=23,JSON.stringify(layout));assert.ok(layout.aligned<3,JSON.stringify(layout));assert.ok(layout.radius>=100);assert.equal(layout.overflow,false);
 await page.screenshot({path:`output/verification/chat-prices-${width}.png`});
 await page.reload();await page.getByRole('button',{name:'Ask about your jump',exact:true}).click();await page.getByText('Estimates in INR',{exact:true}).waitFor();await page.getByRole('button',{name:'Change currency'}).click();await page.getByRole('button',{name:'Use original currencies'}).click();await page.getByText('Original currencies',{exact:true}).waitFor();
 await page.getByLabel('Your question',{exact:true}).fill('Prices');await send.click();await page.locator('.chat-price-row').last().waitFor();assert.equal(await page.locator('.chat-converted').count(),0);
 await page.getByLabel('Your question',{exact:true}).fill('Can you show prices in INR');await send.click();await page.getByText('Estimates in INR',{exact:true}).waitFor();await page.locator('.chat-price-row').first().locator('.chat-converted').filter({hasText:'≈'}).waitFor();assert.equal(await page.getByText('Where are you visiting from?',{exact:true}).count(),0);
 await page.getByRole('button',{name:'Change currency'}).click();await page.route('**/api/exchange-rates?*',r=>r.fulfill({status:503,json:{error:'Unavailable'}}));await page.getByLabel('Country or region').selectOption('India');await page.getByRole('button',{name:'Continue',exact:true}).click();await page.getByText('Currency estimates unavailable. Original prices are shown.',{exact:true}).waitFor();assert.ok((await first.textContent()).includes(p.priceDisplay));await page.close();
}console.log('PASS: location-first preferences, saved currency, opt-out, rendered Markdown/XSS protection, all price rows, source-dated conversions, native fallback, right-aligned pill action and mobile layout. Mocked model and FX only.');}finally{await browser.close();}
