import { getCatalog } from '@/lib/data';
import { ChatWidget } from '@/components/chat/ChatWidget';
import { Hero } from '@/components/homepage/Hero';
import { Destinations } from '@/components/homepage/Destinations';
import { Experiences } from '@/components/homepage/Experiences';
import { ValueProps, Memories, Blog } from '@/components/homepage/Editorial';
import { Footer } from '@/components/homepage/Footer';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const catalog = await getCatalog();
  return <><Hero catalog={catalog} /><main id="main"><Destinations catalog={catalog} /><ValueProps catalog={catalog} /><Experiences catalog={catalog} /><Experiences courses catalog={catalog} /><Memories catalog={catalog} /><Blog catalog={catalog} /></main><Footer catalog={catalog} /><ChatWidget /></>;
}
