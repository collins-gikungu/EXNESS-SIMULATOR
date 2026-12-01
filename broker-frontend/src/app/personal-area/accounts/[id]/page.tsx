'use client';
import Link from 'next/link';
import { useParams, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { typeName } from '@/lib/content';
import { dt, money } from '@/lib/format';
import type { Account } from '@/lib/types';
import { useAsync } from '@/lib/useAsync';

function Row({ label, value, copy }: { label: string; value: string; copy?: boolean }) {
  const [done, setDone] = useState(false);
  return (
    <div className='flex items-center justify-between gap-3 border-b py-2 text-sm last:border-0'>
      <span className='text-slate-500'>{label}</span>
      <span className='flex items-center gap-2 font-mono font-medium'>
        {value}
        {copy && (
          <button type='button' className='rounded border px-2 py-0.5 text-xs font-sans hover:bg-slate-50' onClick={() => { navigator.clipboard.writeText(value); setDone(true); setTimeout(() => setDone(false), 1500); }}>{done ? 'Copied' : 'Copy'}</button>
        )}
      </span>
    </div>
  );
}

function Settings({ account, onChanged }: { account: Account; onChanged: () => void }) {
  const [nickname, setNickname] = useState(account.nickname ?? '');
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function run(fn: () => Promise<unknown>, okText: string) {
    setMsg(null);
    try {
      await fn();
      setMsg({ ok: true, text: okText });
      onChanged();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong' });
    }
  }

  return (
    <div className='card space-y-6'>
      <h2 className='text-lg font-bold text-ink'>Account settings</h2>
      <form className='space-y-2' onSubmit={(e) => { e.preventDefault(); run(() => api.updateAccount(account.id, { nickname }), 'Nickname saved'); }}>
        <label className='label'>Nickname</label>
        <div className='flex gap-2'><input className='input' maxLength={60} value={nickname} onChange={(e) => setNickname(e.target.value)} /><button className='btn btn-ghost'>Save</button></div>
      </form>
      <form className='space-y-2' onSubmit={(e) => {
        e.preventDefault();
        if (pw.length < 8) return setMsg({ ok: false, text: 'Trading password must be at least 8 characters' });
        if (pw !== pw2) return setMsg({ ok: false, text: 'Passwords do not match' });
        run(async () => { await api.updateAccount(account.id, { new_trading_password: pw }); setPw(''); setPw2(''); }, 'Trading password updated');
      }}>
        <label className='label'>Reset trading password</label>
        <div className='grid gap-2 sm:grid-cols-2'>
          <input className='input' type='password' autoComplete='new-password' placeholder='New password' value={pw} onChange={(e) => setPw(e.target.value)} />
          <input className='input' type='password' autoComplete='new-password' placeholder='Confirm new password' value={pw2} onChange={(e) => setPw2(e.target.value)} />
        </div>
        <button className='btn btn-ghost'>Update trading password</button>
      </form>
      <div className='border-t pt-4'>
        <h3 className='font-semibold text-ink'>Archive account</h3>
        <p className='mt-1 text-sm text-slate-600'>Archived accounts are hidden from your lists and can no longer be used to log in. Transaction history is kept.</p>
        <button className='btn btn-danger mt-3' onClick={() => { if (window.confirm('Archive this account? It will no longer be usable in the MT5 Simulator.')) run(() => api.archiveAccount(account.id), 'Account archived'); }}>Archive account</button>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>}
    </div>
  );
}

export default function AccountDetailPage() {
  const { id } = useParams<{ id: string }>();
  const created = useSearchParams().get('created') === '1';
  const acct = useAsync(() => api.getAccount(id), [id]);
  const ledger = useAsync(() => api.accountLedger(id), [id]);
  const reload = () => { acct.reload(); ledger.reload(); };
  const a = acct.data;

  if (acct.loading && !a) return <p className='text-slate-500'>Loading...</p>;
  if (acct.error || !a) return <p className='text-red-600'>{acct.error ?? 'Account not found'}</p>;

  return (
    <div className='space-y-6'>
      <div><Link href='/personal-area/accounts' className='text-sm underline'>Back to accounts</Link></div>
      {created && (
        <div className='rounded-lg border border-green-300 bg-green-50 p-4 text-sm text-green-900'>
          Account created. Use the credentials below in the MT5 Simulator, with the trading password you just chose. It cannot be shown again.
        </div>
      )}
      <div className='flex flex-wrap items-start justify-between gap-3'>
        <div><h1 className='text-2xl font-bold text-ink'>{a.nickname ?? `${typeName(a.account_type)} account`}</h1><p className='font-mono text-sm text-slate-500'>#{a.login}</p></div>
        <StatusBadge status={a.status} />
      </div>
      <div className='grid gap-4 lg:grid-cols-2'>
        <div className='card'><p className='text-sm text-slate-500'>Virtual balance</p><p className='mt-1 text-3xl font-bold text-ink'>{money(a.balance, a.currency)}</p>
          <div className='mt-4'><Row label='Type' value={typeName(a.account_type)} /><Row label='Leverage' value={`1:${a.leverage}`} /><Row label='Currency' value={a.currency} /><Row label='Opened' value={dt(a.created_at)} /></div>
        </div>
        <div className='card'><h2 className='font-bold text-ink'>Connection details</h2><p className='mb-2 text-xs text-slate-500'>For Connect with an existing trade account in the MT5 Simulator.</p>
          <Row label='Broker' value={a.broker} /><Row label='Server' value={a.server} copy /><Row label='Login' value={String(a.login)} copy /><Row label='Password' value='your trading password' /><Row label='Environment' value={a.environment} />
        </div>
      </div>
      {a.status !== 'archived' ? <Settings key={a.nickname ?? ''} account={a} onChanged={reload} /> : <p className='text-sm text-slate-500'>This account is archived and read-only.</p>}
      <div className='card overflow-x-auto !p-0'>
        <h2 className='p-4 text-lg font-bold text-ink'>Ledger</h2>
        <table className='w-full min-w-[560px] text-sm'>
          <thead><tr className='border-y bg-slate-50 text-left'><th className='p-3'>Date</th><th className='p-3'>Type</th><th className='p-3'>Reason</th><th className='p-3 text-right'>Amount</th></tr></thead>
          <tbody>
            {ledger.data?.length === 0 && <tr><td colSpan={4} className='p-6 text-center text-slate-500'>No entries yet.</td></tr>}
            {ledger.data?.map((e) => (
              <tr key={e.id} className='border-b last:border-0'>
                <td className='p-3 whitespace-nowrap'>{dt(e.created_at)}</td><td className='p-3 font-mono text-xs'>{e.entry_type}</td><td className='p-3'>{e.reason}</td>
                <td className={`p-3 text-right font-medium ${Number(e.amount) < 0 ? 'text-red-600' : 'text-green-700'}`}>{money(e.amount, a.currency)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
