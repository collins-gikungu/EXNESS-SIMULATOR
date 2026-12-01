export function AuthCard({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <div className='mx-auto w-full max-w-md px-4 py-12'>
      <div className='card'>
        <h1 className='text-2xl font-bold text-ink'>{title}</h1>
        {subtitle && <p className='mt-1 text-sm text-slate-500'>{subtitle}</p>}
        <div className='mt-6'>{children}</div>
      </div>
    </div>
  );
}
