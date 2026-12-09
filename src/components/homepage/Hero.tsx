import type { Catalog } from '@/lib/catalog-reader';
import {Navigation} from './Navigation';

export function Hero({ catalog }: { catalog: Catalog }) {
  return <section className="hero">
    <img className="hero-bg" src={catalog.hero.imageUrl} alt={catalog.hero.alt} fetchPriority="high" />
    <div className="hero-shade" />
    <Navigation logoUrl={catalog.logoUrl}/>
    <div className="hero-content"><h1>{catalog.hero.title}</h1><p>{catalog.hero.subtitle}</p><div className="hero-btns"><a className="btn btn-white" href="#destinations">Destinations</a><a className="btn btn-dark" href="#learn">Learn</a></div></div>
    <a className="hero-scroll" href="#destinations" aria-label="Scroll to destinations">↓</a>
  </section>;
}
