'use client';
import Link from 'next/link';
import { useState } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { typeName } from '@/lib/content';
import { money } from '@/lib/format';
import type { AdminAccount } from '@/lib/types';
import { useAsync } from '@/lib/useAsync';
import { useDebounce } from '@/lib/useDebounce';

export default function AdminAccounts() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const dq = useDebounce(q);
  const { data, error, loading, reload } = useAsync(() => api.adminAccounts(dq || undefined, status || undefined), [dq, status]);
  const [pending, setPending] = useState<{ a: AdminAccount; action: 'suspend' | 'reactivate' } | null>(null);
  const [reason, setReason] = useState('');
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  async function confirm() {
    if (!pending) return;
    if (reason.trim().length < 5) return setMsg({ ok: false, text: 'Enter a reason of at least 5 characters' });
    setBusy(true);
    setMsg(null);
    try {
      await api.adminSetStatus(pending.a.id, pending.action, reason.trim());
      setMsg({ ok: true, text: `Account #${pending.a.login} ${pending.action === 'suspend' ? 'suspended' : 'reactivated'}` });
      setPending(null);
      setReason('');
      reload();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold text-ink'>Trading accounts</h1>
      <div className='flex flex-wrap gap-3'>
        <input className='input max-w-sm' placeholder='Search login, nickname or customer email' value={q} onChange={(e) => setQ(e.target.value)} />
        <select className='input max-w-[180px]' value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value=''>All statuses</option><option value='active'>Active</option><option value='suspended'>Suspended</option><option value='archived'>Archived</option>
        </select>
      </div>
      {pending && (
        <div className='card space-y-3 border-ink'>
          <p className='text-sm'><strong className='capitalize'>{pending.action}</strong> account <span className='font-mono'>#{pending.a.login}</span> ({pending.a.owner_email}). A reason is required and will be audited.</p>
          <input className='input' placeholder='Reason' value={reason} onChange={(e) => setReason(e.target.value)} />
          <div className='flex gap-2'><button className='btn btn-primary' disabled={busy} onClick={confirm}>Confirm</button><button className='btn btn-ghost' onClick={() => { setPending(null); setReason(''); }}>Cancel</button></div>
        </div>
      )}
      {msg && <p className={`text-sm ${msg.ok ? 'text-green-700' : 'text-red-600'}`}>{msg.text}</p>}
      {loading && <p className='text-slate-500'>Loading...</p>}
      {error && <p className='text-red-600'>{error}</p>}
      {data && (
        <div className='card overflow-x-auto !p-0'>
          <table className='w-full min-w-[760px] text-sm'>
            <thead><tr className='border-b bg-slate-50 text-left'><th className='p-3'>Login</th><th className='p-3'>Customer</th><th className='p-3'>Type</th><th className='p-3 text-right'>Balance</th><th className='p-3'>Status</th><th className='p-3'>Actions</th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={6} className='p-6 text-center text-slate-500'>No accounts found.</td></tr>}
              {data.map((a) => (
                <tr key={a.id} className='border-b last:border-0'>
                  <td className='p-3 font-mono'>#{a.login}<div className='font-sans text-xs text-slate-500'>{a.nickname}</div></td>
                  <td className='p-3'>{a.owner_email}</td><td className='p-3'>{typeName(a.account_type)} 1:{a.leverage}</td>
                  <td className='p-3 text-right font-medium'>{money(a.balance, a.currency)}</td><td className='p-3'><StatusBadge status={a.status} /></td>
                  <td className='p-3'>
                    <div className='flex flex-wrap gap-2'>
                      {a.status !== 'archived' && <Link className='btn btn-ghost !px-2 !py-1' href={`/admin/funding?account=${a.id}&q=${a.login}`}>Fund</Link>}
                      {a.status === 'active' && <button className='btn btn-danger !px-2 !py-1' onClick={() => { setPending({ a, action: 'suspend' }); setMsg(null); }}>Suspend</button>}
                      {a.status === 'suspended' && <button className='btn btn-ghost !px-2 !py-1' onClick={() => { setPending({ a, action: 'reactivate' }); setMsg(null); }}>Reactivate</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
