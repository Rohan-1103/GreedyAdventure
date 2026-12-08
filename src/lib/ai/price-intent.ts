import type {Catalog} from '../catalog-reader';
import {currencyFromText} from '../currency';
/** Keep broad price questions from inheriting a single destination from chat history. */
export type PriceScope={destinationIds:string[];experienceIds?:string[]};
export function priceRequest(question:string,catalog:Catalog,previousQuestions:string[]=[]):PriceScope|null {
 const q=question.toLowerCase();
 if(!/\b(prices?|pricing|costs?|rates?)\b|how much/.test(q)||/\b(book|reserve|photos?|videos?|inclusions?|include)\b/.test(q))return null;
 const aliases:Record<string,string[]>={pattaya:['thailand'],nepal:['pokhara'],dubai:['uae','emirates'],'mount-abu':['india','abu']};
 const destinationIds=/\b(all destinations|all countries|every destination|anywhere|all prices including)\b/.test(q)?[]:catalog.destinations.filter(d=>[d.id.replaceAll('-',' '),d.name.toLowerCase(),...(aliases[d.id]??[])].some(name=>new RegExp('\\b'+name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(q))).map(d=>d.id);
 const aff=/\baff\b|accelerated free\s?fall/.test(q),license=/\ba[ -]licen[cs]e\b/.test(q),tandem=/\btandem\b/.test(q);
 const course=/\bcourses?\b/.test(q)&&!aff&&!license&&!tandem;
 const experienceIds=catalog.experiences.filter(e=>aff&&/aff/i.test(e.title)||license&&/a license/i.test(e.title)||tandem&&/tandem/i.test(e.title)||course&&/course/i.test(e.title)).map(e=>e.id);
 // A currency-only follow-up changes presentation, not the preceding package selection.
 if(!destinationIds.length&&!experienceIds.length&&currencyFromText(question)&&!/\b(all|every|anywhere|each)\b/.test(q)){
  for(const previous of previousQuestions.toReversed()){const scope=priceRequest(previous,catalog);if(scope)return scope;}
 }
 return {destinationIds,...(aff||license||tandem||course?{experienceIds}: {})};
}
