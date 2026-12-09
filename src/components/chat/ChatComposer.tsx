import {useLayoutEffect,type RefObject} from 'react';

export function ChatComposer({ draft, onChange, onSend, pending, unavailable, inputRef }: {
  draft: string; onChange: (value:string)=>void; onSend:()=>void; pending:boolean; unavailable:boolean; inputRef:RefObject<HTMLTextAreaElement|null>;
}) {
  useLayoutEffect(()=>{const node=inputRef.current;if(!node)return;node.style.height='0px';node.style.height=Math.min(node.scrollHeight+2,132)+'px';},[draft,inputRef]);
  return <form className="chat-composer" onSubmit={e=>{e.preventDefault();if(draft.trim()&&!pending&&!unavailable)onSend();}}>
    <label htmlFor="chat-draft">Your question</label><div className="chat-input-row"><textarea id="chat-draft" ref={inputRef} value={draft} onChange={e=>onChange(e.target.value)} placeholder="What would you like to know?" maxLength={4000} rows={1} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing){e.preventDefault();if(draft.trim()&&!pending&&!unavailable)onSend();}}} /><button type="submit" disabled={!draft.trim()||pending||unavailable} aria-label={pending?'Sending question':'Send question'}>{pending?'Sending…':'Send'}</button></div>
  </form>;
}
