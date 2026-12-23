import { CountUp, Reveal } from '../components/Motion.jsx';
import { CinemaStage } from '../components/CinemaStage.jsx';

export function OverviewChapter({ onJump, onBackToStage }) {
  return (
    <CinemaStage
      id="home"
      videoSrc="/videos/scene_01_night_screen.mp4"
      posterSrc="/images/chapter_01.jpg"
      className="cinema-stage--hero"
      scrimClass="cinema-scrim--hero"
      spotlight
      ariaLabel="调研总览"
      onBackToStage={onBackToStage}
    >
      <div className="container">
        <Reveal>
          <p className="reel-tag">01 / 调研总览 · 浙江工商大学《温柔的陷阱》成果转化站</p>
          <h1 className="hero-title">
            <span className="hero-line"><span>AI 很温柔，</span></span>
            <span className="hero-line"><span>但别忘了回到<em>真人身边</em></span></span>
          </h1>
          <p className="hero-lead">
            问题不在 AI 本身，而在现实支持的缺口。基于对 123 位中学生的匿名问卷与中学心理教师 52 分钟深度访谈，我们把调研转化为一套随手可用的识别、自查、脱屏与家校共处工具。
          </p>

          <div className="hero-actions">
            <a href="/check" className="btn-primary" onClick={e => onJump(e, 'check')}>
              开始 1 分钟匿名自查 →
            </a>
            <a href="/understand" className="btn-outline" onClick={e => onJump(e, 'understand')}>
              进入 AI 红旗实验室
            </a>
            <button type="button" className="link-text" style={{ background: 'none', border: 0, cursor: 'pointer' }} onClick={onBackToStage}>
              ← 返回 3D 旋转舞台
            </button>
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
        </Reveal>
      </div>
    </CinemaStage>
  );
}
