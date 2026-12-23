import { OrbitalShowcase } from '../components/OrbitalShowcase.jsx';

export function HeroChapter({ selectedIndex, onSelectIndex, onJump, orbitalRef }) {
  return (
    <section id="home" className="orbital-hero" aria-label="3D 自动旋转章节舞台">
      <div className="orbital-hero-inner">
        <div className="orbital-hero-head">
          <div>
            <p className="reel-tag">浙江工商大学 · 《温柔的陷阱》调研成果转化站</p>
            <h1 className="orbital-hero-title">
              AI 很温柔，但别忘了回到<em>真人身边</em>
            </h1>
          </div>
          <p className="orbital-hero-lead">
            7 幕主题实拍章节在夜幕中自动旋转呈展——点击居中卡片，立即进入对应调研工具与现场。
          </p>
        </div>

        <OrbitalShowcase
          selectedIndex={selectedIndex}
          onSelectIndex={onSelectIndex}
          onEnterChapter={onJump}
          orbitalRef={orbitalRef}
        />
      </div>
    </section>
  );
}
