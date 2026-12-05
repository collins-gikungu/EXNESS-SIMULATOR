export function PageHero({ title, subtitle, children }: { title: string; subtitle?: string; children?: React.ReactNode }) {
  return (
    <section className='relative overflow-hidden bg-white'>
      <div className='pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full border-[28px] border-brand/30' aria-hidden='true' />
      <div className='pointer-events-none absolute -bottom-32 -left-24 h-72 w-72 rounded-full border-[28px] border-slate-100' aria-hidden='true' />
      <div className='relative mx-auto max-w-4xl px-4 py-20 text-center md:py-24'>
        <h1 className='text-4xl font-semibold leading-tight text-ink md:text-5xl'>{title}</h1>
        {subtitle && <p className='mx-auto mt-5 max-w-2xl text-lg text-slate-600'>{subtitle}</p>}
        {children && <div className='mt-8 flex flex-wrap justify-center gap-3'>{children}</div>}
      </div>
    </section>
  );
}
