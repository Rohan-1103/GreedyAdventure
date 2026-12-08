'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {getCountries,getCountryCallingCode,parsePhoneNumberFromString,type CountryCode} from 'libphonenumber-js/min';
import {internationalPhone} from '@/lib/phone';
import {useCurrency} from './CurrencyPreference';

const names=new Intl.DisplayNames(['en'],{type:'region'});
const countries=getCountries().map(code=>({code,name:names.of(code)??code})).sort((a,b)=>a.name.localeCompare(b.name));
const defaults:Record<string,CountryCode>={India:'IN','United States':'US','United Arab Emirates':'AE',Thailand:'TH',Nepal:'NP','United Kingdom':'GB',Canada:'CA',Australia:'AU',Singapore:'SG'};
export function InternationalPhoneInput(){
 const {preference}=useCurrency();const [country,setCountry]=useState<CountryCode>(defaults[preference?.country??'']??'IN');
 const [number,setNumber]=useState('');const id=useId();const input=useRef<HTMLInputElement>(null);
 const normalized=internationalPhone(number,country);
 useEffect(()=>{input.current?.setCustomValidity(number&&!normalized?'Enter a valid phone number for the selected country.':'');},[number,normalized]);
 return <div className="international-phone"><label htmlFor={id}>Phone / WhatsApp</label><div className="international-phone-row"><select aria-label="Phone country code" value={country} onChange={e=>{setCountry(e.target.value as CountryCode);if(number.startsWith('+'))setNumber(parsePhoneNumberFromString(number)?.nationalNumber??'');}}>{countries.map(c=><option key={c.code} value={c.code}>{c.name} (+{getCountryCallingCode(c.code)})</option>)}</select><input id={id} ref={input} type="tel" inputMode="tel" autoComplete="tel-national" value={number} maxLength={30} placeholder="Mobile number" required aria-describedby={id+'-help'} onChange={e=>{const value=e.target.value;setNumber(value);if(value.startsWith('+')){const parsed=parsePhoneNumberFromString(value);if(parsed?.country)setCountry(parsed.country);}}}/></div><input type="hidden" name="customerPhone" value={normalized??''}/><small id={id+'-help'}>{normalized?`International number: ${normalized}`:`Country code +${getCountryCallingCode(country)}. Enter your number or paste a full international number.`}</small></div>;
}
