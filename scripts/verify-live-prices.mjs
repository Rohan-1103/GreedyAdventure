import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
const base=process.env.TEST_BASE_URL??'http://127.0.0.1:3000';
const catalog=JSON.parse(await readFile('data/greedy-adventures.json','utf8'));
const browser=await chromium.launch({channel:'msedge',headless:true});
try{
 const context=await browser.newContext();
 const response=await context.request.post(base+'/api/chat',{headers:{Origin:base},data:{messages:[{id:crypto.randomUUID(),role:'user',parts:[{type:'text',text:'Prices of all'}]}]}});
 assert.equal(response.status(),200);const stream=await response.text();assert.ok(!stream.includes('"type":"error"'),stream.slice(-500));
 const session=await(await context.request.get(base+'/api/sessions/current')).json();
 const answer=session.messages.findLast(m=>m.role==='assistant');const priceTool=answer?.parts.find(p=>p.type==='tool-showPrices'&&p.state==='output-available');
 assert.ok(priceTool);assert.equal(priceTool.output.prices.length,catalog.packages.length);assert.equal(answer.parts.some(p=>p.type==='tool-showPackages'),false);
 for(const row of priceTool.output.prices){const canonical=catalog.packages.find(p=>p.id===row.id);assert.ok(canonical);assert.equal(row.priceAmount,canonical.priceAmount);assert.equal(row.currency,canonical.currency);}
 assert.ok(stream.includes(priceTool.toolCallId));
 const fx=await context.request.get(base+'/api/exchange-rates?currency=INR');assert.equal(fx.status(),200);const data=await fx.json();assert.equal(data.currency,'INR');for(const c of ['THB','AED','USD'])assert.ok(data.rates[c].rate>0);
 const page=await context.newPage();await page.goto(base);await page.getByRole('button',{name:'Ask about your jump',exact:true}).click();await page.getByLabel('Country or region').selectOption('India');await page.getByRole('button',{name:'Continue',exact:true}).click();await page.locator('.chat-price-row').last().waitFor();assert.equal(await page.locator('.chat-price-row').count(),catalog.packages.length);await page.locator('.chat-price-row .chat-converted').first().filter({hasText:'≈'}).waitFor();
 await page.screenshot({path:'output/verification/live-prices.png'});
 const result={verifiedAt:new Date().toISOString(),base,priceCount:priceTool.output.prices.length,packageCards:0,fxSource:'Frankfurter',fxDates:Object.fromEntries(Object.entries(data.rates).map(([c,v])=>[c,v.date])),cache:response.headers()['x-answer-cache'],restoration:true,nativePrices:true,convertedEstimates:true,bookingsOrCallbacksSubmitted:false};
 await writeFile('output/verification/live-prices.json',JSON.stringify(result,null,2)+'\n');console.log('PASS: live all-price tool and canonical values, no package cards, transcript restoration and live INR estimates.',result);await context.close();
}finally{await browser.close();}
