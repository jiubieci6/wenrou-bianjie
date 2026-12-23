import { useEffect, useRef } from 'react';

export function PointerReticle() {
  const ringRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (window.matchMedia('(pointer: coarse)').matches) return;
    const el = ringRef.current;
    if (!el) return;

    let tx = -100;
    let ty = -100;
    let x = -100;
    let y = -100;
    let raf = 0;

    const onMove = e => {
      tx = e.clientX;
      ty = e.clientY;
      el.style.opacity = '1';
      const interactive = e.target?.closest?.('a, button, input, textarea, label');
      el.classList.toggle('is-hover', Boolean(interactive));
    };
    const onLeave = () => { el.style.opacity = '0'; };

    const tick = () => {
      x += (tx - x) * 0.16;
      y += (ty - y) * 0.16;
      el.style.transform = `translate3d(${x - 16}px, ${y - 16}px, 0)`;
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, []);

  return <div ref={ringRef} className="at-reticle" aria-hidden="true" />;
}
