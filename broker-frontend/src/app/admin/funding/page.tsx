'use client';
import { useSearchParams } from 'next/navigation';
import { Suspense, useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { dt, money } from '@/lib/format';
import type { FundingKind } from '@/lib/types';
import { useAsync } from '@/lib/useAsync';
import { useDebounce } from '@/lib/useDebounce';

function FundingForm() {
  const params = useSearchParams();
  const [q, setQ] = useState(params.get('q') ?? '');
  const dq = useDebounce(q);
  const accts = useAsync(() => api.adminAccounts(dq || undefined), [dq]);
  const [accountId, setAccountId] = useState(params.get('account') ?? '');
  const [kind, setKind] = useState<FundingKind>('credit');
  const [amount, setAmount] = useState('');
  const [reason, setReason] = useState('');
  const [idem, setIdem] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const ledger = useAsync(() => (accountId ? api.adminAccountLedger(accountId) : Promise.resolve([])), [accountId]);
  const selected = accts.data?.find((a) => a.id === accountId);

  useEffect(() => {
    setIdem(crypto.randomUUID());
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!accountId) return setMsg({ ok: false, text: 'Select an account first' });
    if (!/^-?\d+(\.\d{1,8})?$/.test(amount) || Number(amount) === 0) return setMsg({ ok: false, text: 'Enter a valid non-zero amount, for example 250.00' });
    if (kind !== 'adjust' && amount.startsWith('-')) return setMsg({ ok: false, text: 'Amount must be positive for credit and debit. Use Adjustment for a signed correction.' });
    if (reason.trim().length < 5) return setMsg({ ok: false, text: 'A reason of at least 5 characters is required' });
    if (!window.confirm(`${kind.toUpperCase()} ${amount} USD on account #${selected?.login ?? accountId}?\nReason: ${reason.trim()}`)) return;
    setBusy(true);
    try {
      const r = await api.adminFund(kind, { account_id: accountId, amount, reason: reason.trim(), idempotency_key: idem });
      setMsg({ ok: true, text: `${r.replayed ? 'Already applied (replayed). ' : 'Recorded. '}New balance ${money(r.balance)}` });
      setAmount('');
      setReason('');
      setIdem(crypto.randomUUID());
      accts.reload();
      ledger.reload();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-ink'>Virtual funding</h1>
        <p className='text-sm text-slate-500'>Simulated funds only. Every operation appends a ledger entry and an audit log record. Balances are never edited directly.</p>
      </div>
      <div className='grid gap-6 lg:grid-cols-2'>
        <div className='card space-y-3'>
          <label className='label'>Find account</label>
          <input className='input' placeholder='Login, nickname or customer email' value={q} onChange={(e) => setQ(e.target.value)} />
          <div className='max-h-64 divide-y overflow-y-auto rounded-lg border'>
            {accts.data?.length === 0 && <p className='p-3 text-sm text-slate-500'>No accounts found.</p>}
            {accts.data?.filter((a) => a.status !== 'archived').map((a) => (
              <button type='button' key={a.id} onClick={() => setAccountId(a.id)} className={`flex w-full items-center justify-between p-3 text-left text-sm hover:bg-slate-50 ${a.id === accountId ? 'bg-slate-100' : ''}`}>
                <span><span className='font-mono font-semibold'>#{a.login}</span> <span className='text-slate-500'>{a.owner_email}</span></span>
                <span className='font-medium'>{money(a.balance, a.currency)}</span>
              </button>
            ))}
          </div>
        </div>
        <form onSubmit={submit} className='card space-y-4'>
          <p className='text-sm'>{selected ? <>Selected: <strong className='font-mono'>#{selected.login}</strong> ({selected.owner_email}), balance <strong>{money(selected.balance, selected.currency)}</strong></> : <span className='text-slate-500'>No account selected</span>}</p>
          <div className='grid grid-cols-3 gap-2'>
            {(['credit', 'debit', 'adjust'] as FundingKind[]).map((k) => (
              <button type='button' key={k} onClick={() => setKind(k)} className={`btn ${kind === k ? 'btn-primary' : 'btn-ghost'} capitalize`}>{k === 'adjust' ? 'Adjustment' : k}</button>
            ))}
          </div>
          <div><label className='label'>Amount (USD){kind === 'adjust' ? ' - negative allowed' : ''}</label><input className='input' inputMode='decimal' value={amount} onChange={(e) => setAmount(e.target.value)} placeholder='250.00' /></div>
          <div><label className='label'>Reason (required)</label><textarea className='input' rows={3} value={reason} onChange={(e) => setReason(e.target.value)} placeholder='Why is this change being made?' /></div>
          <p className='text-xs text-slate-500'>Idempotency key: <span className='font-mono'>{idem.slice(0, 8)}...</span> (resubmitting the same operation will not apply it twice)</p>
          {msg && <p className={`text-sm ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>}
          <button className='btn btn-primary' disabled={busy || !idem}>{busy ? 'Recording...' : 'Record operation'}</button>
        </form>
      </div>
      {accountId && (
        <div className='card overflow-x-auto !p-0'>
          <h2 className='p-4 text-lg font-bold text-ink'>Ledger for selected account</h2>
          <table className='w-full min-w-[560px] text-sm'>
            <thead><tr className='border-y bg-slate-50 text-left'><th className='p-3'>Date</th><th className='p-3'>Type</th><th className='p-3'>Reason</th><th className='p-3 text-right'>Amount</th></tr></thead>
            <tbody>
              {ledger.data?.map((e) => (
                <tr key={e.id} className='border-b last:border-0'>
                  <td className='p-3 whitespace-nowrap'>{dt(e.created_at)}</td><td className='p-3 font-mono text-xs'>{e.entry_type}</td><td className='p-3'>{e.reason}</td>
                  <td className={`p-3 text-right font-medium ${Number(e.amount) < 0 ? 'text-red-600' : 'text-green-700'}`}>{money(e.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default function AdminFundingPage() {
  return (
    <Suspense fallback={<p className='text-slate-500'>Loading...</p>}>
      <FundingForm />
    </Suspense>
  );
}
