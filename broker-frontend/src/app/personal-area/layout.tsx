'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Logo } from '@/components/Logo';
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
      <header className='border-b border-slate-200 bg-white'>
        <div className='mx-auto flex max-w-6xl items-center justify-between px-4 py-3'>
          <Link href='/' aria-label='Exness Simulator home'><Logo /></Link>
          <div className='flex items-center gap-3 text-sm'>
            {user.role === 'admin' && <Link href='/admin' className='btn btn-primary !px-4 !py-2'>Administrator</Link>}
            <span className='hidden text-slate-500 sm:inline'>{user.email}</span>
            <button className='btn btn-ghost !px-4 !py-2' onClick={async () => { await logout(); router.push('/'); }}>Sign out</button>
          </div>
        </div>
      </header>
      <div className='mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row'>
        <nav className='flex gap-2 overflow-x-auto md:w-56 md:flex-col'>
          {nav.map(([label, href]) => (
            <Link key={href} href={href} className={`whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium ${active(href) ? 'bg-brand text-ink' : 'text-slate-700 hover:bg-white'}`}>{label}</Link>
          ))}
        </nav>
        <main className='min-w-0 flex-1'>{children}</main>
      </div>
      <footer className='border-t border-slate-200 bg-white px-4 py-4 text-center text-xs text-slate-500'>{DISCLAIMER}</footer>
    </div>
  );
}
