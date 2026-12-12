export function HeroBackdrop() {
  return (
    <div aria-hidden='true' className='hx-stage pointer-events-none absolute inset-0 grid place-items-center overflow-hidden'>
      <div className='hx-logo-morph'>
        <span className='hx-glyph hx-glyph-e'>e</span>
        <span className='hx-glyph hx-glyph-x'>x</span>
      </div>
    </div>
  );
}
