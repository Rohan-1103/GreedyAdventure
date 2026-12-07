import { config } from 'dotenv';
import assert from 'node:assert/strict';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { destinations, packages } from '../src/db/schema';
import { assembleCatalog } from '../src/lib/catalog-reader';
import catalog from '../data/greedy-adventures.json';
config({path:'.env.local',quiet:true});config({quiet:true});
async function main(){
 if(!process.env.DATABASE_URL)throw new Error('Missing configuration');
 const db=drizzle(neon(process.env.DATABASE_URL));
 const [ds,ps]=await Promise.all([db.select().from(destinations),db.select().from(packages)]);
 assert.equal(ds.length,catalog.destinations.length);assert.equal(ps.length,catalog.packages.length);
 assert.deepEqual(assembleCatalog(ds[0].catalogContent,ds.map(d=>d.data),ps.map(p=>p.data)),catalog);
 console.log('PASS: live Neon catalog has 6 destinations, 12 packages and full canonical JSON parity. No visitor records read or changed.');
}
main().catch(()=>{console.error('Live Neon verification failed or is not configured. Follow docs/setup.md; credentials and driver details are not printed.');process.exitCode=1;});
