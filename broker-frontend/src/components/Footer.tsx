import Link from 'next/link';
import { DISCLAIMER } from '@/lib/content';
import { Logo } from './Logo';

const cols: { t: string; l: [string, string][] }[] = [
  { t: 'Accounts', l: [['Account types', '/accounts'], ['Open an account', '/register'], ['Sign in', '/login']] },
  { t: 'Conditions', l: [['Trading conditions', '/conditions'], ['Leverage and spreads', '/conditions']] },
  { t: 'Markets', l: [['Forex', '/markets'], ['Metals', '/markets'], ['Indices', '/markets'], ['Energies', '/markets'], ['Crypto', '/markets']] },
  { t: 'Platforms', l: [['MT5 Simulator', '/platforms'], ['How to connect', '/platforms']] },
  { t: 'Resources', l: [['Help and support', '/help'], ['FAQ', '/help']] },
];

export function Footer() {
  return (
    <footer className='border-t border-slate-200 bg-white'>
      <div className='mx-auto max-w-5xl px-4 py-14'>
        <Logo />
        <div className='mt-8 grid grid-cols-2 gap-8 text-sm sm:grid-cols-3 md:grid-cols-5'>
          {cols.map((c) => (
            <div key={c.t}>
              <p className='font-semibold text-ink'>{c.t}</p>
              <ul className='mt-3 space-y-2 text-slate-500'>
                {c.l.map(([label, href]) => (
                  <li key={c.t + label}><Link href={href} className='hover:text-ink'>{label}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className='mt-12 space-y-3 border-t border-slate-200 pt-8 text-xs leading-5 text-slate-500'>
          <p>{DISCLAIMER}</p>
          <p>No real money is deposited, traded or withdrawn on this platform, and it is not a financial service. Account types, spreads, commissions and leverage shown here are illustrative simulator settings.</p>
          <p>The information on this website is not investment advice or a recommendation to trade any financial instrument.</p>
        </div>
      </div>
    </footer>
  );
}
