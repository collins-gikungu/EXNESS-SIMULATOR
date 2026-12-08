import Link from 'next/link';
import { INSTRUMENTS } from '@/lib/content';

const tint: Record<string, string> = {
  Metals: 'bg-amber-400 text-amber-950',
  Energies: 'bg-slate-200 text-slate-900',
  Currencies: 'bg-sky-400 text-sky-950',
  Indices: 'bg-indigo-400 text-indigo-950',
  Crypto: 'bg-orange-400 text-orange-950',
};

/* Compact dark table. Values are illustrative simulator settings. */
export function InstrumentsTable() {
  return (
    <div className='mx-auto mt-8 max-w-3xl overflow-x-auto text-white'>
      <table className='w-full min-w-[540px] text-left text-[13px]'>
        <thead>
          <tr className='border-b border-slate-700 text-[11px] text-slate-400'>
            <th className='py-2.5 font-medium'>Instruments</th>
            <th className='py-2.5 font-medium'>Leverage</th>
            <th className='py-2.5 font-medium'>Avg. spread*</th>
            <th className='py-2.5 font-medium'>Swap-free</th>
            <th className='py-2.5' />
          </tr>
        </thead>
        <tbody>
          {INSTRUMENTS.map((i) => (
            <tr key={i.s} className='border-b border-slate-800'>
              <td className='py-3'>
                <div className='flex items-center gap-3'>
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[9px] font-bold ${tint[i.cat] ?? 'bg-slate-300 text-slate-900'}`}>{i.s.slice(0, 2)}</span>
                  <div>
                    <span className='font-semibold'>{i.s}</span>
                    <span className='block text-[11px] text-slate-400'>{i.n}</span>
                  </div>
                </div>
              </td>
              <td className='py-3 font-medium'>Customizable</td>
              <td className='py-3 font-medium text-amber-300'>{i.spread}</td>
              <td className='py-3 font-medium'>Configurable</td>
              <td className='py-3 text-right text-slate-300'><Link href='/markets' className='hover:text-white'>{i.cat} &rsaquo;</Link></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
