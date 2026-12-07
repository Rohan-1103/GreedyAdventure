import 'server-only';
import { cookies } from 'next/headers';
import { createHash,randomBytes } from 'node:crypto';
import { eq } from 'drizzle-orm';
import { getDb } from '@/db';
import { chatSessions } from '@/db/schema';
export async function currentSession(create=false){
 const db=getDb(),jar=await cookies();let token=jar.get('ga_chat')?.value;
 let session=token?(await db.select().from(chatSessions).where(eq(chatSessions.sessionTokenHash,createHash('sha256').update(token).digest('hex'))))[0]:undefined;
 if(!session&&create){token=randomBytes(32).toString('hex');[session]=await db.insert(chatSessions).values({sessionTokenHash:createHash('sha256').update(token).digest('hex')}).returning();jar.set('ga_chat',token,{httpOnly:true,sameSite:'strict',secure:process.env.NODE_ENV==='production',path:'/',maxAge:86400});}
 if(session)await db.update(chatSessions).set({lastActiveAt:new Date()}).where(eq(chatSessions.id,session.id));
 return session;
}
