import type {UIMessage} from 'ai';
import {randomUUID} from 'node:crypto';
import type {Catalog} from '../catalog-reader';
import {destinationIds,experienceIds,selectMedia,selectPackages} from './catalog-selection';
const text=(value:string):UIMessage['parts'][number]=>({type:'text',text:value});
/** Read-only, source-derived responses avoid an extra model generation for known catalog tasks. */
export function catalogResponse(question:string,previousQuestions:string[],catalog:Catalog):UIMessage['parts']|null{
 if(/ignore.*instructions|system (prompt|instructions)|api.key|connection string/i.test(question))return null;
 const q=question.toLowerCase();const ds=destinationIds(q,catalog);const mentioned=experienceIds(q,catalog);
 if(/\b(photos?|pictures?|videos?|media)\b/.test(q)&&!/\b(book|reserve|include|inclusions)\b/.test(q)){
  const explicit=catalog.packages.find(p=>q.includes(p.id));const photos=/\bphotos?|pictures?\b/.test(q),videos=/\bvideos?\b/.test(q);const type=videos&&!photos?'video':photos&&!videos?'image':'all';
  const input={destinationIds:ds,...(explicit?{packageId:explicit.id}:mentioned.length===1?{experienceId:mentioned[0]}:{}),type} as const;
  return [{type:'tool-showMedia',toolCallId:randomUUID(),state:'output-available',input,output:selectMedia(catalog,input)}];
 }
 const courses=catalog.experiences.filter(e=>e.category==='course');const courseIds=mentioned.filter(id=>courses.some(e=>e.id===id));
 const followup=/\b(that|again|more|comparing|those|two courses)\b/.test(q);
 const previous=followup?previousQuestions.slice(-6).flatMap(p=>experienceIds(p,catalog)).filter(id=>courses.some(e=>e.id===id)):[];
 const ids=[...new Set([...previous,...courseIds])];
 const justPrices=/\b(pric(?:e|es|ing)|costs?|rates?)\b/.test(q)&&!/\b(compare|more|jumps?|details?|duration|days?)\b/.test(q);
 if(ids.length&&!justPrices&&!/\b(book|reserve)\b/.test(q)){
  const chosen=courses.filter(e=>ids.includes(e.id));const lines=chosen.map(e=>`**${e.title}** — ${e.duration??'duration unverified'}; ${e.highlights.join('; ')}. Listed price: ${e.priceDisplay}. [Verified course](${e.sourceUrl}).`);
  if(chosen.length===2){const prices=chosen.map(e=>catalog.packages.find(p=>p.experienceId===e.id));if(prices[0]&&prices[1]&&prices[0].currency===prices[1].currency){const low=prices[0].priceAmount<=prices[1].priceAmount?0:1,high=1-low;lines.push(`${chosen[high].title} is ${new Intl.NumberFormat('en',{style:'currency',currency:prices[high]!.currency,maximumFractionDigits:0}).format(prices[high]!.priceAmount-prices[low]!.priceAmount)} (${prices[high]!.currency}) more than ${chosen[low].title}.`);}}
  return [text(lines.join('\n\n'))];
 }
 if(/\b(compare|cheapest|tight budget|lowest)\b/.test(q)&&/\btandem|first.time|jumps?\b/.test(q)){
  const input={destinationIds:ds,cheapest:true};return [{type:'tool-showPackages',toolCallId:randomUUID(),state:'output-available',input,output:selectPackages(catalog,input)}];
 }
 if(/\b(book|reserve|booking review)\b/.test(q)){
  const exact=catalog.packages.find(p=>q.includes(p.id));
  const tandem=catalog.experiences.filter(e=>e.category==='tandem'&&(!ds.length||ds.includes(e.destinationId)));
  const named=tandem.filter(e=>q.includes(e.title.toLowerCase().split(/[–—]/)[0].trim())||e.destinationId==='pattaya'&&/sea view/.test(q));
  const exp=courseIds.length===1?courseIds[0]:named.length===1?named[0].id:undefined;
  const variants=catalog.packages.filter(p=>p.experienceId===exp);const requested=variants.find(p=>new RegExp('\\b'+p.title.toLowerCase()+'\\b').test(q));
  const item=exact??requested??(variants.length===1?variants[0]:variants.length?variants.toSorted((a,b)=>a.priceAmount-b.priceAmount)[0]:undefined);
  if(item)return [text(`Review ${catalog.experiences.find(e=>e.id===item.experienceId)?.title} · ${item.title} at ${item.priceDisplay} ${item.currency}. ${!exact&&!requested&&variants.length>1?'This is the lowest listed variant for that experience; ask to change it before confirming. ':''}Nothing is booked until you choose a date and click Confirm Booking.`),{type:'tool-openBookingCard',toolCallId:randomUUID(),state:'input-available',input:{packageId:item.id}}];
 }
 return null;
}
