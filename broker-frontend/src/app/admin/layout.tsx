'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { Logo } from '@/components/Logo';
import { DISCLAIMER } from '@/lib/content';

const nav: [string, string][] = [
  ['Overview', '/admin'],
  ['Customers', '/admin/customers'],
  ['Trading accounts', '/admin/accounts'],
  ['Virtual funding', '/admin/funding'],
  ['Transactions', '/admin/transactions'],
  ['Audit logs', '/admin/audit-logs'],
  ['Account types', '/admin/account-types'],
  ['Trading conditions', '/admin/trading-conditions'],
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const path = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace('/login');
    else if (user.role !== 'admin') router.replace('/personal-area');
  }, [loading, user, router]);

  if (loading || !user || user.role !== 'admin') return <div className='p-10 text-center text-slate-500'>Loading...</div>;

  const active = (href: string) => (href === '/admin' ? path === href : path.startsWith(href));

  return (
    <div className='flex min-h-screen flex-col bg-slate-50'>
      <header className='border-b border-slate-200 bg-white'>
        <div className='mx-auto flex max-w-7xl items-center justify-between px-4 py-3'>
          <Link href='/admin' className='flex items-center gap-3' aria-label='Administrator home'>
            <Logo />
            <span className='rounded bg-ink px-2 py-0.5 text-xs font-semibold text-white'>ADMIN</span>
          </Link>
          <div className='flex items-center gap-3 text-sm'>
            <Link href='/personal-area' className='hidden text-slate-600 hover:text-ink sm:inline'>Personal Area</Link>
            <span className='hidden text-slate-500 md:inline'>{user.email}</span>
            <button className='btn btn-ghost !px-4 !py-2' onClick={async () => { await logout(); router.push('/'); }}>Sign out</button>
          </div>
        </div>
      </header>
      <div className='mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 md:flex-row'>
        <nav className='flex gap-2 overflow-x-auto md:w-56 md:shrink-0 md:flex-col'>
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
