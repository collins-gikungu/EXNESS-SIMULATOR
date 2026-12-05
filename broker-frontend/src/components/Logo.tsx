export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width='30' height='30' viewBox='0 0 32 32' aria-hidden='true'>
        <rect width='32' height='32' rx='8' fill='#ffe600' />
        <path d='M7 21l6-6 4 4 8-9' fill='none' stroke='#141d22' strokeWidth='3' strokeLinecap='round' strokeLinejoin='round' />
      </svg>
      <span className='text-lg font-semibold tracking-tight text-ink'>Exness Simulator</span>
    </span>
  );
}
