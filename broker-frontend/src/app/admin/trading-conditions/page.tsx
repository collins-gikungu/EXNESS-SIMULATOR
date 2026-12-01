'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import type { Instrument } from '@/lib/types';
import { useAsync } from '@/lib/useAsync';

function Row({ ins }: { ins: Instrument }) {
  const [f, setF] = useState({ min_lot: ins.min_lot, max_lot: ins.max_lot, spread_markup: ins.spread_markup, enabled: ins.enabled });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));

  async function save() {
    setMsg(null);
    try {
      await api.adminUpdateCondition(ins.symbol, f);
      setMsg({ ok: true, text: 'Saved' });
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Error' });
    }
  }

  return (
    <tr className='border-b last:border-0'>
      <td className='p-3 font-mono font-semibold'>{ins.symbol}</td><td className='p-3'>{ins.group}</td>
      <td className='p-3'><input className='input !w-24' value={f.min_lot} onChange={(e) => set('min_lot', e.target.value)} /></td>
      <td className='p-3'><input className='input !w-24' value={f.max_lot} onChange={(e) => set('max_lot', e.target.value)} /></td>
      <td className='p-3'><input className='input !w-24' value={f.spread_markup} onChange={(e) => set('spread_markup', e.target.value)} /></td>
      <td className='p-3'><input type='checkbox' checked={f.enabled} onChange={(e) => set('enabled', e.target.checked)} /></td>
      <td className='p-3'><div className='flex items-center gap-2'><button className='btn btn-ghost !px-2 !py-1' onClick={save}>Save</button>{msg && <span className={`text-xs ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</span>}</div></td>
    </tr>
  );
}

export default function AdminConditions() {
  const { data, error, loading } = useAsync(() => api.adminConditions(), []);
  return (
    <div className='space-y-4'>
      <div>
        <h1 className='text-2xl font-bold text-ink'>Trading conditions</h1>
        <p className='text-sm text-slate-500'>Per-instrument settings for the simulator. The MT5 Simulator reads these through the shared API once integrated.</p>
      </div>
      {loading && <p className='text-slate-500'>Loading...</p>}
      {error && <p className='text-red-600'>{error}</p>}
      {data && (
        <div className='card overflow-x-auto !p-0'>
          <table className='w-full min-w-[760px] text-sm'>
            <thead><tr className='border-b bg-slate-50 text-left'><th className='p-3'>Symbol</th><th className='p-3'>Group</th><th className='p-3'>Min lot</th><th className='p-3'>Max lot</th><th className='p-3'>Spread markup (pips)</th><th className='p-3'>Enabled</th><th className='p-3'></th></tr></thead>
            <tbody>{data.map((i) => <Row key={i.symbol} ins={i} />)}</tbody>
          </table>
        </div>
      )}
    </div>
  );
}
