import { tool } from 'ai';
import { z } from 'zod';
import type { Catalog } from '../catalog-reader';
import {selectPackages,selectMedia} from './catalog-selection';

export function createTools(catalog: Catalog) {
  return {
    showPrices:tool({description:'List ALL matching native prices, without cards or truncation. Filter exact experienceIds for AFF, A License or tandem; omit filters for all.',inputSchema:z.object({destinationIds:z.array(z.string().max(100)).max(6).optional(),experienceIds:z.array(z.string().max(100)).max(6).optional()}),execute:async({destinationIds,experienceIds})=>({prices:catalog.packages.filter(p=>(!destinationIds?.length||destinationIds.includes(p.destinationId))&&(!experienceIds||experienceIds.includes(p.experienceId))).map(p=>({id:p.id,title:p.title,priceAmount:p.priceAmount,priceDisplay:p.priceDisplay,currency:p.currency,sourceUrl:p.sourceUrl,destination:catalog.destinations.find(d=>d.id===p.destinationId)?.name??p.destinationId,experienceTitle:catalog.experiences.find(e=>e.id===p.experienceId)?.title??p.title})),note:'All matching verified prices, per person in original currencies. Availability is unverified.'+catalog.destinations.filter(d=>(!destinationIds?.length||destinationIds.includes(d.id))&&!catalog.packages.some(p=>p.destinationId===d.id)).map(d=>` No verified package prices for ${d.name}.`).join('')})}),
    showPackages:tool({description:'Verified detail cards. cheapest selects one tandem option per destination, without FX ranking.',inputSchema:z.object({destinationId:z.string().max(100).optional(),destinationIds:z.array(z.string().max(100)).max(6).optional(),packageId:z.string().max(200).optional(),experienceId:z.string().max(100).optional(),cheapest:z.boolean().optional()}),execute:async input=>selectPackages(catalog,input)}),
    showMedia:tool({description:'Verified media. packageId is a package variant; experienceId is an experience. Use destinationIds for multiple places.',inputSchema:z.object({destinationId:z.string().max(100).optional(),destinationIds:z.array(z.string().max(100)).max(6).optional(),packageId:z.string().max(200).optional(),experienceId:z.string().max(100).optional(),type:z.enum(['image','video','all']).default('all')}),execute:async input=>selectMedia(catalog,input)}),
    openBookingCard:tool({description:'Open the booking review card for an exact verified package ID. The visitor selects date and explicitly confirms; this tool never writes bookings.',inputSchema:z.object({packageId:z.string().min(1).max(200)})}),
    offerHumanContact:tool({description:'Open a reviewable contact form. Never saves a lead.',inputSchema:z.object({reason:z.string().optional()}),execute:async({reason})=>({question:reason?.trim().slice(0,500)||'Please help with my question.',url:catalog.contact.url,note:'Submit the contact form to request a callback. Displaying it saves nothing.'})}),
  };
}

