'use client';
import { useState } from 'react';
export interface MediaView {type:'image'|'video';url:string;alt:string;poster?:string|null;sourceUrl:string}
export function MediaCard({item}:{item:MediaView}){
 const [failed,setFailed]=useState(false);
 const valid=item.url.startsWith('/images/')||['greedyadventures.com','v2studio.greedyadventures.com','images.unsplash.com'].includes((()=>{try{return new URL(item.url).hostname;}catch{return '';}})());
 return <figure className="chat-media">{!valid||failed?<p>Media is unavailable. <a href={item.sourceUrl}>View the source page</a>.</p>:item.type==='video'?<video controls playsInline preload="none" poster={item.poster??undefined} onError={()=>setFailed(true)} aria-label={item.alt}><source src={item.url} type="video/mp4" /></video>:<img src={item.url} alt={item.alt} loading="lazy" onError={()=>setFailed(true)} />}<figcaption>{item.alt}</figcaption></figure>;
}
