import Link from 'next/link';
import { HeroBackdrop } from '@/components/HeroBackdrop';
import { ACCOUNT_TYPES } from '@/lib/content';

const steps = [
  { n: '1', t: 'Register', d: 'Create your free customer profile with an email and password.' },
  { n: '2', t: 'Open a trading account', d: 'Choose an account type and leverage, set a trading password, and get your login and server details.' },
  { n: '3', t: 'Connect to MT5 Simulator', d: 'Log in to the separate MT5 Simulator terminal with your account number and trading password.' },
];

const leftFeatures = [
  { t: 'Quick account setup', d: 'Open an account in minutes and get your login and server details straight away.' },
  { t: 'Configurable pricing', d: 'Spreads, commissions and leverage are set per account type.' },
  { t: 'Help when you need it', d: 'Find answers in the help centre at any time.' },
];
const rightFeatures = [
  { t: 'Fast order entry', d: 'Practise placing, modifying and closing orders in the MT5 Simulator.' },
  { t: 'Complete records', d: 'Every balance change appears in your account ledger.' },
  { t: 'One set of credentials', d: 'Your account number and trading password connect straight to the terminal.' },
];

// Illustrative simulator values only.
const instruments = [
  { s: 'XAUUSD', n: 'Gold vs US Dollar', spread: '1.8', cat: 'Metals' },
  { s: 'USOIL', n: 'Crude oil', spread: '2.5', cat: 'Energies' },
  { s: 'EURUSD', n: 'Euro vs US Dollar', spread: '0.8', cat: 'Currencies' },
  { s: 'US30', n: 'US Wall Street 30 index', spread: '2.0', cat: 'Indices' },
  { s: 'BTCUSD', n: 'Bitcoin vs US Dollar', spread: '12.0', cat: 'Crypto' },
];

const guides = [
  { t: 'Getting started with your first account', d: 'What you need to register, open an account and find your login.', href: '/help', g: 'from-yellow-200 to-yellow-100' },
  { t: 'How to connect the MT5 Simulator', d: 'Broker, server, login and trading password, step by step.', href: '/platforms', g: 'from-slate-800 to-slate-600' },
  { t: 'Understanding account types', d: 'Compare spreads, commissions and leverage across the four types.', href: '/accounts', g: 'from-slate-200 to-slate-100' },
];

function Phone() {
  return (
    <div className='mx-auto h-[400px] w-[200px] rounded-[2rem] border-[6px] border-slate-600 bg-slate-950 p-3 shadow-2xl'>
      <div className='mx-auto h-3 w-14 rounded-full bg-black' />
      <svg viewBox='0 0 160 260' className='mt-4 h-[310px] w-full' fill='none' aria-hidden='true'>
        {[40, 80, 120, 160, 200].map((y) => (
          <line key={y} x1='0' x2='160' y1={y} y2={y} stroke='#334155' strokeWidth='0.5' />
        ))}
        <path d='M5 205 L35 150 L55 178 L85 95 L110 132 L135 52 L155 72' stroke='#ffe600' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round' />
      </svg>
    </div>
  );
}

function Terminal() {
  const bars = [40, 65, 50, 80, 60, 95, 75, 110, 90, 120];
  return (
    <div className='rounded-2xl bg-slate-900 p-5 shadow-xl' aria-hidden='true'>
      <div className='mb-4 flex gap-1.5'><span className='h-2.5 w-2.5 rounded-full bg-red-400' /><span className='h-2.5 w-2.5 rounded-full bg-yellow-300' /><span className='h-2.5 w-2.5 rounded-full bg-green-400' /></div>
      <div className='flex h-40 items-end gap-2'>
        {bars.map((h, i) => (
          <div key={i} className={`w-full rounded-sm ${i % 3 === 0 ? 'bg-red-400' : 'bg-green-400'}`} style={{ height: h }} />
        ))}
      </div>
    </div>
  );
}

function LedgerCard() {
  const rows = [['INITIAL_FUNDING', '+10,000.00', true], ['ADMIN_CREDIT', '+250.00', true], ['ADMIN_DEBIT', '-100.00', false]] as const;
  return (
    <div className='rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm' aria-hidden='true'>
      <p className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Account ledger</p>
      <div className='mt-4 space-y-3'>
        {rows.map(([name, amt, pos]) => (
          <div key={name} className='flex items-center justify-between rounded-lg bg-white px-4 py-3 text-sm shadow-sm'>
            <span className='font-mono text-xs text-slate-600'>{name}</span>
            <span className={pos ? 'font-semibold text-green-700' : 'font-semibold text-red-600'}>{amt}</span>
          </div>
        ))}
      </div>
      <p className='mt-4 text-xs text-slate-500'>Illustration of ledger entries</p>
    </div>
  );
}

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section className='relative overflow-hidden bg-white'>
        <HeroBackdrop />
        <div className='relative mx-auto max-w-4xl px-4 py-28 text-center md:py-40'>
          <h1 className='text-4xl font-semibold leading-tight text-ink md:text-6xl'>Trade online with a professional broker simulator</h1>
          <p className='mx-auto mt-6 max-w-2xl text-lg text-slate-600'>Trade with a reliable simulated broker. Experience a professional-style online trading platform with tight spreads and fast execution, with every account, trade and balance simulated.</p>
          <div className='mt-10 flex flex-wrap justify-center gap-3'>
            <Link href='/register' className='btn btn-primary'>Register</Link>
            <Link href='/accounts' className='btn btn-ghost'>Explore accounts</Link>
          </div>
        </div>
      </section>

      {/* Conditions, dark */}
      <section className='bg-navy text-white'>
        <div className='mx-auto max-w-5xl px-4 py-20'>
          <h2 className='mx-auto max-w-xl text-center text-3xl font-semibold md:text-4xl'>Trading conditions built for practice</h2>
          <p className='mx-auto mt-3 max-w-xl text-center text-sm text-slate-300'>Configurable conditions that let you rehearse the way real brokers work.</p>
          <div className='mt-14 grid items-center gap-10 md:grid-cols-[1fr_auto_1fr]'>
            <div className='space-y-8 md:text-right'>
              {leftFeatures.map((f) => (
                <div key={f.t}><h3 className='font-semibold text-brand'>{f.t}</h3><p className='mt-1 text-sm text-slate-300'>{f.d}</p></div>
              ))}
            </div>
            <Phone />
            <div className='space-y-8'>
              {rightFeatures.map((f) => (
                <div key={f.t}><h3 className='font-semibold text-brand'>{f.t}</h3><p className='mt-1 text-sm text-slate-300'>{f.d}</p></div>
              ))}
            </div>
          </div>

          <h2 className='mt-24 text-center text-2xl font-semibold md:text-3xl'>Instruments to practise with</h2>
          <p className='mx-auto mt-3 max-w-xl text-center text-sm text-slate-300'>Forex, metals, indices, energies and crypto, with leverage and spreads set by account type.</p>
          <div className='mt-10 overflow-x-auto'>
            <table className='w-full min-w-[560px] text-left text-sm'>
              <thead>
                <tr className='border-b border-slate-700 text-xs text-slate-400'><th className='py-3 font-medium'>Instrument</th><th className='py-3 font-medium'>Leverage</th><th className='py-3 font-medium'>Avg. spread*</th><th className='py-3 font-medium'>Category</th></tr>
              </thead>
              <tbody>
                {instruments.map((i) => (
                  <tr key={i.s} className='border-b border-slate-800'>
                    <td className='py-4'><span className='font-semibold'>{i.s}</span><span className='block text-xs text-slate-400'>{i.n}</span></td>
                    <td className='py-4 font-medium'>Customizable</td>
                    <td className='py-4 font-medium text-sky-300'>{i.spread}</td>
                    <td className='py-4 text-slate-300'>{i.cat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className='mt-8 flex justify-center gap-3'>
            <Link href='/register' className='btn btn-primary'>Register</Link>
            <Link href='/markets' className='btn bg-slate-800 text-white hover:bg-slate-700'>All markets</Link>
          </div>
          <p className='mx-auto mt-6 max-w-2xl text-center text-[11px] leading-4 text-slate-500'>*Illustrative values for the simulation. Simulated spreads depend on the account type and the trading conditions configuration.</p>
        </div>
      </section>

      {/* Feature rows */}
      <section className='mx-auto max-w-5xl space-y-24 px-4 py-24'>
        <div className='grid items-center gap-10 md:grid-cols-2'>
          <Terminal />
          <div>
            <h2 className='text-2xl font-semibold text-ink'>Practise on a purpose-built terminal</h2>
            <p className='mt-3 text-sm leading-6 text-slate-600'>Connect to the MT5 Simulator with your account number, server and trading password to place and manage simulated trades.</p>
            <div className='mt-5 space-y-1 text-sm'>
              <Link href='/platforms' className='block text-slate-500 hover:text-ink'>Platforms &rsaquo;</Link>
              <Link href='/platforms' className='block text-slate-500 hover:text-ink'>How to connect &rsaquo;</Link>
            </div>
          </div>
        </div>
        <div className='grid items-center gap-10 md:grid-cols-2'>
          <div className='md:order-1'>
            <h2 className='text-2xl font-semibold text-ink'>Clear records and careful controls</h2>
            <p className='mt-3 text-sm leading-6 text-slate-600'>Balances come from an append-only ledger, and every administrative change is recorded in an audit log.</p>
            <div className='mt-5 space-y-1 text-sm'>
              <Link href='/conditions' className='block text-slate-500 hover:text-ink'>Trading conditions &rsaquo;</Link>
              <Link href='/help' className='block text-slate-500 hover:text-ink'>Help and support &rsaquo;</Link>
            </div>
          </div>
          <div className='md:order-2'><LedgerCard /></div>
        </div>
      </section>

      {/* Steps */}
      <section className='bg-slate-50'>
        <div className='mx-auto max-w-6xl px-4 py-20'>
          <h2 className='text-center text-3xl font-semibold text-ink'>Start in three steps</h2>
          <div className='mt-12 grid gap-6 md:grid-cols-3'>
            {steps.map((s) => (
              <div key={s.n} className='rounded-2xl bg-white p-8 shadow-sm'>
                <span className='flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-semibold text-ink'>{s.n}</span>
                <h3 className='mt-5 text-xl font-semibold text-ink'>{s.t}</h3>
                <p className='mt-2 text-sm leading-6 text-slate-600'>{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Account types */}
      <section className='mx-auto max-w-6xl px-4 py-20'>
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
      </section>

      {/* Guides */}
      <section className='bg-white pb-24'>
        <div className='mx-auto max-w-5xl px-4'>
          <h2 className='text-center text-3xl font-semibold text-ink'>Learn the basics</h2>
          <p className='mx-auto mt-3 max-w-xl text-center text-sm text-slate-500'>Short guides to getting set up and making the most of the simulator.</p>
          <div className='mt-12 grid gap-6 md:grid-cols-3'>
            {guides.map((g) => (
              <Link key={g.t} href={g.href} className='group block'>
                <div className={`h-44 rounded-lg bg-gradient-to-br ${g.g}`} />
                <h3 className='mt-4 text-base font-semibold text-ink group-hover:underline'>{g.t}</h3>
                <p className='mt-1 text-sm text-slate-500'>{g.d}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Yellow band with call to action */}
      <section className='pb-24'>
        <div className='h-44 bg-gradient-to-r from-yellow-300 via-brand to-yellow-100' />
        <div className='mx-auto -mt-16 max-w-3xl px-4'>
          <div className='flex flex-col items-start justify-between gap-6 rounded-md bg-navy p-8 text-white md:flex-row md:items-center'>
            <div>
              <h2 className='text-2xl font-semibold'>Practise with configurable trading conditions</h2>
              <p className='mt-2 max-w-md text-sm text-slate-300'>Choose the account type, spreads and leverage you want to rehearse with.</p>
            </div>
            <div className='flex gap-3'>
              <Link href='/register' className='btn btn-primary'>Register</Link>
              <Link href='/accounts' className='btn bg-slate-800 text-white hover:bg-slate-700'>Compare</Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
