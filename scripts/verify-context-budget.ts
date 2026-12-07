import assert from 'node:assert/strict';
import {z} from 'zod';
import catalog from '../data/greedy-adventures.json';
import {compactSystem,budgetHistory} from '../src/lib/ai/context';
import {createTools} from '../src/lib/ai/tools';
const schemas=JSON.stringify(Object.entries(createTools(catalog)).map(([name,t])=>({name,description:t.description,parameters:z.toJSONSchema(t.inputSchema as z.ZodType)})));
const size=(s:string)=>Buffer.byteLength(s,'utf8');
let max=0;
for(const f of catalog.faqs){const system=compactSystem(catalog,f.question);max=Math.max(max,size(system));assert.ok(!system.includes('originalImageUrl'));}
const conservative=max+1800+size(schemas)+800+512;
console.log({maxSystemBytes:max,toolSchemaBytes:size(schemas),conservativeTokensReserved:conservative});
assert.ok(conservative<8000);
assert.deepEqual(budgetHistory([{id:'x',role:'user',parts:[{type:'text',text:'x'.repeat(1801)}]}]),[]);
assert.equal(budgetHistory(Array.from({length:30},(_,i)=>({id:String(i),role:'user' as const,parts:[{type:'text' as const,text:'x'.repeat(200)}]}))).length,9);
console.log('PASS: bounded system, schemas and history with output reserve below 8,000; long current questions rejected; old history trimmed.');
