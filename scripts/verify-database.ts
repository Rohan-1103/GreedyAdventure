import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { drizzle } from 'drizzle-orm/pglite';
import { sql } from 'drizzle-orm';
import { catalogSeedStatements } from '../src/db/catalog-seed';
import { assembleCatalog, createCatalogReader } from '../src/lib/catalog-reader';
import * as schema from '../src/db/schema';
import catalog from '../data/greedy-adventures.json';

async function main(){
 const engine=new PGlite();const db=drizzle(engine,{schema});
 for(const file of (await readdir('drizzle')).filter(f=>f.endsWith('.sql')).sort())await engine.exec(await readFile('drizzle/'+file,'utf8'));
 const seed=async()=>{await db.transaction(async tx=>{for(const statement of catalogSeedStatements())await tx.execute(statement);});};
 await seed();
 const [session]=await db.insert(schema.chatSessions).values({}).returning();
 await db.insert(schema.bookings).values({sessionId:session.id,packageId:catalog.packages[0].id,packageTitle:'Test confirmation',destination:'Pattaya',priceDisplay:catalog.packages[0].priceDisplay!,jumpDate:'2027-01-01',jumpersCount:1,customerName:'Test visitor',customerPhone:'test-only',status:'confirmed',confirmedAt:new Date(),idempotencyKey:'test-confirmation'});
 await seed();
 const ds=await db.select().from(schema.destinations);const ps=await db.select().from(schema.packages);
 assert.equal(ds.length,6);assert.equal(ps.length,12);assert.equal((await db.select().from(schema.bookings)).length,1,'Reseeding must preserve user records');
 const databaseCatalog=assembleCatalog(ds[0].catalogContent,ds.reverse().map(d=>d.data),ps.reverse().map(p=>p.data));
 assert.deepEqual(databaseCatalog,catalog,'DB catalog must match canonical JSON including metadata and ordering');
 assert.deepEqual(await createCatalogReader(undefined,async()=>{throw new Error('Must not query DB');})(),catalog);
 assert.deepEqual(await createCatalogReader('configured',async()=>databaseCatalog)(),catalog);
 await assert.rejects(createCatalogReader('configured',async()=>{throw new Error('Database unavailable');}),/Database unavailable/);
 await assert.rejects(db.execute(sql`insert into packages (id,destination_slug,title,category,price_amount,currency,price_display,inclusions,source_url,verified_at,data) values ('invalid','missing','Test','tandem',1,'THB','1','[]','test','2026-12-07','{}')`));
 await assert.rejects(db.execute(sql`update bookings set jumpers_count=0`));
 await assert.rejects(db.execute(sql`update bookings set status='pending'`));
 await assert.rejects(db.execute(sql`insert into bookings select gen_random_uuid(),session_id,package_id,package_title,destination,price_display,jump_date,jumpers_count,customer_name,customer_phone,status,confirmed_at,idempotency_key from bookings`));
 await assert.rejects(db.execute(sql`insert into chat_messages (session_id,client_message_id,role,parts) values (${session.id},'m1','invented','[]')`));
 await engine.close();
 console.log('PASS: 7-table migration, seed twice (6/12), preserved booking, full DB/JSON parity, JSON mode, explicit outage, foreign keys, statuses, positive jumpers and duplicate-confirmation protection. Local PGlite only; live Neon is not verified.');
}
main().catch(error=>{console.error(error);process.exitCode=1;});
