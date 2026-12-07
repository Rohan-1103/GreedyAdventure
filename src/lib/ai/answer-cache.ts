import { createHash } from 'node:crypto';
import type { UIMessage } from 'ai';
import type { Catalog } from '../catalog-reader';
import { TtlCache } from '../cache';
import { SYSTEM_PROMPT } from './system-prompt';
export const publicAnswers=new TtlCache<UIMessage['parts']>(5*60_000,100);
const normalize=(s:string)=>s.trim().toLowerCase().replace(/[?.!]$/,'').replace(/\s+/g,' ');
/** Only exact public first-turn questions qualify. No arbitrary user text is shared. */
export function answerCacheKey(question:string,historyCount:number,catalog:Catalog,modelId:string){
 if(historyCount!==1)return null;
 const allowed=new Set(['show skydiving photos and videos','show skydiving photos','show skydiving videos','what is an aff course','show packages','show tandem packages','prices','show all prices','prices of all','what are the prices']);
 for(const d of catalog.destinations){for(const name of [d.id,d.name.toLowerCase()]){allowed.add(`show ${name} packages`);allowed.add(`show ${name} tandem packages`);allowed.add(`show ${name} photos and videos`);}}
 const q=normalize(question);if(!allowed.has(q))return null;
 // Catalog, grounding rules, model and tool contract changes invalidate previous entries.
 return createHash('sha256').update(JSON.stringify({q,catalog,modelId,prompt:SYSTEM_PROMPT,contract:2})).digest('hex');
}
export function cacheableParts(parts:UIMessage['parts']){
 return parts.length>0&&parts.every(p=>p.type==='text'||p.type==='step-start'||((p.type==='tool-showPackages'||p.type==='tool-showMedia'||p.type==='tool-showPrices')&&'state' in p&&p.state==='output-available'));
}
