import { useEffect, useState } from 'react';
import { MICROSCOPE_CASES } from '../data/content.js';
import { Reveal } from '../components/Motion.jsx';

export function MicroscopeChapter({ onJump }) {
  const [caseIdx, setCaseIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(MICROSCOPE_CASES[0].ai.length);
  const [showHuman, setShowHuman] = useState(false);

  const current = MICROSCOPE_CASES[caseIdx];

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setTypedLen(current.ai.length);
      return;
    }
    setTypedLen(0);
    const id = setInterval(() => {
      setTypedLen(prev => {
        if (prev >= current.ai.length) {
          clearInterval(id);
          return current.ai.length;
        }
        return prev + 2;
      });
    }, 28);
    return () => clearInterval(id);
  }, [current]);

  const progress = current.ai.length > 0 ? typedLen / current.ai.length : 1;
  const isTyping = typedLen < current.ai.length;

  return (
    <section id="understand" className="chapter chapter--dark">
      <div className="container">
        <Reveal className="chapter-header">
          <div>
            <p className="reel-tag">02 / 话术显微镜 · 互动拆解</p>
            <h2 className="chapter-title">为什么 AI 总是“最懂你”？</h2>
          </div>
          <p className="chapter-lead">
            不是你太脆弱，而是它本来就被做成“零摩擦、永远顺着你”的样子。点选下面任意一个深夜常见情境，亲眼看看那段温柔回应背后正在发生什么。
          </p>
        </Reveal>

        <div className="seg-group" role="tablist" aria-label="选择模拟情境">
          {MICROSCOPE_CASES.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={caseIdx === idx}
              className={`seg-btn ${caseIdx === idx ? 'is-on' : ''}`}
              onClick={() => { setCaseIdx(idx); setShowHuman(false); }}
            >
              情境 0{idx + 1} · {item.label}
            </button>
          ))}
        </div>

        <div className="microscope-grid">
          <div className="chat-stage">
            <div className="chat-user-msg">
              <span className="chat-speaker">学生 · 深夜发出的消息</span>
              <p style={{ margin: 0, fontSize: 17 }}>“{current.user}”</p>
            </div>
            <div>
              <span className="chat-speaker">AI 虚拟角色的典型回应</span>
              <p className="chat-ai-reply">
                “{current.ai.slice(0, typedLen)}”
                {isTyping && <span className="cursor-blink" aria-hidden="true" />}
              </p>
            </div>
            <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 16 }}>
              <button
                type="button"
                className="btn-outline"
                onClick={() => setShowHuman(s => !s)}
              >
                {showHuman ? '收起真人回应对比' : '对比：真朋友或老师会怎么接住你'}
              </button>
              <button
                type="button"
                className="seg-btn"
                onClick={() => setTypedLen(0)}
              >
                重播回应
              </button>
            </div>
            {showHuman && (
              <div className="human-compare">
                <span className="chat-speaker accent">现实支持 · 有边界但真实的回应</span>
                <p style={{ margin: 0, fontSize: 16, lineHeight: 1.8 }}>{current.human}</p>
              </div>
            )}
          </div>

          <div>
            <p className="kicker">机制透视镜（随回应逐条显影）</p>
            <div>
              {current.mechanisms.map((m, idx) => {
                const active = progress >= (idx + 1) / (current.mechanisms.length + 0.4);
                return (
                  <div className={`xray-item ${active ? 'is-active' : ''}`} key={m.tag}>
                    <span className="xray-tag">0{idx + 1} · {m.tag}</span>
                    <p style={{ margin: 0, fontSize: 15, color: 'var(--dark-muted)' }}>{m.desc}</p>
                  </div>
                );
              })}
            </div>
            <p className="muted" style={{ fontSize: 14, marginTop: 24 }}>
              调研中 <strong className="accent">28.5%</strong> 的同学表示表达低落时 AI 回应反被加重，另有 <strong>17.9%</strong> 回答“说不清”。
              <a href="/check" className="link-text" style={{ marginLeft: 10 }} onClick={e => onJump(e, 'check')}>
                继续看自己的状态 →
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
