import { PageHero } from '@/components/PageHero';
import { ACCOUNT_TYPES } from '@/lib/content';

export default function ConditionsPage() {
  return (
    <>
      <PageHero title='Trading conditions' subtitle='Illustrative conditions for each simulated account type.' />
      <section className='mx-auto max-w-6xl px-4 py-12'>
        <div className='overflow-x-auto'>
          <table className='w-full min-w-[560px] border-collapse text-sm'>
            <thead>
              <tr className='border-b bg-slate-50 text-left'>
                <th className='p-3'>Account type</th><th className='p-3'>Spread from</th><th className='p-3'>Commission / lot</th><th className='p-3'>Max leverage</th><th className='p-3'>Execution</th>
              </tr>
            </thead>
            <tbody>
              {ACCOUNT_TYPES.map((t) => (
                <tr key={t.slug} className='border-b'>
                  <td className='p-3 font-semibold'>{t.name}</td>
                  <td className='p-3'>{t.spread_from} pips</td>
                  <td className='p-3'>{Number(t.commission_per_lot) === 0 ? 'None' : `$${t.commission_per_lot}`}</td>
                  <td className='p-3'>1:{t.max_leverage}</td>
                  <td className='p-3'>Simulated market execution</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className='mt-4 text-xs text-slate-500'>Values are for simulation only and may change when administrators update the trading conditions configuration.</p>
      </section>
    </>
  );
}
