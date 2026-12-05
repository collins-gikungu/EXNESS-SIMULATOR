'use client';
import Link from 'next/link';
import { DISCLAIMER } from '@/lib/content';
import { useAuth } from './AuthProvider';
import { Logo } from './Logo';

const top: [string, string][] = [
  ['Markets', '/markets'],
  ['Platforms', '/platforms'],
  ['Resources', '/help'],
];

const trading: { title: string; items: [string, string][] }[] = [
  { title: 'Accounts', items: [['Account types', '/accounts'], ['Open an account', '/register']] },
  { title: 'Conditions', items: [['Trading conditions', '/conditions'], ['Leverage and spreads', '/conditions']] },
  { title: 'Markets', items: [['Forex', '/markets'], ['Metals', '/markets'], ['Indices', '/markets'], ['Energies', '/markets'], ['Crypto', '/markets']] },
  { title: 'Platforms', items: [['MT5 Simulator', '/platforms'], ['How to connect', '/platforms']] },
  { title: 'Help', items: [['FAQ', '/help'], ['Support', '/help']] },
];

export function Header() {
  const { user, loading } = useAuth();
  return (
    <header className='relative bg-white'>
      <div className='bg-navy px-4 py-3 text-center text-xs leading-5 text-slate-200'>
        <p className='mx-auto max-w-5xl'>
          {DISCLAIMER}{' '}
          <Link href='/help' className='font-semibold text-brand'>Learn more.</Link>
        </p>
      </div>
      <div className='mx-auto flex max-w-7xl items-stretch justify-between gap-6 px-4 md:px-6'>
        <div className='flex items-stretch gap-12'>
          <Link href='/' aria-label='Exness Simulator home' className='flex items-center py-4'><Logo /></Link>
          <nav className='hidden items-stretch gap-8 text-base text-ink md:flex'>
            <div className='group flex items-stretch'>
              <Link href='/accounts' className='flex items-center hover:text-slate-500'>Trading</Link>
              <div className='invisible absolute inset-x-0 top-full z-30 border-t border-slate-200 bg-white opacity-0 shadow-lg transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100'>
                <div className='mx-auto grid max-w-7xl grid-cols-5 gap-6 px-6 py-8'>
                  {trading.map((col) => (
                    <div key={col.title}>
                      <p className='text-sm font-semibold text-ink'>{col.title}</p>
                      <ul className='mt-3 space-y-2 text-sm text-slate-600'>
                        {col.items.map(([label, href]) => (
                          <li key={col.title + label}><Link href={href} className='hover:text-ink'>{label}</Link></li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            {top.map(([label, href]) => (
              <Link key={label} href={href} className='flex items-center hover:text-slate-500'>{label}</Link>
            ))}
          </nav>
        </div>
        <div className='flex items-center gap-3 py-3'>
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
        {[['Accounts', '/accounts'], ['Conditions', '/conditions'], ...top].map(([label, href]) => (
          <Link key={label} href={href} className='whitespace-nowrap'>{label}</Link>
        ))}
      </nav>
    </header>
  );
}
