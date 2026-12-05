export function PageHero({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <section className='bg-white'>
      <div className='mx-auto max-w-6xl px-4 pb-6 pt-16 text-center'>
        <h1 className='text-3xl font-semibold text-ink md:text-5xl'>{title}</h1>
        {subtitle && <p className='mx-auto mt-4 max-w-2xl text-slate-600'>{subtitle}</p>}
      </div>
    </section>
  );
}
