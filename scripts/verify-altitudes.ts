import assert from 'node:assert/strict';
import catalog from '../data/greedy-adventures.json';
import {catalogResponse} from '../src/lib/ai/catalog-response';
function answer(q:string){return catalogResponse(q,[],catalog)!.flatMap(p=>p.type==='text'?[p.text]:[]).join('');}
const all=answer('Sort all packages by altitude highest to lowest');
for(const p of catalog.packages)assert.ok(all.includes('· '+p.title+' |'));
assert.equal((all.match(/\| \[Source\]/g)??[]).length,12);assert.equal((all.match(/Not verified/g)??[]).length,1);
assert.ok(all.indexOf('13,000 ft')<all.indexOf('10,000 ft'));assert.ok(all.indexOf('10,000 ft')<all.indexOf('Not verified'));
const low=answer('Sort packages by altitude ascending');assert.ok(low.indexOf('10,000 ft')<low.indexOf('13,000 ft'));
const dubai=answer('What is the Dubai jump altitude?');assert.ok(dubai.includes('Not verified'));assert.ok(!dubai.includes('13,000'));
assert.ok(answer('How high is the Mount Abu jump?').includes('About 10,000 ft'));
console.log('PASS: all 12 source-linked variants, ascending/descending known altitudes, explicit unknowns and destination scope.');
