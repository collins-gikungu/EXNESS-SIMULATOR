import Link from 'next/link';
import { CtaBand } from '@/components/CtaBand';
import { PageHero } from '@/components/PageHero';
import { FAQ } from '@/lib/content';

export default function HelpPage() {
  return (
    <>
      <PageHero title='Help and support' subtitle='Answers to common questions about the simulator, your accounts and the MT5 Simulator terminal.'>
        <Link href='/register' className='btn btn-primary'>Register</Link>
        <Link href='/platforms' className='btn btn-ghost'>How to connect</Link>
      </PageHero>

      <section className='mx-auto max-w-3xl px-4 pb-20'>
        <h2 className='text-2xl font-semibold text-ink'>Frequently asked questions</h2>
        <div className='mt-6 divide-y divide-slate-200 border-y border-slate-200'>
          {FAQ.map((f) => (
            <details key={f.q} className='group py-5'>
              <summary className='flex cursor-pointer list-none items-center justify-between gap-4 text-base font-medium text-ink [&::-webkit-details-marker]:hidden'>
                {f.q}
                <span className='flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-lg transition group-open:rotate-45 group-open:bg-brand'>+</span>
              </summary>
              <p className='mt-3 pr-10 text-sm leading-6 text-slate-600'>{f.a}</p>
            </details>
          ))}
        </div>

        <div className='mt-14 rounded-2xl bg-slate-50 p-8'>
          <h2 className='text-xl font-semibold text-ink'>Still need help?</h2>
          <p className='mt-2 text-sm leading-6 text-slate-600'>This is an independent simulator without a live support team. Check your account page for connection details, or ask your simulator administrator about funding and account settings.</p>
          <div className='mt-5 flex gap-3'>
            <Link href='/login' className='btn btn-primary'>Sign in</Link>
            <Link href='/platforms' className='btn btn-ghost'>Platforms</Link>
          </div>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
