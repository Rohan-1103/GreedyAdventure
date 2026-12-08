import { tool } from 'ai';
import { z } from 'zod';
import type { Catalog } from '../catalog-reader';

export function createTools(catalog: Catalog) {
  return {
    showPrices:tool({description:'List ALL matching native prices, without cards or truncation. Filter exact experienceIds for AFF, A License or tandem; omit filters for all.',inputSchema:z.object({destinationIds:z.array(z.string().max(100)).max(6).optional(),experienceIds:z.array(z.string().max(100)).max(6).optional()}),execute:async({destinationIds,experienceIds})=>({prices:catalog.packages.filter(p=>(!destinationIds?.length||destinationIds.includes(p.destinationId))&&(!experienceIds||experienceIds.includes(p.experienceId))).map(p=>({id:p.id,title:p.title,priceAmount:p.priceAmount,priceDisplay:p.priceDisplay,currency:p.currency,sourceUrl:p.sourceUrl,destination:catalog.destinations.find(d=>d.id===p.destinationId)?.name??p.destinationId,experienceTitle:catalog.experiences.find(e=>e.id===p.experienceId)?.title??p.title})),note:'All matching verified prices, per person in original currencies. Availability is unverified.'+catalog.destinations.filter(d=>(!destinationIds?.length||destinationIds.includes(d.id))&&!catalog.packages.some(p=>p.destinationId===d.id)).map(d=>` No verified package prices for ${d.name}.`).join('')})}),
    showPackages: tool({ description:'Show verified package cards. Omit filters to browse a selection; use exact IDs from catalog.', inputSchema:z.object({destinationId:z.string().max(100).optional(),packageId:z.string().max(200).optional()}), execute:async({destinationId,packageId})=>({packages:catalog.packages.filter(p=>(!destinationId||p.destinationId===destinationId)&&(!packageId||p.id===packageId)).slice(0,4).map(p=>({...p,experienceTitle:catalog.experiences.find(e=>e.id===p.experienceId)?.title??p.title,duration:catalog.experiences.find(e=>e.id===p.experienceId)?.duration??null})),note:'Showing up to four packages. Filter by destination or package ID for other choices. Prices are native currencies; availability is not verified.'}) }),
    showMedia:tool({description:'Show verified package photos or verified playable videos inside chat.',inputSchema:z.object({destinationId:z.string().max(100).optional(),packageId:z.string().max(200).optional(),type:z.enum(['image','video','all']).default('all')}),execute:async({destinationId,packageId,type})=>{
      const ps=catalog.packages.filter(p=>(!destinationId||p.destinationId===destinationId)&&(!packageId||p.id===packageId));
      const experienceIds=new Set(ps.map(p=>p.experienceId));
      const images=type==='video'?[]:catalog.experiences.filter(e=>experienceIds.has(e.id)).map(e=>({type:'image' as const,url:e.imageUrl,alt:e.alt||e.title,sourceUrl:e.sourceUrl}));
      const countries:Record<string,string>={pattaya:'Thailand','mount-abu':'India',russia:'Russia'};
      const videos=type==='image'?[]:catalog.media.filter(m=>m.playbackVerified&&('experienceId' in m?experienceIds.has(m.experienceId ?? ""):!packageId&&(!destinationId||('country' in m&&m.country===countries[destinationId])))).map(m=>({type:'video' as const,url:m.url,poster:m.poster,alt:'title' in m?String(m.title):'Verified skydiving video',sourceUrl:m.sourceUrl}));
      return {media:[...images,...videos].slice(0,8),note:'Only verified assets are shown. If none match, no verified media is available for that selection.'};
    }}),
    openBookingCard:tool({description:'Open the booking review card for an exact verified package ID. The visitor selects date and explicitly confirms; this tool never writes bookings.',inputSchema:z.object({packageId:z.string().min(1).max(200)})}),
    offerHumanContact:tool({description:'Open a reviewable contact form. Never saves a lead.',inputSchema:z.object({reason:z.string().optional()}),execute:async({reason})=>({question:reason?.trim().slice(0,500)||'Please help with my question.',url:catalog.contact.url,note:'Submit the contact form to request a callback. Displaying it saves nothing.'})}),
  };
}

