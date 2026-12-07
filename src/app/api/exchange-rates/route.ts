import {displayCurrencies,getExchangeRates,type DisplayCurrency} from '@/lib/exchange-rates';
export async function GET(request:Request){
 const currency=new URL(request.url).searchParams.get('currency');
 if(!displayCurrencies.includes(currency as DisplayCurrency))return Response.json({error:'Choose a supported display currency.'},{status:400});
 try{return Response.json(await getExchangeRates(currency as DisplayCurrency),{headers:{'Cache-Control':'public, max-age=300'}});}
 catch{return Response.json({error:'Currency estimates are unavailable. Original prices are still shown.'},{status:503});}
}
