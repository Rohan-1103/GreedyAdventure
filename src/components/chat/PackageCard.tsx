'use client';
import {InclusionList} from './InclusionList';
import { useState } from 'react';
import { BookingCard } from './BookingCard';
import type { Catalog } from '@/lib/catalog-reader';
import {ConvertedPrice} from './CurrencyPreference';
export type PackageView=Catalog['packages'][number]&{experienceTitle:string;duration:string|null};
export function PackageCard({item,confirmationKey}:{item:PackageView;confirmationKey?:string}) {
 const [booking,setBooking]=useState(false);
 return <article className="chat-package">{item.imageUrl&&<img src={item.imageUrl} alt={item.experienceTitle} loading="lazy" />}<div><h3>{item.experienceTitle} · {item.title}</h3><p>{item.duration} {item.altitudeFt?` · ${item.altitudeFt.toLocaleString()} ft`:''}</p><strong>{item.priceDisplay} <small>{item.currency} / person</small></strong><ConvertedPrice amount={item.priceAmount} currency={item.currency}/><InclusionList items={item.inclusions}/><div className="chat-package-actions"><a href={item.sourceUrl} target="_blank" rel="noreferrer">View verified package ↗</a><button type="button" onClick={()=>setBooking(true)}>Book Now</button></div>{booking&&<BookingCard packageId={item.id} initialPackage={item} confirmationKey={confirmationKey}/>}</div></article>;
}
