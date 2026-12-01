'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api } from '@/lib/api';
import { ACCOUNT_TYPES, LEVERAGE_OPTIONS } from '@/lib/content';
import { useAsync } from '@/lib/useAsync';

export default function NewAccountPage() {
  const router = useRouter();
  const types = useAsync(() => api.listAccountTypes(), []);
  const list = types.data ?? ACCOUNT_TYPES;
  const [type, setType] = useState(ACCOUNT_TYPES[0].slug);
  const [leverage, setLeverage] = useState(100);
  const [nickname, setNickname] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const selected = list.find((t) => t.slug === type) ?? list[0];
  const levels = LEVERAGE_OPTIONS.filter((l) => l <= (selected?.max_leverage ?? 1));
  const lev = levels.includes(leverage) ? leverage : levels[levels.length - 1] ?? 1;

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!selected) return setError('No account types are available right now');
    if (password.length < 8) return setError('Trading password must be at least 8 characters');
    if (password !== confirm) return setError('Passwords do not match');
    setBusy(true);
    try {
      const acct = await api.createAccount({ account_type: selected.slug, currency: 'USD', leverage: lev, nickname: nickname || undefined, trading_password: password });
      router.push(`/personal-area/accounts/${acct.id}?created=1`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create the account');
      setBusy(false);
    }
  }

  return (
    <div className='max-w-2xl space-y-6'>
      <h1 className='text-2xl font-bold text-ink'>Open a new trading account</h1>
      {types.error && <p className='text-sm text-red-600'>{types.error}</p>}
      <form onSubmit={onSubmit} className='space-y-6'>
        <div className='grid gap-3 sm:grid-cols-2'>
          {list.map((t) => (
            <button type='button' key={t.slug} onClick={() => setType(t.slug)} className={`card text-left ${selected?.slug === t.slug ? '!border-ink ring-1 ring-ink' : ''}`}>
              <p className='font-bold text-ink'>{t.name}</p>
              <p className='mt-1 text-xs text-slate-600'>{t.description}</p>
            </button>
          ))}
        </div>
        <div className='card space-y-4'>
          <div className='grid gap-4 sm:grid-cols-2'>
            <div><label className='label'>Currency</label><input className='input bg-slate-50' value='USD (simulated)' disabled /></div>
            <div><label className='label'>Leverage</label>
              <select className='input' value={lev} onChange={(e) => setLeverage(Number(e.target.value))}>{levels.map((l) => <option key={l} value={l}>1:{l}</option>)}</select>
            </div>
          </div>
          <div><label className='label'>Account nickname (optional)</label><input className='input' maxLength={60} value={nickname} onChange={(e) => setNickname(e.target.value)} placeholder='e.g. Scalping practice' /></div>
          <div className='grid gap-4 sm:grid-cols-2'>
            <div><label className='label'>Trading password</label><input className='input' type='password' autoComplete='new-password' required value={password} onChange={(e) => setPassword(e.target.value)} /></div>
            <div><label className='label'>Confirm trading password</label><input className='input' type='password' autoComplete='new-password' required value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
          </div>
          <p className='text-xs text-slate-500'>You will use this password, together with your account number, to log in to the MT5 Simulator. It is stored as a hash and cannot be shown again.</p>
          {selected && <p className='text-sm text-slate-700'>Virtual starting balance: <strong>${selected.starting_balance}</strong></p>}
        </div>
        {error && <p className='text-sm text-red-600'>{error}</p>}
        <button className='btn btn-primary' disabled={busy || !selected}>{busy ? 'Creating account...' : 'Create account'}</button>
      </form>
    </div>
  );
}
