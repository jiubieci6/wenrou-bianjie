import { useRef } from 'react';
import { FeedbackBox } from '../components/FeedbackBox.jsx';
import { Reveal, useParallax, useSpotlight } from '../components/Motion.jsx';

export function ClosingHelpChapter({ onJump }) {
  const wrapRef = useRef(null);
  const bgRef = useRef(null);
  useParallax(bgRef, 0.14);
  useSpotlight(wrapRef);

  return (
    <>
      <section id="help" className="closing-film" ref={wrapRef}>
        <img
          ref={bgRef}
          className="closing-bg"
          src="/images/closing-friends.jpg"
          alt="夕阳逆光下四位年轻同伴并肩前行的温暖实拍"
        />
        <div className="closing-scrim" aria-hidden="true" />
        <div className="closing-inner">
          <Reveal>
            <p className="reel-tag">07 / 回到真人 · 所有路径最终引向真实支持</p>
            <h2 className="hero-title" style={{ maxWidth: 740, marginBottom: 18 }}>
              AI 可以是桥，<br />
              但<em>不能是终点</em>。
            </h2>
            <p className="hero-lead" style={{ marginBottom: 40 }}>
              想找人说话不丢人，也不用等到“很严重”。先联系一个你能找到的真实的人。
            </p>

            <div className="split-even" style={{ borderTop: '1px solid var(--dark-line)', paddingTop: 32 }}>
              <div>
                <p className="kicker">全国统一公益心理援助热线</p>
                <p className="hotline-big">12356</p>
                <p style={{ margin: '0 0 14px', color: '#D8D3CA', fontSize: 15 }}>
                  全国各省均已开通，提供情绪倾诉、压力疏导与危机干预（具体服务时间以当地官方通知为准）。
                </p>
                <a href="/practice" className="link-text" onClick={e => onJump(e, 'practice')}>
                  不知道第一句怎么说？回到开口练习 →
                </a>
              </div>

              <div>
                <p className="kicker">从身边的人开始</p>
                <ul className="rule-list">
                  <li><strong>学校心理老师</strong>向班主任或心理咨询室问清预约方式，一次聊十分钟也可以。</li>
                  <li><strong>家人或信任的朋友</strong>担心被传开，可以先问一句：“这些话会告诉别人吗？”</li>
                  <li><strong>紧急情况</strong>如出现伤害自己的念头或连续多日无法进食睡眠，请立刻告诉身边的大人，或拨打 <strong>120 / 110</strong>。</li>
                </ul>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <div className="feedback-strip noprint">
        <div className="container">
          <FeedbackBox page="help" />
        </div>
      </div>
    </>
  );
}
