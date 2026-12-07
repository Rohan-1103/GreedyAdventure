import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Greedy Adventures — Find your kind of adventure',
  description: 'Explore skydiving destinations, tandem experiences and solo courses with Greedy Adventures.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><a className="skip" href="#main">Skip to content</a>{children}</body></html>;
}
