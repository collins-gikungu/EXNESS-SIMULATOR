const rings = [
  { size: 560, border: 26, color: 'rgba(255,230,0,0.38)', dur: 26, morph: 9, delay: 0 },
  { size: 470, border: 20, color: 'rgba(20,29,34,0.07)', dur: 34, morph: 11, delay: -6 },
  { size: 380, border: 18, color: 'rgba(255,230,0,0.55)', dur: 22, morph: 7, delay: -3 },
  { size: 290, border: 14, color: 'rgba(20,29,34,0.10)', dur: 30, morph: 10, delay: -10 },
  { size: 200, border: 10, color: 'rgba(255,230,0,0.7)', dur: 18, morph: 8, delay: -5 },
];

export function HeroBackdrop() {
  return (
    <div aria-hidden='true' className='hx-stage pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden'>
      <div className='relative h-[600px] w-[600px] [transform-style:preserve-3d]'>
        {rings.map((r, i) => (
          <div
            key={i}
            className='hx-ring'
            style={{
              width: r.size,
              height: r.size,
              borderWidth: r.border,
              borderColor: r.color,
              animationDuration: `${r.dur}s, ${r.morph}s`,
              animationDelay: `${r.delay}s, ${r.delay}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
