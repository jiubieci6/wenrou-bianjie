import { useEffect, useRef } from 'react';

export function ActiveCanvas({ paused = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isCoarse = window.matchMedia('(pointer: coarse)').matches;

    let w = window.innerWidth;
    let h = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.75);

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // 双色景深粒子场（冷色数字青蓝 + 暖色人文琥珀）
    const count = isCoarse ? 34 : 68;
    const particles = Array.from({ length: count }, (_, i) => {
      const warm = i % 3 === 0;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        r: warm ? 1.1 + Math.random() * 2.1 : 0.7 + Math.random() * 1.5,
        vy: warm ? -(0.14 + Math.random() * 0.28) : -(0.06 + Math.random() * 0.16),
        vx: (Math.random() - 0.5) * 0.16,
        alpha: 0.16 + Math.random() * 0.36,
        warm
      };
    });

    const pointer = { x: w * 0.65, y: h * 0.4, tx: w * 0.65, ty: h * 0.4 };
    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let angle = 0;
    let raf = 0;

    const onMove = e => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
    };
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollVel = Math.max(-28, Math.min(28, scrollVel + dy * 0.14));
    };

    window.addEventListener('resize', resize, { passive: true });
    if (!isCoarse) window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const drawWireframeGlobe = (cx, cy, radius, rotY, tiltX) => {
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 218, 232, 0.075)';
      ctx.lineWidth = 0.85;

      // 经线（8 条 3D 投影椭圆）
      for (let i = 0; i < 8; i += 1) {
        const theta = rotY + (i * Math.PI) / 8;
        const rx = Math.abs(Math.cos(theta)) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.max(1.5, rx), radius, tiltX, 0, Math.PI * 2);
        ctx.stroke();
      }
      // 纬线（5 条水平切圆）
      for (let j = -2; j <= 2; j += 1) {
        const lat = (j / 3) * (Math.PI / 2);
        const yOff = Math.sin(lat) * radius;
        const rLat = Math.cos(lat) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy + yOff, rLat, rLat * 0.22, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      // 弹簧阻尼平滑追踪指针与滚动速度
      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      scrollVel *= 0.9;

      // 右上角 Active Theory 标志性体光冷青光晕
      const bloom = ctx.createRadialGradient(w * 0.88, h * 0.08, 12, w * 0.86, h * 0.12, Math.max(w, h) * 0.52);
      bloom.addColorStop(0, 'rgba(92, 214, 232, 0.14)');
      bloom.addColorStop(0.45, 'rgba(34, 86, 128, 0.06)');
      bloom.addColorStop(1, 'rgba(7, 10, 16, 0)');
      ctx.fillStyle = bloom;
      ctx.fillRect(0, 0, w, h);

      // 3D 线框球体随鼠标与滚动轻柔旋转
      const globeR = Math.min(w, h) * 0.34;
      const offsetX = ((pointer.x / w) - 0.5) * 24;
      const offsetY = ((pointer.y / h) - 0.5) * 18;
      drawWireframeGlobe(w * 0.5 + offsetX, h * 0.52 + offsetY, globeR, angle, 0.16);

      // 双色粒子（随滚动惯性加速、受鼠标轻微引力偏移）
      for (const p of particles) {
        if (!paused && !reduced) {
          p.x += p.vx + ((pointer.x / w) - 0.5) * 0.18;
          p.y += p.vy - scrollVel * 0.16;
          if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
          if (p.y > h + 10) { p.y = -10; p.x = Math.random() * w; }
          if (p.x < -10) p.x = w + 10;
          if (p.x > w + 10) p.x = -10;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.warm
          ? `rgba(226, 146, 104, ${p.alpha})`
          : `rgba(118, 224, 238, ${p.alpha * 0.85})`;
        ctx.fill();
      }

      if (!paused && !reduced) {
        angle += 0.0022 + Math.abs(scrollVel) * 0.0004;
        raf = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      if (!isCoarse) window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  }, [paused]);

  return <canvas ref={canvasRef} className="active-canvas" aria-hidden="true" />;
}
