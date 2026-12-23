import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from '../data/content.js';

function wrapDelta(diff, total) {
  let d = ((diff % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

const CHAPTER_GLOWS = [
  'rgba(100, 210, 240, 0.26)',
  'rgba(232, 148, 100, 0.28)',
  'rgba(139, 214, 234, 0.26)',
  'rgba(230, 168, 110, 0.26)',
  'rgba(234, 169, 112, 0.26)',
  'rgba(116, 221, 242, 0.28)',
  'rgba(242, 161, 104, 0.30)'
];

export function OrbitalShowcase({ selectedIndex, onSelectIndex, onEnterChapter, orbitalRef }) {
  const total = CHAPTERS.length;
  const stageRef = useRef(null);
  const targetFloatRef = useRef(selectedIndex);
  const currentFloatRef = useRef(selectedIndex);
  const dragRef = useRef({ active: false, startX: 0, startFloat: 0, moved: false });
  const hoverPauseRef = useRef(false);
  const manualHoldUntilRef = useRef(0);
  const tiltRef = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const lastReportedIdxRef = useRef(selectedIndex);

  const [renderFloat, setRenderFloat] = useState(selectedIndex);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isMobile, setIsMobile] = useState(() => (typeof window !== 'undefined' ? window.innerWidth <= 900 : false));
  const [divingId, setDivingId] = useState(null);

  useEffect(() => {
    if (selectedIndex === lastReportedIdxRef.current) return;
    lastReportedIdxRef.current = selectedIndex;
    const delta = wrapDelta(selectedIndex - targetFloatRef.current, total);
    targetFloatRef.current += delta;
    manualHoldUntilRef.current = performance.now() + 2600;
  }, [selectedIndex, total]);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth <= 900);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // 默认平滑自动旋转，鼠标悬停卡片/拖拽时自动柔顺停靠，移开后恢复缓慢旋转
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      currentFloatRef.current = targetFloatRef.current;
      setRenderFloat(targetFloatRef.current);
      if (orbitalRef) orbitalRef.current = targetFloatRef.current;
      return undefined;
    }

    let raf = 0;
    let lastTime = performance.now();

    const tick = now => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (!dragRef.current.active && !hoverPauseRef.current && !divingId && now >= manualHoldUntilRef.current) {
        targetFloatRef.current += dt * 0.21;
      }

      const diff = targetFloatRef.current - currentFloatRef.current;
      currentFloatRef.current += diff * (dragRef.current.active ? 0.24 : 0.092);
      setRenderFloat(currentFloatRef.current);

      const nearest = ((Math.round(currentFloatRef.current) % total) + total) % total;
      if (nearest !== lastReportedIdxRef.current) {
        lastReportedIdxRef.current = nearest;
        onSelectIndex(nearest);
      }

      tiltRef.current.x += (tiltRef.current.tx - tiltRef.current.x) * 0.10;
      tiltRef.current.y += (tiltRef.current.ty - tiltRef.current.y) * 0.10;
      if (Math.abs(tiltRef.current.tx - tiltRef.current.x) > 0.01 || Math.abs(tiltRef.current.ty - tiltRef.current.y) > 0.01) {
        setTilt({ x: tiltRef.current.x, y: tiltRef.current.y });
      }

      if (orbitalRef) orbitalRef.current = currentFloatRef.current;
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [orbitalRef, onSelectIndex, total, divingId]);

  const jumpIndex = useCallback(
    idx => {
      const norm = ((idx % total) + total) % total;
      const delta = wrapDelta(norm - targetFloatRef.current, total);
      targetFloatRef.current += delta;
      manualHoldUntilRef.current = performance.now() + 2800;
      lastReportedIdxRef.current = norm;
      onSelectIndex(norm);
    },
    [onSelectIndex, total]
  );

  const step = useCallback(
    dir => {
      const base = Math.round(targetFloatRef.current);
      jumpIndex(base + dir);
    },
    [jumpIndex]
  );

  useEffect(() => {
    const onKey = e => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        step(1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        step(-1);
      } else if (e.key === 'Enter' && document.activeElement === document.body) {
        const ch = CHAPTERS[lastReportedIdxRef.current] || CHAPTERS[0];
        onEnterChapter(null, ch.enterTarget);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, onEnterChapter]);

  const wheelLockRef = useRef(0);
  const handleWheel = e => {
    const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (Math.abs(raw) < 10) return;
    e.preventDefault();
    const now = Date.now();
    if (now - wheelLockRef.current < 240) return;
    wheelLockRef.current = now;
    step(raw > 0 ? 1 : -1);
  };

  const handlePointerDown = e => {
    if (e.target.closest('button, a')) return;
    dragRef.current = {
      active: true,
      startX: e.clientX,
      startFloat: targetFloatRef.current,
      moved: false
    };
  };

  const handlePointerMove = e => {
    if (stageRef.current && !isMobile) {
      const rect = stageRef.current.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      tiltRef.current.tx = -ny * 6.5;
      tiltRef.current.ty = nx * 8.5;
    }
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 8) dragRef.current.moved = true;
    const sensitivity = isMobile ? 195 : 290;
    targetFloatRef.current = dragRef.current.startFloat - dx / sensitivity;
  };

  const handlePointerUp = () => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    const snapped = Math.round(targetFloatRef.current);
    targetFloatRef.current = snapped;
    manualHoldUntilRef.current = performance.now() + 2400;
    const normIdx = ((snapped % total) + total) % total;
    lastReportedIdxRef.current = normIdx;
    onSelectIndex(normIdx);
  };

  const handlePointerLeave = () => {
    tiltRef.current.tx = 0;
    tiltRef.current.ty = 0;
    hoverPauseRef.current = false;
    if (dragRef.current.active) handlePointerUp();
  };

  const triggerEnter = (e, chapter) => {
    if (e) e.stopPropagation();
    if (divingId) return;
    setDivingId(chapter.id);
    setTimeout(() => {
      setDivingId(null);
      onEnterChapter(null, chapter.enterTarget);
    }, 440);
  };

  const handleCardClick = (idx, chapter) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    const delta = Math.abs(wrapDelta(idx - currentFloatRef.current, total));
    if (delta < 0.45) {
      triggerEnter(null, chapter);
    } else {
      jumpIndex(idx);
    }
  };

  const activeChapter = CHAPTERS[selectedIndex] || CHAPTERS[0];
  const radiusX = isMobile ? 268 : 575;
  const radiusZ = isMobile ? 210 : 340;
  const rotStep = isMobile ? 32 : 36;

  return (
    <div
      ref={stageRef}
      className={`video-stage ${divingId ? 'is-diving-stage' : ''}`}
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
    >
      {/* 画廊级 3D 透视旋转动态海报轨道（取消笨重外挂箭头，保持纯净影院构图） */}
      <div className="orbital-viewport-wrap">
        <div
          className="orbital-viewport"
          role="region"
          aria-roledescription="3D 自动旋转动态卡片舞台"
          aria-label="温柔的边界七幕章节 3D 自动旋转舞台"
        >
          {CHAPTERS.map((ch, idx) => {
            const delta = wrapDelta(idx - renderFloat, total);
            const absD = Math.abs(delta);
            const isCenter = absD < 0.45;
            const isDiving = divingId === ch.id;
            const otherDiving = Boolean(divingId) && !isDiving;

            const angleRad = delta * 0.68;
            const tx = Math.sin(angleRad) * radiusX;
            const tz = (Math.cos(angleRad) - 1) * radiusZ + (isCenter ? 72 : 0);
            const ry = -delta * rotStep + (isCenter ? tilt.y : 0);
            const rx = isCenter ? tilt.x : 0;
            const sc = isDiving ? 1.92 : Math.max(0.72, 1 - absD * 0.14);
            const opacity = otherDiving ? 0 : absD > 1.65 ? 0 : Math.max(0, 1 - absD * 0.30);
            const zIndex = isDiving ? 80 : 30 - Math.round(absD * 6);
            const shouldPlayVideo = absD < 1.5;

            return (
              <article
                key={ch.id}
                className={`orbital-card ${isCenter ? 'is-center' : ''} ${isDiving ? 'is-portal-expanding' : ''}`}
                style={{
                  '--card-glow': CHAPTER_GLOWS[idx],
                  transform: `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`,
                  opacity: opacity.toFixed(3),
                  zIndex,
                  pointerEvents: absD > 1.4 || otherDiving ? 'none' : 'auto'
                }}
                onMouseEnter={() => {
                  hoverPauseRef.current = true;
                  if (isCenter) targetFloatRef.current = Math.round(currentFloatRef.current);
                }}
                onMouseLeave={() => {
                  hoverPauseRef.current = false;
                }}
                onClick={() => handleCardClick(idx, ch)}
              >
                <img
                  src={ch.image}
                  alt={`${ch.headline} — ${ch.tagline}`}
                  className="orbital-card-img"
                  draggable={false}
                />
                {shouldPlayVideo && (
                  <video
                    className="orbital-card-video"
                    src={ch.video}
                    poster={ch.image}
                    autoPlay
                    loop
                    muted
                    playsInline
                    preload="auto"
                    aria-hidden="true"
                  />
                )}

                <div className="orbital-card-veil" aria-hidden="true" />
                <div
                  className="orbital-card-sheen"
                  aria-hidden="true"
                  style={{
                    opacity: isCenter ? 0.48 : 0.16,
                    transform: `translateX(${(-delta * 40 + tilt.y * 2.4).toFixed(1)}%)`
                  }}
                />

                {/* 极简艺术海报排版：顶角细标 + 居中大标题呼吸留白 + 底缘轻提示 */}
                <div className="orbital-card-top">
                  <span className="orbital-card-num">{ch.num} / 07</span>
                  <span className="orbital-card-tag">{ch.stat}</span>
                </div>

                <div className="orbital-card-center">
                  <p className="orbital-card-code">{ch.code}</p>
                  <h2 className="orbital-card-title">{ch.headline}</h2>
                </div>

                <div className="orbital-card-foot">
                  <p className="orbital-card-sub">{ch.tagline}</p>
                  <span className="orbital-card-enter" aria-hidden="true">
                    {isCenter ? '进入探索 ↗' : '切换至此'}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      </div>

      {/* 左下极简画廊章节索引（细线节奏 + 零臃肿边框） */}
      <aside
        className="gallery-rail"
        aria-label="章节直达目录"
        onMouseEnter={() => { hoverPauseRef.current = true; }}
        onMouseLeave={() => { hoverPauseRef.current = false; }}
      >
        <p className="gallery-rail-kicker">INDEX · 01 — 07</p>
        <div className="gallery-rail-list">
          {CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              className={`gallery-rail-item ${idx === selectedIndex ? 'is-active' : ''}`}
              onClick={() => {
                if (idx === selectedIndex) {
                  triggerEnter(null, ch);
                } else {
                  jumpIndex(idx);
                }
              }}
            >
              <span className="gallery-rail-dash" aria-hidden="true" />
              <span className="gallery-rail-num">{ch.num}</span>
              <span>{ch.headline}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* 底部居中微光手势引导 */}
      <div className="gallery-center-cue" aria-hidden="true">
        <span>DRAG · SCROLL · CLICK TO ENTER</span>
      </div>

      {/* 右下极简步进控制与快捷入口（替代老旧圆形左右箭头） */}
      <div className="gallery-controls">
        <div className="gallery-stepper" role="group" aria-label="切换旋转章节">
          <button
            type="button"
            className="gallery-step-btn"
            onClick={() => step(-1)}
            aria-label="上一幕"
          >
            ← PREV
          </button>
          <span className="gallery-step-count">
            {activeChapter.num} <em>/ 07</em>
          </span>
          <button
            type="button"
            className="gallery-step-btn"
            onClick={() => step(1)}
            aria-label="下一幕"
          >
            NEXT →
          </button>
        </div>

        <button
          type="button"
          className="gallery-quick-link"
          onClick={e => triggerEnter(e, CHAPTERS[2])}
        >
          1 分钟匿名自查 ↗
        </button>
      </div>
    </div>
  );
}
