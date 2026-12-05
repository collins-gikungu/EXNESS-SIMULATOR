import Link from 'next/link';
import { PhoneApp, Terminal } from '@/components/art';
import { CtaBand } from '@/components/CtaBand';
import { PageHero } from '@/components/PageHero';
import { BROKER } from '@/lib/content';

const steps = [
  { n: '1', t: 'Open a trading account', d: 'Register, then open an account in your Personal Area and choose your own trading password.' },
  { n: '2', t: 'Choose an existing account', d: 'In the MT5 Simulator, pick Connect with an existing trade account. The terminal never creates a second account for you.' },
  { n: '3', t: 'Enter your details', d: 'Use the broker, server and login from your account page, with the trading password you chose.' },
];

export default function PlatformsPage() {
  return (
    <>
      <PageHero title='Platforms' subtitle='Trade your simulated accounts in the separate MT5 Simulator terminal. This website creates and manages the accounts. The terminal logs in to them.'>
        <Link href='/register' className='btn btn-primary'>Register</Link>
        <Link href='/help' className='btn btn-ghost'>Help</Link>
      </PageHero>

      <section className='mx-auto max-w-5xl space-y-24 px-4 py-16'>
        <div className='grid items-center gap-10 md:grid-cols-2'>
          <Terminal />
          <div>
            <h2 className='text-2xl font-semibold text-ink'>MT5 Simulator terminal</h2>
            <p className='mt-3 text-sm leading-6 text-slate-600'>An independent, MetaTrader-5-inspired terminal for placing, modifying and closing simulated trades, with your balance, equity and margin kept in step with your broker account.</p>
          </div>
        </div>
        <div className='grid items-center gap-10 md:grid-cols-2'>
          <div className='md:order-1'>
            <h2 className='text-2xl font-semibold text-ink'>One account, two applications</h2>
            <p className='mt-3 text-sm leading-6 text-slate-600'>Your account number, server and trading password work in the terminal. Balance changes made here, such as administrator funding, show up there because both read the same account.</p>
          </div>
          <div className='md:order-2'><PhoneApp /></div>
        </div>
      </section>

      <section className='bg-slate-50'>
        <div className='mx-auto max-w-6xl px-4 py-20'>
          <h2 className='text-center text-3xl font-semibold text-ink'>How to connect</h2>
          <div className='mt-12 grid gap-6 md:grid-cols-3'>
            {steps.map((s) => (
              <div key={s.n} className='rounded-2xl bg-white p-8 shadow-sm'>
                <span className='flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-semibold text-ink'>{s.n}</span>
                <h3 className='mt-5 text-xl font-semibold text-ink'>{s.t}</h3>
                <p className='mt-2 text-sm leading-6 text-slate-600'>{s.d}</p>
              </div>
            ))}
          </div>
          <div className='mx-auto mt-12 max-w-lg rounded-2xl bg-navy p-6 text-white'>
            <p className='text-xs font-semibold uppercase tracking-wide text-slate-400'>Connection details</p>
            <dl className='mt-4 space-y-3 text-sm'>
              <div className='flex justify-between'><dt className='text-slate-400'>Broker</dt><dd className='font-medium'>{BROKER.name}</dd></div>
              <div className='flex justify-between'><dt className='text-slate-400'>Server</dt><dd className='font-mono font-medium'>{BROKER.server}</dd></div>
              <div className='flex justify-between'><dt className='text-slate-400'>Login</dt><dd className='font-medium'>Your account number</dd></div>
              <div className='flex justify-between'><dt className='text-slate-400'>Password</dt><dd className='font-medium'>Your trading password</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <div className='pt-24'><CtaBand title='Ready to connect?' text='Open an account and use it in the MT5 Simulator in a few minutes.' /></div>
    </>
  );
}
