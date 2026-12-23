import { useEffect, useRef } from 'react';

// 严格复刻参考视频两大核心暗场视觉特效（并统一调校为《温柔的边界》深夜冷青 × 暖琥珀主题色板）：
// 1. 中央贯穿全屏的立体液态银晶雕塑旋转脊柱（随 3D 旋转舞台角度实时扭转反光）
// 2. 四角高密度有机星云粒子云团（约 1100 颗微光点云随视差与旋转呼吸流动）
export function ActiveCanvas({ orbitalRef, showSpine = true }) {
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

    // 复刻参考视频四角高密度有机点云星云团（主题色：深海蓝、冷屏青、月光银、暖光琥珀）
    const clouds = [
      { cx: 0.34, cy: 0.14, rx: 0.15, ry: 0.14, palette: ['168,214,255', '118,224,238', '214,232,250'] },
      { cx: 0.77, cy: 0.22, rx: 0.17, ry: 0.17, palette: ['92,158,236', '118,224,238', '168,196,245'] },
      { cx: 0.25, cy: 0.84, rx: 0.19, ry: 0.18, palette: ['86,144,224', '118,224,238', '192,218,248'] },
      { cx: 0.78, cy: 0.86, rx: 0.22, ry: 0.20, palette: ['226,146,104', '244,186,136', '196,118,86', '242,237,228'] },
      { cx: 0.52, cy: 0.48, rx: 0.34, ry: 0.32, palette: ['118,224,238', '226,146,104', '200,218,240'] }
    ];

    const totalDots = isCoarse ? 360 : 1080;
    const dots = Array.from({ length: totalDots }, (_, i) => {
      // 前 88% 聚拢在 4 团有机珊瑚云中，12% 散布全局星尘
      const cloudIdx = i < totalDots * 0.88 ? i % 4 : 4;
      const cl = clouds[cloudIdx];
      // 使用多层极坐标噪声模拟参考视频里的珊瑚絮状点云轮廓
      const baseA = Math.random() * Math.PI * 2;
      const lobe = 0.68 + 0.32 * Math.sin(baseA * 3 + cloudIdx * 1.7) * Math.cos(baseA * 2 - cloudIdx);
      const rad = Math.pow(Math.random(), 0.62) * lobe;
      const color = cl.palette[i % cl.palette.length];
      return {
        nx: cl.cx + Math.cos(baseA) * cl.rx * rad,
        ny: cl.cy + Math.sin(baseA) * cl.ry * rad,
        phase: Math.random() * Math.PI * 2,
        speed: 0.45 + Math.random() * 0.85,
        size: cloudIdx === 4 ? 0.8 + Math.random() * 1.2 : 0.9 + Math.random() * 1.9,
        alpha: cloudIdx === 4 ? 0.16 + Math.random() * 0.26 : 0.28 + Math.random() * 0.56,
        depth: 0.4 + Math.random() * 1.1,
        color,
        warm: cloudIdx === 3
      };
    });

    const pointer = { x: w * 0.5, y: h * 0.5, tx: w * 0.5, ty: h * 0.5 };
    let t = 0;
    let raf = 0;

    const onMove = e => {
      pointer.tx = e.clientX;
      pointer.ty = e.clientY;
    };

    window.addEventListener('resize', resize, { passive: true });
    if (!isCoarse) window.addEventListener('pointermove', onMove, { passive: true });

    // 复刻参考视频中央贯穿全屏的立体液态银晶扭转脊柱
    const drawLiquidSpine = (cx, spinAngle) => {
      const segments = isCoarse ? 18 : 28;
      const baseW = Math.min(w * 0.088, 92);

      // 脊柱中心微弱纵向光束
      const beam = ctx.createLinearGradient(cx - baseW * 1.2, 0, cx + baseW * 1.2, 0);
      beam.addColorStop(0, 'rgba(7, 10, 16, 0)');
      beam.addColorStop(0.5, 'rgba(148, 206, 232, 0.09)');
      beam.addColorStop(1, 'rgba(7, 10, 16, 0)');
      ctx.fillStyle = beam;
      ctx.fillRect(cx - baseW * 1.2, 0, baseW * 2.4, h);

      for (let i = 0; i < segments; i += 1) {
        const u = i / (segments - 1);
        const y = -24 + u * (h + 48);
        const phase = spinAngle * 1.25 + u * Math.PI * 3.8;
        const swayX = Math.sin(phase) * baseW * 0.28;
        const width = baseW * (0.62 + 0.46 * Math.abs(Math.cos(phase * 0.85)));
        const height = (h / segments) * 1.48;
        const tilt = Math.cos(phase) * 0.34;
        const x = cx + swayX;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(tilt);

        // 体积液态金属 / 折光水晶渐变（冷月银 + 冷屏青高光 + 暖琥珀反光边）
        const grad = ctx.createLinearGradient(-width, -height * 0.5, width, height * 0.5);
        grad.addColorStop(0, 'rgba(16, 26, 42, 0.92)');
        grad.addColorStop(0.24, 'rgba(112, 152, 198, 0.62)');
        grad.addColorStop(0.46, 'rgba(232, 244, 255, 0.88)');
        grad.addColorStop(0.56, 'rgba(118, 224, 238, 0.56)');
        grad.addColorStop(0.76, 'rgba(34, 46, 68, 0.88)');
        grad.addColorStop(0.92, 'rgba(226, 146, 104, 0.58)');
        grad.addColorStop(1, 'rgba(10, 15, 24, 0.85)');

        ctx.beginPath();
        ctx.moveTo(-width, 0);
        ctx.bezierCurveTo(-width * 0.85, -height * 0.72, width * 0.75, -height * 0.62, width, -height * 0.08);
        ctx.bezierCurveTo(width * 0.88, height * 0.68, -width * 0.68, height * 0.62, -width, 0);
        ctx.closePath();

        ctx.fillStyle = grad;
        ctx.fill();

        // 镜面锐利轮廓高光线
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(226, 242, 255, 0.46)' : 'rgba(226, 146, 104, 0.36)';
        ctx.lineWidth = 1.1;
        ctx.stroke();

        // 内部反射镜面光斑
        ctx.beginPath();
        ctx.ellipse(-width * 0.14, -height * 0.12, width * 0.36, height * 0.14, -0.25, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(246, 251, 255, 0.36)';
        ctx.fill();

        ctx.restore();
      }
    };

    const renderFrame = () => {
      ctx.clearRect(0, 0, w, h);

      pointer.x += (pointer.tx - pointer.x) * 0.06;
      pointer.y += (pointer.ty - pointer.y) * 0.06;

      const orbitalAngle = orbitalRef?.current ?? 0;
      const px = ((pointer.x / w) - 0.5) * 32;
      const py = ((pointer.y / h) - 0.5) * 22;

      const intensity = showSpine ? 1 : 0.28;

      // 环境雾光（呼应粒子星云团底光）
      if (showSpine) {
        const g1 = ctx.createRadialGradient(w * 0.78, h * 0.22, 10, w * 0.78, h * 0.22, Math.max(w, h) * 0.34);
        g1.addColorStop(0, 'rgba(118, 224, 238, 0.14)');
        g1.addColorStop(1, 'rgba(7, 10, 16, 0)');
        ctx.fillStyle = g1;
        ctx.fillRect(0, 0, w, h);

        const g2 = ctx.createRadialGradient(w * 0.80, h * 0.86, 10, w * 0.80, h * 0.86, Math.max(w, h) * 0.38);
        g2.addColorStop(0, 'rgba(226, 146, 104, 0.18)');
        g2.addColorStop(1, 'rgba(7, 10, 16, 0)');
        ctx.fillStyle = g2;
        ctx.fillRect(0, 0, w, h);
      }

      // 1. 高密度有机珊瑚星云点云
      const spinDrift = Math.sin(orbitalAngle * 1.1) * 28;
      for (const d of dots) {
        const x =
          d.nx * w +
          Math.cos(t * d.speed + d.phase) * 9 * d.depth +
          px * 0.75 * d.depth +
          spinDrift * (d.warm ? -0.65 : 0.65);
        const y =
          d.ny * h +
          Math.sin(t * d.speed * 0.9 + d.phase) * 8 * d.depth +
          py * 0.55 * d.depth;
        const twinkle = 0.72 + 0.28 * Math.sin(t * 2.1 + d.phase);
        ctx.fillStyle = `rgba(${d.color}, ${(d.alpha * twinkle * intensity).toFixed(3)})`;
        ctx.fillRect(x, y, d.size, d.size);
      }

      // 2. 首页旋转舞台中轴液态银晶扭转脊柱
      if (showSpine) {
        drawLiquidSpine(w * 0.5 + px * 0.45, t * 0.52 + orbitalAngle * 1.45);
      }

      if (!reduced) {
        t += 0.014;
        raf = requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      if (!isCoarse) window.removeEventListener('pointermove', onMove);
    };
  }, [orbitalRef, showSpine]);

  return <canvas ref={canvasRef} className="active-canvas" aria-hidden="true" />;
}
