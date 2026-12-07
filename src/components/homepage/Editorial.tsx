import type { Catalog } from '@/lib/catalog-reader';

export function ValueProps({ catalog }: { catalog: Catalog }) {
  const icons = ['✓', '▦', '◇', '↻'];
  return <section className="wrap block"><h2>Why Greedy Adventures</h2><ul className="why-grid">{catalog.valueProps.map((v,i) => <li key={v.title}><span className="why-icon" aria-hidden="true">{icons[i]}</span><h3>{v.title}</h3><p>{v.description}</p></li>)}</ul></section>;
}

export function Memories({ catalog }: { catalog: Catalog }) {
  const reels = catalog.media.filter(m => 'caption' in m).slice(0,5);
  return <section className="wrap block"><p className="label">Memories</p><h2>From the plane door</h2><div className="memories">{reels.map(m => <figure key={m.url}><video controls preload="none" playsInline poster={m.poster || undefined} aria-label={'caption' in m ? String(m.caption) : 'Skydiving video'}><source src={m.url} type="video/mp4" />Your browser cannot play this video. <a href={m.url}>Open video</a></video><figcaption><span>{'country' in m ? String(m.country) : ''}</span><h3>{'title' in m ? String(m.title) : ''}</h3><p>{'caption' in m ? String(m.caption) : ''}</p></figcaption></figure>)}</div></section>;
}

export function Blog({ catalog }: { catalog: Catalog }) {
  return <section className="wrap block" id="blog"><p className="label">From the blog</p><h2>Read before you jump</h2><div className="stories">{catalog.guides.map(g => <a href={g.sourceUrl} key={g.sourceUrl}><img src={g.imageUrl} alt={g.alt} loading="lazy" /><h3>{g.title}</h3><span className="read-link">Read guide ↗</span></a>)}</div></section>;
}
