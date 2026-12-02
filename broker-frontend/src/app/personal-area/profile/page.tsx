'use client';
import { useState } from 'react';
import { useAuth } from '@/components/AuthProvider';
import { api } from '@/lib/api';

type Msg = { ok: boolean; text: string } | null;

export default function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.full_name ?? '');
  const [nameMsg, setNameMsg] = useState<Msg>(null);
  const [nameBusy, setNameBusy] = useState(false);
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [pwMsg, setPwMsg] = useState<Msg>(null);
  const [pwBusy, setPwBusy] = useState(false);

  if (!user) return null;

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setNameMsg(null);
    if (!name.trim()) return setNameMsg({ ok: false, text: 'Name cannot be empty' });
    setNameBusy(true);
    try {
      await updateProfile(name);
      setNameMsg({ ok: true, text: 'Profile updated' });
    } catch (err) {
      setNameMsg({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong' });
    } finally {
      setNameBusy(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwMsg(null);
    if (next.length < 8) return setPwMsg({ ok: false, text: 'New password must be at least 8 characters' });
    if (next !== confirm) return setPwMsg({ ok: false, text: 'New passwords do not match' });
    if (next === cur) return setPwMsg({ ok: false, text: 'New password must be different from the current one' });
    setPwBusy(true);
    try {
      await api.changePassword({ current_password: cur, new_password: next });
      setCur('');
      setNext('');
      setConfirm('');
      setPwMsg({ ok: true, text: 'Password changed' });
    } catch (err) {
      setPwMsg({ ok: false, text: err instanceof Error ? err.message : 'Something went wrong' });
    } finally {
      setPwBusy(false);
    }
  }

  return (
    <div className='max-w-xl space-y-6'>
      <h1 className='text-2xl font-bold text-ink'>Profile and security</h1>

      <form onSubmit={saveName} className='card space-y-4'>
        <h2 className='font-bold text-ink'>Profile</h2>
        <div><label className='label'>Full name</label><input className='input' maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div><label className='label'>Email</label><input className='input bg-slate-50' value={user.email} disabled /><p className='mt-1 text-xs text-slate-500'>Your email is your sign-in name and cannot be changed here.</p></div>
        {nameMsg && <p className={`text-sm ${nameMsg.ok ? 'text-green-700' : 'text-red-600'}`}>{nameMsg.text}</p>}
        <button className='btn btn-primary' disabled={nameBusy}>{nameBusy ? 'Saving...' : 'Save profile'}</button>
      </form>

      <form onSubmit={savePassword} className='card space-y-4'>
        <h2 className='font-bold text-ink'>Change website password</h2>
        <div><label className='label'>Current password</label><input className='input' type='password' autoComplete='current-password' required value={cur} onChange={(e) => setCur(e.target.value)} /></div>
        <div className='grid gap-4 sm:grid-cols-2'>
          <div><label className='label'>New password</label><input className='input' type='password' autoComplete='new-password' required value={next} onChange={(e) => setNext(e.target.value)} /></div>
          <div><label className='label'>Confirm new password</label><input className='input' type='password' autoComplete='new-password' required value={confirm} onChange={(e) => setConfirm(e.target.value)} /></div>
        </div>
        {pwMsg && <p className={`text-sm ${pwMsg.ok ? 'text-green-700' : 'text-red-600'}`}>{pwMsg.text}</p>}
        <button className='btn btn-primary' disabled={pwBusy}>{pwBusy ? 'Changing...' : 'Change password'}</button>
      </form>

      <div className='card text-sm text-slate-600'>
        <h2 className='font-bold text-ink'>Trading passwords</h2>
        <p className='mt-2'>This password protects your website login only. Each trading account has its own trading password, used to log in to the MT5 Simulator. Manage it in the settings of that account.</p>
      </div>
    </div>
  );
}
