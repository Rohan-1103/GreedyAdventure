import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
const d=JSON.parse(await readFile('data/greedy-adventures.json','utf8'));
const destinations=new Set(d.destinations.map(x=>x.id));
const experiences=new Set(d.experiences.map(x=>x.id));
assert.equal(destinations.size,d.destinations.length);
for(const group of ['destinations','experiences','packages','guides','faqs','policies','media','valueProps']){
 const ids=new Set();
 for(const item of d[group]){
  assert.ok(item.sourceUrl.startsWith('https://greedyadventures.com'));
  assert.match(item.verifiedAt,/^\d{4}-\d{2}-\d{2}$/);
  if(item.id){assert.ok(!ids.has(item.id));ids.add(item.id);}
  if(item.destinationId)assert.ok(destinations.has(item.destinationId));
  if(item.experienceId)assert.ok(experiences.has(item.experienceId));
  if(item.imageUrl?.startsWith('/images/'))await access('public'+item.imageUrl);
 }
}
for(const p of d.packages){assert.ok(p.priceAmount>0);assert.ok(['THB','AED','INR','USD'].includes(p.currency));assert.ok(p.inclusions.length>0);}
assert.ok(d.media.some(m=>m.playbackVerified),'A real video must pass playback verification');
assert.equal(d.contact.phone,null);assert.equal(d.contact.whatsapp,null);
console.log(`Catalog verified: ${d.destinations.length} destinations, ${d.experiences.length} experiences, ${d.packages.length} packages; valid references, provenance, currency, inclusions, local assets and playable video.`);
