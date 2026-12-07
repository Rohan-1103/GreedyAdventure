import type { UIMessage } from 'ai';
import type { Catalog } from '../catalog-reader';
import { SYSTEM_PROMPT } from './system-prompt';

const bytes=(value:string)=>new TextEncoder().encode(value).length;
export function budgetHistory(messages:UIMessage[], maxBytes=1800):UIMessage[] {
  const selected:UIMessage[]=[];let remaining=maxBytes;
  for(const message of messages.slice(-16).reverse()) {
    const text=message.parts.flatMap(p=>p.type==='text'?[p.text]:[]).join('\n');
    if(!text)continue;
    if(bytes(text)>remaining){if(selected.length)break;return [];}
    selected.unshift(message);remaining-=bytes(text);
  }
  while(selected[0]?.role==='assistant')selected.shift();
  return selected;
}
export function compactSystem(catalog:Catalog, question:string):string {
  const destinations=catalog.destinations.map(d=>`${d.id}: ${d.name}`).join('; ');
  // FAQ selection supplies verified information without shipping policies, media and all variants.
  const words=question.toLowerCase().split(/\W+/).filter(w=>w.length>3);
  const relevant=catalog.faqs.map(f=>({f,score:words.filter(w=>f.question.toLowerCase().includes(w)).length})).filter(x=>x.score>0).sort((a,b)=>b.score-a.score);
  let facts='';for(const {f} of relevant){const entry=`\n${f.experienceId}: ${f.question} ${f.answer}`;if(bytes(facts+entry)>1100)continue;facts+=entry;if(bytes(facts)>800)break;}
  return `${SYSTEM_PROMPT}\nDestination IDs: ${destinations}. Use showPrices for prices/costs; omit filters unless specific destinations are requested. Use showPackages for detailed cards.\nVerified relevant FAQs (only valid for their named experience):${facts||' none matched; offer a human for unknown facts.'}`;
}
