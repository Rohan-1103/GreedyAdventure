import assert from 'node:assert/strict';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { readFile,readdir } from 'node:fs/promises';
import { sql } from 'drizzle-orm';
import { catalogSeedStatements } from '../src/db/catalog-seed';
import { createTools } from '../src/lib/ai/tools';
import { bookingInput,saveBooking,saveCallback,todayInIndia,type Execute } from '../src/lib/submissions';
import catalog from '../data/greedy-adventures.json';
async function main(){
 const engine=new PGlite();const db=drizzle(engine);for(const f of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())await engine.exec(await readFile('drizzle/'+f,'utf8'));
 for(const q of catalogSeedStatements())await db.execute(q);
 const execute:Execute=async q=>{const r=await db.execute(q);return {rows:r.rows as Record<string,unknown>[]};};
 const session='00000000-0000-4000-8000-000000000001',other='00000000-0000-4000-8000-000000000002';await db.execute(sql`insert into chat_sessions (id) values (${session}),(${other})`);
 const tools=createTools(catalog);assert.equal(tools.openBookingCard.execute,undefined,'Booking tool must have no server execute');
 await tools.offerHumanContact.execute!({reason:'Unlisted medical rule'},{toolCallId:'test',messages:[]});
 assert.equal((await execute(sql`select count(*)::int as n from bookings`)).rows[0].n,0);assert.equal((await execute(sql`select count(*)::int as n from callback_requests`)).rows[0].n,0);
 const body={packageId:catalog.packages[0].id,jumpDate:todayInIndia(),jumpersCount:2,customerName:'Test Visitor',customerPhone:'+919999999999',idempotencyKey:'test-confirmation',confirmed:true};
 assert.ok(!bookingInput.safeParse({...body,jumpDate:'2027-02-30'}).success);assert.ok(!bookingInput.safeParse({...body,jumpDate:'2020-01-01'}).success);assert.ok(!bookingInput.safeParse({...body,confirmed:false}).success);
 await assert.rejects(saveBooking(execute,session,{...body,priceDisplay:'1'},catalog));await assert.rejects(saveBooking(execute,session,{...body,packageId:'forged'},catalog));
 assert.equal((await execute(sql`select count(*)::int as n from bookings`)).rows[0].n,0);
 const [a,b]=await Promise.all([saveBooking(execute,session,body,catalog),saveBooking(execute,session,body,catalog)]);assert.equal(a.id,b.id);assert.equal(a.priceDisplay,catalog.packages[0].priceDisplay);assert.equal((await execute(sql`select count(*)::int as n from bookings`)).rows[0].n,1);
 await assert.rejects(saveBooking(execute,session,{...body,jumpersCount:3},catalog));await saveBooking(execute,other,body,catalog);assert.equal((await execute(sql`select count(*)::int as n from bookings`)).rows[0].n,2);
 const lead={customerName:'Test Visitor',customerPhone:'+919999999999',unansweredQuestion:'Unlisted question',idempotencyKey:'test-callback',submitted:true};
 await assert.rejects(saveCallback(execute,session,{...lead,submitted:false}));const c=await saveCallback(execute,session,lead);assert.equal(c.id,(await saveCallback(execute,session,lead)).id);assert.equal((await execute(sql`select count(*)::int as n from callback_requests`)).rows[0].n,1);
 await assert.rejects(saveCallback(execute,session,{...lead,customerPhone:'invalid'}));await assert.rejects(saveBooking(async()=>{throw Error('offline');},session,body,catalog));
 await engine.close();console.log('PASS: no tool-triggered writes, explicit confirmation/submission, real/future dates, canonical price, strict payloads, concurrent idempotency, session scoping, callbacks and write failures. Isolated local database only.');
}
main().catch(e=>{console.error(e);process.exitCode=1;});
