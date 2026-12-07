import 'server-only';
import { getDb } from '../db';
import { destinations, packages } from '../db/schema';
import { assembleCatalog, createCatalogReader, type Catalog } from './catalog-reader';
import { TtlCache } from './cache';
const catalogCache=new TtlCache<Catalog>(30_000,2);
let inFlight:Promise<Catalog>|undefined;

export async function getCatalog({fresh=false}:{fresh?:boolean}={}): Promise<Catalog> {
  const key=process.env.DATABASE_URL?'database':'local';
  if(!fresh){const hit=catalogCache.get(key);if(hit)return hit;if(inFlight)return structuredClone(await inFlight);}
  const load=createCatalogReader(process.env.DATABASE_URL, async()=>{
    try {
      const db=getDb();
      const [ds,ps]=await Promise.all([db.select().from(destinations),db.select().from(packages)]);
      if (!ds.length || !ps.length) throw new Error('Catalog not seeded');
      // Restore canonical ordering, independent of database row order.
      const content=ds[0].catalogContent;
      return assembleCatalog(content,ds.map(d=>d.data),ps.map(p=>p.data));
    } catch {
      throw new Error('Database catalog unavailable. Check the connection and seed; no local fallback was used.');
    }
  });
  const promise=load();if(!fresh)inFlight=promise;
  try{const result=await promise;catalogCache.set(key,result);return structuredClone(result);}finally{if(inFlight===promise)inFlight=undefined;}
}
export async function getDestinations() { return (await getCatalog()).destinations; }
export async function getPackages(destinationId?:string) { return (await getCatalog()).packages.filter(p=>!destinationId||p.destinationId===destinationId); }
export async function getPackage(id:string) { return (await getCatalog({fresh:true})).packages.find(p=>p.id===id) ?? null; }
