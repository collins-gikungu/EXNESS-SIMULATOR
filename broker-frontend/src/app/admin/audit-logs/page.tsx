'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { dt } from '@/lib/format';
import { useAsync } from '@/lib/useAsync';

const ACTIONS = [
  'customer.register', 'customer.login', 'customer.login_failed', 'customer.profile_update', 'customer.password_change',
  'account.create', 'account.update', 'account.archive', 'account.suspend', 'account.reactivate',
  'funding.admin_credit', 'funding.admin_debit', 'funding.admin_adjustment',
  'account_type.update', 'trading_condition.update',
];

export default function AdminAuditLogs() {
  const [action, setAction] = useState('');
  const { data, error, loading } = useAsync(() => api.adminAuditLogs(action || undefined), [action]);
  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold text-ink'>Audit logs</h1>
      <select className='input max-w-xs' value={action} onChange={(e) => setAction(e.target.value)}>
        <option value=''>All actions</option>
        {ACTIONS.map((a) => <option key={a} value={a}>{a}</option>)}
      </select>
      {loading && <p className='text-slate-500'>Loading...</p>}
      {error && <p className='text-red-600'>{error}</p>}
      {data && (
        <div className='card overflow-x-auto !p-0'>
          <table className='w-full min-w-[760px] text-sm'>
            <thead><tr className='border-b bg-slate-50 text-left'><th className='p-3'>Time</th><th className='p-3'>Actor</th><th className='p-3'>Action</th><th className='p-3'>Entity</th><th className='p-3'>Details</th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={5} className='p-6 text-center text-slate-500'>No audit records.</td></tr>}
              {data.map((l) => (
                <tr key={l.id} className='border-b align-top last:border-0'>
                  <td className='p-3 whitespace-nowrap'>{dt(l.created_at)}</td><td className='p-3'>{l.actor_email ?? l.actor_id ?? 'system'}</td>
                  <td className='p-3 font-mono text-xs'>{l.action}</td><td className='p-3 text-xs'>{l.entity}<div className='font-mono text-slate-500'>{l.entity_id?.slice(0, 8)}</div></td>
                  <td className='p-3'><pre className='max-w-xs whitespace-pre-wrap break-words font-mono text-xs text-slate-600'>{JSON.stringify(l.meta)}</pre></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
