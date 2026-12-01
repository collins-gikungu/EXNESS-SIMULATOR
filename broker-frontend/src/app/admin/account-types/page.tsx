'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import type { AccountTypeInfo } from '@/lib/types';
import { useAsync } from '@/lib/useAsync';

function TypeEditor({ t, onSaved }: { t: AccountTypeInfo; onSaved: () => void }) {
  const [f, setF] = useState({
    description: t.description, spread_from: t.spread_from, commission_per_lot: t.commission_per_lot,
    starting_balance: t.starting_balance, max_leverage: String(t.max_leverage), active: t.active !== false,
  });
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: keyof typeof f, v: string | boolean) => setF((p) => ({ ...p, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    try {
      await api.adminUpdateAccountType(t.slug, { ...f, max_leverage: Number(f.max_leverage) });
      setMsg({ ok: true, text: 'Saved' });
      onSaved();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong' });
    }
  }

  return (
    <form onSubmit={save} className='card space-y-3'>
      <div className='flex items-center justify-between'>
        <h2 className='text-lg font-bold text-ink'>{t.name}</h2>
        <label className='flex items-center gap-2 text-sm'><input type='checkbox' checked={f.active} onChange={(e) => set('active', e.target.checked)} /> Available to customers</label>
      </div>
      <div><label className='label'>Description</label><input className='input' value={f.description} onChange={(e) => set('description', e.target.value)} /></div>
      <div className='grid grid-cols-2 gap-3'>
        <div><label className='label'>Spread from (pips)</label><input className='input' value={f.spread_from} onChange={(e) => set('spread_from', e.target.value)} /></div>
        <div><label className='label'>Commission per lot (USD)</label><input className='input' value={f.commission_per_lot} onChange={(e) => set('commission_per_lot', e.target.value)} /></div>
        <div><label className='label'>Max leverage (1:x)</label><input className='input' inputMode='numeric' value={f.max_leverage} onChange={(e) => set('max_leverage', e.target.value)} /></div>
        <div><label className='label'>Virtual starting balance</label><input className='input' value={f.starting_balance} onChange={(e) => set('starting_balance', e.target.value)} /></div>
      </div>
      <div className='flex items-center gap-3'><button className='btn btn-primary'>Save</button>{msg && <span className={`text-sm ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</span>}</div>
    </form>
  );
}

export default function AdminAccountTypes() {
  const { data, error, loading, reload } = useAsync(() => api.adminAccountTypes(), []);
  return (
    <div className='space-y-4'>
      <div>
        <h1 className='text-2xl font-bold text-ink'>Account types</h1>
        <p className='text-sm text-slate-500'>Changes apply to accounts opened from now on and are recorded in the audit log.</p>
      </div>
      {loading && <p className='text-slate-500'>Loading...</p>}
      {error && <p className='text-red-600'>{error}</p>}
      <div className='grid gap-4 lg:grid-cols-2'>{data?.map((t) => <TypeEditor key={t.slug} t={t} onSaved={reload} />)}</div>
    </div>
  );
}
