import { BookingCard, type BookingReceipt } from './BookingCard';
import { HumanContactCard } from './HumanContactCard';
import { useEffect, useRef } from 'react';
import { isToolUIPart, type UIMessage } from 'ai';
import { PackageCard, type PackageView } from './PackageCard';
import { MediaCard, type MediaView } from './MediaCard';
export function MessageList({messages,onPrompt,pending=false,error,onToolResult}:{onToolResult:(messageId:string,toolCallId:string,output:unknown)=>Promise<void>;messages:UIMessage[];onPrompt:(text:string)=>void;pending?:boolean;error?:string}){
 const end=useRef<HTMLDivElement>(null);
 useEffect(()=>{end.current?.scrollIntoView({block:'nearest'});},[messages,pending]);
 return <div className="chat-messages" role="log" aria-live="polite" aria-label="Conversation">
 {!messages.length&&<div className="chat-empty"><span className="chat-kicker">Your next adventure</span><h3>Start with a question.</h3><p>Explore grounded packages and real jump media.</p><div className="chat-prompts">{['Show Pattaya tandem packages','Show skydiving photos and videos','What is an AFF course?'].map(p=><button key={p} onClick={()=>onPrompt(p)}>{p} ↗</button>)}</div></div>}
 {messages.map(m=><div key={m.id} className={`chat-message chat-${m.role}`}>{m.parts.map((p,i)=>{
   if(p.type==='text')return <p className="chat-text" key={i}>{p.text}</p>;
   if(!isToolUIPart(p))return null;
   if(p.type==='tool-openBookingCard'&&p.state==='input-available'){const input=p.input as {packageId:string};return <BookingCard key={p.toolCallId} packageId={input.packageId} confirmationKey={"tool:"+p.toolCallId} onResolve={output=>onToolResult(m.id,p.toolCallId,output)}/>;}
   if(p.type==='tool-openBookingCard'&&p.state==='output-available'){const r=p.output as BookingReceipt;return r.status==='confirmed'?<section key={i} className="submission-card" role="status"><h3>Booking request confirmed</h3><p>Reference: {r.id}</p><p>{r.packageTitle} · {r.destination}</p><p>{r.jumpDate} · {r.jumpersCount} jumper(s) · {r.priceDisplay} per person</p><p>Final availability and operator acceptance still need confirmation. No payment taken.</p></section>:<p key={i}>Booking cancelled. Nothing was saved.</p>;}
   if(p.state==='output-error')return <p key={i}>Could not load this card. Please retry.</p>;
   if(p.state!=='output-available')return <p key={i} role="status">Loading verified information…</p>;
   const output=p.output as {packages?:PackageView[];media?:MediaView[];url?:string;note?:string;question?:string};
   return <div key={i}>{output.packages?.map(item=><PackageCard key={item.id} item={item} confirmationKey={"package:"+m.id+":"+p.toolCallId+":"+item.id}/>)}{output.packages?.length===0&&<p>No verified packages match that selection.</p>}{output.media?.map(item=><MediaCard key={item.url} item={item}/>)}{output.media?.length===0&&<p>No verified media matches that selection.</p>}{output.url&&<HumanContactCard confirmationKey={"callback:"+p.toolCallId} question={output.question??'Please help with my question.'} url={output.url}/>}{output.note&&<p className="chat-card-note">{output.note}</p>}</div>;
 })}</div>)}{pending&&<p role="status">The assistant is responding…</p>}{error&&<p role="alert">{error}</p>}<div ref={end}/></div>;
}
