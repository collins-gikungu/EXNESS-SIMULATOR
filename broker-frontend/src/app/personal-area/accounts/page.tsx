'use client';
import Link from 'next/link';
import { useState } from 'react';
import { StatusBadge } from '@/components/StatusBadge';
import { api } from '@/lib/api';
import { typeName } from '@/lib/content';
import { money } from '@/lib/format';
import { useAsync } from '@/lib/useAsync';

export default function AccountsPage() {
  const [showArchived, setShowArchived] = useState(false);
  const { data, error, loading } = useAsync(() => api.listAccounts(showArchived), [showArchived]);

  return (
    <div className='space-y-4'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <h1 className='text-2xl font-bold text-ink'>Trading accounts</h1>
        <Link href='/personal-area/accounts/new' className='btn btn-primary'>Open new account</Link>
      </div>
      <label className='flex items-center gap-2 text-sm text-slate-600'>
        <input type='checkbox' checked={showArchived} onChange={(e) => setShowArchived(e.target.checked)} /> Show archived accounts
      </label>
      {loading && <p className='text-slate-500'>Loading...</p>}
      {error && <p className='text-red-600'>{error}</p>}
      {data && (
        <div className='card overflow-x-auto !p-0'>
          <table className='w-full min-w-[640px] text-sm'>
            <thead><tr className='border-b bg-slate-50 text-left'><th className='p-3'>Account</th><th className='p-3'>Type</th><th className='p-3'>Leverage</th><th className='p-3 text-right'>Balance</th><th className='p-3'>Status</th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={5} className='p-6 text-center text-slate-500'>No accounts to show.</td></tr>}
              {data.map((a) => (
                <tr key={a.id} className='border-b last:border-0 hover:bg-slate-50'>
                  <td className='p-3'><Link href={`/personal-area/accounts/${a.id}`} className='font-semibold text-ink underline'>{a.nickname ?? `#${a.login}`}</Link><div className='font-mono text-xs text-slate-500'>#{a.login}</div></td>
                  <td className='p-3'>{typeName(a.account_type)}</td>
                  <td className='p-3'>1:{a.leverage}</td>
                  <td className='p-3 text-right font-medium'>{money(a.balance, a.currency)}</td>
                  <td className='p-3'><StatusBadge status={a.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
