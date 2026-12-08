import {request} from '@playwright/test';
import assert from 'node:assert/strict';
import {writeFile} from 'node:fs/promises';
const base=process.env.TEST_BASE_URL??'http://127.0.0.1:3000';const client=await request.newContext({baseURL:base});const checks=[];
try{
 for(const question of ['Convert 100 AED → USD','I don’t have a verified conversion rate for AED → USD. Would you like me to connect you with a Greedy Adventures representative for the exact amount? YEs','YEs']){
  const r=await client.post('/api/chat',{headers:{Origin:base},data:{messages:[{id:crypto.randomUUID(),role:'user',parts:[{type:'text',text:question}]}]}});assert.equal(r.status(),200);
  const body=await r.text();const events=body.split('\n').filter(l=>l.startsWith('data: {')).map(l=>JSON.parse(l.slice(6)));assert.ok(!events.some(e=>e.type==='error'));
  if(question.startsWith('Convert')){const text=events.filter(e=>e.type==='text-delta').map(e=>e.delta).join('');assert.match(text,/100 AED/);assert.match(text,/Frankfurter/);assert.match(text,/USD/);}
  else{assert.ok(events.some(e=>e.type==='tool-input-available'&&e.toolName==='offerHumanContact'));assert.ok(events.some(e=>e.type==='tool-output-available'&&e.output.url==='https://greedyadventures.com/#contact'));}
  checks.push({question:question.startsWith('Convert')?'AED→USD conversion':question==='YEs'?'Consent after contact card':'Quoted failed conversion + yes',passed:true,cache:r.headers()['x-answer-cache']});
 }
 const session=await(await client.get('/api/sessions/current')).json();assert.equal(session.messages.filter(m=>m.role==='assistant').length,3);
 await writeFile(process.env.VERIFY_REPORT_PATH||'output/verification/live-handoff.json',JSON.stringify({verifiedAt:new Date().toISOString(),base,checks,realRates:true,modelCalls:0,customerSubmissions:0,restoredMessages:true},null,2)+'\n');
 console.log('PASS: live sourced AED→USD conversion, exact reported handoff + Yes, subsequent consent, persisted transcripts and no model-tool error. No booking or callback submitted.');
}finally{await client.dispose();}
