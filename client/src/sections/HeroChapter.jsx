import { CountUp } from '../components/Motion.jsx';
import { CinemaStage } from '../components/CinemaStage.jsx';

export function HeroChapter({ onJump, videosPaused }) {
  return (
    <CinemaStage
      id="home"
      videoSrc="/videos/scene_01_night_screen.mp4"
      posterSrc="/videos/scene_01_night_screen_poster.jpg"
      className="cinema-stage--hero"
      scrimClass="cinema-scrim--hero"
      videosPaused={videosPaused}
      spotlight
      ariaLabel="序幕"
    >
      <div className="container">
        <p className="reel-tag">01 / 序幕 · 浙江工商大学《温柔的陷阱》调研成果转化站</p>
        <h1 className="hero-title">
          <span className="hero-line"><span>AI 很温柔，</span></span>
          <span className="hero-line"><span>但别忘了回到<em>真人身边</em></span></span>
        </h1>
        <p className="hero-lead">
          问题不在 AI 本身，而在现实支持的缺口。全站采用连续纪实影像与交互工具融合设计——在画面流动中看懂话术机制、完成一分钟自查，把倾诉整理好带回真人身边。
        </p>
        <div className="hero-actions">
          <a href="/check" className="btn-primary" onClick={e => onJump(e, 'check')}>
            开始 1 分钟匿名自查 →
          </a>
          <a href="/understand" className="link-text" onClick={e => onJump(e, 'understand')}>
            先挑战“AI 红旗识别”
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
    </CinemaStage>
  );
}
