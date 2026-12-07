import assert from 'node:assert/strict';
import catalog from '../data/greedy-adventures.json';
import {createTools} from '../src/lib/ai/tools';
import {priceRequest} from '../src/lib/ai/price-intent';
import {parseRates} from '../src/lib/exchange-rates';
async function main(){
 const tools=createTools(catalog);const options={toolCallId:'prices',messages:[]};
 const result=await tools.showPrices.execute!({},options);assert.ok(result&&'prices' in result);
 assert.equal(result.prices.length,catalog.packages.length);
 for(const row of result.prices){const p=catalog.packages.find(p=>p.id===row.id)!;assert.equal(row.priceAmount,p.priceAmount);assert.equal(row.priceDisplay,p.priceDisplay);assert.equal(row.sourceUrl,p.sourceUrl);}
 for(const d of catalog.destinations.filter(d=>!catalog.packages.some(p=>p.destinationId===d.id)))assert.ok(result.note.includes(d.name));
 assert.deepEqual(priceRequest('prices of all',catalog),[]);
 assert.deepEqual(priceRequest('What are the prices?',catalog),[]);
 assert.deepEqual(priceRequest('prices for Dubai and Pattaya',catalog),['pattaya','dubai']);
 assert.deepEqual(priceRequest('all prices including Pattaya',catalog),[]);
 assert.equal(priceRequest('Book this package',catalog),null);
 const selected=await tools.showPrices.execute!({destinationIds:['pattaya']},options);assert.ok(selected&&'prices' in selected);assert.equal(selected.prices.length,catalog.packages.filter(p=>p.destinationId==='pattaya').length);
 const date='2026-12-07';const now=Date.parse(date+'T12:00:00Z');
 const rows=[{base:'inr',quote:'thb',rate:.4,date},{base:'inr',quote:'aed',rate:.04,date},{base:'inr',quote:'usd',rate:.01,date}];
 const rates=parseRates(rows,'INR',now);assert.equal(100*rates.rates.THB.rate,250);
 assert.throws(()=>parseRates(rows.slice(1),'INR',now));assert.throws(()=>parseRates(rows.map(r=>({...r,rate:0})),'INR',now));assert.throws(()=>parseRates(rows,'INR',now+8*86400000));assert.throws(()=>parseRates(rows,'INR',now-8*86400000));
 console.log('PASS: all canonical prices, explicit destination scope, missing-price gaps, reference FX calculation, missing/invalid/stale/future rates rejected.');
}
void main();
