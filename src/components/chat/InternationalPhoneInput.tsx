'use client';
import {useEffect,useId,useRef,useState} from 'react';
import {getCountries,getCountryCallingCode,parsePhoneNumberFromString,type CountryCode} from 'libphonenumber-js/max';
import {internationalPhone,phoneLengthError} from '@/lib/phone';
import {useCurrency} from './CurrencyPreference';

const names=new Intl.DisplayNames(['en'],{type:'region'});
const countries=getCountries().map(code=>({code,name:names.of(code)??code})).sort((a,b)=>a.name.localeCompare(b.name));
const defaults:Record<string,CountryCode>={India:'IN','United States':'US','United Arab Emirates':'AE',Thailand:'TH',Nepal:'NP','United Kingdom':'GB',Canada:'CA',Australia:'AU',Singapore:'SG'};
export function InternationalPhoneInput(){
 const {preference}=useCurrency();const [country,setCountry]=useState<CountryCode>(defaults[preference?.country??'']??'IN');
 const [number,setNumber]=useState('');const [inputError,setInputError]=useState('');const [touched,setTouched]=useState(false);const id=useId();const input=useRef<HTMLInputElement>(null);
 const normalized=internationalPhone(number,country);const length=phoneLengthError(number,country);
 const validation=number&&!normalized?(length==='TOO_SHORT'?'This number is too short for the selected country.':length==='TOO_LONG'?'This number is too long for the selected country.':'Enter a valid number for the selected country.'):'';
 useEffect(()=>{input.current?.setCustomValidity(validation);},[validation]);
 return <div className="international-phone"><label htmlFor={id}>Phone / WhatsApp</label><div className="international-phone-row"><select aria-label="Phone country code" value={country} onChange={e=>{setCountry(e.target.value as CountryCode);setTouched(true);setInputError('');if(number.startsWith('+'))setNumber(parsePhoneNumberFromString(number)?.nationalNumber??'');}}>{countries.map(c=><option key={c.code} value={c.code}>{c.name} (+{getCountryCallingCode(c.code)})</option>)}</select><input id={id} ref={input} type="tel" inputMode="tel" autoComplete="tel-national" value={number} maxLength={30} placeholder="Mobile number" required aria-invalid={!!validation&&touched} aria-describedby={id+'-help'} onBlur={()=>setTouched(true)} onInvalid={()=>setTouched(true)} onChange={e=>{
  const value=e.target.value;
  if(value&&!/^\+?[0-9 ()-]*$/.test(value)){setInputError('Use digits only; letters and extensions are not accepted.');return;}
  const parsed=value.startsWith('+')?parsePhoneNumberFromString(value):undefined;const selected=parsed?.country??country;
  if(phoneLengthError(value,selected)==='TOO_LONG'||value.replace(/\D/g,'').length>15){setInputError('That is too many digits for the selected country.');return;}
  setInputError('');setNumber(value);if(parsed?.country)setCountry(parsed.country);
 }}/></div><input type="hidden" name="customerPhone" value={normalized??''}/><small id={id+'-help'}>{inputError||touched&&validation|| (normalized?`International number: ${normalized}`:`Country code +${getCountryCallingCode(country)}. Enter your number or paste a full international number.`)}</small></div>;
}
