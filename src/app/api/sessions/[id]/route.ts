import { and,asc,eq } from 'drizzle-orm';
import { currentSession } from '@/lib/session';
import { getDb } from '@/db';
import { chatMessages,bookings } from '@/db/schema';
import { isAllowedChatOrigin } from '@/lib/ai/origin';
const headers={'Cache-Control':'private, no-store','Vary':'Cookie'};
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}){
 try{const id=(await params).id,session=await currentSession(id==='current');if(!session||(id!=='current'&&id!==session.id))return Response.json({error:'Session unavailable.'},{status:404,headers});
 const rows=await getDb().select().from(chatMessages).where(eq(chatMessages.sessionId,session.id)).orderBy(asc(chatMessages.createdAt),asc(chatMessages.id));
 const saved=await getDb().select({id:bookings.id,key:bookings.idempotencyKey,packageTitle:bookings.packageTitle,destination:bookings.destination,priceDisplay:bookings.priceDisplay,jumpDate:bookings.jumpDate,jumpersCount:bookings.jumpersCount,status:bookings.status}).from(bookings).where(eq(bookings.sessionId,session.id));
 return Response.json({id:session.id,messages:rows.map(m=>({id:m.clientMessageId,role:m.role,parts:m.parts.map(raw=>{const p=raw as Record<string,unknown>;const receipt=p.type==='tool-openBookingCard'?saved.find(b=>b.key==='tool:'+p.toolCallId):undefined;if(receipt){const {key: _key,...output}=receipt;void _key;return {...p,state:'output-available',output};}if(p.state==='input-streaming')return {...p,state:'output-error',errorText:'Response interrupted. Please retry.'};return p;})}))},{headers});
 }catch{return Response.json({error:'Conversation could not be restored. Retry before starting a new chat.'},{status:503,headers});}
}
export async function PATCH(request:Request,{params}:{params:Promise<{id:string}>}){
 if(!request.headers.get('origin')||!isAllowedChatOrigin(request))return new Response('Invalid origin',{status:403});
 try{const session=await currentSession();if(!session||session.id!==(await params).id)return new Response('Session unavailable',{status:404});
 const body=await request.json();if(typeof body.messageId!=='string'||typeof body.toolCallId!=='string'||body.cancelled!==true)return new Response('Invalid cancellation',{status:400});
 const db=getDb();const [m]=await db.select().from(chatMessages).where(and(eq(chatMessages.sessionId,session.id),eq(chatMessages.clientMessageId,body.messageId)));if(!m)return new Response('Message unavailable',{status:404});
 const existing=await db.select({id:bookings.id}).from(bookings).where(and(eq(bookings.sessionId,session.id),eq(bookings.idempotencyKey,'tool:'+body.toolCallId)));if(existing.length)return new Response('Already confirmed',{status:409});
 const parts=m.parts.map(raw=>{const p=raw as Record<string,unknown>;return p.type==='tool-openBookingCard'&&p.toolCallId===body.toolCallId?{...p,state:'output-available',output:{status:'cancelled'}}:p;});
 await db.update(chatMessages).set({parts}).where(eq(chatMessages.id,m.id));return Response.json({ok:true},{headers});
 }catch{return new Response('Could not save cancellation',{status:503});}
}
