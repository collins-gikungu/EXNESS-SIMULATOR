'use client';
import { api } from '@/lib/api';
import { money } from '@/lib/format';
import { useAsync } from '@/lib/useAsync';

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className='card'>
      <p className='text-sm text-slate-500'>{label}</p>
      <p className='mt-1 text-3xl font-bold text-ink'>{value}</p>
    </div>
  );
}

export default function AdminOverview() {
  const { data, error, loading } = useAsync(() => api.adminDashboard(), []);
  const s = data?.accounts_by_status ?? {};
  return (
    <div className='space-y-6'>
      <h1 className='text-2xl font-bold text-ink'>Overview</h1>
      {loading && <p className='text-slate-500'>Loading...</p>}
      {error && <p className='text-red-600'>{error}</p>}
      {data && (
        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
          <Stat label='Customers' value={data.users} />
          <Stat label='Total virtual balance' value={money(data.total_virtual_balance)} />
          <Stat label='Ledger entries' value={data.ledger_entries} />
          <Stat label='Active accounts' value={s.active ?? 0} />
          <Stat label='Suspended accounts' value={s.suspended ?? 0} />
          <Stat label='Archived accounts' value={s.archived ?? 0} />
        </div>
      )}
    </div>
  );
}
