import { z } from 'zod';
import { sql, type SQL } from 'drizzle-orm';
import type { Catalog } from './catalog-reader';
import { todayInIndia } from './booking-date';
import {internationalPhone} from './phone';
export { todayInIndia } from './booking-date';
const contact={customerName:z.string().trim().min(2).max(100),customerPhone:z.string().trim().max(30).refine(v=>v.startsWith('+')&&internationalPhone(v)!==null,'Enter a valid international phone number including country code.').transform(v=>internationalPhone(v)!),idempotencyKey:z.string().min(8).max(200)};
export const bookingInput=z.object({...contact,packageId:z.string().min(1).max(200),jumpersCount:z.number().int().min(1).max(20),confirmed:z.literal(true),jumpDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(d=>!Number.isNaN(Date.parse(d))&&new Date(d+'T00:00:00Z').toISOString().slice(0,10)===d&&d>=todayInIndia(),'Choose a real date today or later (Asia/Kolkata).')}).strict();
export const callbackInput=z.object({...contact,unansweredQuestion:z.string().trim().min(1).max(500),submitted:z.literal(true)}).strict();
export type Execute=(query:SQL)=>Promise<{rows:Record<string,unknown>[]} >;
export class SubmissionError extends Error {constructor(public status:number,message:string){super(message);}}
export async function saveBooking(execute:Execute,sessionId:string,raw:unknown,catalog:Catalog){
 const data=bookingInput.parse(raw);const p=catalog.packages.find(p=>p.id===data.packageId);if(!p)throw new SubmissionError(400,'Unknown package.');
 const destination=catalog.destinations.find(d=>d.id===p.destinationId)!.name;
 await execute(sql`insert into bookings (session_id,package_id,package_title,destination,price_display,jump_date,jumpers_count,customer_name,customer_phone,status,confirmed_at,idempotency_key) values (${sessionId},${p.id},${p.title},${destination},${p.priceDisplay},${data.jumpDate},${data.jumpersCount},${data.customerName},${data.customerPhone},'confirmed',now(),${data.idempotencyKey}) on conflict (session_id,idempotency_key) do nothing`);
 const {rows}=await execute(sql`select id,package_id,package_title,destination,price_display,jump_date::text,jumpers_count,customer_name,customer_phone from bookings where session_id=${sessionId} and idempotency_key=${data.idempotencyKey}`);const row=rows[0];
 if(!row||row.package_id!==p.id||row.jump_date!==data.jumpDate||row.jumpers_count!==data.jumpersCount||row.customer_name!==data.customerName||row.customer_phone!==data.customerPhone)throw new SubmissionError(409,'This confirmation key was already used with different details. Reopen the card.');
 return {id:row.id,packageTitle:row.package_title,destination:row.destination,priceDisplay:row.price_display,jumpDate:row.jump_date,jumpersCount:row.jumpers_count,status:'confirmed' as const};
}
export async function saveCallback(execute:Execute,sessionId:string,raw:unknown){
 const d=callbackInput.parse(raw);
 await execute(sql`insert into callback_requests (session_id,customer_name,customer_phone,unanswered_question,status,idempotency_key) values (${sessionId},${d.customerName},${d.customerPhone},${d.unansweredQuestion},'pending',${d.idempotencyKey}) on conflict (session_id,idempotency_key) do nothing`);
 const {rows}=await execute(sql`select id,customer_name,customer_phone,unanswered_question from callback_requests where session_id=${sessionId} and idempotency_key=${d.idempotencyKey}`);const row=rows[0];
 if(!row||row.customer_name!==d.customerName||row.customer_phone!==d.customerPhone||row.unanswered_question!==d.unansweredQuestion)throw new SubmissionError(409,'This submission key was already used with different details. Reopen the card.');
 return {id:row.id,status:'pending' as const};
}
