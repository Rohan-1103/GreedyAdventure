import type {Catalog} from '../catalog-reader';
/** Keep broad price questions from inheriting a single destination from chat history. */
export function priceRequest(question:string,catalog:Catalog):string[]|null {
 const q=question.toLowerCase();
 if(!/\b(prices?|costs?|rates?)\b|how much/.test(q)||/\b(book|reserve|photos?|videos?|inclusions?|include)\b/.test(q))return null;
 if(/\b(all|every|anywhere|each)\b/.test(q))return [];
 const aliases:Record<string,string[]>={pattaya:['thailand'],nepal:['pokhara'],dubai:['uae','emirates'],'mount-abu':['india','abu']};
 return catalog.destinations.filter(d=>[d.id.replaceAll('-',' '),d.name.toLowerCase(),...(aliases[d.id]??[])].some(name=>q.includes(name))).map(d=>d.id);
}
