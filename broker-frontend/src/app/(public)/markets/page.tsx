import Link from 'next/link';
import { CtaBand } from '@/components/CtaBand';
import { PageHero } from '@/components/PageHero';
import { INSTRUMENTS, MARKETS } from '@/lib/content';

export default function MarketsPage() {
  return (
    <>
      <PageHero title='Markets' subtitle='Instruments available in the MT5 Simulator across five asset classes. Prices and execution are simulated.'>
        <Link href='/register' className='btn btn-primary'>Register</Link>
        <Link href='/conditions' className='btn btn-ghost'>Trading conditions</Link>
      </PageHero>

      <section className='mx-auto grid max-w-6xl gap-5 px-4 py-16 md:grid-cols-2 lg:grid-cols-3'>
        {MARKETS.map((m) => (
          <div key={m.name} className='rounded-2xl border border-slate-200 bg-white p-6 shadow-sm'>
            <h2 className='text-xl font-semibold text-ink'>{m.name}</h2>
            <p className='mt-2 text-sm leading-6 text-slate-600'>{m.blurb}</p>
            <div className='mt-5 flex flex-wrap gap-2'>
              {m.examples.map((e) => (
                <span key={e} className='rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700'>{e}</span>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className='bg-navy text-white'>
        <div className='mx-auto max-w-5xl px-4 py-20'>
          <h2 className='text-center text-3xl font-semibold'>Instruments at a glance</h2>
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
          <p className='mt-6 text-center text-[11px] text-slate-500'>*Illustrative values for the simulation. Actual simulated spreads depend on the account type and the trading conditions configuration.</p>
        </div>
      </section>

      <div className='pt-24'><CtaBand title='Pick an instrument and start practising' text='Open an account, connect to the MT5 Simulator and trade the markets above with simulated funds.' /></div>
    </>
  );
}
