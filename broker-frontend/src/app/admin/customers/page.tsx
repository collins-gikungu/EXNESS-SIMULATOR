'use client';
import { useState } from 'react';
import { api } from '@/lib/api';
import { useAsync } from '@/lib/useAsync';
import { useDebounce } from '@/lib/useDebounce';

export default function AdminCustomers() {
  const [q, setQ] = useState('');
  const dq = useDebounce(q);
  const { data, error, loading } = useAsync(() => api.adminUsers(dq || undefined), [dq]);
  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-bold text-ink'>Customers</h1>
      <input className='input max-w-sm' placeholder='Search by name or email' value={q} onChange={(e) => setQ(e.target.value)} />
      {loading && <p className='text-slate-500'>Loading...</p>}
      {error && <p className='text-red-600'>{error}</p>}
      {data && (
        <div className='card overflow-x-auto !p-0'>
          <table className='w-full min-w-[560px] text-sm'>
            <thead><tr className='border-b bg-slate-50 text-left'><th className='p-3'>Name</th><th className='p-3'>Email</th><th className='p-3'>Role</th><th className='p-3'>Status</th></tr></thead>
            <tbody>
              {data.length === 0 && <tr><td colSpan={4} className='p-6 text-center text-slate-500'>No customers found.</td></tr>}
              {data.map((u) => (
                <tr key={u.id} className='border-b last:border-0'>
                  <td className='p-3 font-medium'>{u.full_name}</td><td className='p-3'>{u.email}</td><td className='p-3 capitalize'>{u.role}</td><td className='p-3 capitalize'>{u.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
