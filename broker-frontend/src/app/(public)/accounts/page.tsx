import Link from 'next/link';
import { CtaBand } from '@/components/CtaBand';
import { PageHero } from '@/components/PageHero';
import { ACCOUNT_TYPES } from '@/lib/content';
import type { AccountTypeInfo } from '@/lib/types';

const rows: [string, (t: AccountTypeInfo) => string][] = [
  ['Spread from (pips)', (t) => t.spread_from],
  ['Commission per lot', (t) => (Number(t.commission_per_lot) === 0 ? 'None' : `$${t.commission_per_lot}`)],
  ['Maximum leverage', (t) => `1:${t.max_leverage}`],
  ['Starting balance', (t) => `$${t.starting_balance}`],
  ['Currency', () => 'USD'],
];

export default function AccountTypesPage() {
  return (
    <>
      <PageHero title='Account types' subtitle='Four simulated account types with different spreads, commissions and leverage. Settings are illustrative and configured by the simulator administrators.'>
        <Link href='/register' className='btn btn-primary'>Register</Link>
        <Link href='/conditions' className='btn btn-ghost'>Trading conditions</Link>
      </PageHero>

      <section className='mx-auto grid max-w-6xl gap-5 px-4 py-16 sm:grid-cols-2 lg:grid-cols-4'>
        {ACCOUNT_TYPES.map((t) => (
          <div key={t.slug} className='flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'>
            <h2 className='text-xl font-semibold text-ink'>{t.name}</h2>
            <p className='mt-2 text-sm leading-6 text-slate-600'>{t.description}</p>
            <ul className='mt-5 flex-1 space-y-2 text-sm text-slate-700'>
              {[`Spread from ${t.spread_from} pips`, Number(t.commission_per_lot) === 0 ? 'No commission' : `Commission $${t.commission_per_lot} per lot`, `Leverage up to 1:${t.max_leverage}`, `Starting balance $${t.starting_balance}`].map((x) => (
                <li key={x} className='flex items-start gap-2'>
                  <span className='mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-brand text-[9px] font-bold text-ink'>&#10003;</span>{x}
                </li>
              ))}
            </ul>
            <Link href='/register' className='btn btn-primary mt-6'>Open account</Link>
          </div>
        ))}
      </section>

      <section className='bg-navy text-white'>
        <div className='mx-auto max-w-5xl px-4 py-20'>
          <h2 className='text-center text-3xl font-semibold'>Compare at a glance</h2>
          <div className='mt-10 overflow-x-auto'>
            <table className='w-full min-w-[620px] text-left text-sm'>
              <thead>
                <tr className='border-b border-slate-700 text-xs text-slate-400'>
                  <th className='py-3 font-medium'>&nbsp;</th>
                  {ACCOUNT_TYPES.map((t) => <th key={t.slug} className='py-3 font-semibold text-brand'>{t.name}</th>)}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, get]) => (
                  <tr key={label} className='border-b border-slate-800'>
                    <td className='py-4 text-slate-400'>{label}</td>
                    {ACCOUNT_TYPES.map((t) => <td key={t.slug} className='py-4 font-medium'>{get(t)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className='mt-6 text-center text-[11px] text-slate-500'>Illustrative simulator settings. They can be changed by administrators and apply to accounts opened afterwards.</p>
        </div>
      </section>

      <div className='pt-24'><CtaBand /></div>
    </>
  );
}
