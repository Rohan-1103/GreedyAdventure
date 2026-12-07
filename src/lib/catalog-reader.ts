import catalog from '../../data/greedy-adventures.json';
export type Catalog = typeof catalog;
export type CatalogLoader = () => Promise<Catalog>;

export function assembleCatalog(content: Omit<Catalog,'destinations'|'packages'>, destinations: Catalog['destinations'], packages: Catalog['packages']): Catalog {
  const order = (ids: string[]) => new Map(ids.map((id,i)=>[id,i]));
  const ds=order(catalog.destinations.map(d=>d.id));
  const ps=order(catalog.packages.map(p=>p.id));
  return {...content,destinations:[...destinations].sort((a,b)=>(ds.get(a.id)??999)-(ds.get(b.id)??999)),packages:[...packages].sort((a,b)=>(ps.get(a.id)??999)-(ps.get(b.id)??999))};
}

export function createCatalogReader(databaseUrl: string | undefined, loadDatabase: CatalogLoader) {
  return async (): Promise<Catalog> => {
    if (!databaseUrl) return structuredClone(catalog);
    // A configured outage is an error, never a silent switch to local data.
    return loadDatabase();
  };
}
