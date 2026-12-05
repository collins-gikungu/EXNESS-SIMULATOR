import Link from 'next/link';

export function CtaBand({
  title = 'Practise with configurable trading conditions',
  text = 'Choose the account type, spreads and leverage you want to rehearse with.',
}: {
  title?: string;
  text?: string;
}) {
  return (
    <section className='pb-24'>
      <div className='h-44 bg-gradient-to-r from-yellow-300 via-brand to-yellow-100' />
      <div className='mx-auto -mt-16 max-w-3xl px-4'>
        <div className='flex flex-col items-start justify-between gap-6 rounded-md bg-navy p-8 text-white md:flex-row md:items-center'>
          <div>
            <h2 className='text-2xl font-semibold'>{title}</h2>
            <p className='mt-2 max-w-md text-sm text-slate-300'>{text}</p>
          </div>
          <div className='flex gap-3'>
            <Link href='/register' className='btn btn-primary'>Register</Link>
            <Link href='/accounts' className='btn bg-slate-800 text-white hover:bg-slate-700'>Compare</Link>
          </div>
        </div>
      </div>
    </section>
  );
}
