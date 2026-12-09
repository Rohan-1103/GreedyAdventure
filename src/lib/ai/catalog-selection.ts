import type {Catalog} from '../catalog-reader';
export function destinationIds(question:string,catalog:Catalog){
 const aliases:Record<string,string[]>={pattaya:['thailand'],nepal:['pokhara'],dubai:['uae','emirates'],'mount-abu':['india','mount abu','abu road']};
 const q=question.toLowerCase();return catalog.destinations.filter(d=>[d.id.replaceAll('-',' '),d.name.toLowerCase(),...(aliases[d.id]??[])].some(s=>new RegExp('\\b'+s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(q))).map(d=>d.id);
}
export function experienceIds(question:string,catalog:Catalog){
 const q=question.toLowerCase();return catalog.experiences.filter(e=>q.includes(e.id)||/\baff\b|accelerated free\s?fall/.test(q)&&/aff/i.test(e.title)||/\ba[ -]licen[cs]e\b/.test(q)&&/a license/i.test(e.title)||/\btandem\b/.test(q)&&e.category==='tandem').map(e=>e.id);
}
export type PackageSelection={destinationId?:string;destinationIds?:string[];packageId?:string;experienceId?:string;cheapest?:boolean};
export function selectPackages(catalog:Catalog,input:PackageSelection){
 const ds=input.destinationIds??(input.destinationId?[input.destinationId]:[]);
 let ps=catalog.packages.filter(p=>(!ds.length||ds.includes(p.destinationId))&&(!input.packageId||p.id===input.packageId)&&(!input.experienceId||p.experienceId===input.experienceId));
 if(input.cheapest){ps=ps.filter(p=>catalog.experiences.find(e=>e.id===p.experienceId)?.category==='tandem');ps=ps.filter(p=>!ps.some(other=>other.destinationId===p.destinationId&&other.currency===p.currency&&other.priceAmount<p.priceAmount));}
 return {packages:ps.slice(0,input.cheapest?6:4).map(p=>({...p,experienceTitle:catalog.experiences.find(e=>e.id===p.experienceId)?.title??p.title,duration:catalog.experiences.find(e=>e.id===p.experienceId)?.duration??null})),note:input.cheapest?'Lowest listed tandem option within each destination, in native currencies; no cross-currency ranking or availability guarantee.':'Showing up to four packages. Filter by destination or package ID for other choices. Prices are native currencies; availability is not verified.'};
}
export function selectMedia(catalog:Catalog,input:{destinationId?:string;destinationIds?:string[];packageId?:string;experienceId?:string;type:'image'|'video'|'all'}){
 const ds=input.destinationIds??(input.destinationId?[input.destinationId]:[]);
 if(input.packageId&&!catalog.packages.some(p=>p.id===input.packageId))return {media:[],note:'Unknown package ID. Select a verified package variant or use an experience ID in experienceId.'};
 const ps=catalog.packages.filter(p=>(!ds.length||ds.includes(p.destinationId))&&(!input.packageId||p.id===input.packageId)&&(!input.experienceId||p.experienceId===input.experienceId));
 const es=new Set(ps.map(p=>p.experienceId));const countries:Record<string,string>={pattaya:'Thailand','mount-abu':'India',russia:'Russia',dubai:'United Arab Emirates',nepal:'Nepal',indonesia:'Indonesia'};
 const images=input.type==='video'?[]:catalog.experiences.filter(e=>es.has(e.id)).map(e=>({type:'image' as const,url:e.imageUrl,alt:e.alt||e.title,sourceUrl:e.sourceUrl}));
 const selected=ds.length?ds:input.packageId||input.experienceId?[...new Set(ps.map(p=>p.destinationId))]:[];
 const videos=input.type==='image'?[]:catalog.media.filter(m=>m.playbackVerified&&('experienceId' in m?es.has(m.experienceId??''):(!selected.length?!input.packageId&&!input.experienceId:'country' in m&&selected.some(d=>countries[d]===m.country)))).map(m=>({type:'video' as const,url:m.url,poster:m.poster,alt:'title' in m?String(m.title):'Verified skydiving video',sourceUrl:m.sourceUrl}));
 return {media:[...images,...videos],note:'Only source-verified media is shown. A missing destination video means no verified playable source is available; photos are not video sources.'};
}
