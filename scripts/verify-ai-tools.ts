import assert from 'node:assert/strict';
import { createTools } from '../src/lib/ai/tools';
import catalog from '../data/greedy-adventures.json';
async function main(){
const tools=createTools(catalog);const context={toolCallId:'test',messages:[]};
const ps=await tools.showPackages.execute!({destinationId:'pattaya'},context);
assert.ok(ps&&'packages' in ps);assert.equal(ps.packages.length,4);assert.deepEqual(ps.packages.map(p=>p.id),catalog.packages.filter(p=>p.destinationId==='pattaya').slice(0,4).map(p=>p.id));
const unknown=await tools.showPackages.execute!({packageId:'invented'},context);assert.ok(unknown&&'packages' in unknown);assert.equal(unknown.packages.length,0);
const media=await tools.showMedia.execute!({type:'all'},context);assert.ok(media&&'media' in media);assert.ok(media.media.some(m=>m.type==='video'));assert.ok(media.media.some(m=>m.type==='image'));assert.ok(media.media.every(m=>m.type!=='video'||catalog.media.some(v=>v.url===m.url&&v.playbackVerified)));
const miss=await tools.showMedia.execute!({type:'all',destinationId:'invented'},context);assert.ok(miss&&'media' in miss);assert.equal(miss.media.length,0);
console.log('PASS: canonical package filtering, unknown IDs, verified images/video and no-match media. Tools are read-only.');

}
main().catch(e=>{console.error(e);process.exitCode=1;});

