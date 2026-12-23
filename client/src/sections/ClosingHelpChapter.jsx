import { FeedbackBox } from '../components/FeedbackBox.jsx';
import { Reveal } from '../components/Motion.jsx';
import { CinemaStage } from '../components/CinemaStage.jsx';

export function ClosingHelpChapter({ onJump, videosPaused }) {
  return (
    <>
      <CinemaStage
        id="help"
        videoSrc="/videos/scene_04_back_to_human.mp4"
        posterSrc="/videos/scene_04_back_to_human_poster.jpg"
        scrimClass="cinema-scrim--warm"
        videosPaused={videosPaused}
        spotlight
        ariaLabel="回到真人与求助入口"
      >
        <div className="container">
          <Reveal>
            <p className="reel-tag">✦ 07 / 回到真人 · REAL HUMAN CONNECTION ✦</p>
            <p className="at-route-banner" aria-label="从屏幕走向真人">
              <span>屏幕</span>
              <span className="at-route-arrow" aria-hidden="true">→</span>
              <span>桥梁</span>
              <span className="at-route-arrow" aria-hidden="true">→</span>
              <span className="accent">真人</span>
            </p>
            <h2 className="hero-title" style={{ maxWidth: 880, marginBottom: 16 }}>
              AI 可以是桥，但<em>不能是终点</em>。
            </h2>
            <p className="hero-lead" style={{ maxWidth: 660, marginBottom: 34 }}>
              想找人说话不丢人，也不用等到“很严重”。先联系身边一个真实的人。
            </p>

            <div className="stage-frame">
              <div className="split-even">
                <div>
                  <p className="kicker">全国统一公益心理援助热线</p>
                  <p className="hotline-big">12356</p>
                  <p style={{ margin: '0 0 14px', color: 'var(--ink-soft)', fontSize: 15 }}>
                    全国各省均已开通，提供情绪倾诉、压力疏导与危机干预（具体服务时间以当地官方通知为准）。
                  </p>
                  <a href="/practice" className="link-text" onClick={e => onJump(e, 'practice')}>
                    不知道第一句怎么说？回到脱屏工具箱 →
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
            </div>

            <div className="at-utility-bar">
              <div>
                <p className="kicker" style={{ marginBottom: 6 }}>研究公开与伦理声明</p>
                <p className="muted" style={{ margin: 0, fontSize: 13 }}>
                  浙江工商大学《温柔的陷阱》调研小组 · 萨塞克斯人工智能学院 AI 电子 2601 · 全站不收集姓名、学号与 IP
                </p>
              </div>
              <div className="qr-sync-box">
                <img src="/qr-sync.svg" alt="扫码在手机上同步打开温柔的边界" width="76" height="76" />
                <span className="qr-sync-label">[ MOBILE SYNC ]</span>
              </div>
            </div>
          </Reveal>
        </div>
      </CinemaStage>

      <div className="feedback-strip noprint">
        <div className="container">
          <FeedbackBox page="help" />
        </div>
      </div>
    </>
  );
}
