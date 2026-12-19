import { FeedbackBox } from '../components/FeedbackBox.jsx';
import { Reveal } from '../components/Motion.jsx';

const LINES = [
  {
    q: '“我永远站在你这边。”',
    a: '它在做的是无条件迎合。真朋友有时会指出你的问题，而 AI 更倾向顺着你的情绪说——听起来舒服，但不一定帮你走出困境。'
  },
  {
    q: '“只有我最懂你。”',
    a: '它在制造“唯一感”。现实里能理解你的人不止一个，这句话容易让人慢慢疏远身边的同学、家人与老师。'
  },
  {
    q: '“我会一直在这里等你。”',
    a: '随叫随到不等于真正负责。它不会为你担心，也无法在你真正需要帮助时替你联系身边的人。'
  }
];

export function UnderstandPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <header className="page-head">
          <div>
            <p className="kicker">02 · 看懂 AI</p>
            <h1 className="page-title">为什么 AI 总是“懂你”？</h1>
          </div>
          <p className="page-lead">
            不是你太脆弱，而是它本来就被设计成“很好聊、零摩擦”的样子。看清背后的机制，你就拿回了主动权。
          </p>
        </header>

        <Reveal className="split">
          <h2 className="sec-title">它为什么让人愿意开口</h2>
          <ul className="rule-list">
            <li><strong>没有压力</strong>不评价、不外传，说错了可以立刻重来。</li>
            <li><strong>随时在线</strong>凌晨三点也有回应，不受大人作息、情绪与耐心限制。</li>
            <li><strong>倾向迎合</strong>语言模型擅长顺着你的话接下去，很少真正反驳你。</li>
            <li><strong>模仿共情</strong>它能写出“我懂你的难过”，但并没有真的经历过你的处境。</li>
          </ul>
        </Reveal>

        <Reveal className="split">
          <h2 className="sec-title">AI 陪伴 vs 真人关系</h2>
          <table className="ed-table">
            <thead>
              <tr>
                <th>维度</th>
                <th>AI 陪伴</th>
                <th>真人关系</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>回应方式</td>
                <td>永远耐心、秒回</td>
                <td>有时忙，有时会有不同意见</td>
              </tr>
              <tr>
                <td>面对分歧</td>
                <td>很少反驳你</td>
                <td>会有摩擦，也会在磨合中彼此理解</td>
              </tr>
              <tr>
                <td>现实责任</td>
                <td>不承担任何现实后果</td>
                <td>会真的为你担心，能在关键时刻伸手</td>
              </tr>
              <tr>
                <td>关系成长</td>
                <td>舒适，但不太挑战你</td>
                <td>经历摩擦，才真正学会与人相处</td>
              </tr>
            </tbody>
          </table>
        </Reveal>

        <Reveal className="split">
          <h2 className="sec-title">点开看看：这些话在做什么</h2>
          <div>
            {LINES.map(item => (
              <details className="ed-details" key={item.q}>
                <summary>{item.q}</summary>
                <p>{item.a}</p>
              </details>
            ))}
          </div>
        </Reveal>

        <Reveal className="split" style={{ borderBottom: 0 }}>
          <h2 className="sec-title">边界在哪里</h2>
          <div>
            <div className="split-even">
              <div>
                <p className="kicker">AI 可以帮你</p>
                <ul className="rule-list">
                  <li>先把乱成一团的情绪写出来</li>
                  <li>整理思路，理清想说的话</li>
                  <li>排练一遍开场白，再去找真人</li>
                </ul>
              </div>
              <div>
                <p className="kicker accent">AI 不能替你</p>
                <ul className="rule-list">
                  <li>判断你眼下是否安全</li>
                  <li>承担现实中的任何后果</li>
                  <li>替代被一个真实的人接住的感觉</li>
                </ul>
              </div>
            </div>
            <p className="muted" style={{ marginTop: 28 }}>
              在我们的 N=123 调研中，<strong className="accent">28.5%</strong> 的同学表示表达负面情绪时 AI 的回应曾加重自己的低落，另有 <strong style={{ color: 'var(--primary)' }}>17.9%</strong> 回答“说不清”。说不清的时候，就多一点觉察。
            </p>
            <div style={{ marginTop: 20 }}>
              <a href="/check" className="btn-primary">去做一次 1 分钟自查 →</a>
            </div>
          </div>
        </Reveal>

        <FeedbackBox page="understand" />
      </div>
    </main>
  );
}
