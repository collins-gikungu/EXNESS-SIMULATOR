'use client';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { AuthCard } from '@/components/AuthCard';
import { useAuth } from '@/components/AuthProvider';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const u = await login(email, password);
      router.push(u.role === 'admin' ? '/admin' : '/personal-area');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign in failed');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthCard title='Sign in' subtitle='Access your Personal Area.'>
      <form onSubmit={onSubmit} className='space-y-4'>
        <div><label className='label'>Email</label><input className='input' type='email' required autoComplete='email' value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><label className='label'>Password</label><input className='input' type='password' required autoComplete='current-password' value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        {error && <p className='text-sm text-red-600'>{error}</p>}
        <button className='btn btn-primary w-full' disabled={busy}>{busy ? 'Signing in...' : 'Sign in'}</button>
      </form>
      <div className='mt-4 flex justify-between text-sm'>
        <Link href='/forgot-password' className='underline'>Forgot password?</Link>
        <Link href='/register' className='underline'>Create an account</Link>
      </div>
      <p className='mt-6 text-xs text-slate-500'>This is your website login. It is separate from your MT5 trading-account login.</p>
    </AuthCard>
  );
}
