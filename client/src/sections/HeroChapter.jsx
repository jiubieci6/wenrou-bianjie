import { OrbitalShowcase } from '../components/OrbitalShowcase.jsx';

export function HeroChapter({ selectedIndex, onSelectIndex, onJump, orbitalRef }) {
  return (
    <section id="home" className="orbital-hero" aria-label="3D 自动旋转动态图片舞台">
      <h1 className="sr-only">温柔的边界：AI 很温柔，但别忘了回到真人身边</h1>
      <OrbitalShowcase
        selectedIndex={selectedIndex}
        onSelectIndex={onSelectIndex}
        onEnterChapter={onJump}
        orbitalRef={orbitalRef}
      />
    </section>
  );
}
