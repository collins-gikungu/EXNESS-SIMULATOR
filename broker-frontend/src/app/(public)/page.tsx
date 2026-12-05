import Link from 'next/link';
import { GuideArtConnect, GuideArtStart, GuideArtTypes, LedgerCard, PhoneApp, Terminal } from '@/components/art';
import { CtaBand } from '@/components/CtaBand';
import { HeroBackdrop } from '@/components/HeroBackdrop';
import { ACCOUNT_TYPES, INSTRUMENTS } from '@/lib/content';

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

const guides = [
  { t: 'Getting started with your first account', d: 'What you need to register, open an account and find your login.', href: '/help', art: <GuideArtStart /> },
  { t: 'How to connect the MT5 Simulator', d: 'Broker, server, login and trading password, step by step.', href: '/platforms', art: <GuideArtConnect /> },
  { t: 'Understanding account types', d: 'Compare spreads, commissions and leverage across the four types.', href: '/accounts', art: <GuideArtTypes /> },
];

export default function Home() {
  return (
    <>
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
            <PhoneApp />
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
                {INSTRUMENTS.map((i) => (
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

      <section className='bg-white pb-24'>
        <div className='mx-auto max-w-5xl px-4'>
          <h2 className='text-center text-3xl font-semibold text-ink'>Learn the basics</h2>
          <p className='mx-auto mt-3 max-w-xl text-center text-sm text-slate-500'>Short guides to getting set up and making the most of the simulator.</p>
          <div className='mt-12 grid gap-6 md:grid-cols-3'>
            {guides.map((g) => (
              <Link key={g.t} href={g.href} className='group block'>
                {g.art}
                <h3 className='mt-4 text-base font-semibold text-ink group-hover:underline'>{g.t}</h3>
                <p className='mt-1 text-sm text-slate-500'>{g.d}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
