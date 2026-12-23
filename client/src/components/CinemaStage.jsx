import { useEffect, useRef } from 'react';
import { useSpotlight } from './Motion.jsx';

export function CinemaStage({
  id,
  videoSrc,
  posterSrc,
  scrimClass = '',
  className = '',
  videosPaused = false,
  spotlight = false,
  ariaLabel,
  children
}) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);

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

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`cinema-stage ${className}`}
      aria-label={ariaLabel}
    >
      <div className="cinema-media" aria-hidden="true">
        <video
          ref={videoRef}
          className="cinema-video"
          src={videoSrc}
          poster={posterSrc}
          muted
          loop
          playsInline
          preload="metadata"
        />
        <div className={`cinema-scrim ${scrimClass}`} />
      </div>
      <div className="cinema-content">
        {children}
      </div>
    </section>
  );
}
