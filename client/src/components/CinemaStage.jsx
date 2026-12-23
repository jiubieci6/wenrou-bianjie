import { useRef } from 'react';
import { CHAPTERS } from '../data/content.js';
import { useSpotlight } from './Motion.jsx';

const CHAPTER_BY_ID = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));

// 章节背景由 App 层全屏固定动态实拍图承载；此处叠加一枚巨型描边章节编号作为杂志式水印。
export function CinemaStage({
  id,
  className = '',
  spotlight = false,
  ariaLabel,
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
      {chapter && (
        <span className="chapter-watermark" aria-hidden="true">{chapter.num}</span>
      )}
      <div className="cinema-content">{children}</div>
    </section>
  );
}
