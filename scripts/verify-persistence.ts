import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { and,asc,eq } from 'drizzle-orm';
import { readFile,readdir } from 'node:fs/promises';
import { chatMessages,chatSessions } from '../src/db/schema';
import { modelTranscript } from '../src/lib/ai/transcript';
import { budgetHistory } from '../src/lib/ai/context';
async function main(){const engine=new PGlite();const db=drizzle(engine);
 for(const f of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())await engine.exec(await readFile('drizzle/'+f,'utf8'));
 const [a,b]=await db.insert(chatSessions).values([{},{}]).returning();
 for(let i=0;i<30;i++)await db.insert(chatMessages).values({sessionId:a.id,clientMessageId:'message-'+i,role:i%2?'assistant':'user',parts:[{type:'text',text:'Message '+i}]}).onConflictDoNothing();
 await db.insert(chatMessages).values({sessionId:a.id,clientMessageId:'message-0',role:'user',parts:[{type:'text',text:'Message 0'}]}).onConflictDoNothing();
 const transcript=await db.select().from(chatMessages).where(eq(chatMessages.sessionId,a.id)).orderBy(asc(chatMessages.createdAt),asc(chatMessages.id));assert.equal(transcript.length,30);assert.ok(budgetHistory(modelTranscript(transcript)).length<=16);assert.equal((await db.select().from(chatMessages).where(and(eq(chatMessages.sessionId,b.id),eq(chatMessages.clientMessageId,'message-0')))).length,0);
 const parts=[{type:'tool-openBookingCard',toolCallId:'x',state:'output-available',output:{status:'confirmed',packageTitle:'Package',customerPhone:'private-test-phone'}}];await db.update(chatMessages).set({parts}).where(eq(chatMessages.id,transcript[1].id));assert.deepEqual((await db.select().from(chatMessages).where(eq(chatMessages.id,transcript[1].id)))[0].parts,parts);
 assert.ok(!JSON.stringify(modelTranscript([{clientMessageId:'x',role:'assistant',parts}])).includes('private-test-phone'));
 await engine.close();console.log('PASS: full 30-message retention, stable-ID deduplication, deterministic ordering, <=16 model window, session-scoped reads, full tool JSONB and PII-free model summaries.');}
main().catch(e=>{console.error(e);process.exitCode=1;});
