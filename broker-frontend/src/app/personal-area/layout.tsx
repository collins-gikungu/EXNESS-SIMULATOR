'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { DISCLAIMER } from '@/lib/content';

const nav: [string, string][] = [
  ['Overview', '/personal-area'],
  ['Trading accounts', '/personal-area/accounts'],
  ['Transactions', '/personal-area/transactions'],
  ['Profile and security', '/personal-area/profile'],
];

export default function PersonalAreaLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (!loading && !user) router.replace('/login');
  }, [loading, user, router]);

  if (loading || !user) return <div className='p-10 text-center text-slate-500'>Loading...</div>;

  const active = (href: string) => (href === '/personal-area' ? path === href : path.startsWith(href));

  return (
    <div className='flex min-h-screen flex-col bg-slate-50'>
      <header className='bg-ink text-white'>
        <div className='mx-auto flex max-w-6xl items-center justify-between px-4 py-3'>
          <Link href='/' className='font-bold'>Exness Simulator</Link>
          <div className='flex items-center gap-3 text-sm'>
            {user.role === 'admin' && <Link href='/admin' className='btn btn-primary'>Administrator</Link>}
            <span className='hidden text-slate-300 sm:inline'>{user.email}</span>
            <button className='btn btn-ghost !border-white/30 !text-white hover:!bg-white/10' onClick={async () => { await logout(); router.push('/'); }}>Sign out</button>
          </div>
        </div>
        <div className='bg-brand px-4 py-1 text-center text-xs font-semibold text-ink'>SIMULATED - all balances are virtual</div>
      </header>
      <div className='mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row'>
        <nav className='flex gap-2 overflow-x-auto md:w-56 md:flex-col'>
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium ${active(href) ? 'bg-ink text-white' : 'text-slate-700 hover:bg-white'}`}>{label}</Link>
          ))}
        </nav>
        <main className='min-w-0 flex-1'>{children}</main>
      </div>
      <footer className='px-4 py-4 text-center text-xs text-slate-500'>{DISCLAIMER}</footer>
    </div>
  );
}
