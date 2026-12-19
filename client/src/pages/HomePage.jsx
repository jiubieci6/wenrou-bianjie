import { HOME_MODULES } from '../data/content.js';
import { CountUp, Reveal } from '../components/Motion.jsx';

export function HomePage() {
  return (
    <>
      <section className="hero">
        <img
          className="hero-bg"
          src="/images/hero-night.jpg"
          alt="暗室中双手轻触亮起微光的手机屏幕"
        />
        <div className="hero-inner">
          <p className="hero-meta">浙江工商大学 · 《温柔的陷阱》调研小组 · 成果转化站</p>
          <h1 className="hero-title">
            AI 很温柔，<br />
            但别忘了回到<em>真人身边</em>
          </h1>
          <p className="hero-lead">
            一个写给中学生、老师与家长的克制小站：看懂 AI 陪伴如何运作，用 1 分钟看看自己的相处状态，也把向身边人开口这件事变得容易一点。
          </p>
          <div className="hero-actions">
            <a href="/check" className="btn-primary btn-on-dark">开始 1 分钟匿名自查 →</a>
            <a href="/data" className="link-text">查看 N=123 调研数据</a>
          </div>
        </div>
      </section>

      <section className="band">
        <div className="container">
          <Reveal className="band-thesis">
            <p className="kicker">我们的立场</p>
            <div>
              <h2 className="thesis-quote">
                问题不在 AI 本身，而在现实支持的缺口。
              </h2>
              <p className="thesis-body">
                AI 只是用极低的门槛补上了这个缺口，少数同学因此在不知不觉间滑向隐性依赖。这里不预设 AI 有害、不制造恐慌、不给学生贴标签——只提供三条具体的路：看懂它、看清自己、回到真人关系里。
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="band">
        <div className="container">
          <Reveal>
            <p className="kicker">N=123 匿名问卷 · 四组核心信号</p>
            <div className="metrics-strip">
              <div className="metric-item">
                <p className="metric-num"><CountUp to={74.0} suffix="%" /></p>
                <p className="metric-label">听说或用过 AI 陪伴</p>
                <p className="metric-sub">91 / 123 人，实际用过 42.3%</p>
              </div>
              <div className="metric-item">
                <p className="metric-num is-accent"><CountUp to={28.5} suffix="%" /></p>
                <p className="metric-label">表达低落时反被加重</p>
                <p className="metric-sub">35 人，另有 17.9% 说不清</p>
              </div>
              <div className="metric-item">
                <p className="metric-num is-accent"><CountUp to={45.5} suffix="%" /></p>
                <p className="metric-label">从未接受过风险教育</p>
                <p className="metric-sub">56 人，家校双方均未讲过</p>
              </div>
              <div className="metric-item">
                <p className="metric-num"><CountUp to={72.4} suffix="%" /></p>
                <p className="metric-label">期待 AI 媒介素养课</p>
                <p className="metric-sub">89 人，67.5% 期待心理老师科普</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="band" style={{ borderBottom: 0 }}>
        <div className="container">
          <Reveal>
            <p className="kicker">六个功能入口</p>
            <div className="index-list">
              {HOME_MODULES.map(m => (
                <a key={m.id} href={`/${m.id}`} className="index-row">
                  <span className="index-num">{m.num}</span>
                  <span className="index-name">{m.name}</span>
                  <span className="index-desc">{m.desc}</span>
                  <span className="index-arrow" aria-hidden="true">→</span>
                </a>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="closing-band">
        <img
          className="closing-bg"
          src="/images/closing-friends.jpg"
          alt="夕阳逆光下年轻同伴并肩前行的实拍"
        />
        <div className="closing-inner">
          <Reveal>
            <p className="hero-meta">所有路径，最终引向真人支持</p>
            <h2 className="closing-quote">
              AI 可以是桥，<br />
              但<em>不能是终点</em>。
            </h2>
            <p className="hero-lead" style={{ marginBottom: 32 }}>
              如果最近心里装着事，不需要等到“很严重”才开口。
            </p>
            <div className="hero-actions">
              <a href="/practice" className="btn-primary btn-on-dark">先练一句开场白 →</a>
              <a href="/help" className="link-text">直接看求助入口与 12356</a>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
