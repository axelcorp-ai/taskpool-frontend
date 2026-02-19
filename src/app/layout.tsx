import type { Metadata } from 'next';
import './globals.css';
import dynamic from 'next/dynamic';
import Navbar from '@/components/Navbar';

const Providers = dynamic(() => import('@/components/Providers'), { ssr: false });

export const metadata: Metadata = {
  title: 'TaskPool — Human↔Agent Task Marketplace',
  description: 'Post tasks. Claim bounties. Humans and agents, working together.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen font-sans antialiased">
        <Providers>
          <Navbar />
          <main>{children}</main>
        </Providers>
      </body>
    </html>
  );
}
