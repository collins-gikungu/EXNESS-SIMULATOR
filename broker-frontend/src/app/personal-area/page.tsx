'use client';
import Link from 'next/link';
import { StatusBadge } from '@/components/StatusBadge';
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/api';
import { typeName } from '@/lib/content';
import { money } from '@/lib/format';
import { useAsync } from '@/lib/useAsync';

export default function Overview() {
  const { user } = useAuth();
  const { data, error, loading } = useAsync(() => api.dashboard(), []);

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold text-ink'>Welcome, {user?.full_name}</h1>
        <p className='text-sm text-slate-500'>Your simulated trading accounts at a glance.</p>
      </div>
      {loading && <p className='text-slate-500'>Loading...</p>}
      {error && <p className='text-red-600'>{error}</p>}
      {data && (
        <>
          <div className='grid gap-4 sm:grid-cols-2'>
            <div className='card'><p className='text-sm text-slate-500'>Total virtual balance</p><p className='mt-1 text-3xl font-bold text-ink'>{money(data.total_balance)}</p></div>
            <div className='card'><p className='text-sm text-slate-500'>Trading accounts</p><p className='mt-1 text-3xl font-bold text-ink'>{data.account_count}</p></div>
          </div>
          <div className='flex items-center justify-between'>
            <h2 className='text-lg font-bold text-ink'>Your accounts</h2>
            <Link href='/personal-area/accounts/new' className='btn btn-primary'>Open new account</Link>
          </div>
          {data.accounts.length === 0 ? (
            <div className='card text-center text-slate-600'>You have no trading accounts yet. Open your first simulated account to get started.</div>
          ) : (
            <div className='grid gap-4 md:grid-cols-2'>
              {data.accounts.map((a) => (
                <Link key={a.id} href={`/personal-area/accounts/${a.id}`} className='card block hover:border-ink'>
                  <div className='flex items-start justify-between'>
                    <div><p className='font-semibold text-ink'>{a.nickname ?? `${typeName(a.account_type)} account`}</p><p className='font-mono text-sm text-slate-500'>#{a.login}</p></div>
                    <StatusBadge status={a.status} />
                  </div>
                  <p className='mt-4 text-2xl font-bold'>{money(a.balance, a.currency)}</p>
                  <p className='mt-1 text-xs text-slate-500'>{typeName(a.account_type)} - 1:{a.leverage}</p>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
