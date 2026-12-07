import type {Catalog} from '@/lib/catalog-reader';
import {ConvertedPrice} from './CurrencyPreference';
export type PriceRow=Pick<Catalog['packages'][number],'id'|'title'|'priceAmount'|'priceDisplay'|'currency'|'sourceUrl'>&{destination:string;experienceTitle:string};
export function PriceList({prices}:{prices:PriceRow[]}){
 return <section className="chat-price-list" aria-label="Verified package prices"><h3>Verified prices · per person</h3>{prices.length===0&&<p>No verified prices match that selection.</p>}{prices.map(p=><div className="chat-price-row" key={p.id}><a href={p.sourceUrl} target="_blank" rel="noreferrer">{p.destination} · {p.experienceTitle}<span>{p.title}</span></a><div><strong>{p.priceDisplay} <small>{p.currency}</small></strong><ConvertedPrice amount={p.priceAmount} currency={p.currency}/></div></div>)}</section>;
}
