import Link from 'next/link';
import type { Catalog } from '@/lib/catalog-reader';

export function Footer({ catalog }: { catalog: Catalog }) {
  return <><section className="finale" id="contact"><div className="wrap finale-inner"><div><h2>Nervous?<br />Good.<br />Ask away.</h2><p>Questions about your first jump?<br />Talk to the Greedy Adventures team.</p><a className="btn btn-dark" href={catalog.contact.url}>Request a call back ↗</a><p className="source-note">Opens the original website. This preview does not collect contact details.</p></div><img src={catalog.finale.imageUrl} alt="" loading="lazy" /></div></section>
  <footer className="wrap footer"><div className="footer-grid"><Link href="/" className="footer-brand"><img src={catalog.logoUrl} alt="Greedy Adventures" width="110" height="51" /></Link><div><h3>Destinations</h3>{catalog.destinations.map(d => <a href={d.sourceUrl} key={d.id}>{d.name}</a>)}</div><div><h3>Company</h3><a href="#blog">Blog</a><a href={catalog.contact.url}>Contact us</a></div><div><h3>Help</h3><a href="https://greedyadventures.com/cancellations">Cancellations</a><a href="https://greedyadventures.com/privacy">Privacy</a><a href="https://greedyadventures.com/terms">Terms</a></div></div><div className="footer-bottom"><p>© 2026 Greedy Adventures</p><p>Homepage recreation · SPEC 01–03</p></div></footer></>;
}

