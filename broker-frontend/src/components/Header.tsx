'use client';
import Link from 'next/link';
import { DISCLAIMER } from '@/lib/content';
import { useAuth } from './AuthProvider';
import { Logo } from './Logo';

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
    <header className='bg-white'>
      <div className='bg-navy px-4 py-3 text-center text-xs leading-5 text-slate-200'>
        <p className='mx-auto max-w-5xl'>
          {DISCLAIMER}{' '}
          <Link href='/help' className='font-semibold text-brand'>Learn more.</Link>
        </p>
      </div>
      <div className='mx-auto flex max-w-7xl items-center justify-between gap-6 px-4 py-4 md:px-6'>
        <div className='flex items-center gap-12'>
          <Link href='/' aria-label='Exness Simulator home'><Logo /></Link>
          <nav className='hidden gap-8 text-base text-ink md:flex'>
            {links.map(([label, href]) => (
              <Link key={href} href={href} className='hover:text-slate-500'>{label}</Link>
            ))}
          </nav>
        </div>
        <div className='flex items-center gap-3'>
          {loading ? null : user ? (
            <Link href='/personal-area' className='btn btn-primary'>Personal Area</Link>
          ) : (
            <>
              <Link href='/register' className='btn btn-primary'>Register</Link>
              <Link href='/login' className='btn btn-ghost'>Sign in</Link>
            </>
          )}
        </div>
      </div>
      <nav className='flex gap-6 overflow-x-auto px-4 pb-3 text-sm text-ink md:hidden'>
        {links.map(([label, href]) => (
          <Link key={href} href={href} className='whitespace-nowrap'>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
