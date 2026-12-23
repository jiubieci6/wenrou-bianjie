import { useRef, useState } from 'react';
import { OBSERVATION_ITEMS } from '../data/content.js';
import { Reveal, useParallax } from '../components/Motion.jsx';

export function AdultsChapter() {
  const interludeBg = useRef(null);
  useParallax(interludeBg, 0.14);
  const [checked, setChecked] = useState([]);

  function toggle(id) {
    setChecked(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  }

  const selected = OBSERVATION_ITEMS.filter(item => checked.includes(item.id));
  const dimsTouched = [...new Set(selected.map(s => s.dim))];

  return (
    <>
      <section className="interlude" aria-label="中场引言">
        <img
          ref={interludeBg}
          className="interlude-bg"
          src="/images/interlude-atrium.jpg"
          alt="阳光洒落的空旷木质校园中庭里独自面对屏幕的学生"
        />
        <div className="interlude-inner">
          <Reveal>
            <p className="reel-tag">幕间 · 中学心理咨询室 52 分钟深度访谈</p>
            <blockquote className="interlude-quote">
              “AI 沉迷更像是心理困境的症状，<br />而不是根源问题。”
            </blockquote>
            <p className="hero-lead" style={{ marginBottom: 0 }}>
              问卷告诉我们风险有多集中，访谈告诉我们一线老师和家长明天早上具体该看什么、怎么开口。
            </p>
          </Reveal>
        </div>
      </section>

      <section id="adults" className="chapter">
        <div className="container">
          <Reveal className="chapter-header">
            <div>
              <p className="reel-tag">05 / 师长工作台 · 互动观察清单</p>
              <h2 className="chapter-title">四维观察清单与非标签化沟通方案</h2>
            </div>
            <div>
              <p className="chapter-lead" style={{ marginBottom: 16 }}>
                唯一统摄判据：看现实生活与学习是否稳定。底线是<strong className="accent">只描述具体行为，绝不贴“成瘾”标签</strong>。
              </p>
              <button type="button" className="btn-outline noprint" onClick={() => window.print()}>
                打印当前一页纸工作单
              </button>
            </div>
          </Reveal>

          <div className="split">
            <div>
              <p className="kicker">第一步 · 勾选近两周持续观察到的具体行为</p>
              <div>
                {OBSERVATION_ITEMS.map(item => {
                  const isOn = checked.includes(item.id);
                  return (
                    <label className="checklist-item" key={item.id}>
                      <input
                        type="checkbox"
                        checked={isOn}
                        onChange={() => toggle(item.id)}
                      />
                      <span>
                        <strong style={{ color: 'var(--primary)', marginRight: 8 }}>{item.dim}</strong>
                        <span>{item.text}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
              {checked.length > 0 && (
                <button
                  type="button"
                  className="seg-btn noprint"
                  style={{ marginTop: 12 }}
                  onClick={() => setChecked([])}
                >
                  清空已勾选（{checked.length} 项）
                </button>
              )}
            </div>

            <div>
              <p className="kicker">第二步 · 自动生成的非标签化沟通提纲</p>
              {selected.length === 0 ? (
                <div className="state-notice">
                  <p style={{ margin: '0 0 8px', fontWeight: 600, color: 'var(--primary)' }}>尚未勾选任何具体行为</p>
                  <p className="muted" style={{ margin: 0, fontSize: 15 }}>
                    在清单中勾选 1–5 项近期真实观察到的表现，这里会即时生成对应的温和开场白与一线沟通建议。单个偶发现象不必过度紧张，多个维度持续出现时再温和介入。
                  </p>
                </div>
              ) : (
                <div>
                  <p style={{ marginTop: 0, fontSize: 15 }}>
                    已标记 <strong className="accent">{selected.length} 项</strong> 行为，涉及{' '}
                    <strong style={{ color: 'var(--primary)' }}>{dimsTouched.join(' · ')}</strong>：
                    {selected.length >= 3 && (
                      <span className="accent"> 多个维度同时出现信号，建议尽快与学校心理老师协同关注。</span>
                    )}
                  </p>
                  <ul className="rule-list">
                    {selected.map(item => (
                      <li key={item.id}>
                        <strong>{item.dim}</strong>
                        <span>{item.action}</span>
                        <div className="muted" style={{ fontSize: 14, marginTop: 6 }}>
                          建议开场：{item.opener}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          <div className="split">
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
              <p className="kicker">守住开口通道的三件小事（家庭与学校）</p>
              <ul className="rule-list">
                <li><strong>不偷看、不突袭</strong>突然没收手机只堵出口、不降门槛，只会把需求推向更隐蔽的替代品。</li>
                <li><strong>一起用一次</strong>请孩子演示平时常用的 AI，把“玩了多久”换成“平时跟它聊什么”。</li>
                <li><strong>稳定线下联结</strong>学校 40 分钟素养课 + 家庭每天 10 分钟不看手机的固定相处，让孩子体验到“真人摩擦不会导致关系破裂”。</li>
              </ul>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
