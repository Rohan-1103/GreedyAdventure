import {parsePhoneNumberFromString,validatePhoneNumberLength,type CountryCode} from 'libphonenumber-js/max';
import {Metadata,type NumberingPlan} from 'libphonenumber-js/core';
import metadata from 'libphonenumber-js/metadata.max.json';
const lengths=new Map<CountryCode,number[]>();
export function mobileLengths(country:CountryCode):number[]{
 const hit=lengths.get(country);if(hit)return hit;
 const data=new Metadata(metadata);data.selectNumberingPlan(country);
 // The metadata accessor exposes type-specific lengths; its TS interface omits .type().
 const plan=data.numberingPlan as NumberingPlan&{type:(name:string)=>{possibleLengths:()=>number[]}|undefined};
 const result=plan.type('MOBILE')?.possibleLengths()??plan.possibleLengths();lengths.set(country,result);return result;
}
export function internationalPhone(value:string,country?:CountryCode):string|null {
 if(!/^\+?[0-9 ()-]+$/.test(value)||value.replace(/\D/g,'').length>15)return null;
 const phone=parsePhoneNumberFromString(value,{defaultCountry:country,extract:false});
 const type=phone?.getType();
 return phone?.isValid()&&(type==='MOBILE'||type==='FIXED_LINE_OR_MOBILE')&&!phone.ext&&(!country||phone.country===country)?phone.number:null;
}
export function phoneLengthError(value:string,country:CountryCode){
 const parsed=parsePhoneNumberFromString(value,country);const size=(parsed?.nationalNumber??value.replace(/\D/g,'')).length;
 const allowed=mobileLengths(country);
 if(size>Math.max(...allowed))return 'TOO_LONG';
 if(size<Math.min(...allowed))return 'TOO_SHORT';
 if(!allowed.includes(size))return 'INVALID_LENGTH';
 return validatePhoneNumberLength(value,country);
}
