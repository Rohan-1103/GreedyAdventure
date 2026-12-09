export function InclusionList({items}:{items:string[]}){
 return <ul className="chat-inclusions" aria-label="Included in this package">{items.map(item=><li key={item}><svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m4 10 4 4 8-8"/></svg><span>{item}</span></li>)}</ul>;
}
