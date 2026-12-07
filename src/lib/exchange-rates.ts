import {z} from 'zod';
import {TtlCache} from './cache';

export const displayCurrencies=['INR','USD','AED','THB','NPR','GBP','EUR','CAD','AUD','SGD'] as const;
export type DisplayCurrency=typeof displayCurrencies[number];
export type ExchangeRates={currency:DisplayCurrency;rates:Record<string,{rate:number;date:string}>};
const cache=new TtlCache<ExchangeRates>(5*60_000,20);
const pending=new Map<string,Promise<ExchangeRates>>();
const row=z.object({base:z.string(),quote:z.string(),rate:z.number().positive().finite(),date:z.string().regex(/^\d{4}-\d{2}-\d{2}$/)});
export function parseRates(data:unknown,currency:DisplayCurrency,now=Date.now()):ExchangeRates {
 const rows=z.array(row).parse(data);const rates:ExchangeRates['rates']={};
 for(const native of ['INR','USD','AED','THB']){
  if(native===currency)continue;
  const match=rows.find(r=>r.base.toUpperCase()===currency&&r.quote.toUpperCase()===native);
  const age=match?now-Date.parse(match.date+'T00:00:00Z'):Infinity;
  if(!match||!Number.isFinite(age)||age< -86400000||age>7*86400000)throw Error('Missing or stale reference rate');
  // API base is the visitor currency: divide native amount by native units per base.
  rates[native]={rate:1/match.rate,date:match.date};
 }
 return {currency,rates};
}
export async function getExchangeRates(currency:DisplayCurrency):Promise<ExchangeRates>{
 const hit=cache.get(currency);if(hit)return hit;
 const existing=pending.get(currency);if(existing)return existing;
 const load=(async()=>{const quotes=['INR','USD','AED','THB'].filter(c=>c!==currency).join(',');
  const response=await fetch(`https://api.frankfurter.dev/v2/rates?base=${currency}&quotes=${quotes}`,{signal:AbortSignal.timeout(5000),cache:'no-store'});
  if(!response.ok)throw Error('Reference rate service unavailable');
  const result=parseRates(await response.json(),currency);cache.set(currency,result);return result;
 })();pending.set(currency,load);
 try{return await load;}finally{pending.delete(currency);}
}
