import Markdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

export function AssistantMarkdown({text}:{text:string}) {
 return <div className="chat-markdown"><Markdown remarkPlugins={[remarkGfm]} skipHtml components={{
  a:({href,children})=><a href={href} target="_blank" rel="noopener noreferrer">{children}</a>,
  img:({alt})=><span>{alt}</span>,
  table:({children})=><div className="chat-table-scroll"><table>{children}</table></div>,
 }}>{text}</Markdown></div>;
}
