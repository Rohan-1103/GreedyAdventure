import {BookingThankYou} from './BookingThankYou';
import { BookingCard, type BookingReceipt } from './BookingCard';
import { HumanContactCard } from './HumanContactCard';
import { useResponseScroll } from './useResponseScroll';
import { isToolUIPart, type UIMessage } from 'ai';
import { PackageCard, type PackageView } from './PackageCard';
import { MediaCard, type MediaView } from './MediaCard';
import { AssistantMarkdown } from './AssistantMarkdown';
import {PriceList,type PriceRow} from './PriceList';
export function MessageList({messages,onPrompt,pending=false,error,onToolResult}:{onToolResult:(messageId:string,toolCallId:string,output:unknown)=>Promise<void>;messages:UIMessage[];onPrompt:(text:string)=>void;pending?:boolean;error?:string}){
 const {viewport,hasMore,readMore}=useResponseScroll(messages.at(-1)?.id);
 return <div className="chat-history"><div ref={viewport} className="chat-messages" role="log" aria-live="polite" aria-label="Conversation">
 {!messages.length&&<div className="chat-empty"><span className="chat-kicker">Your next adventure</span><h3>Start with a question.</h3><p>Explore grounded packages and real jump media.</p><div className="chat-prompts">{['Show Pattaya tandem packages','Show skydiving photos and videos','What is an AFF course?'].map(p=><button key={p} onClick={()=>onPrompt(p)}>{p} ↗</button>)}</div></div>}
 {messages.map((m,index)=><div key={m.id} className={`chat-message chat-${m.role}`} data-latest-message={index===messages.length-1} role="group" aria-label={m.role==='user'?'Your message':'Greedy Adventures response'}><p className="chat-speaker">{m.role==='user'?'You':'Greedy Adventures'}</p><div className="chat-message-content">{m.parts.map((p,i)=>{
   if(p.type==='text')return m.role==='user'?<p className="chat-text" key={i}>{p.text}</p>:<AssistantMarkdown key={i} text={p.text}/>;
   if(!isToolUIPart(p))return null;
   if(p.type==='tool-openBookingCard'&&p.state==='input-available'){const input=p.input as {packageId:string};return <BookingCard key={p.toolCallId} packageId={input.packageId} confirmationKey={"tool:"+p.toolCallId} onResolve={output=>onToolResult(m.id,p.toolCallId,output)}/>;}
   if(p.type==='tool-openBookingCard'&&p.state==='output-available'){const r=p.output as BookingReceipt;return r.status==='confirmed'?<BookingThankYou key={i} receipt={r}/>:<p key={i}>Booking cancelled. Nothing was saved.</p>;}
   if(p.state==='output-error'&&p.type==='tool-offerHumanContact'){const reason=(p.input as {reason?:unknown}|undefined)?.reason;return <HumanContactCard key={p.toolCallId} confirmationKey={'callback:'+p.toolCallId} question={typeof reason==='string'?reason.slice(0,500):'Please help with my question.'}/>;}
   if(p.state==='output-error')return <p key={i}>Could not load this card. Please retry.</p>;
   if(p.state!=='output-available')return <p key={i} role="status">Loading verified information…</p>;
   const output=p.output as {prices?:PriceRow[];packages?:PackageView[];media?:MediaView[];url?:string;note?:string;question?:string};
   return <div key={i}>{output.prices&&<PriceList prices={output.prices}/>} {output.packages?.map(item=><PackageCard key={item.id} item={item} confirmationKey={"package:"+m.id+":"+p.toolCallId+":"+item.id}/>)}{output.packages?.length===0&&<p>No verified packages match that selection.</p>}{output.media?.map(item=><MediaCard key={item.url} item={item}/>)}{output.media?.length===0&&<p>No verified media matches that selection.</p>}{output.url&&<HumanContactCard confirmationKey={"callback:"+p.toolCallId} question={output.question??'Please help with my question.'} url={output.url}/>}{output.note&&!output.url&&!output.media&&<p className="chat-card-note">{output.note}</p>}</div>;
 })}</div></div>)}{pending&&<p role="status">The assistant is responding…</p>}{error&&<p role="alert">{error}</p>}</div>{hasMore&&<button className="chat-read-more" type="button" onClick={readMore} aria-label="Read more of the conversation" title="Read more"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M12 5v14m-6-6 6 6 6-6"/></svg></button>}</div>;
}
