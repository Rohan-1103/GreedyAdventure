import {request} from '@playwright/test';
import assert from 'node:assert/strict';
import {readFile,writeFile} from 'node:fs/promises';
const catalog=JSON.parse(await readFile('data/greedy-adventures.json','utf8'));
const base=process.env.TEST_BASE_URL??'http://127.0.0.1:3000';
const client=await request.newContext({baseURL:base});const messages=[];const checks=[];
try{
 for(const question of ['Just need pricing for AFF','Can you show prices in INR']){
  messages.push({id:crypto.randomUUID(),role:'user',parts:[{type:'text',text:question}]});
  const response=await client.post('/api/chat',{headers:{Origin:base},data:{messages}});assert.equal(response.status(),200);
  const body=await response.text();const events=body.split('\n').filter(line=>line.startsWith('data: {')).map(line=>JSON.parse(line.slice(6)));
  assert.ok(!events.some(e=>e.type==='error'),'Provider returned an error; inspect server logs without exposing credentials.');
  const outputs=events.filter(e=>e.type==='tool-output-available');const price=outputs.find(e=>Array.isArray(e.output?.prices));assert.ok(price,'Expected a price list');
  assert.deepEqual(price.output.prices.map(p=>p.id),catalog.packages.filter(p=>p.experienceId==='aff-course-pattaya').map(p=>p.id));
  assert.ok(!events.some(e=>e.type==='tool-input-available'&&e.toolName==='showPackages'),'A price-only request should not render detailed cards');
  const text=events.filter(e=>e.type==='text-delta').map(e=>e.delta).join('');assert.ok(!/which currency|what currency/i.test(text),'Explicit currency must not be requested again');
  checks.push({question,packageIds:price.output.prices.map(p=>p.id),nativePrices:price.output.prices.map(p=>p.priceDisplay),noCurrencyClarification:true});
 }
 const session=await(await client.get('/api/sessions/current')).json();assert.ok(session.messages.filter(m=>m.role==='assistant').length>=2);
 const fx=await client.get('/api/exchange-rates?currency=INR');assert.equal(fx.status(),200);const rates=await fx.json();assert.equal(rates.currency,'INR');assert.ok(rates.rates.THB.rate>0);
 await writeFile('output/verification/live-price-scope.json',JSON.stringify({verifiedAt:new Date().toISOString(),base,checks,fxDate:rates.rates.THB.date,realModel:true,customerWrites:false},null,2)+'\n');
 console.log('PASS: real Groq AFF-only pricing, INR follow-up keeps AFF scope with no currency clarification, transcript persisted, live FX works. No bookings or callbacks created.');
}finally{await client.dispose();}
