import { useEffect, useState } from 'react';
import { MICROSCOPE_CASES, RED_FLAG_QUIZ } from '../data/content.js';
import { Reveal } from '../components/Motion.jsx';
import { CinemaStage } from '../components/CinemaStage.jsx';

export function MicroscopeChapter({ onJump, videosPaused }) {
  const [mode, setMode] = useState('redflag');

  // 新工具：AI 红旗识别实战挑战（源自 Common Sense Media & AAP）
  const [qIdx, setQIdx] = useState(0);
  const [picked, setPicked] = useState({});
  const quizItem = RED_FLAG_QUIZ[qIdx];
  const currentPick = picked[quizItem.id];
  const answeredCount = Object.keys(picked).length;
  const correctCount = RED_FLAG_QUIZ.filter(q => {
    const p = picked[q.id];
    return q.options.some(o => o.id === p && o.correct);
  }).length;

  // 话术显微镜
  const [caseIdx, setCaseIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(MICROSCOPE_CASES[0].ai.length);
  const [showHuman, setShowHuman] = useState(false);
  const current = MICROSCOPE_CASES[caseIdx];

  useEffect(() => {
    if (mode !== 'microscope') return;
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
  }, [current, mode]);

  const progress = current.ai.length > 0 ? typedLen / current.ai.length : 1;
  const isTyping = typedLen < current.ai.length;

  return (
    <CinemaStage
      id="understand"
      videoSrc="/videos/scene_01_night_screen.mp4"
      posterSrc="/videos/scene_01_night_screen_poster.jpg"
      videosPaused={videosPaused}
      spotlight
      ariaLabel="AI 红旗识别实验室"
    >
      <div className="container">
        <Reveal className="chapter-header">
          <div>
            <p className="reel-tag">02 / 红旗实验室 · AI 素养互动挑战</p>
            <h2 className="chapter-title">你能认出 AI 温柔回复里的<br />心理操纵红旗吗？</h2>
          </div>
          <p className="chapter-lead">
            参考 Common Sense Media 与美国儿科学会（AAP）青少年 AI 素养框架：与其枯燥说教，不如亲手拆解 4 段高风险拟人对话，练出边界直觉。
          </p>
        </Reveal>

        <div className="stage-frame">
          <div className="seg-group" role="tablist" aria-label="选择实验模式">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'redflag'}
              className={`seg-btn ${mode === 'redflag' ? 'is-on' : ''}`}
              onClick={() => setMode('redflag')}
            >
              01 · AI 红旗识别挑战（{answeredCount}/{RED_FLAG_QUIZ.length}）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'microscope'}
              className={`seg-btn ${mode === 'microscope' ? 'is-on' : ''}`}
              onClick={() => setMode('microscope')}
            >
              02 · 话术显微镜（真人对比）
            </button>
          </div>

          {mode === 'redflag' ? (
            <div className="microscope-grid">
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 13 }} className="muted">
                  <span>第 {qIdx + 1} / {RED_FLAG_QUIZ.length} 幕实战对话</span>
                  <span>已识别正确：<strong className="accent">{correctCount}</strong> / {answeredCount}</span>
                </div>
                <div className="chat-user-msg">
                  <span className="chat-speaker">模拟情境</span>
                  <p style={{ margin: 0, fontSize: 16 }}>{quizItem.scene}</p>
                </div>
                <div style={{ marginBottom: 22 }}>
                  <span className="chat-speaker accent">拟人 AI 的回复</span>
                  <p className="chat-ai-reply" style={{ minHeight: 72 }}>{quizItem.bot}</p>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {RED_FLAG_QUIZ.map((q, i) => (
                    <button
                      key={q.id}
                      type="button"
                      className={`btn-outline ${i === qIdx ? 'accent' : ''}`}
                      style={{ borderColor: i === qIdx ? 'var(--accent)' : undefined }}
                      onClick={() => setQIdx(i)}
                    >
                      案例 0{i + 1}{picked[q.id] ? ' ✓' : ''}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="kicker">这段回复里最值得警惕的“红旗”是什么？</p>
                <div className="opt-list">
                  {quizItem.options.map(opt => {
                    const isPicked = currentPick === opt.id;
                    const showResult = Boolean(currentPick);
                    let suffix = '→';
                    if (showResult && opt.correct) suffix = '✓ 准确识别';
                    else if (isPicked && !opt.correct) suffix = '× 再看看';
                    return (
                      <button
                        key={`${quizItem.id}-${opt.id}`}
                        type="button"
                        className="opt-btn"
                        style={{
                          color: showResult && opt.correct
                            ? 'var(--accent)'
                            : isPicked && !opt.correct
                              ? 'var(--muted)'
                              : undefined
                        }}
                        onClick={() => setPicked(prev => ({ ...prev, [quizItem.id]: opt.id }))}
                      >
                        <span style={{ fontSize: 15, paddingRight: 12 }}>{opt.label}</span>
                        <span style={{ fontSize: 13, whiteSpace: 'nowrap' }}>{suffix}</span>
                      </button>
                    );
                  })}
                </div>

                {currentPick ? (
                  <div className="state-notice" style={{ marginTop: 18 }}>
                    <p className="accent" style={{ margin: '0 0 6px', fontWeight: 600 }}>
                      {quizItem.options.find(o => o.id === currentPick)?.correct
                        ? '一眼看穿！机制解析：'
                        : '注意这个容易被忽略的陷阱：'}
                    </p>
                    <p className="muted" style={{ margin: '0 0 14px', fontSize: 14 }}>{quizItem.explain}</p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center' }}>
                      {qIdx < RED_FLAG_QUIZ.length - 1 ? (
                        <button type="button" className="btn-primary" onClick={() => setQIdx(i => i + 1)}>
                          下一段实战对话 →
                        </button>
                      ) : (
                        <a href="/check" className="btn-primary" onClick={e => onJump(e, 'check')}>
                          测测此刻的情绪颗粒度与使用状态 →
                        </a>
                      )}
                      {answeredCount === RED_FLAG_QUIZ.length && (
                        <span className="muted" style={{ fontSize: 13 }}>
                          全部 4 题完成：共识别出 {correctCount} / 4 个隐性红旗
                        </span>
                      )}
                    </div>
                  </div>
                ) : (
                  <p className="muted" style={{ fontSize: 14, marginTop: 16 }}>
                    点击上面任意选项，即可揭晓该回复背后的心理学与产品设计机制。
                  </p>
                )}
              </div>
            </div>
          ) : (
            <>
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
                <div>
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
                  <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                    <button type="button" className="btn-outline" onClick={() => setShowHuman(s => !s)}>
                      {showHuman ? '收起真人回应对比' : '对比：真朋友或老师会怎么接住你'}
                    </button>
                    <button type="button" className="seg-btn" onClick={() => setTypedLen(0)}>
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
                          <p style={{ margin: 0, fontSize: 15, color: 'var(--ink-soft)' }}>{m.desc}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </CinemaStage>
  );
}
