import { useRef } from 'react';
import { CountUp, useParallax, useSpotlight } from '../components/Motion.jsx';

export function HeroChapter({ onJump }) {
  const heroRef = useRef(null);
  const bgRef = useRef(null);
  useParallax(bgRef, 0.16);
  useSpotlight(heroRef);

  return (
    <section id="home" className="film-hero" ref={heroRef}>
      <img
        ref={bgRef}
        className="film-hero-bg"
        src="/images/hero-night.jpg"
        alt="暗室中双手轻触亮起微光的手机屏幕"
      />
      <div className="film-hero-scrim" aria-hidden="true" />
      <div className="film-hero-inner">
        <p className="hero-eyebrow">01 / 序幕 · 浙江工商大学《温柔的陷阱》调研成果转化站</p>
        <h1 className="hero-title">
          <span className="hero-line"><span>AI 很温柔，</span></span>
          <span className="hero-line"><span>但别忘了回到<em>真人身边</em></span></span>
        </h1>
        <p className="hero-lead">
          问题不在 AI 本身，而在现实支持的缺口。向下滑动，用五分钟看懂它如何让你卸下防备、测一测自己的状态，也把向身边人开口这件事变得容易一点。
        </p>
        <div className="hero-actions">
          <a href="/check" className="btn-primary btn-on-dark" onClick={e => onJump(e, 'check')}>
            开始 1 分钟匿名自查 →
          </a>
          <a href="/understand" className="link-text" onClick={e => onJump(e, 'understand')}>
            先体验“AI 话术显微镜”
          </a>
        </div>

        <div className="hero-metrics" aria-label="N=123 核心调研数据">
          <div>
            <p className="hero-metric-num"><CountUp to={74.0} suffix="%" /></p>
            <p className="hero-metric-lbl">听说或用过 AI 陪伴（91 / 123 人）</p>
          </div>
          <div>
            <p className="hero-metric-num is-accent"><CountUp to={28.5} suffix="%" /></p>
            <p className="hero-metric-lbl">表达低落时反被加重（35 人）</p>
          </div>
          <div>
            <p className="hero-metric-num is-accent"><CountUp to={45.5} suffix="%" /></p>
            <p className="hero-metric-lbl">家校均未讲过风险（56 人）</p>
          </div>
          <div>
            <p className="hero-metric-num"><CountUp to={72.4} suffix="%" /></p>
            <p className="hero-metric-lbl">期待校园 AI 媒介素养课（89 人）</p>
          </div>
        </div>
      </div>
    </section>
  );
}
