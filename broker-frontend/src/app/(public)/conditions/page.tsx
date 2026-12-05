import Link from 'next/link';
import { CtaBand } from '@/components/CtaBand';
import { PageHero } from '@/components/PageHero';
import { ACCOUNT_TYPES } from '@/lib/content';

const pillars = [
  { n: '1', t: 'Spreads', d: 'Each account type has its own spread. Raw Spread and Zero accounts start from zero and add a commission instead.' },
  { n: '2', t: 'Commission', d: 'Standard and Pro accounts have no commission. Raw Spread and Zero charge a fixed amount per lot.' },
  { n: '3', t: 'Leverage', d: 'Choose the leverage for each account when you open it, up to the maximum for its type.' },
  { n: '4', t: 'Execution', d: 'Orders in the MT5 Simulator are executed in a simulated market. No order reaches a real market.' },
];

export default function ConditionsPage() {
  return (
    <>
      <PageHero title='Trading conditions' subtitle='Illustrative conditions for each simulated account type. Administrators can change them, and changes apply to accounts opened afterwards.'>
        <Link href='/register' className='btn btn-primary'>Register</Link>
        <Link href='/accounts' className='btn btn-ghost'>Account types</Link>
      </PageHero>

      <section className='mx-auto grid max-w-6xl gap-5 px-4 py-16 sm:grid-cols-2 lg:grid-cols-4'>
        {pillars.map((p) => (
          <div key={p.n} className='rounded-2xl bg-slate-50 p-7'>
            <span className='flex h-10 w-10 items-center justify-center rounded-full bg-brand text-lg font-semibold text-ink'>{p.n}</span>
            <h2 className='mt-5 text-lg font-semibold text-ink'>{p.t}</h2>
            <p className='mt-2 text-sm leading-6 text-slate-600'>{p.d}</p>
          </div>
        ))}
      </section>

      <section className='bg-navy text-white'>
        <div className='mx-auto max-w-5xl px-4 py-20'>
          <h2 className='text-center text-3xl font-semibold'>Conditions by account type</h2>
          <div className='mt-10 overflow-x-auto'>
            <table className='w-full min-w-[600px] text-left text-sm'>
              <thead>
                <tr className='border-b border-slate-700 text-xs text-slate-400'><th className='py-3 font-medium'>Account type</th><th className='py-3 font-medium'>Spread from</th><th className='py-3 font-medium'>Commission / lot</th><th className='py-3 font-medium'>Max leverage</th><th className='py-3 font-medium'>Execution</th></tr>
              </thead>
              <tbody>
                {ACCOUNT_TYPES.map((t) => (
                  <tr key={t.slug} className='border-b border-slate-800'>
                    <td className='py-4 font-semibold text-brand'>{t.name}</td>
                    <td className='py-4'>{t.spread_from} pips</td>
                    <td className='py-4'>{Number(t.commission_per_lot) === 0 ? 'None' : `$${t.commission_per_lot}`}</td>
                    <td className='py-4'>1:{t.max_leverage}</td>
                    <td className='py-4 text-slate-300'>Simulated market</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className='mt-6 text-center text-[11px] text-slate-500'>Values are for simulation only and may change when administrators update the trading conditions configuration.</p>
        </div>
      </section>

      <div className='pt-24'><CtaBand /></div>
    </>
  );
}
