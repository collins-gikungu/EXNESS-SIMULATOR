import Link from 'next/link';
import { DISCLAIMER } from '@/lib/content';
import { Logo } from './Logo';

export function Footer() {
  return (
    <footer className='border-t border-slate-200 bg-slate-50'>
      <div className='mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4 md:px-6'>
        <div className='md:col-span-2'>
          <Logo />
          <p className='mt-4 max-w-sm text-sm text-slate-600'>A broker-style experience for practising on the MT5 Simulator terminal.</p>
        </div>
        <div className='text-sm'>
          <p className='font-semibold text-ink'>Explore</p>
          <ul className='mt-3 space-y-2 text-slate-600'>
            <li><Link href='/accounts' className='hover:text-ink'>Account types</Link></li>
            <li><Link href='/markets' className='hover:text-ink'>Markets</Link></li>
            <li><Link href='/conditions' className='hover:text-ink'>Trading conditions</Link></li>
            <li><Link href='/platforms' className='hover:text-ink'>Platforms</Link></li>
            <li><Link href='/help' className='hover:text-ink'>Help and support</Link></li>
          </ul>
        </div>
        <div className='text-sm'>
          <p className='font-semibold text-ink'>Account</p>
          <ul className='mt-3 space-y-2 text-slate-600'>
            <li><Link href='/login' className='hover:text-ink'>Sign in</Link></li>
            <li><Link href='/register' className='hover:text-ink'>Register</Link></li>
          </ul>
        </div>
      </div>
      <div className='border-t border-slate-200'>
        <div className='mx-auto max-w-7xl px-4 py-6 text-xs leading-5 text-slate-500 md:px-6'>
          <p>{DISCLAIMER}</p>
          <p className='mt-2'>No real money is deposited, traded or withdrawn on this platform, and it is not a financial service.</p>
        </div>
      </div>
    </footer>
  );
}
