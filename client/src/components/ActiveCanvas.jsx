import { useEffect, useRef } from 'react';

export function ActiveCanvas({ paused = false, orbitalRef }) {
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

    // 主题星云微粒集群（深海青蓝 + 冷屏青 + 暖人琥珀，零粉紫杂色）
    const clusterCenters = [
      { rx: 0.22, ry: 0.24, spread: 0.16, tone: 'cyan' },
      { rx: 0.80, ry: 0.26, spread: 0.17, tone: 'indigo' },
      { rx: 0.20, ry: 0.80, spread: 0.18, tone: 'indigo' },
      { rx: 0.82, ry: 0.82, spread: 0.19, tone: 'amber' }
    ];

    const count = isCoarse ? 80 : 190;
    const particles = Array.from({ length: count }, (_, i) => {
      const c = clusterCenters[i % clusterCenters.length];
      const angle = Math.random() * Math.PI * 2;
      const dist = Math.pow(Math.random(), 0.72) * c.spread;
      return {
        bx: c.rx + Math.cos(angle) * dist,
        by: c.ry + Math.sin(angle) * dist * 1.15,
        phase: Math.random() * Math.PI * 2,
        speed: 0.35 + Math.random() * 0.75,
        r: c.tone === 'amber' ? 1.0 + Math.random() * 2.0 : 0.8 + Math.random() * 1.7,
        alpha: 0.14 + Math.random() * 0.42,
        tone: c.tone
      };
    });

    const pointer = { x: w * 0.5, y: h * 0.48, tx: w * 0.5, ty: h * 0.48 };
    let lastScrollY = window.scrollY;
    let scrollVel = 0;
    let t = 0;
    let raf = 0;

    const onMove = e => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
    };
    const onScroll = () => {
      const dy = window.scrollY - lastScrollY;
      lastScrollY = window.scrollY;
      scrollVel = Math.max(-24, Math.min(24, scrollVel + dy * 0.12));
    };

    window.addEventListener('resize', resize, { passive: true });
    if (!isCoarse) window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    // 中央 3D 旋转双螺旋光柱（呼应参考视频中轴雕塑感，重构为“冷屏 AI × 暖光真人”双轨光柱）
    const drawCentralHelix = (cx, cy, heightSpan, spinAngle, heroWeight) => {
      if (heroWeight <= 0.02) return;
      ctx.save();
      ctx.globalAlpha = heroWeight;
      const rings = isCoarse ? 14 : 22;
      const radiusX = Math.min(w * 0.11, 118);

      // 纵向中轴微光柱
      const axisGrad = ctx.createLinearGradient(cx, 0, cx, h);
      axisGrad.addColorStop(0, 'rgba(118, 224, 238, 0.02)');
      axisGrad.addColorStop(0.5, 'rgba(118, 224, 238, 0.11)');
      axisGrad.addColorStop(1, 'rgba(226, 146, 104, 0.04)');
      ctx.fillStyle = axisGrad;
      ctx.fillRect(cx - radiusX * 0.34, 0, radiusX * 0.68, h);

      for (let i = 0; i < rings; i += 1) {
        const u = i / (rings - 1);
        const y = cy - heightSpan * 0.52 + u * heightSpan * 1.04;
        const twist = spinAngle * 1.15 + u * Math.PI * 3.2;
        const depth = Math.sin(twist);
        const rw = radiusX * (0.58 + 0.42 * Math.abs(Math.cos(twist * 0.7)));
        const rh = 14 + Math.abs(depth) * 14;

        // 立体折射光片（冷青与暖琥珀交织）
        const x1 = cx + Math.cos(twist) * rw;
        const x2 = cx - Math.cos(twist) * rw;

        const bridgeGrad = ctx.createLinearGradient(x1, y, x2, y);
        bridgeGrad.addColorStop(0, 'rgba(118, 224, 238, 0.42)');
        bridgeGrad.addColorStop(0.5, 'rgba(242, 237, 228, 0.24)');
        bridgeGrad.addColorStop(1, 'rgba(226, 146, 104, 0.44)');

        ctx.beginPath();
        ctx.ellipse(cx, y, Math.max(18, rw), rh * 0.55, Math.sin(twist) * 0.22, 0, Math.PI * 2);
        ctx.strokeStyle = bridgeGrad;
        ctx.lineWidth = 1.3;
        ctx.stroke();

        // 螺旋节点高光
        ctx.beginPath();
        ctx.arc(x1, y, 2.6 + (depth > 0 ? 1.4 : 0), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(118, 224, 238, ${0.38 + Math.max(0, depth) * 0.50})`;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x2, y, 2.6 + (depth < 0 ? 1.4 : 0), 0, Math.PI * 2);
        ctx.fillStyle = `rgba(226, 146, 104, ${0.40 + Math.max(0, -depth) * 0.50})`;
        ctx.fill();
      }
      ctx.restore();
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;
      scrollVel *= 0.88;

      const orbitalAngle = orbitalRef?.current ?? 0;
      const heroWeight = Math.max(0.18, 1 - window.scrollY / (h * 1.15));

      // 主题双极环境光晕（左上冷屏青 × 右下暖人琥珀）
      const coolGlow = ctx.createRadialGradient(w * 0.18, h * 0.16, 10, w * 0.18, h * 0.16, Math.max(w, h) * 0.48);
      coolGlow.addColorStop(0, 'rgba(118, 224, 238, 0.11)');
      coolGlow.addColorStop(0.5, 'rgba(30, 68, 104, 0.05)');
      coolGlow.addColorStop(1, 'rgba(7, 10, 16, 0)');
      ctx.fillStyle = coolGlow;
      ctx.fillRect(0, 0, w, h);

      const warmGlow = ctx.createRadialGradient(w * 0.82, h * 0.84, 10, w * 0.82, h * 0.84, Math.max(w, h) * 0.50);
      warmGlow.addColorStop(0, 'rgba(226, 146, 104, 0.13)');
      warmGlow.addColorStop(0.5, 'rgba(116, 62, 42, 0.05)');
      warmGlow.addColorStop(1, 'rgba(7, 10, 16, 0)');
      ctx.fillStyle = warmGlow;
      ctx.fillRect(0, 0, w, h);

      // 中央 3D 双螺旋光柱（与 3D 旋转舞台实时联动）
      const px = ((pointer.x / w) - 0.5) * 26;
      const py = ((pointer.y / h) - 0.5) * 16;
      drawCentralHelix(w * 0.5 + px, h * 0.5 + py, h * 0.96, t * 0.55 + orbitalAngle * 1.35, heroWeight);

      // 星云微粒集群（随旋转与鼠标视差轻柔呼吸）
      const spinShift = Math.sin(orbitalAngle * 0.9) * 26;
      for (const p of particles) {
        const driftX = Math.cos(t * p.speed + p.phase) * 14 + px * 0.75 + spinShift * (p.tone === 'amber' ? -0.8 : 0.8);
        const driftY = Math.sin(t * p.speed * 0.85 + p.phase) * 12 + py * 0.55 - scrollVel * 0.22;
        const x = p.bx * w + driftX;
        const y = p.by * h + driftY;

        ctx.beginPath();
        ctx.arc(x, y, p.r, 0, Math.PI * 2);
        if (p.tone === 'amber') {
          ctx.fillStyle = `rgba(226, 146, 104, ${p.alpha * (0.45 + heroWeight * 0.55)})`;
        } else if (p.tone === 'cyan') {
          ctx.fillStyle = `rgba(118, 224, 238, ${p.alpha * (0.45 + heroWeight * 0.55)})`;
        } else {
          ctx.fillStyle = `rgba(114, 152, 208, ${p.alpha * 0.85})`;
        }
        ctx.fill();
      }

      if (!paused && !reduced) {
        t += 0.012;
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
  }, [paused, orbitalRef]);

  return <canvas ref={canvasRef} className="active-canvas" aria-hidden="true" />;
}
