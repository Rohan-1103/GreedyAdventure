import {spawnSync} from 'node:child_process';
import {mkdirSync,writeFileSync} from 'node:fs';
const checks=[
 ['Catalog',['scripts/verify-catalog.mjs']],
 ...['cache','prices','chat-fixes','eval-fixes','beginner-routing','altitudes','context-budget','provider-error','chat-origin','ai-tools','database','submissions','persistence','usage'].map(name=>[name,['--import','tsx',`scripts/verify-${name}.ts`]]),
 ...['navigation','chat','chat-polish','chat-prices','chat-fixes','chat-reading','ai-ui','confirmation-ui','restoration'].map(name=>[name,[`scripts/verify-${name}.mjs`]]),
 ['TypeScript',['node_modules/typescript/bin/tsc','--noEmit']],
 ['Lint',['node_modules/eslint/bin/eslint.js','.']],
 ['Production build',['node_modules/next/dist/bin/next','build']],
];
mkdirSync('output/verification',{recursive:true});const results=[];
for(const [name,args] of checks){const started=Date.now();const r=spawnSync(process.execPath,args,{encoding:'utf8',env:process.env,timeout:180000,maxBuffer:2_000_000});const result={name,passed:r.status===0,durationMs:Date.now()-started};results.push(result);console.log(`${result.passed?'PASS':'FAIL'} ${name} (${result.durationMs}ms)`);if(!result.passed){console.log((r.stdout+r.stderr).slice(-4000));break;}}
writeFileSync('output/verification/release-checks.json',JSON.stringify({verifiedAt:new Date().toISOString(),results,liveModel:false},null,2)+'\n');if(results.some(r=>!r.passed))process.exitCode=1;
