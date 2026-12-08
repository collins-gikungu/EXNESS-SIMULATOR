export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox='0 0 32 32' aria-hidden='true'>
      <rect width='32' height='32' rx='8' fill='#0a1122' />
      <path d='M21.5 11C21.5 8 10.5 8 10.5 12.2c0 4.6 11 2.6 11 7.6 0 4.2-11 4.2-11 1.2' fill='none' stroke='#ffe600' strokeWidth='3.2' strokeLinecap='round' />
    </svg>
  );
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark size={32} />
      <span className='text-lg font-semibold tracking-tight text-ink'>Exness Simulator</span>
    </span>
  );
}
