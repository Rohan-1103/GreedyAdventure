import { and,eq } from 'drizzle-orm';
import { currentSession } from '@/lib/session';
import { getDb } from '@/db';
import { bookings,callbackRequests } from '@/db/schema';
export async function GET(request:Request){
 const headers={'Cache-Control':'private, no-store','Vary':'Cookie'};
 try{const session=await currentSession();if(!session)return Response.json({error:'Session unavailable.'},{status:401,headers});const key=new URL(request.url).searchParams.get('key');if(!key||key.length>200)return new Response('Invalid key',{status:400});const db=getDb();
 const [booking]=await db.select({id:bookings.id,packageTitle:bookings.packageTitle,destination:bookings.destination,priceDisplay:bookings.priceDisplay,jumpDate:bookings.jumpDate,jumpersCount:bookings.jumpersCount,status:bookings.status}).from(bookings).where(and(eq(bookings.sessionId,session.id),eq(bookings.idempotencyKey,key)));
 const [callback]=await db.select({id:callbackRequests.id,status:callbackRequests.status}).from(callbackRequests).where(and(eq(callbackRequests.sessionId,session.id),eq(callbackRequests.idempotencyKey,key)));
 return Response.json({booking:booking??null,callback:callback??null},{headers});
 }catch{return Response.json({error:'Could not reconcile saved requests. Please retry.'},{status:503,headers});}
}
