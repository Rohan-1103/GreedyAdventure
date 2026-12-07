import type { Catalog } from '@/lib/catalog-reader';

export function Destinations({ catalog }: { catalog: Catalog }) {
  return <section className="wrap block destinations" id="destinations"><h2>Where to next?</h2><div className="places">{catalog.destinations.map(d => <a className="place" key={d.id} href={d.sourceUrl}>
    <img src={d.imageUrl} alt={d.alt} loading="lazy" /><div className="place-body"><h3>{d.name}</h3>{d.altitudeDisplay && <dl><div><dt>Altitude</dt><dd>{d.altitudeDisplay}</dd></div><div><dt>From</dt><dd>{d.startingPriceDisplay}</dd></div></dl>}</div>
  </a>)}</div><p className="source-note">Destination starting prices are published separately from individual package prices. View an experience for its package details.</p></section>;
}
