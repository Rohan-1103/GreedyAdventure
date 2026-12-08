import {parsePhoneNumberFromString,type CountryCode} from 'libphonenumber-js/min';
export function internationalPhone(value:string,country?:CountryCode):string|null {
 const phone=parsePhoneNumberFromString(value,country);
 return phone?.isValid()&&!phone.ext?phone.number:null;
}
