import Link from 'next/link';
import { ACCOUNT_TYPES } from '@/lib/content';

const features = [
  { t: 'Virtual funds', d: 'Every account starts with a simulated balance. No deposits, no withdrawals, no real money.' },
  { t: 'Multiple accounts', d: 'Open as many trading accounts as you need, each with its own login, leverage and type.' },
  { t: 'Connects to MT5 Simulator', d: 'Use your account number, server and trading password to log in to the separate MT5 Simulator terminal.' },
];

export default function Home() {
  return (
    <>
      <section className='bg-ink text-white'>
        <div className='mx-auto max-w-6xl px-4 py-20'>
          <p className='text-sm font-semibold uppercase tracking-widest text-brand'>Simulated trading environment</p>
          <h1 className='mt-3 max-w-2xl text-4xl font-bold leading-tight md:text-5xl'>Practise forex, gold and indices with virtual funds.</h1>
          <p className='mt-4 max-w-xl text-slate-300'>Open simulated trading accounts, get your login and server details, and connect them to the MT5 Simulator terminal. Nothing here is real money.</p>
          <div className='mt-8 flex flex-wrap gap-3'>
            <Link href='/register' className='btn btn-primary'>Open a free account</Link>
            <Link href='/accounts' className='btn border border-slate-500 text-white hover:bg-white/10'>Compare account types</Link>
          </div>
        </div>
      </section>

      <section className='mx-auto max-w-6xl px-4 py-14'>
        <div className='grid gap-6 md:grid-cols-3'>
          {features.map((f) => (
            <div key={f.t} className='card'>
              <h3 className='font-bold text-ink'>{f.t}</h3>
              <p className='mt-2 text-sm text-slate-600'>{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className='bg-slate-50'>
        <div className='mx-auto max-w-6xl px-4 py-14'>
          <h2 className='text-2xl font-bold text-ink'>Account types</h2>
          <div className='mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
            {ACCOUNT_TYPES.map((t) => (
              <div key={t.slug} className='card'>
                <h3 className='font-bold text-ink'>{t.name}</h3>
                <p className='mt-1 text-sm text-slate-600'>{t.description}</p>
                <p className='mt-3 text-xs text-slate-500'>Spread from {t.spread_from} pips</p>
              </div>
            ))}
          </div>
          <Link href='/accounts' className='mt-6 inline-block text-sm font-semibold text-ink underline'>See full specifications</Link>
        </div>
      </section>
    </>
  );
}
