import { FOUR_DIM_TABLE } from '../data/content.js';
import { FeedbackBox } from '../components/FeedbackBox.jsx';
import { Reveal } from '../components/Motion.jsx';

export function AdultsPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <header className="page-head">
          <div>
            <p className="kicker">04 · 给老师和家长</p>
            <h1 className="page-title">四维观察清单与沟通指南</h1>
          </div>
          <div>
            <p className="page-lead" style={{ marginBottom: 16 }}>
              整理自课题组 52 分钟中学专职心理教师深度访谈。重点不是“抓住用 AI 的孩子”，而是看见那个可能需要帮助的人。
            </p>
            <button className="btn-outline noprint" onClick={() => window.print()}>
              打印这一页（一页纸清单）
            </button>
          </div>
        </header>

        <Reveal className="split">
          <div>
            <p className="kicker">唯一统摄判据</p>
            <h2 className="sec-title">看现实生活与学习是否稳定</h2>
            <p className="muted">
              单个信号不说明问题，不以单一使用时长划线；底线是<strong className="accent">只描述具体行为，绝不贴“成瘾”标签</strong>。
            </p>
          </div>
          <table className="ed-table">
            <thead>
              <tr>
                <th>观察维度</th>
                <th>可观察行为信号（看什么）</th>
                <th>一线沟通建议（怎么开口）</th>
              </tr>
            </thead>
            <tbody>
              {FOUR_DIM_TABLE.map(row => (
                <tr key={row.dim}>
                  <td>{row.dim}</td>
                  <td>{row.signals}</td>
                  <td>{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Reveal>

        <Reveal className="split">
          <h2 className="sec-title">日常沟通：守住开口通道</h2>
          <div className="split-even">
            <div>
              <p className="kicker">可以这样做</p>
              <ul className="rule-list">
                <li>不偷看、不突袭，保住孩子愿意说话的通道。</li>
                <li>一起用一次，让孩子演示平时怎么用 AI。</li>
                <li>把“玩了多久”换成“平时跟它聊什么”。</li>
                <li>约定可预期的使用时段，而不是突然没收。</li>
                <li>留出固定的线下相处，哪怕每天 10 分钟不看手机。</li>
              </ul>
            </div>
            <div>
              <p className="kicker accent">尽量避免</p>
              <ul className="rule-list">
                <li>指责或嘲笑孩子“和 AI 谈恋爱”。</li>
                <li>简单禁止、一刀切——只堵出口不降门槛，往往适得其反。</li>
                <li>把孩子的倾诉转述给无关的亲友或同学。</li>
                <li>只怪 AI：沉迷更像是心理困境的“症状”，而非根源。</li>
              </ul>
            </div>
          </div>
        </Reveal>

        <Reveal className="split" style={{ borderBottom: 0 }}>
          <div>
            <img
              src="/images/interview-room.jpg"
              alt="课题组成员在中学心理咨询室与心理教师面对面访谈"
              style={{ width: '100%', height: 'auto' }}
            />
            <p className="muted" style={{ fontSize: 13, marginTop: 10 }}>
              2026.10.26 · 中学心理咨询室 52 分钟面对面访谈现场
            </p>
          </div>
          <div>
            <p className="kicker">访谈里的一句提醒</p>
            <blockquote className="thesis-quote" style={{ margin: '0 0 18px' }}>
              “AI 沉迷更像是心理困境的症状，而不是根源问题。”
            </blockquote>
            <p className="muted">
              现实里家长工作繁忙、身心疲惫，很难持续提供情绪支持，一部分孩子便转向了零门槛的 AI。真正有效的介入，不是抢走手机，而是把现实里的倾诉门槛降下来，让孩子体验到：“和真人相处虽有摩擦，但摩擦不会导致关系破裂。”
            </p>
          </div>
        </Reveal>

        <FeedbackBox page="adults" />
      </div>
    </main>
  );
}
