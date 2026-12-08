import assert from 'node:assert/strict';
import {internationalPhone,phoneLengthError} from '../src/lib/phone';
import {contactRequest} from '../src/lib/ai/contact-intent';
import {conversionRequest,conversionAnswer} from '../src/lib/ai/conversion-intent';
import {cachedStream} from '../src/lib/ai/cached-stream';
import catalog from '../data/greedy-adventures.json';
import {createTools} from '../src/lib/ai/tools';
async function main(){
 for(const [country,valid] of [['IN','9999999999'],['US','2133734253'],['AE','501234567'],['GB','7400123456']] as const){
  assert.ok(internationalPhone(valid,country),country);assert.equal(internationalPhone(valid.slice(0,-1),country),null,country+' short');assert.equal(internationalPhone(valid+'99',country),null,country+' long');assert.equal(internationalPhone('abc'+valid,country),null);assert.equal(internationalPhone(valid+'abc',country),null);
 }
 assert.equal(internationalPhone('+919999999999','GB'),null);assert.equal(internationalPhone('Call +919999999999'),null);assert.equal(internationalPhone('+919999999999 ext 1'),null);assert.equal(phoneLengthError('99999999999','IN'),'TOO_LONG');
 const previous=[{role:'user',parts:[{type:'text',text:'Convert AED to USD'}]},{role:'assistant',parts:[{type:'text',text:'I don’t have a verified conversion rate for AED → USD. Would you like me to connect you with a Greedy Adventures representative for the exact amount?'}]}];
 assert.equal(contactRequest('YEs',previous),'Convert AED to USD');assert.equal(contactRequest('No',previous),null);assert.equal(contactRequest('Yes',[{role:'assistant',parts:[{type:'text',text:'Would you like more package prices?'}]}]),null);assert.ok(contactRequest('Connect me with the team',[]));
 assert.ok(contactRequest('Can you verify whether I am medically cleared?',[]));assert.ok(contactRequest('Yes',[{role:'assistant',parts:[{type:'text',text:'Please get in touch with our team directly. [Offer Human Contact]'}]}]));
 const conversion=conversionRequest('Convert 1,000 AED → USD')!;assert.deepEqual(conversion,{amount:1000,from:'AED',to:'USD'});
 assert.equal(conversionRequest('Convert -100 AED to USD'),null);assert.equal(conversionRequest('Convert 1,00 AED to USD'),null);
 const answer=await conversionAnswer(conversion,async currency=>({currency,rates:{AED:{rate:.25,date:'2026-12-08'}}}));assert.ok(answer.includes('$250.00'));assert.ok(answer.includes('2026-12-08'));assert.ok(answer.includes('frankfurter.dev'));
 const unavailable=await conversionAnswer(conversion,async()=>{throw Error('offline');});assert.ok(unavailable.includes('temporarily unavailable'));assert.ok(!unavailable.includes('Tool call failed'));
 const tool=createTools(catalog).offerHumanContact;const output=await tool.execute!({}, {toolCallId:'contact',messages:[]});assert.ok(output&&'url' in output);assert.ok(output.question.length>0);
 const response=cachedStream([{type:'tool-offerHumanContact',toolCallId:'stable-contact',state:'output-available',input:{reason:'Help'},output}], 'assistant', 'BYPASS');assert.equal(response.headers.get('X-Answer-Cache'),'BYPASS');const stream=await response.text();assert.ok(stream.includes('"toolName":"offerHumanContact"'));assert.ok(stream.includes('tool-output-available'));assert.ok(stream.includes('stable-contact'));
 console.log('PASS: full country phone validation, alphabet rejection, explicit contact consent, sourced FX/failure, optional contact reason and stable read-only tool stream.');
}
void main();
