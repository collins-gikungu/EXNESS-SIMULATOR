'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthCard } from '@/components/AuthCard';
import { useAuth } from '@/components/AuthProvider';

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError('Password must be at least 8 characters');
    if (password !== confirm) return setError('Passwords do not match');
    setBusy(true);
    try {
      await register({ email, password, full_name: fullName });
      router.push('/personal-area');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title='Create your account' subtitle='Free simulated trading accounts with virtual funds.'>
      <form onSubmit={onSubmit} className='space-y-4'>
        <div><label className='label'>Full name</label><input className='input' required value={fullName} onChange={(e) => setFullName(e.target.value)} /></div>
        <div><label className='label'>Email</label><input className='input' type='email' required autoComplete='email' value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className='label'>Password</label><input className='input' type='password' required autoComplete='new-password' value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <div><label className='label'>Confirm password</label><input className='input' type='password' required autoComplete='new-password' value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
        {error && <p className='text-sm text-red-600'>{error}</p>}
        <button className='btn btn-primary w-full' disabled={busy}>{busy ? 'Creating...' : 'Create account'}</button>
      </form>
      <p className='mt-4 text-sm'>Already registered? <Link href='/login' className='underline'>Sign in</Link></p>
      <p className='mt-4 text-xs text-slate-500'>By registering you acknowledge that all accounts and balances are simulated.</p>
    </AuthCard>
  );
}
