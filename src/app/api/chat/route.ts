import { answerCacheKey,publicAnswers,cacheableParts } from '@/lib/ai/answer-cache';
import { cachedStream } from '@/lib/ai/cached-stream';
import { currentSession } from '@/lib/session';
import { usageCost, onceLog } from '@/lib/ai/usage';
import { modelTranscript } from '@/lib/ai/transcript';
import { streamText, convertToModelMessages, stepCountIs, type UIMessage } from 'ai';
import { createGroq } from '@ai-sdk/groq';
import { z } from 'zod';
import { randomUUID } from 'node:crypto';
import { desc, eq } from 'drizzle-orm';
import { getCatalog } from '@/lib/data';
import { getDb } from '@/db';
import { chatMessages, llmUsageLogs } from '@/db/schema';
import { createTools } from '@/lib/ai/tools';
import { budgetHistory, compactSystem } from '@/lib/ai/context';
import { isAllowedChatOrigin } from '@/lib/ai/origin';
import { providerErrorMessage } from '@/lib/ai/provider-error';
import {priceRequest} from '@/lib/ai/price-intent';
import {catalogResponse} from '@/lib/ai/catalog-response';
import {contactRequest} from '@/lib/ai/contact-intent';
import {conversionRequest,conversionAnswer} from '@/lib/ai/conversion-intent';
export const maxDuration=60;
const modelId='openai/gpt-oss-120b';
const input=z.object({messages:z.array(z.object({id:z.string().min(1).max(100),role:z.enum(['user','assistant']),parts:z.array(z.unknown()).max(100)})).min(1).max(100)});
export async function POST(request:Request) {
 if(!process.env.GROQ_API_KEY)return Response.json({error:'The Groq connection needs GROQ_API_KEY configuration. Follow docs/setup-ai.md.'},{status:503});
 if(!process.env.DATABASE_URL)return Response.json({error:'Chat requires the configured database for usage logging.'},{status:503});
 if(!isAllowedChatOrigin(request))return Response.json({error:'This chat request came from a different site. Open the app directly and retry.'},{status:403});
 let messages:UIMessage[];
 try{
  const reader=request.body?.getReader();if(!reader)throw Error();let bytes=0;const chunks:Uint8Array[]=[];
  while(true){const {done,value}=await reader.read();if(done)break;bytes+=value.byteLength;if(bytes>65536){await reader.cancel();return new Response('Request too large',{status:413});}chunks.push(value);}
  const parsed=input.parse(JSON.parse(Buffer.concat(chunks).toString()));
  // Never trust client-authored tool outputs or system instructions. Reconstruct text-only history.
  messages=parsed.messages.map(m=>({id:m.id,role:m.role,parts:m.parts.flatMap(p=>{const t=z.object({type:z.literal('text'),text:z.string().max(12000)}).safeParse(p);return t.success?[t.data]:[];})}));
  if(messages.at(-1)?.role!=='user'||!messages.at(-1)?.parts.length)throw Error();
 }catch{return Response.json({error:'Invalid chat request.'},{status:400});}
 if(!budgetHistory([messages.at(-1)!]).length)return Response.json({error:'Please shorten your question to fit the model request budget (about 1,800 UTF-8 bytes).'}, {status:413});
 try{
  const catalog=await getCatalog();const db=getDb();const session=await currentSession(true);if(!session)throw Error('Session unavailable');
  const sessionId=session.id;
  for(const m of messages.filter(m=>m.role==='user'))await db.insert(chatMessages).values({sessionId,clientMessageId:m.id,role:m.role,parts:m.parts,content:m.parts.map(p=>p.type==='text'?p.text:'').join('')}).onConflictDoNothing();
  const stored=await db.select().from(chatMessages).where(eq(chatMessages.sessionId,sessionId)).orderBy(desc(chatMessages.createdAt),desc(chatMessages.id)).limit(16);
  const modelHistory=budgetHistory(modelTranscript(stored.reverse()));
  const started=Date.now();const assistantId=randomUUID();
  const [usageRow]=await db.insert(llmUsageLogs).values({sessionId,modelId,finishReason:'in-progress'}).returning({id:llmUsageLogs.id});
  const log=onceLog<Partial<typeof llmUsageLogs.$inferInsert>>(async values=>{try{await db.update(llmUsageLogs).set(values).where(eq(llmUsageLogs.id,usageRow.id));}catch{console.error('[chat] Usage persistence failed');throw Error('Usage persistence failed');}});
  const question=messages.at(-1)!.parts.flatMap(p=>p.type==='text'?[p.text]:[]).join(' ');
  const prior=stored.filter(m=>m.clientMessageId!==messages.at(-1)!.id);
  const contact=contactRequest(question,prior,catalog);
  const conversion=contact===null?conversionRequest(question):null;
  const grounded=contact===null&&!conversion?catalogResponse(question,prior.filter(m=>m.role==='user').map(m=>m.content??''),catalog):null;
  if(contact!==null||conversion||grounded){
   const parts:UIMessage['parts']=contact!==null?[{type:'tool-offerHumanContact',toolCallId:randomUUID(),state:'output-available',input:{reason:contact},output:{question:contact,url:catalog.contact.url,note:'Review this form before submitting. Opening it saves no callback request.'}}]:grounded??[{type:'text',text:await conversionAnswer(conversion!)}];
   const [saved]=await db.insert(chatMessages).values({sessionId,clientMessageId:assistantId,role:'assistant',parts}).returning({id:chatMessages.id});
   await log({messageId:saved.id,finishReason:'server-response',promptTokens:0,completionTokens:0,cachedTokens:0,totalTokens:0,estimatedCostUsd:'0',latencyMs:Date.now()-started,toolsInvoked:parts.flatMap(p=>p.type.startsWith('tool-')?[p.type.slice(5)]:[])});
   return cachedStream(parts,assistantId,'BYPASS');
  }
  const cacheKey=answerCacheKey(question,stored.length,catalog,modelId);
  const hit=cacheKey?publicAnswers.get(cacheKey):undefined;
  if(hit){const parts=hit.map(p=>('toolCallId' in p?{...p,toolCallId:randomUUID()}:p));const [saved]=await db.insert(chatMessages).values({sessionId,clientMessageId:assistantId,role:'assistant',parts}).returning({id:chatMessages.id});await log({messageId:saved.id,finishReason:'cache-hit',promptTokens:0,completionTokens:0,cachedTokens:0,totalTokens:0,estimatedCostUsd:'0',latencyMs:Date.now()-started,toolsInvoked:parts.flatMap(p=>p.type.startsWith('tool-')?[p.type.slice(5)]:[])});return cachedStream(parts,assistantId);}
  let completed=false;
  const priceScope=priceRequest(question,catalog,stored.filter(m=>m.role==='user'&&m.clientMessageId!==messages.at(-1)!.id).map(m=>m.content??''));
  const tools=createTools(catalog);
  if(priceScope!==null){const execute=tools.showPrices.execute!;tools.showPrices.execute=(_input,options)=>execute(priceScope,options);}
  const result=streamText({model:createGroq({apiKey:process.env.GROQ_API_KEY})(modelId),system:compactSystem(catalog,question),messages:await convertToModelMessages(modelHistory),tools,toolChoice:priceScope!==null?{type:'tool',toolName:'showPrices'}:'auto',stopWhen:stepCountIs(1),maxOutputTokens:800,maxRetries:0,abortSignal:request.signal,providerOptions:{groq:{reasoningEffort:'low',parallelToolCalls:false}},
    onFinish:async({totalUsage,finishReason,steps})=>{
      completed=finishReason!=='error'&&finishReason!=='length';
      await log({promptTokens:totalUsage.inputTokens??null,completionTokens:totalUsage.outputTokens??null,cachedTokens:totalUsage.inputTokenDetails?.cacheReadTokens??null,totalTokens:totalUsage.totalTokens??null,estimatedCostUsd:usageCost(totalUsage.inputTokens,totalUsage.outputTokens,totalUsage.inputTokenDetails?.cacheReadTokens),latencyMs:Date.now()-started,finishReason,toolsInvoked:steps.flatMap(s=>s.toolCalls.map(t=>t.toolName))});
    },onError:async({error})=>{await log({errorMessage:providerErrorMessage(error),latencyMs:Date.now()-started,finishReason:'error'});},onAbort:async({steps})=>{await log({errorMessage:'Response interrupted',latencyMs:Date.now()-started,finishReason:'aborted',toolsInvoked:steps.flatMap(s=>s.toolCalls.map(t=>t.toolName))});},
  });
  return result.toUIMessageStreamResponse({headers:{'X-Answer-Cache':cacheKey?'MISS':'BYPASS'},originalMessages:messages,generateMessageId:()=>assistantId,onError:providerErrorMessage,onFinish:async({responseMessage,isAborted})=>{const reusable=responseMessage.parts.filter(p=>p.type!=='reasoning');if(cacheKey&&completed&&!isAborted&&cacheableParts(reusable))publicAnswers.set(cacheKey,reusable);const parts=isAborted?[...responseMessage.parts,{type:'text' as const,text:'[Response interrupted. You can retry.]'}]:responseMessage.parts;const [saved]=await db.insert(chatMessages).values({sessionId,clientMessageId:responseMessage.id,role:'assistant',parts}).onConflictDoUpdate({target:[chatMessages.sessionId,chatMessages.clientMessageId],set:{parts}}).returning({id:chatMessages.id});await db.update(llmUsageLogs).set({messageId:saved.id}).where(eq(llmUsageLogs.id,usageRow.id));}});
 }catch{return Response.json({error:'Chat is temporarily unavailable. Check server configuration and retry.'},{status:503});}
}
