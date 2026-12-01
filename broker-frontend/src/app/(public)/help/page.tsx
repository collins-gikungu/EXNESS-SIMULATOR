import { PageHero } from '@/components/PageHero';
import { FAQ } from '@/lib/content';

export default function HelpPage() {
  return (
    <>
      <PageHero title='Help and support' subtitle='Answers to common questions about the simulator.' />
      <section className='mx-auto max-w-3xl space-y-3 px-4 py-12'>
        {FAQ.map((f) => (
          <details key={f.q} className='card group'>
            <summary className='cursor-pointer font-semibold text-ink'>{f.q}</summary>
            <p className='mt-2 text-sm text-slate-600'>{f.a}</p>
          </details>
        ))}
      </section>
    </>
  );
}
