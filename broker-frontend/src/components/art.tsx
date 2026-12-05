const BAND = 20;
const X0 = 10;
const STEP = 7.4;

// Deterministic pseudo-random candles (same output on server and client). y grows downward, so a falling y is a rising price.
function makeCandles() {
  let seed = 11;
  const rnd = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  let price = 232;
  const out: { o: number; c: number; h: number; l: number }[] = [];
  for (let i = 0; i < 30; i++) {
    const drift = i < 17 ? 0.4 : -9;
    const o = price;
    const c = o + drift + (rnd() - 0.5) * 12;
    const h = Math.min(o, c) - rnd() * 7;
    const l = Math.max(o, c) + rnd() * 7;
    out.push({ o: +o.toFixed(1), c: +c.toFixed(1), h: +h.toFixed(1), l: +l.toFixed(1) });
    price = c;
  }
  return out;
}
const CANDLES = makeCandles();

/* Original trading-app mockup used as decoration. All numbers are illustrative. */
export function PhoneApp({ fade = false }: { fade?: boolean }) {
  const mid = CANDLES.map((c, i) => [+(X0 + i * STEP + 2).toFixed(1), (c.o + c.c) / 2] as const);
  const upper = mid.map(([x, y]) => `${x},${(y - BAND).toFixed(1)}`).join(' ');
  const lower = mid.map(([x, y]) => `${x},${(y + BAND).toFixed(1)}`).join(' ');
  const lastY = CANDLES[CANDLES.length - 1].c;
  const entryY = 214;
  return (
    <div aria-hidden='true' className='relative mx-auto w-[250px]'>
      <div className='rounded-[2.7rem] bg-gradient-to-b from-slate-400 via-slate-600 to-slate-800 p-[3px] shadow-2xl shadow-black/70'>
        <div className='rounded-[2.6rem] bg-black p-[5px]'>
          <div className='relative h-[500px] overflow-hidden rounded-[2.2rem] bg-[#0a0e13]'>
            <div className='absolute left-1/2 top-2 h-5 w-[74px] -translate-x-1/2 rounded-full bg-black' />
            <div className='flex items-center justify-between px-6 pt-3 text-[10px] font-semibold text-white'>
              <span>15:04</span>
              <span className='flex items-center gap-1'>
                <svg width='14' height='9' viewBox='0 0 14 9' fill='white'><rect x='0' y='6' width='2.5' height='3' rx='.5' /><rect x='4' y='4' width='2.5' height='5' rx='.5' /><rect x='8' y='2' width='2.5' height='7' rx='.5' /><rect x='12' y='0' width='2' height='9' rx='.5' /></svg>
                <svg width='12' height='9' viewBox='0 0 12 9' fill='none' stroke='white' strokeWidth='1.3' strokeLinecap='round'><path d='M1 3.2C4 .5 8 .5 11 3.2' /><path d='M3 5.4c1.8-1.4 4.2-1.4 6 0' /><circle cx='6' cy='7.6' r='.6' fill='white' /></svg>
                <svg width='20' height='9' viewBox='0 0 20 9' fill='none'><rect x='.5' y='.5' width='16' height='8' rx='2.2' stroke='white' opacity='.6' /><rect x='2' y='2' width='11' height='5' rx='1.2' fill='white' /><rect x='17.5' y='3' width='1.8' height='3' rx='.8' fill='white' opacity='.6' /></svg>
              </span>
            </div>

            <div className='mt-5 flex items-center justify-between px-4'>
              <div className='flex items-center gap-2'>
                <span className='flex h-6 w-6 items-center justify-center rounded-full bg-amber-400 text-[8px] font-bold text-amber-950'>XA</span>
                <span className='text-xs font-semibold text-white'>XAUUSD</span>
              </div>
              <span className='rounded-md bg-slate-800 px-2 py-1 text-[10px] font-medium text-white'>2,654.32 USD</span>
            </div>

            <svg viewBox='0 0 250 300' className='mt-2 w-full' fill='none'>
              {[30, 90, 150, 210, 270].map((y) => (
                <line key={y} x1='0' x2='250' y1={y} y2={y} stroke='#1b2530' strokeWidth='0.6' />
              ))}
              {['2,680', '2,670', '2,660', '2,650', '2,640'].map((t, i) => (
                <text key={t} x='214' y={26 + i * 60} fontSize='7' fill='#64748b'>{t}</text>
              ))}
              <polyline points={upper} stroke='#8b5cf6' strokeWidth='1.2' opacity='0.9' />
              <polyline points={lower} stroke='#7c3aed' strokeWidth='1' opacity='0.7' />
              {CANDLES.map((c, i) => {
                const x = +(X0 + i * STEP).toFixed(1);
                const up = c.c < c.o;
                const color = up ? '#facc15' : '#a16207';
                const top = Math.min(c.o, c.c);
                const h = Math.max(Math.abs(c.o - c.c), 1.5);
                return (
                  <g key={i}>
                    <line x1={x + 2} x2={x + 2} y1={c.h} y2={c.l} stroke={color} strokeWidth='0.9' />
                    <rect x={x} y={top} width='4' height={h} fill={color} />
                  </g>
                );
              })}
              <line x1='0' x2='206' y1={entryY} y2={entryY} stroke='#ef4444' strokeWidth='0.8' strokeDasharray='3 3' />
              <rect x='0' y={entryY - 6} width='46' height='12' rx='2' fill='#ef4444' />
              <text x='4' y={entryY + 3} fontSize='7' fontWeight='600' fill='white'>SELL +2.44</text>
              <line x1='0' x2='206' y1={lastY} y2={lastY} stroke='#3b82f6' strokeWidth='0.8' strokeDasharray='3 3' />
              <rect x='206' y={lastY - 6} width='44' height='12' rx='2' fill='#3b82f6' />
              <text x='210' y={lastY + 3} fontSize='7' fontWeight='600' fill='white'>2,654.3</text>
              <rect x='206' y={lastY + 9} width='44' height='12' rx='2' fill='#0ea5e9' />
              <text x='210' y={lastY + 18} fontSize='7' fontWeight='600' fill='white'>2,650.1</text>
            </svg>

            <div className='absolute inset-x-0 bottom-0 bg-[#0a0e13] px-3 pb-3 pt-2'>
              <div className='grid grid-cols-2 gap-2 text-center text-white'>
                <div className='rounded-lg bg-red-500 py-1.5 text-[10px] font-semibold'>SELL<span className='block text-xs'>2,654.18</span></div>
                <div className='rounded-lg bg-blue-500 py-1.5 text-[10px] font-semibold'>BUY<span className='block text-xs'>2,654.46</span></div>
              </div>
              <div className='mt-2 flex justify-around text-[9px] text-slate-500'>
                {['Quotes', 'Chart', 'Trade', 'History'].map((t, i) => (
                  <span key={t} className={i === 1 ? 'font-semibold text-brand' : ''}>{t}</span>
                ))}
              </div>
              <div className='mx-auto mt-2 h-1 w-20 rounded-full bg-slate-600' />
            </div>
          </div>
        </div>
      </div>
      {fade && <div className='pointer-events-none absolute inset-x-[-20px] bottom-0 h-48 bg-gradient-to-t from-navy via-navy/85 to-transparent' />}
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
