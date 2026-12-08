import type { UIMessage } from 'ai';
/** Trusted server tool state becomes a short model reminder, never contact fields. */
export function modelTranscript(rows:{clientMessageId:string;role:string;parts:unknown[]}[]):UIMessage[]{
 return rows.filter(r=>r.role==='user'||r.role==='assistant').map(r=>({id:r.clientMessageId,role:r.role as 'user'|'assistant',parts:r.parts.flatMap(raw=>{
  const p=raw as Record<string,unknown>;
  if(p.type==='text'&&typeof p.text==='string')return [{type:'text' as const,text:p.text}];
  if(typeof p.type!=='string'||!p.type.startsWith('tool-'))return [];
  const o=p.output as {packages?:{id:string;title:string;priceDisplay:string}[];prices?:{id:string;title:string;priceDisplay:string}[];status?:string;packageTitle?:string}|undefined;
  const input=p.input as {packageId?:string}|undefined;
  const detail=(o?.packages??o?.prices)?.map(x=>`${x.id}: ${x.title}, ${x.priceDisplay}`).join('; ')??[input?.packageId,o?.status,o?.packageTitle].filter(Boolean).join(' ');
  return [{type:'text' as const,text:`[Verified ${p.type} ${String(p.state)}: ${detail}]`}];
 })}));
}
