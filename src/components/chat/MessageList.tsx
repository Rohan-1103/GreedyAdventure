export interface ChatMessage { id: string; role: 'user' | 'assistant'; text: string }

export function MessageList({ messages, onPrompt, pending = false, error }: { messages: ChatMessage[]; onPrompt: (text:string)=>void; pending?: boolean; error?: string }) {
  return <div className="chat-messages" role="log" aria-live="polite" aria-label="Conversation">
    {messages.length ? messages.map(m=><p key={m.id} className={`chat-message chat-${m.role}`}>{m.text}</p>) : <div className="chat-empty"><span className="chat-kicker">Your next adventure</span><h3>Start with a question.</h3><p>Compare a destination, explore a first jump, or find out about learning to skydive.</p><div className="chat-prompts">{['Explore tandem packages','What is an AFF course?','Help me choose a destination'].map(p=><button type="button" key={p} onClick={()=>onPrompt(p)}>{p}<span aria-hidden="true">↗</span></button>)}</div></div>}
    {pending && <p role="status">Sending your question…</p>}
    {error && <p role="alert">{error}</p>}
  </div>;
}
