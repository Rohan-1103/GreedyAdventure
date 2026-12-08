'use client';

import { useEffect, useRef, useState } from 'react';
import { ChatComposer } from './ChatComposer';
import { MessageList } from './MessageList';
import './chat.css';
import { useChat } from '@ai-sdk/react';
import {CurrencyProvider,CurrencyQuestion,useCurrency} from './CurrencyPreference';
import {currencyFromText} from '@/lib/currency';

export function ChatWidget() {
 return <CurrencyProvider><ChatPanel/></CurrencyProvider>;
}
function ChatPanel() {
  const {ready,preference,choose}=useCurrency();
  const {messages,sendMessage,status,error,regenerate,stop,addToolOutput,setMessages}=useChat();
  const [sessionId,setSessionId]=useState('');
  const [restoring,setRestoring]=useState(true);
  const [restoreError,setRestoreError]=useState('');
  useEffect(()=>{let active=true;async function restore(){try{let id='current';try{id=localStorage.getItem('ga_session_id')||'current';}catch{}let r=await fetch('/api/sessions/'+encodeURIComponent(id),{cache:'no-store'});if(r.status===404)r=await fetch('/api/sessions/current',{cache:'no-store'});if(!r.ok)throw Error('Could not restore your conversation. Reload to retry.');const result=await r.json();if(active){setMessages(result.messages);setSessionId(result.id);try{localStorage.setItem('ga_session_id',result.id);}catch{}setRestoring(false);}}catch(e){if(active)setRestoreError(e instanceof Error?e.message:'Restoration failed.');}}void restore();return()=>{active=false;};},[setMessages]);
  const pending=status==='submitted'||status==='streaming';
  const send=()=>{const text=draft.trim();if(text&&!pending&&!restoring&&ready&&preference){const currency=currencyFromText(text);if(currency&&currency!==preference.currency)choose({...preference,currency});setDraft('');void sendMessage({text});}};
  const [open,setOpen]=useState(false);
  const [draft,setDraft]=useState('');
  const launcher=useRef<HTMLButtonElement>(null);
  const input=useRef<HTMLTextAreaElement>(null);
  const dialog=useRef<HTMLDialogElement>(null);

  useEffect(()=>{
    const node=dialog.current;
    if(open&&!node?.open){node?.showModal();input.current?.focus();}
    if(!open&&node?.open){node.close();launcher.current?.focus();}
  },[open]);

  return <><button ref={launcher} className="chat-launcher" aria-haspopup="dialog" aria-expanded={open} aria-controls="adventure-chat" onClick={()=>setOpen(true)}><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l-2 2v-10A9 9 0 0 1 11 3h1.5a8.5 8.5 0 0 1 8.5 8.5Z" /></svg>Ask about your jump</button>
    <dialog ref={dialog} id="adventure-chat" className="chat-dialog" aria-labelledby="chat-title" aria-describedby="chat-service-status" onCancel={e=>{e.preventDefault();setOpen(false);}} onClose={()=>{setOpen(false);launcher.current?.focus();}}>
      <header className="chat-header"><div><span className="chat-kicker">Greedy Adventures</span><h2 id="chat-title">Ask about your jump</h2></div><button className="chat-close" onClick={()=>setOpen(false)} aria-label="Close chat">×</button></header>
      <div className="chat-status" id="chat-service-status" role="status"><span className="chat-status-mark" aria-hidden="true" /><p>Answers use verified Greedy Adventures information. Bookings are saved only after you click Confirm Booking.</p></div>
      {restoring&&<p className="chat-status" role="status">{restoreError||'Restoring your conversation…'}</p>}
      <CurrencyQuestion/>
      <MessageList onToolResult={async(messageId,toolCallId,output)=>{if((output as {status?:string}).status==='cancelled'){const r=await fetch('/api/sessions/'+sessionId,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({messageId,toolCallId,cancelled:true})});if(!r.ok)throw Error('Could not save cancellation. Please retry.');}void addToolOutput({tool:'openBookingCard',toolCallId,output});}} messages={messages} pending={pending} error={error?.message} onPrompt={text=>{setDraft(text);input.current?.focus();}} />
      {pending&&<button className="chat-action" onClick={()=>stop()}>Stop response</button>}
      {error&&<button className="chat-action" onClick={()=>regenerate()}>Retry response</button>}
      <ChatComposer draft={draft} onChange={setDraft} onSend={send} pending={pending} unavailable={restoring||!ready||!preference} inputRef={input} />
    </dialog>
  </>;
}
