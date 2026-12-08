import {getExchangeRates,type DisplayCurrency} from '../exchange-rates';
export type ConversionRequest={amount:number;from:'AED'|'USD'|'THB'|'INR';to:DisplayCurrency};
export function conversionRequest(question:string):ConversionRequest|null{
 if(!/\b(convert|conversion|exchange|rate)\b|\bhow much\b/i.test(question))return null;
 const pair=question.match(/\b(AED|USD|THB|INR)\s*(?:to|in|into|→|->)\s*(INR|USD|AED|THB|NPR|GBP|EUR|CAD|AUD|SGD)\b/i);
 if(!pair)return null;
 const amountMatch=question.match(new RegExp('([-+]?[0-9][0-9,]*(?:\\.[0-9]+)?)\\s*'+pair[1]+'\\b','i'));
 if(amountMatch&&!/^\+?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(amountMatch[1]))return null;
 const amount=amountMatch?Number(amountMatch[1].replaceAll(',','')):1;
 return Number.isFinite(amount)&&amount>=0&&amount<=1e9?{amount,from:pair[1].toUpperCase() as ConversionRequest['from'],to:pair[2].toUpperCase() as DisplayCurrency}:null;
}
export async function conversionAnswer(input:ConversionRequest,load=getExchangeRates):Promise<string>{
 try{const rates=await load(input.to);const pair=rates.rates[input.from];if(input.from!==input.to&&!pair)throw Error();const converted=input.amount*(input.from===input.to?1:pair.rate);
  return `**${input.amount.toLocaleString('en')} ${input.from} ≈ ${new Intl.NumberFormat('en',{style:'currency',currency:input.to,maximumFractionDigits:2}).format(converted)} ${input.to}**\n\nApproximate reference conversion${pair?` dated ${pair.date}`:''}. [Exchange-rate source: Frankfurter](https://frankfurter.dev/). The original package price and currency still apply; bank rates and fees may differ.`;
 }catch{return 'Currency estimates are temporarily unavailable. Original package prices remain valid in their listed currencies. You can retry the conversion, or ask to contact Greedy Adventures for help.';}
}
