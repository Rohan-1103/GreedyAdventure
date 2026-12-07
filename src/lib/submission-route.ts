import 'server-only';
import { cookies } from 'next/headers';
import { createHash } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { ZodError } from 'zod';
import { getDb } from '@/db';
import { chatSessions } from '@/db/schema';
import { getCatalog } from './data';
import { isAllowedChatOrigin } from './ai/origin';
import { saveBooking,saveCallback,SubmissionError } from './submissions';
export async function submit(request:Request,kind:'booking'|'callback'){
 if(!request.headers.get('origin')||!isAllowedChatOrigin(request))return Response.json({error:'Invalid origin.'},{status:403});
 try{
  const token=(await cookies()).get('ga_chat')?.value;if(!token)throw new SubmissionError(401,'Open the chat and send a question before submitting.');
  const db=getDb();const [session]=await db.select({id:chatSessions.id}).from(chatSessions).where(eq(chatSessions.sessionTokenHash,createHash('sha256').update(token).digest('hex')));
  if(!session)throw new SubmissionError(401,'Your session expired. Reopen the chat.');
  const text=await request.text();if(Buffer.byteLength(text)>8192)throw new SubmissionError(413,'Submission too large.');
  let raw:unknown;try{raw=JSON.parse(text);}catch{throw new SubmissionError(400,'Invalid submission.');}
  const execute=async(q:Parameters<typeof db.execute>[0])=>{const result=await db.execute(q);return {rows:result.rows as Record<string,unknown>[]};};
  const result=kind==='booking'?await saveBooking(execute,session.id,raw,await getCatalog({fresh:true})):await saveCallback(execute,session.id,raw);
  return Response.json(result,{headers:{'Cache-Control':'no-store'}});
 }catch(e){if(e instanceof ZodError)return Response.json({error:e.issues[0]?.message??'Invalid details.'},{status:400});if(e instanceof SubmissionError)return Response.json({error:e.message},{status:e.status});return Response.json({error:'Could not save your request. Your details remain in this card; retry when the service is available.'},{status:503});}
}
