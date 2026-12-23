import { useEffect, useRef } from 'react';
import { CHAPTERS } from '../data/content.js';
import { useSpotlight } from './Motion.jsx';

const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));

export function CinemaStage({
  id,
  videoSrc,
  posterSrc,
  scrimClass = '',
  className = '',
  videosPaused = false,
  spotlight = false,
  ariaLabel,
  onBackToStage,
  children
}) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const chapter = CHAPTER_BY_ID[id];

  useSpotlight(spotlight ? sectionRef : { current: null });

  useEffect(() => {
    const vid = videoRef.current;
    const sec = sectionRef.current;
    if (!vid || !sec) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced || videosPaused) {
      vid.pause();
      return;
    }
    if (typeof IntersectionObserver === 'undefined') {
      vid.play().catch(() => {});
      return;
    }
    const io = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
      },
      { threshold: 0.05 }
    );
    io.observe(sec);
    return () => io.disconnect();
  }, [videosPaused]);

  const effectivePoster = chapter?.image || posterSrc;

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`cinema-stage ${className}`}
      aria-label={ariaLabel}
    >
      <div className="cinema-media" aria-hidden="true">
        {chapter?.image && (
          <img
            src={chapter.image}
            alt=""
            className="cinema-photo-bed"
            loading="lazy"
          />
        )}
        <video
          ref={videoRef}
          className="cinema-video"
          src={videoSrc}
          poster={effectivePoster}
          muted
          loop
          playsInline
          preload="metadata"
        />
        <div className={`cinema-scrim ${scrimClass}`} />
      </div>
      <div className="cinema-content">
        {chapter && (
          <div className="container chapter-orbit-strip noprint">
            <button
              type="button"
              className="chapter-orbit-chip"
              onClick={() => {
                if (onBackToStage) {
                  onBackToStage();
                } else {
                  window.history.pushState(null, '', '/');
                  window.dispatchEvent(new PopStateEvent('popstate'));
                }
              }}
            >
              <img src={chapter.image} alt="" className="chapter-orbit-thumb" />
              <span className="chapter-orbit-meta">
                <span>{chapter.num} / 07 · {chapter.headline}</span>
                <small>← 返回 3D 旋转舞台 (ESC)</small>
              </span>
            </button>
          </div>
        )}
        {children}
      </div>
    </section>
  );
}
