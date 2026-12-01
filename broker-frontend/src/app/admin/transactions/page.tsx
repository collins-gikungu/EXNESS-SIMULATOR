'use client';
import { api } from '@/lib/api';
import { dt, money } from '@/lib/format';
import { useAsync } from '@/lib/useAsync';

export default function AdminTransactions() {
  const tx = useAsync(() => api.adminTransactions(), []);
  const accts = useAsync(() => api.adminAccounts(), []);
  const info = (id: string) => accts.data?.find((a) => a.id === id);
  return (
    <div className='space-y-4'>
      <div>
        <h1 className='text-2xl font-bold text-ink'>Transactions</h1>
        <p className='text-sm text-slate-500'>All ledger entries across every account. Entries are append-only.</p>
      </div>
      {tx.loading && <p className='text-slate-500'>Loading...</p>}
      {tx.error && <p className='text-red-600'>{tx.error}</p>}
      {tx.data && (
        <div className='card overflow-x-auto !p-0'>
          <table className='w-full min-w-[720px] text-sm'>
            <thead><tr className='border-b bg-slate-50 text-left'><th className='p-3'>Date</th><th className='p-3'>Account</th><th className='p-3'>Customer</th><th className='p-3'>Type</th><th className='p-3'>Reason</th><th className='p-3 text-right'>Amount</th></tr></thead>
            <tbody>
              {tx.data.length === 0 && <tr><td colSpan={6} className='p-6 text-center text-slate-500'>No transactions yet.</td></tr>}
              {tx.data.map((e) => (
                <tr key={e.id} className='border-b last:border-0'>
                  <td className='p-3 whitespace-nowrap'>{dt(e.created_at)}</td><td className='p-3 font-mono'>#{info(e.account_id)?.login ?? '...'}</td><td className='p-3'>{info(e.account_id)?.owner_email}</td>
                  <td className='p-3 font-mono text-xs'>{e.entry_type}</td><td className='p-3'>{e.reason}</td>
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
