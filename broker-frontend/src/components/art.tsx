const candles: [number, number, number][] = [
  [92, 104, 1], [88, 100, 1], [90, 102, 0], [84, 96, 1], [78, 92, 1], [80, 90, 0], [72, 86, 1],
  [66, 80, 1], [68, 78, 0], [58, 72, 1], [52, 66, 1], [48, 60, 1], [50, 58, 0], [40, 54, 1],
];

/* Original app-style mockup used as decoration. Numbers are illustrative. */
export function PhoneApp() {
  return (
    <div aria-hidden='true' className='mx-auto w-[236px] rounded-[2.2rem] border-[7px] border-slate-600 bg-slate-950 p-3 shadow-2xl shadow-black/60'>
      <div className='mx-auto h-3.5 w-16 rounded-full bg-black' />
      <div className='mt-3 flex items-center justify-between px-1 text-[10px] text-slate-400'>
        <span className='font-semibold text-slate-200'>EURUSD</span>
        <span className='rounded bg-slate-800 px-1.5 py-0.5 text-[9px]'>M15</span>
      </div>
      <div className='mt-1 px-1'>
        <p className='text-2xl font-semibold text-white'>1.0842<span className='text-sm text-slate-400'>5</span></p>
        <p className='text-[10px] text-green-400'>+0.18% &nbsp; +19 pts</p>
      </div>
      <svg viewBox='0 0 200 130' className='mt-2 w-full' fill='none'>
        {[20, 45, 70, 95, 120].map((y) => (
          <line key={y} x1='0' x2='200' y1={y} y2={y} stroke='#1e293b' strokeWidth='0.6' />
        ))}
        <line x1='0' x2='200' y1='52' y2='52' stroke='#ffe600' strokeWidth='0.8' strokeDasharray='3 3' />
        {candles.map(([top, bottom, up], i) => {
          const x = 10 + i * 13.5;
          const color = up ? '#22c55e' : '#ef4444';
          return (
            <g key={i}>
              <line x1={x + 3} x2={x + 3} y1={top - 6} y2={bottom + 6} stroke={color} strokeWidth='1' />
              <rect x={x} y={top} width='6' height={bottom - top} rx='1' fill={color} />
            </g>
          );
        })}
      </svg>
      <div className='mt-2 grid grid-cols-2 gap-2 text-center text-white'>
        <div className='rounded-lg bg-red-500 py-1.5 text-[10px] font-semibold'>SELL<span className='block text-xs'>1.08418</span></div>
        <div className='rounded-lg bg-blue-500 py-1.5 text-[10px] font-semibold'>BUY<span className='block text-xs'>1.08422</span></div>
      </div>
      <div className='mt-3 space-y-1.5 px-1 text-[10px]'>
        {[['Balance', '10,000.00'], ['Equity', '10,012.40'], ['Free margin', '9,880.15']].map(([k, v]) => (
          <div key={k} className='flex justify-between'><span className='text-slate-500'>{k}</span><span className='text-slate-200'>{v}</span></div>
        ))}
      </div>
      <div className='mt-3 flex justify-around border-t border-slate-800 pt-2 text-[9px] text-slate-500'>
        {['Quotes', 'Chart', 'Trade', 'History'].map((t, i) => (
          <span key={t} className={i === 1 ? 'font-semibold text-brand' : ''}>{t}</span>
        ))}
      </div>
    </div>
  );
}

export function Terminal() {
  const bars = [40, 65, 50, 80, 60, 95, 75, 110, 90, 120];
  return (
    <div className='rounded-2xl bg-slate-900 p-5 shadow-xl' aria-hidden='true'>
      <div className='mb-4 flex gap-1.5'><span className='h-2.5 w-2.5 rounded-full bg-red-400' /><span className='h-2.5 w-2.5 rounded-full bg-yellow-300' /><span className='h-2.5 w-2.5 rounded-full bg-green-400' /></div>
      <div className='flex h-40 items-end gap-2'>
        {bars.map((h, i) => (
          <div key={i} className={`w-full rounded-sm ${i % 3 === 0 ? 'bg-red-400' : 'bg-green-400'}`} style={{ height: h }} />
        ))}
      </div>
    </div>
  );
}

export function LedgerCard() {
  const rows = [['INITIAL_FUNDING', '+10,000.00', true], ['ADMIN_CREDIT', '+250.00', true], ['ADMIN_DEBIT', '-100.00', false]] as const;
  return (
    <div className='rounded-2xl border border-slate-200 bg-slate-50 p-6 shadow-sm' aria-hidden='true'>
      <p className='text-xs font-semibold uppercase tracking-wide text-slate-500'>Account ledger</p>
      <div className='mt-4 space-y-3'>
        {rows.map(([name, amt, pos]) => (
          <div key={name} className='flex items-center justify-between rounded-lg bg-white px-4 py-3 text-sm shadow-sm'>
            <span className='font-mono text-xs text-slate-600'>{name}</span>
            <span className={pos ? 'font-semibold text-green-700' : 'font-semibold text-red-600'}>{amt}</span>
          </div>
        ))}
      </div>
      <p className='mt-4 text-xs text-slate-500'>Illustration of ledger entries</p>
    </div>
  );
}

export function GuideArtStart() {
  return (
    <div className='relative flex h-44 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-yellow-200 to-yellow-100' aria-hidden='true'>
      <div className='absolute -right-6 -top-8 h-32 w-32 rounded-full bg-brand/70' />
      <div className='absolute -bottom-10 -left-6 h-28 w-28 rounded-full bg-white/60' />
      <div className='relative w-52 rounded-xl bg-white p-4 shadow-lg'>
        <div className='flex items-center gap-2'>
          <span className='h-8 w-8 rounded-full bg-ink' />
          <div className='space-y-1'><div className='h-2 w-24 rounded bg-slate-300' /><div className='h-2 w-14 rounded bg-slate-200' /></div>
        </div>
        <div className='mt-4 space-y-2'>
          {['Register', 'Open an account', 'Get your login'].map((t) => (
            <div key={t} className='flex items-center gap-2 text-[11px] text-slate-600'>
              <span className='flex h-4 w-4 items-center justify-center rounded-full bg-brand text-[9px] font-bold text-ink'>&#10003;</span>{t}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function GuideArtConnect() {
  return (
    <div className='relative flex h-44 items-center justify-center overflow-hidden rounded-lg bg-gradient-to-br from-slate-800 to-slate-600' aria-hidden='true'>
      <div className='w-60 rounded-lg bg-slate-950 shadow-xl'>
        <div className='flex items-center gap-1.5 border-b border-slate-800 px-3 py-2'>
          <span className='h-2 w-2 rounded-full bg-red-400' /><span className='h-2 w-2 rounded-full bg-yellow-300' /><span className='h-2 w-2 rounded-full bg-green-400' />
          <span className='ml-2 text-[10px] text-slate-400'>Connect to an account</span>
        </div>
        <div className='space-y-1.5 p-3 text-[10px]'>
          {[['Broker', 'Exness Simulator'], ['Server', 'Exness-MT5-Simulator'], ['Login', '83424740'], ['Password', '\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022']].map(([k, v]) => (
            <div key={k} className='flex items-center justify-between rounded bg-slate-900 px-2 py-1.5'><span className='text-slate-500'>{k}</span><span className='text-slate-200'>{v}</span></div>
          ))}
          <div className='rounded bg-brand py-1.5 text-center font-semibold text-ink'>Connect</div>
        </div>
      </div>
    </div>
  );
}

export function GuideArtTypes() {
  const cards: [string, number][] = [['Standard', 0], ['Pro', 1], ['Raw Spread', 2], ['Zero', 3]];
  return (
    <div className='relative h-44 overflow-hidden rounded-lg bg-gradient-to-br from-slate-200 to-slate-100' aria-hidden='true'>
      {cards.map(([name, i]) => (
        <div
          key={name}
          className='absolute left-1/2 top-1/2 w-40 rounded-lg bg-white p-3 shadow-md'
          style={{ transform: `translate(-50%, -50%) translate(${(i - 1.5) * 28}px, ${(i - 1.5) * 14}px) rotate(${(i - 1.5) * 5}deg)` }}
        >
          <p className='text-[11px] font-semibold text-ink'>{name}</p>
          <div className='mt-2 h-1.5 w-20 rounded bg-slate-200' />
          <div className='mt-1.5 h-1.5 w-12 rounded bg-brand' />
        </div>
      ))}
    </div>
  );
}
