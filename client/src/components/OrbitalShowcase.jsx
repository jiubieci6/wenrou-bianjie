import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from '../data/content.js';

function wrapDelta(diff, total) {
  let d = ((diff % total) + total) % total;
  if (d > total / 2) d -= total;
  return d;
}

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

  // 严格按参考视频：默认持续自动平滑旋转，悬停卡片/拖拽时自动减速停靠，松手恢复旋转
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
        targetFloatRef.current += dt * 0.24;
      }

      const diff = targetFloatRef.current - currentFloatRef.current;
      currentFloatRef.current += diff * (dragRef.current.active ? 0.24 : 0.095);
      setRenderFloat(currentFloatRef.current);

      const nearest = ((Math.round(currentFloatRef.current) % total) + total) % total;
      if (nearest !== lastReportedIdxRef.current) {
        lastReportedIdxRef.current = nearest;
        onSelectIndex(nearest);
      }

      tiltRef.current.x += (tiltRef.current.tx - tiltRef.current.x) * 0.12;
      tiltRef.current.y += (tiltRef.current.ty - tiltRef.current.y) * 0.12;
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

  // 鼠标滚轮直接驱动 3D 旋转（与参考视频一致）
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
      tiltRef.current.tx = -ny * 7.5;
      tiltRef.current.ty = nx * 9.5;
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

  // 点击居中卡片：复刻视频 12.5s / 32.5s 画面放大冲入转场，随后直接以该动态图作为全屏背景进入该章节
  const triggerEnter = (e, chapter) => {
    if (e) e.stopPropagation();
    if (divingId) return;
    setDivingId(chapter.id);
    setTimeout(() => {
      setDivingId(null);
      onEnterChapter(null, chapter.enterTarget);
    }, 420);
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
  const radiusX = isMobile ? 255 : 530;
  const radiusZ = isMobile ? 220 : 390;
  const rotStep = isMobile ? 36 : 45;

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
      {/* 居中 3D 透视旋转动态图片卡片舞台 */}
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

            const angleRad = delta * 0.74;
            const tx = Math.sin(angleRad) * radiusX;
            const tz = (Math.cos(angleRad) - 1) * radiusZ + (isCenter ? 76 : 0);
            const ry = -delta * rotStep + (isCenter ? tilt.y : 0);
            const rx = isCenter ? tilt.x : 0;
            const sc = isDiving ? 1.85 : Math.max(0.64, 1 - absD * 0.16);
            const opacity = otherDiving ? 0 : absD > 1.55 ? 0 : Math.max(0, 1 - absD * 0.34);
            const blurPx = isDiving ? 0 : absD < 0.24 ? 0 : Math.min(2.2, absD * 0.95);
            const zIndex = isDiving ? 80 : 30 - Math.round(absD * 6);
            const shouldPlayVideo = absD < 1.5;

            return (
              <article
                key={ch.id}
                className={`orbital-card ${isCenter ? 'is-center' : ''} ${isDiving ? 'is-portal-expanding' : ''}`}
                style={{
                  transform: `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`,
                  opacity: opacity.toFixed(3),
                  zIndex,
                  filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
                  pointerEvents: absD > 1.35 || otherDiving ? 'none' : 'auto'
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
                {/* 适应本主题的动态实拍影像（无缝循环推镜动态图片 + 静态高清海报兜底） */}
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
                    opacity: isCenter ? 0.56 : 0.18,
                    transform: `translateX(${(-delta * 42 + tilt.y * 2.2).toFixed(1)}%)`
                  }}
                />

                <div className="orbital-card-body">
                  <p className="orbital-card-code">{ch.num} · {ch.code}</p>
                  <h2 className="orbital-card-title">{ch.headline}</h2>
                  <p className="orbital-card-sub">{ch.tagline}</p>
                  {isCenter && (
                    <span className="orbital-enter-cue" aria-hidden="true">
                      {ch.enterLabel} ↗
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>

        <button
          type="button"
          className="orbital-arrow orbital-arrow--prev"
          onClick={() => step(-1)}
          aria-label="旋转至上一幕"
        >
          ‹
        </button>
        <button
          type="button"
          className="orbital-arrow orbital-arrow--next"
          onClick={() => step(1)}
          aria-label="旋转至下一幕"
        >
          ›
        </button>
      </div>

      {/* 严格复刻参考视频左下浮层：垂直章节目录 + 胶囊快捷按钮 */}
      <aside
        className="video-rail"
        aria-label="按此刻状态进入章节"
        onMouseEnter={() => { hoverPauseRef.current = true; }}
        onMouseLeave={() => { hoverPauseRef.current = false; }}
      >
        <p className="video-rail-title">你此刻停在哪个瞬间？</p>
        <div className="video-rail-list">
          {CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              className={`video-rail-item ${idx === selectedIndex ? 'is-active' : ''}`}
              onClick={() => {
                if (idx === selectedIndex) {
                  triggerEnter(null, ch);
                } else {
                  jumpIndex(idx);
                }
              }}
            >
              <span className="video-rail-arrow" aria-hidden="true">-&gt;</span>
              <span className="video-rail-num">{ch.num}</span>
              <span>{ch.headline}</span>
            </button>
          ))}
        </div>
        <button
          type="button"
          className="video-rail-pill"
          onClick={e => triggerEnter(e, CHAPTERS[2])}
        >
          开始 1 分钟匿名自查
        </button>
      </aside>

      {/* 右下极简进度指示 + 当前点击提示（零遮挡、零多余控台） */}
      <div className="video-stage-meta">
        <div className="orbital-dots" role="tablist" aria-label="章节旋转进度">
          {CHAPTERS.map((ch, idx) => (
            <button
              key={ch.id}
              type="button"
              role="tab"
              aria-selected={idx === selectedIndex}
              aria-label={`旋转至第 ${ch.num} 幕：${ch.headline}`}
              className={`orbital-dot ${idx === selectedIndex ? 'is-active' : ''}`}
              onClick={() => jumpIndex(idx)}
            />
          ))}
        </div>
        <p className="video-meta-caption">
          {activeChapter.num} / 07 · <strong>{activeChapter.headline}</strong> · 点击居中画面进入
        </p>
      </div>
    </div>
  );
}
