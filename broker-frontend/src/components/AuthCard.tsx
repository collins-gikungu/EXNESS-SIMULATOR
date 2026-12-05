import { Logo } from './Logo';

export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className='mx-auto w-full max-w-md px-4 py-14'>
      <div className='mb-8 flex justify-center'><Logo /></div>
      <div className='rounded-2xl border border-slate-200 bg-white p-8 shadow-sm'>
        <h1 className='text-2xl font-semibold text-ink'>{title}</h1>
        {subtitle && <p className='mt-1 text-sm text-slate-500'>{subtitle}</p>}
        <div className='mt-6'>{children}</div>
      </div>
    </div>
  );
}
