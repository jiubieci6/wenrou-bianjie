import { FeedbackBox } from '../components/FeedbackBox.jsx';

export function HelpPage() {
  return (
    <main className="page-shell">
      <div className="container">
        <header className="page-head">
          <div>
            <p className="kicker">05 · 求助入口</p>
            <h1 className="page-title">需要人聊聊的时候</h1>
          </div>
          <p className="page-lead">
            想找人说话不丢人，也不用等到“很严重”。先找一个你能联系到的真实的人。
          </p>
        </header>

        <div className="split">
          <h2 className="sec-title">全国统一心理援助热线</h2>
          <div>
            <p className="hotline-num">12356</p>
            <p style={{ marginTop: 0 }}>
              公益心理援助热线，提供情绪倾诉、压力疏导与危机干预。全国各省均已开通，具体服务时间以当地官方通知为准。
            </p>
            <p className="muted" style={{ marginBottom: 0 }}>
              不知道第一句说什么，可以直接看<a href="/practice" className="link-text" style={{ marginLeft: 6 }}>开口练习</a>。
            </p>
          </div>
        </div>

        <div className="split">
          <h2 className="sec-title">从身边的人开始</h2>
          <div>
            <ul className="rule-list">
              <li><strong>学校心理老师</strong>可以向班主任或心理咨询室询问预约方式。</li>
              <li><strong>班主任或信任的任课老师</strong>不必一次说完，从最近的状态聊起就行。</li>
              <li><strong>家人或信任的朋友</strong>如果担心被传开，可以先问一句：“这些话会告诉别人吗？”问清楚了，再决定说多少。</li>
            </ul>
          </div>
        </div>

        <div className="split" style={{ borderBottom: 0 }}>
          <div className="urgent-block">
            <p className="kicker accent">紧急情况</p>
            <h2 className="sec-title" style={{ color: 'var(--accent)' }}>请立刻告诉身边的大人</h2>
          </div>
          <div>
            <ul className="rule-list">
              <li>出现伤害自己的想法，或者觉得自己实在撑不下去。</li>
              <li>已经好几天吃不下、睡不着，对任何事都提不起劲。</li>
            </ul>
            <p style={{ marginTop: 18 }}>
              如果眼下正处在危险中，请立刻告诉身边的大人，或拨打 <strong className="accent">120</strong>（急救） / <strong className="accent">110</strong>（报警）。
            </p>
          </div>
        </div>

        <FeedbackBox page="help" />
      </div>
    </main>
  );
}
