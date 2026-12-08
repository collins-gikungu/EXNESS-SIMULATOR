export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <img
      src='/exness-logo.png'
      width={size * 4}
      height={size * 1.5}
      className='h-12 w-32 object-cover object-center'
      alt='Exness'
    />
  );
}

export function Logo({ className = '' }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <LogoMark />
    </span>
  );
}
