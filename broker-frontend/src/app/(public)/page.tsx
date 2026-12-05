import Link from 'next/link';
import { ACCOUNT_TYPES, MARKETS } from '@/lib/content';

const steps = [
  { n: '1', t: 'Register', d: 'Create your free customer profile with an email and password.' },
  { n: '2', t: 'Open a trading account', d: 'Choose an account type and leverage, set a trading password, and get your login and server details.' },
  { n: '3', t: 'Connect to MT5 Simulator', d: 'Log in to the separate MT5 Simulator terminal with your account number and trading password.' },
];

const instruments = MARKETS.reduce((n, m) => n + m.examples.length, 0);
const maxLeverage = Math.max(...ACCOUNT_TYPES.map((t) => t.max_leverage));

export default function Home() {
  return (
    <>
      <section className='relative overflow-hidden bg-white'>
        <svg aria-hidden='true' className='pointer-events-none absolute left-1/2 top-1/2 h-[520px] w-[900px] -translate-x-1/2 -translate-y-1/2 text-slate-100' viewBox='0 0 900 520' fill='none'>
          <circle cx='450' cy='260' r='230' stroke='currentColor' strokeWidth='40' />
          <path d='M120 400 L330 250 L470 340 L780 110' stroke='currentColor' strokeWidth='46' strokeLinecap='round' strokeLinejoin='round' />
        </svg>
        <div className='relative mx-auto max-w-4xl px-4 py-24 text-center md:py-32'>
          <h1 className='text-4xl font-semibold leading-tight text-ink md:text-6xl'>Practise trading on a broker-grade simulator</h1>
          <p className='mx-auto mt-6 max-w-2xl text-lg text-slate-600'>Open trading accounts in minutes, get your login and server details, and connect to the MT5 Simulator terminal.</p>
          <div className='mt-10 flex flex-wrap justify-center gap-3'>
            <Link href='/register' className='btn btn-primary'>Register</Link>
            <Link href='/accounts' className='btn btn-ghost'>Explore accounts</Link>
          </div>
        </div>
      </section>

      <section className='border-y border-slate-200 bg-white'>
        <div className='mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 py-10 text-center md:grid-cols-4'>
          {[
            [String(ACCOUNT_TYPES.length), 'Account types'],
            [`${instruments}+`, 'Instruments'],
            [`1:${maxLeverage}`, 'Maximum leverage'],
            ['24/7', 'Access'],
          ].map(([v, l]) => (
            <div key={l}>
              <p className='text-3xl font-semibold text-ink md:text-4xl'>{v}</p>
              <p className='mt-1 text-sm text-slate-500'>{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className='mx-auto max-w-6xl px-4 py-20'>
        <h2 className='text-center text-3xl font-semibold text-ink'>Start in three steps</h2>
        <div className='mt-12 grid gap-6 md:grid-cols-3'>
          {steps.map((s) => (
            <div key={s.n} className='rounded-2xl bg-slate-50 p-8'>
              <span className='flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-semibold text-ink'>{s.n}</span>
              <h3 className='mt-5 text-xl font-semibold text-ink'>{s.t}</h3>
              <p className='mt-2 text-sm leading-6 text-slate-600'>{s.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className='bg-slate-50'>
        <div className='mx-auto max-w-6xl px-4 py-20'>
          <h2 className='text-center text-3xl font-semibold text-ink'>Choose your account</h2>
          <div className='mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4'>
            {ACCOUNT_TYPES.map((t) => (
              <div key={t.slug} className='flex flex-col rounded-2xl border border-slate-200 bg-white p-6'>
                <h3 className='text-xl font-semibold text-ink'>{t.name}</h3>
                <p className='mt-2 flex-1 text-sm leading-6 text-slate-600'>{t.description}</p>
                <dl className='mt-5 space-y-1 text-sm'>
                  <div className='flex justify-between'><dt className='text-slate-500'>Spread from</dt><dd className='font-medium'>{t.spread_from} pips</dd></div>
                  <div className='flex justify-between'><dt className='text-slate-500'>Commission</dt><dd className='font-medium'>{Number(t.commission_per_lot) === 0 ? 'None' : `$${t.commission_per_lot}/lot`}</dd></div>
                </dl>
                <Link href='/register' className='btn btn-primary mt-6'>Open account</Link>
              </div>
            ))}
          </div>
          <p className='mt-6 text-center text-sm'><Link href='/accounts' className='font-medium text-ink underline'>See full specifications</Link></p>
        </div>
      </section>

      <section className='bg-navy text-white'>
        <div className='mx-auto max-w-4xl px-4 py-20 text-center'>
          <h2 className='text-3xl font-semibold md:text-4xl'>Ready to start practising?</h2>
          <p className='mx-auto mt-4 max-w-xl text-slate-300'>Register for free and open your first trading account in a few minutes.</p>
          <Link href='/register' className='btn btn-primary mt-8'>Register</Link>
        </div>
      </section>
    </>
  );
}
