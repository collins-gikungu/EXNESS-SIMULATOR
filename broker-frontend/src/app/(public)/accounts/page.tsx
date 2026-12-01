import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { ACCOUNT_TYPES } from '@/lib/content';

export default function AccountTypesPage() {
  return (
    <>
      <PageHero title='Account types' subtitle='Four simulated account types. Specifications are illustrative and configured by the simulator administrators.' />
      <section className='mx-auto grid max-w-6xl gap-5 px-4 py-12 md:grid-cols-2'>
        {ACCOUNT_TYPES.map((t) => (
          <div key={t.slug} className='card'>
            <h2 className='text-xl font-bold text-ink'>{t.name}</h2>
            <p className='mt-1 text-sm text-slate-600'>{t.description}</p>
            <dl className='mt-4 grid grid-cols-2 gap-y-2 text-sm'>
              <dt className='text-slate-500'>Spread from</dt><dd className='font-medium'>{t.spread_from} pips</dd>
              <dt className='text-slate-500'>Commission per lot</dt><dd className='font-medium'>{Number(t.commission_per_lot) === 0 ? 'None' : `$${t.commission_per_lot}`}</dd>
              <dt className='text-slate-500'>Max leverage</dt><dd className='font-medium'>1:{t.max_leverage}</dd>
              <dt className='text-slate-500'>Virtual starting balance</dt><dd className='font-medium'>${t.starting_balance}</dd>
              <dt className='text-slate-500'>Currency</dt><dd className='font-medium'>USD (simulated)</dd>
            </dl>
          </div>
        ))}
      </section>
      <div className='pb-14 text-center'>
        <Link href='/register' className='btn btn-primary'>Open an account</Link>
      </div>
    </>
  );
}
