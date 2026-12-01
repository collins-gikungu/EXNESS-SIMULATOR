'use client';
import { useAuth } from '@/components/AuthProvider';

export default function ProfilePage() {
  const { user } = useAuth();
  if (!user) return null;
  return (
    <div className='max-w-xl space-y-6'>
      <h1 className='text-2xl font-bold text-ink'>Profile and security</h1>
      <div className='card space-y-2 text-sm'>
        <div className='flex justify-between'><span className='text-slate-500'>Name</span><span className='font-medium'>{user.full_name}</span></div>
        <div className='flex justify-between'><span className='text-slate-500'>Email</span><span className='font-medium'>{user.email}</span></div>
      </div>
      <div className='card text-sm text-slate-600'>
        <h2 className='font-bold text-ink'>Security</h2>
        <p className='mt-2'>Your website password is separate from each trading-account password. Trading passwords are managed in the settings of each account.</p>
        <p className='mt-2 text-xs text-slate-500'>Editing your profile and changing your website password will be enabled once the matching API routes are agreed.</p>
      </div>
    </div>
  );
}
