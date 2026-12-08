import { createUIMessageStream,createUIMessageStreamResponse,type UIMessage } from 'ai';
import { randomUUID } from 'node:crypto';
export function cachedStream(parts:UIMessage['parts'],messageId:string,cacheStatus='HIT'){
 return createUIMessageStreamResponse({headers:{'X-Answer-Cache':cacheStatus},stream:createUIMessageStream({execute({writer}){
  writer.write({type:'start',messageId});
  for(const p of parts){if(p.type==='text'){const id=randomUUID();writer.write({type:'text-start',id});writer.write({type:'text-delta',id,delta:p.text});writer.write({type:'text-end',id});}
   else if(p.type==='tool-openBookingCard'&&p.state==='input-available'){writer.write({type:'tool-input-available',toolCallId:p.toolCallId,toolName:'openBookingCard',input:p.input});}
   else if((p.type==='tool-showPackages'||p.type==='tool-showMedia'||p.type==='tool-showPrices'||p.type==='tool-offerHumanContact')&&p.state==='output-available'){const toolCallId=p.toolCallId;writer.write({type:'tool-input-available',toolCallId,toolName:p.type.slice(5),input:p.input});writer.write({type:'tool-output-available',toolCallId,output:p.output});}}
  writer.write({type:'finish',finishReason:'stop'});
 }})});
}
