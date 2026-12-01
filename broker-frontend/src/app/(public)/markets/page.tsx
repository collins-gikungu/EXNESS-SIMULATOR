import { PageHero } from '@/components/PageHero';
import { MARKETS } from '@/lib/content';

export default function MarketsPage() {
  return (
    <>
      <PageHero title='Markets' subtitle='Instruments available in the MT5 Simulator. Prices and execution are simulated.' />
      <section className='mx-auto grid max-w-6xl gap-5 px-4 py-12 md:grid-cols-2 lg:grid-cols-3'>
        {MARKETS.map((m) => (
          <div key={m.name} className='card'>
            <h2 className='text-lg font-bold text-ink'>{m.name}</h2>
            <p className='mt-1 text-sm text-slate-600'>{m.blurb}</p>
            <div className='mt-4 flex flex-wrap gap-2'>
              {m.examples.map((e) => (
                <span key={e} className='rounded bg-slate-100 px-2 py-1 font-mono text-xs'>{e}</span>
              ))}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
