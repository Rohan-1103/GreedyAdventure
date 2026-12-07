import type { Catalog } from '@/lib/catalog-reader';

export function Experiences({ courses = false, catalog }: { courses?: boolean; catalog: Catalog }) {
  const items = catalog.experiences.filter(e => (e.category === 'course') === courses);
  return <section className="wrap block" id={courses ? 'learn' : 'experiences'}><p className="label">{courses ? 'Learn' : 'Experiences'}</p><h2>{courses ? 'Ready to jump on your own?' : 'Pick your first jump'}</h2><div className={`experience-grid ${courses ? 'course-grid' : ''}`}>{items.map(e => <a className="experience" href={e.sourceUrl} key={e.id}>
    <div className="experience-image"><img src={e.imageUrl} alt={e.alt || e.title} loading="lazy" />{e.duration && <span className="duration">{e.duration}</span>}</div><div className="experience-body"><h3>{e.title}</h3><ul>{e.highlights.map(h => <li key={h}>{h}</li>)}</ul><div className="experience-foot"><p>From <strong>{e.priceDisplay}</strong></p><span>{catalog.destinations.find(d => d.id === e.destinationId)?.name} ↗</span></div></div>
  </a>)}</div></section>;
}
