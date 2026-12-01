import Link from 'next/link';
import { DISCLAIMER } from '@/lib/content';

export function Footer() {
  return (
    <footer className='bg-ink text-slate-300'>
      <div className='mx-auto grid max-w-6xl gap-8 px-4 py-10 md:grid-cols-3'>
        <div>
          <p className='font-bold text-white'>Exness Simulator</p>
          <p className='mt-2 text-sm'>A simulated broker experience for practising on the MT5 Simulator terminal.</p>
        </div>
        <div className='text-sm'>
          <p className='font-semibold text-white'>Explore</p>
          <ul className='mt-2 space-y-1'>
            <li><Link href='/accounts' className='hover:text-brand'>Account types</Link></li>
            <li><Link href='/markets' className='hover:text-brand'>Markets</Link></li>
            <li><Link href='/conditions' className='hover:text-brand'>Trading conditions</Link></li>
            <li><Link href='/platforms' className='hover:text-brand'>Platforms</Link></li>
            <li><Link href='/help' className='hover:text-brand'>Help and support</Link></li>
          </ul>
        </div>
        <div className='text-sm'>
          <p className='font-semibold text-white'>Account</p>
          <ul className='mt-2 space-y-1'>
            <li><Link href='/login' className='hover:text-brand'>Sign in</Link></li>
            <li><Link href='/register' className='hover:text-brand'>Open an account</Link></li>
          </ul>
        </div>
      </div>
      <div className='border-t border-white/10 px-4 py-5 text-center text-xs'>{DISCLAIMER}</div>
    </footer>
  );
}
