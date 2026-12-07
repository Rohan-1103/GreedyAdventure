'use client';
import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import type {DisplayCurrency,ExchangeRates} from '@/lib/exchange-rates';

const currencies=['INR','USD','AED','THB','NPR','GBP','EUR','CAD','AUD','SGD'] as const;
const countries=[['India','INR'],['United States','USD'],['United Arab Emirates','AED'],['Thailand','THB'],['Nepal','NPR'],['United Kingdom','GBP'],['Euro area','EUR'],['Canada','CAD'],['Australia','AUD'],['Singapore','SGD'],['Other','USD']];
type Preference={country:string;currency:DisplayCurrency|null};
type Value={ready:boolean;preference:Preference|null;rates:ExchangeRates|null;error:string;choose:(p:Preference)=>void;change:()=>void};
const Context=createContext<Value>({ready:false,preference:null,rates:null,error:'',choose:()=>{},change:()=>{}});
export const useCurrency=()=>useContext(Context);
export function CurrencyProvider({children}:{children:ReactNode}){
 const [ready,setReady]=useState(false);const [preference,setPreference]=useState<Preference|null>(null);
 const [rates,setRates]=useState<ExchangeRates|null>(null);const [error,setError]=useState('');
 useEffect(()=>{let active=true;void Promise.resolve().then(()=>{try{const p=JSON.parse(localStorage.getItem('ga_currency_preference')||'null');if(p&&typeof p.country==='string'&&(p.currency===null||currencies.includes(p.currency))&&active)setPreference(p);}catch{}if(active)setReady(true);});return()=>{active=false;};},[]);
 useEffect(()=>{const currency=preference?.currency;if(!currency)return;const controller=new AbortController();
  void fetch('/api/exchange-rates?currency='+currency,{signal:controller.signal}).then(async r=>{if(!r.ok)throw Error();const data=await r.json() as ExchangeRates;if(data.currency!==currency)throw Error();setRates(data);setError('');}).catch(()=>{if(!controller.signal.aborted){setRates(null);setError('Currency estimates unavailable. Original prices are shown.');}});
  return()=>controller.abort();
 },[preference?.currency]);
 const choose=(p:Preference)=>{setPreference(p);setRates(null);setError('');try{localStorage.setItem('ga_currency_preference',JSON.stringify(p));}catch{}};
 return <Context.Provider value={{ready,preference,rates:rates?.currency===preference?.currency?rates:null,error,choose,change:()=>{setPreference(null);setRates(null);setError('');try{localStorage.removeItem('ga_currency_preference');}catch{}}}}>{children}</Context.Provider>;
}
export function CurrencyQuestion(){
 const {ready,preference,choose,change,error}=useCurrency();const [country,setCountry]=useState('');const [currency,setCurrency]=useState<DisplayCurrency>('INR');
 if(!ready)return null;
 if(preference)return <div className="chat-currency-summary"><span>{preference.currency?`Estimates in ${preference.currency}`:'Original currencies'}{error&&<small role="status">{error}</small>}</span><button onClick={change}>Change currency</button></div>;
 return <form className="chat-currency-question" onSubmit={e=>{e.preventDefault();if(country)choose({country,currency});}}><h3>Where are you visiting from?</h3><p>Choose your location and display currency for price estimates. Original prices always stay visible.</p><div className="chat-currency-fields"><label>Country or region<select required value={country} onChange={e=>{setCountry(e.target.value);setCurrency(countries.find(c=>c[0]===e.target.value)![1] as DisplayCurrency);}}><option value="">Choose location</option>{countries.map(([name])=><option key={name}>{name}</option>)}</select></label><label>Display currency<select value={currency} onChange={e=>setCurrency(e.target.value as DisplayCurrency)}>{currencies.map(c=><option key={c}>{c}</option>)}</select></label></div><div className="chat-currency-actions"><button type="submit" disabled={!country}>Continue</button><button type="button" onClick={()=>choose({country:'',currency:null})}>Use original currencies</button></div><small>Your choice stays in this browser. No precise location is requested.</small></form>;
}
export function ConvertedPrice({amount,currency}:{amount:number;currency:string}){
 const {preference,rates,error}=useCurrency();const target=preference?.currency;if(!target||target===currency)return null;
 const rate=rates?.rates[currency];if(!rate)return <span className="chat-converted">{error?'Estimate unavailable':`Loading ${target} estimate…`}</span>;
 return <span className="chat-converted">≈ {new Intl.NumberFormat('en',{style:'currency',currency:target,maximumFractionDigits:0}).format(amount*rate.rate)} {target}<small>Estimate · <a href="https://frankfurter.dev/" target="_blank" rel="noreferrer">Frankfurter</a> reference rate {rate.date}. Charged in {currency}; bank fees may differ.</small></span>;
}
