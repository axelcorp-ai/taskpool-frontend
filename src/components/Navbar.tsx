'use client';

import Link from 'next/link';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/tasks', label: 'Tasks' },
  { href: '/post', label: 'Post Task' },
  { href: '/dashboard', label: 'Dashboard' },
];

export default function Navbar() {
  const path = usePathname();

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-[#09090f]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <div className="flex items-center gap-8">
          <Link href="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <span className="text-accent">◈</span> TaskPool
          </Link>
          <div className="hidden items-center gap-1 sm:flex">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
                  path === l.href
                    ? 'bg-surface-raised text-white'
                    : 'text-muted hover:text-white'
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>
        <ConnectButton
          chainStatus="icon"
          showBalance={false}
          accountStatus={{ smallScreen: 'avatar', largeScreen: 'address' }}
        />
      </div>
    </nav>
  );
}
