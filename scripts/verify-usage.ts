import assert from 'node:assert/strict';
import { onceLog,usageCost } from '../src/lib/ai/usage';
async function main(){
 assert.equal(usageCost(1000,500,200),'0.0006530000');
 assert.equal(usageCost(0,0,0),'0.0000000000');assert.equal(usageCost(undefined,500,0),null);
 assert.equal(usageCost(100,0,1000),'0.0000170000');
 let writes=0;const log=onceLog(async()=>{writes++;});await Promise.all([log({finish:'error'}),log({finish:'stop'}),log({finish:'aborted'})]);assert.equal(writes,1);
 const failed=onceLog(async()=>{throw Error('offline');});await assert.rejects(failed({}),/offline/);await assert.rejects(failed({}),/offline/);
 console.log('PASS: current Groq cost, cache subset, null vs zero, concurrent finish/error/abort deduplication and visible persistence failure.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
