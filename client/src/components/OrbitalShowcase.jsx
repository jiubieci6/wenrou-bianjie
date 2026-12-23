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

  // 当外部显式切换 selectedIndex 时，沿最短环形路径旋转并短暂驻留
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

  // 主 3D 自动连续旋转 + 弹簧阻尼插值循环（始终轻柔自动旋转，悬停/拖拽时自动减速停靠方便点击）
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

      // 自动旋转：非拖拽、非悬停、非刚手动点选驻留期时，匀速平滑旋转
      if (!dragRef.current.active && !hoverPauseRef.current && now >= manualHoldUntilRef.current) {
        targetFloatRef.current += dt * 0.22; // 约 4.5 秒顺滑转过一幕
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
  }, [orbitalRef, onSelectIndex, total]);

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

  // 键盘左右方向键旋转，Enter 直接进入当前居中章节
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

  // 滚轮（纵向或横向）直接驱动 3D 旋转舞台（舞台下方无滚动内容，体验与参考视频一致）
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

  // 鼠标 / 触控拖拽旋转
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
      tiltRef.current.tx = -ny * 7;
      tiltRef.current.ty = nx * 9;
    }
    if (!dragRef.current.active) return;
    const dx = e.clientX - dragRef.current.startX;
    if (Math.abs(dx) > 8) dragRef.current.moved = true;
    const sensitivity = isMobile ? 200 : 300;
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
    setDivingId(chapter.id);
    setTimeout(() => {
      setDivingId(null);
      onEnterChapter(null, chapter.enterTarget);
    }, 260);
  };

  const handleCardClick = (idx, chapter) => {
    if (dragRef.current.moved) {
      dragRef.current.moved = false;
      return;
    }
    const delta = Math.abs(wrapDelta(idx - currentFloatRef.current, total));
    if (delta < 0.42) {
      triggerEnter(null, chapter);
    } else {
      jumpIndex(idx);
    }
  };

  const activeChapter = CHAPTERS[selectedIndex] || CHAPTERS[0];
  const radiusX = isMobile ? 250 : 515;
  const radiusZ = isMobile ? 210 : 375;
  const rotStep = isMobile ? 34 : 42;

  return (
    <div
      ref={stageRef}
      className="orbital-stage"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handlePointerLeave}
    >
      {/* 3D 自动旋转章节卡片轨道 */}
      <div className="orbital-viewport-wrap">
        <div className="orbital-viewport" role="region" aria-roledescription="3D 自动旋转章节舞台" aria-label="七幕章节 3D 自动旋转导览">
          {CHAPTERS.map((ch, idx) => {
            const delta = wrapDelta(idx - renderFloat, total);
            const absD = Math.abs(delta);
            const isCenter = absD < 0.42;
            const isDiving = divingId === ch.id;

            const angleRad = delta * 0.72;
            const tx = Math.sin(angleRad) * radiusX;
            const tz = (Math.cos(angleRad) - 1) * radiusZ + (isCenter ? 54 : 0);
            const ry = -delta * rotStep + (isCenter ? tilt.y : 0);
            const rx = isCenter ? tilt.x : 0;
            const sc = isDiving ? 1.12 : Math.max(0.66, 1 - absD * 0.14);
            const opacity = absD > 1.55 ? 0 : Math.max(0, 1 - absD * 0.36);
            const blurPx = absD < 0.24 ? 0 : Math.min(2.0, absD * 0.9);
            const zIndex = 30 - Math.round(absD * 6);

            return (
              <article
                key={ch.id}
                className={`orbital-card ${isCenter ? 'is-center' : ''} ${isDiving ? 'is-diving' : ''}`}
                style={{
                  transform: `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`,
                  opacity: opacity.toFixed(3),
                  zIndex,
                  filter: blurPx > 0.1 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
                  pointerEvents: absD > 1.35 ? 'none' : 'auto'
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
                <div className="orbital-card-veil" aria-hidden="true" />
                <div
                  className="orbital-card-sheen"
                  aria-hidden="true"
                  style={{
                    opacity: isCenter ? 0.52 : 0.16,
                    transform: `translateX(${(-delta * 40 + tilt.y * 2).toFixed(1)}%)`
                  }}
                />

                <div className="orbital-card-meta">
                  <span className="orbital-card-num">{ch.num} / 07</span>
                  <span className="orbital-card-stat">{ch.stat}</span>
                </div>

                <div className="orbital-card-body">
                  <p className="orbital-card-code">{ch.code}</p>
                  <h2 className="orbital-card-title">{ch.headline}</h2>
                  <p className="orbital-card-sub">{ch.tagline}</p>

                  {isCenter && (
                    <button
                      type="button"
                      className="orbital-enter-btn"
                      onClick={e => triggerEnter(e, ch)}
                    >
                      {ch.enterLabel}
                    </button>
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

      {/* 底部极简 HUD（左下瞬间直达目录 + 右下进度刻度，无多余浮动条） */}
      <div className="orbital-hud">
        <div
          className="orbital-rail"
          aria-label="按此刻状态进入章节"
          onMouseEnter={() => { hoverPauseRef.current = true; }}
          onMouseLeave={() => { hoverPauseRef.current = false; }}
        >
          <p className="orbital-rail-title">你此刻停在哪个瞬间？</p>
          <div className="orbital-rail-list">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={ch.id}
                type="button"
                className={`orbital-rail-item ${idx === selectedIndex ? 'is-active' : ''}`}
                onClick={() => {
                  if (idx === selectedIndex) {
                    triggerEnter(null, ch);
                  } else {
                    jumpIndex(idx);
                  }
                }}
              >
                <span className="orbital-rail-arrow" aria-hidden="true">-&gt;</span>
                <span className="orbital-rail-num">{ch.num}</span>
                <span>{ch.prompt}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="orbital-status-box">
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

          <p className="orbital-hint">
            自动旋转展映中 · 滚轮 / 拖拽切换 · 点击居中卡片进入 <strong>{activeChapter.num} {activeChapter.headline}</strong>
          </p>

          <div className="orbital-quick-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={e => triggerEnter(e, activeChapter)}
            >
              进入「{activeChapter.headline}」 →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
