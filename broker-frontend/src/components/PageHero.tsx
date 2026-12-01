export function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className='bg-slate-50'>
      <div className='mx-auto max-w-6xl px-4 py-12'>
        <h1 className='text-3xl font-bold text-ink md:text-4xl'>{title}</h1>
        {subtitle && <p className='mt-2 max-w-2xl text-slate-600'>{subtitle}</p>}
      </div>
    </section>
  );
}
