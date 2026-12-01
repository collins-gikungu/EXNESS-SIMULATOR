import Link from 'next/link';
import { PageHero } from '@/components/PageHero';
import { BROKER } from '@/lib/content';

export default function PlatformsPage() {
  return (
    <>
      <PageHero title='Platforms' subtitle='Trade your simulated accounts in the separate MT5 Simulator terminal.' />
      <section className='mx-auto max-w-4xl space-y-6 px-4 py-12'>
        <div className='card'>
          <h2 className='text-lg font-bold text-ink'>MT5 Simulator</h2>
          <p className='mt-1 text-sm text-slate-600'>An independent, MetaTrader-5-inspired terminal. It does not create accounts. It logs in to accounts you open here.</p>
        </div>
        <div className='card'>
          <h2 className='text-lg font-bold text-ink'>How to connect</h2>
          <ol className='mt-2 list-decimal space-y-1 pl-5 text-sm text-slate-700'>
            <li>Open a trading account in your Personal Area.</li>
            <li>In the MT5 Simulator choose Connect with an existing trade account.</li>
            <li>Enter the details below, using your own trading password.</li>
          </ol>
          <dl className='mt-4 grid grid-cols-[120px_1fr] gap-y-1 text-sm'>
            <dt className='text-slate-500'>Broker</dt><dd className='font-medium'>{BROKER.name}</dd>
            <dt className='text-slate-500'>Server</dt><dd className='font-mono font-medium'>{BROKER.server}</dd>
            <dt className='text-slate-500'>Login</dt><dd className='font-medium'>Your account number</dd>
            <dt className='text-slate-500'>Password</dt><dd className='font-medium'>Your trading password</dd>
          </dl>
        </div>
        <Link href='/register' className='btn btn-primary'>Open an account</Link>
      </section>
    </>
  );
}
