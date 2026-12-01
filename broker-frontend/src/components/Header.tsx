'use client';
import Link from 'next/link';
import { useAuth } from './AuthProvider';

const links: [string, string][] = [
  ['Accounts', '/accounts'],
  ['Markets', '/markets'],
  ['Conditions', '/conditions'],
  ['Platforms', '/platforms'],
  ['Help', '/help'],
];

export function Header() {
  const { user, loading } = useAuth();
  return (
    <header className='bg-ink text-white'>
      <div className='bg-brand px-4 py-1 text-center text-xs font-semibold text-ink'>SIMULATED ENVIRONMENT - virtual funds only</div>
      <div className='mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4'>
        <Link href='/' className='flex items-center gap-2 text-lg font-bold'>
          <span className='inline-block h-6 w-6 rounded bg-brand' aria-hidden />
          Exness Simulator
        </Link>
        <nav className='hidden gap-6 text-sm text-slate-200 md:flex'>
          {links.map(([label, href]) => (
            <Link key={href} href={href} className='hover:text-brand'>{label}</Link>
          ))}
        </nav>
        <div className='flex items-center gap-2'>
          {loading ? null : user ? (
            <Link href='/personal-area' className='btn btn-primary'>Personal Area</Link>
          ) : (
            <>
              <Link href='/login' className='btn text-white hover:bg-white/10'>Sign in</Link>
              <Link href='/register' className='btn btn-primary'>Open account</Link>
            </>
          )}
        </div>
      </div>
      <nav className='flex gap-5 overflow-x-auto px-4 pb-3 text-sm text-slate-200 md:hidden'>
        {links.map(([label, href]) => (
          <Link key={href} href={href} className='whitespace-nowrap hover:text-brand'>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
