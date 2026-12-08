import type {Catalog} from '../catalog-reader';
import {destinationIds} from './catalog-selection';
type PreviousMessage={role:string;parts:unknown[]};
const text=(m:PreviousMessage)=>m.parts.flatMap(p=>{const part=p as {type?:string;text?:string};return part.type==='text'?[part.text??'']:[];}).join(' ');
export function contactRequest(question:string,previous:PreviousMessage[],catalog?:Catalog):string|null{
 const q=question.trim();
 if(/^(no|nope|not now|cancel)\b/i.test(q))return null;
 if(/\b(medical (clearance|eligibility|condition)|medically cleared|pregnant|prescription|medication)\b/i.test(q))return q.slice(0,500);
 if(catalog&&(/\b(discount|corporate|capacity)\b/i.test(q)||/\b(?:offer|operate|available|book)\b[\s\S]*\bin\b/i.test(q)&&/\b(skydiving|tandem|jumps?)\b/i.test(q)&&!destinationIds(q,catalog).length))return q.slice(0,500);
 const direct=/\b(connect|contact|speak|talk|request|want|need)\b[\s\S]{0,100}\b(human|person|representative|team|callback|call back)\b|\b(callback|call back)\s*(please|request)?[.!]?$/i.test(q);
 const consent=/^(yes|yep|yeah|sure|please|ok|okay)\b/i.test(q)||/\b(would you like|shall i|can i)[\s\S]*\b(yes|yep|sure)\s*[.!]?$/i.test(q);
 const last=previous.findLast(m=>m.role==='assistant');
 const offered=last&&(/\b(connect|contact|speak|talk|callback|call back|get in touch)\b[\s\S]{0,120}\b(team|human|person|representative|help)\b|\[offer human contact\]/i.test(text(last))||last.parts.some(p=>(p as {type?:string}).type==='tool-offerHumanContact'));
 if(!direct&&!(consent&&offered))return null;
 // Only open a reviewable form: consent here never persists a callback request.
 const earlier=previous.findLast(m=>m.role==='user');
 return (direct&&!consent?q:earlier?text(earlier):'Please help with my question.').slice(0,500);
}
