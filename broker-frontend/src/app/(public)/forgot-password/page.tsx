'use client';
import Link from 'next/link';
import { useState } from 'react';
import { AuthCard } from '@/components/AuthCard';
import { api } from '@/lib/api';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await api.requestPasswordReset(email);
    } catch {
      /* always show the same message so accounts cannot be enumerated */
    } finally {
      setBusy(false);
      setSent(true);
    }
  }

  return (
    <AuthCard title='Reset your password' subtitle='We will email a reset link if the account exists.'>
      {sent ? (
        <p className='text-sm text-slate-700'>If an account exists for that email, a reset link has been sent.</p>
      ) : (
        <form onSubmit={onSubmit} className='space-y-4'>
          <div><label className='label'>Email</label><input className='input' type='email' required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
          <button className='btn btn-primary w-full' disabled={busy}>{busy ? 'Sending...' : 'Send reset link'}</button>
        </form>
      )}
      <p className='mt-4 text-sm'><Link href='/login' className='underline'>Back to sign in</Link></p>
    </AuthCard>
  );
}
