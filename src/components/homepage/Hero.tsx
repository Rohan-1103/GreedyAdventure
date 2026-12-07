import type { Catalog } from '@/lib/catalog-reader';
import Link from 'next/link';

export function Hero({ catalog }: { catalog: Catalog }) {
  return <section className="hero">
    <img className="hero-bg" src={catalog.hero.imageUrl} alt={catalog.hero.alt} fetchPriority="high" />
    <div className="hero-shade" />
    <header className="nav">
      <Link className="brand" href="/" aria-label="Greedy Adventures home"><img src={catalog.logoUrl} alt="Greedy Adventures" width="78" height="36" /></Link>
      <nav aria-label="Primary"><a href="#destinations">Destinations</a><a href="#learn">Learn</a><a href="#blog">Blog</a></nav>
      <a className="btn btn-white contact" href="#contact">Contact us <span aria-hidden="true">↗</span></a>
    </header>
    <div className="hero-content"><h1>{catalog.hero.title}</h1><p>{catalog.hero.subtitle}</p><div className="hero-btns"><a className="btn btn-white" href="#destinations">Destinations</a><a className="btn btn-dark" href="#learn">Learn</a></div></div>
    <a className="hero-scroll" href="#destinations" aria-label="Scroll to destinations">↓</a>
  </section>;
}
