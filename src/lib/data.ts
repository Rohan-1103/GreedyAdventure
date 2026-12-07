import 'server-only';
import { getDb } from '../db';
import { destinations, packages } from '../db/schema';
import { assembleCatalog, createCatalogReader, type Catalog } from './catalog-reader';

export async function getCatalog(): Promise<Catalog> {
  return createCatalogReader(process.env.DATABASE_URL, async()=>{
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
  })();
}
export async function getDestinations() { return (await getCatalog()).destinations; }
export async function getPackages(destinationId?:string) { return (await getCatalog()).packages.filter(p=>!destinationId||p.destinationId===destinationId); }
export async function getPackage(id:string) { return (await getPackages()).find(p=>p.id===id) ?? null; }
