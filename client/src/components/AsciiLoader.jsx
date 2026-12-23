import { useEffect, useState } from 'react';

const SESSION_KEY = 'wenrou_intro_seen_v1';

export function AsciiLoader() {
  const [visible, setVisible] = useState(() => {
    try {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
      return !sessionStorage.getItem(SESSION_KEY);
    } catch {
      return false;
    }
  });
  const [pct, setPct] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    if (!visible) return;
    const t0 = performance.now();
    const dur = 760;
    let raf = 0;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur);
      const eased = 1 - Math.pow(1 - p, 2);
      setPct(Math.round(eased * 100));
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        setFading(true);
        try { sessionStorage.setItem(SESSION_KEY, '1'); } catch {}
        setTimeout(() => setVisible(false), 360);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  if (!visible) return null;

  return (
    <div className={`ascii-loader ${fading ? 'is-fade' : ''}`} aria-hidden="true">
      <div className="ascii-orb">
        <span className="ascii-ring">////// 温柔的边界 //////</span>
        <span className="ascii-num">//{String(pct).padStart(2, '0')}</span>
        <span className="ascii-sub">SCREEN → BRIDGE → HUMAN</span>
      </div>
    </div>
  );
}
