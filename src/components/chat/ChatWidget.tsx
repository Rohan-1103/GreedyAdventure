'use client';

import { useEffect, useRef, useState } from 'react';
import { ChatComposer } from './ChatComposer';
import { MessageList } from './MessageList';
import './chat.css';

export function ChatWidget() {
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
      <div className="chat-status" id="chat-service-status" role="status"><span className="chat-status-mark" aria-hidden="true" /><p>The assistant is not connected yet. You can draft a question, or <a href="https://greedyadventures.com/#contact">contact the team</a>. Nothing is sent or saved.</p></div>
      <MessageList messages={[]} onPrompt={text=>{setDraft(text);input.current?.focus();}} />
      <ChatComposer draft={draft} onChange={setDraft} onSend={()=>{}} pending={false} unavailable inputRef={input} />
    </dialog>
  </>;
}
