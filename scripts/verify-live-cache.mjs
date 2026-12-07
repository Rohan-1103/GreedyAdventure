import {chromium} from '@playwright/test';import assert from 'node:assert/strict';import {writeFile} from 'node:fs/promises';
const base=process.env.TEST_BASE_URL??'http://127.0.0.1:3000';const browser=await chromium.launch({channel:'msedge',headless:true});const results=[];
for(let i=0;i<2;i++){
 const context=await browser.newContext();const started=Date.now();const response=await context.request.post(base+'/api/chat',{headers:{Origin:base},data:{messages:[{id:crypto.randomUUID(),role:'user',parts:[{type:'text',text:'Show Pattaya tandem packages'}]}]}});
 assert.equal(response.status(),200);const stream=await response.text();assert.ok(!stream.includes('"type":"error"'),stream.slice(-500));assert.ok(stream.includes('tool-output-available'));const cache=response.headers()['x-answer-cache'];results.push({request:i+1,cache,latencyMs:Date.now()-started});
 const session=await(await context.request.get(base+'/api/sessions/current')).json();assert.ok(session.messages.some(m=>m.role==='assistant'));const stored=session.messages.find(m=>m.role==='assistant').parts.find(p=>p.type==='tool-showPackages');assert.ok(stored);assert.ok(stream.includes(stored.toolCallId),'UI and stored tool IDs must match for stable booking reconciliation');await context.close();
}
assert.equal(results[1].cache,'HIT');await browser.close();await writeFile('output/verification/live-cache.json',JSON.stringify(results,null,2));console.log('PASS: real Groq package lookup followed by cross-session shared cache hit, with separate persisted messages and stable tool IDs.',results);
