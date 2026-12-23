import { useRef } from 'react';
import { CHAPTERS } from '../data/content.js';
import { useSpotlight } from './Motion.jsx';

const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));

// 进入章节后，背景由 App 层全屏固定动态实拍图（.chapter-photo-backdrop）直接承载，
// 此处保持透明通透，让每个部分的主题图片清晰可见地作为整页背景贯穿阅读。
export function CinemaStage({
  id,
  className = '',
  spotlight = false,
  ariaLabel,
  onBackToStage,
  children
}) {
  const sectionRef = useRef(null);
  const chapter = CHAPTER_BY_ID[id];

  useSpotlight(spotlight ? sectionRef : { current: null });

  return (
    <section
      id={id}
      ref={sectionRef}
      className={`cinema-stage cinema-stage--photo-bg ${className}`}
      aria-label={ariaLabel}
    >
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
