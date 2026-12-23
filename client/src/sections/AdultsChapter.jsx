import { useState } from 'react';
import { AGREEMENT_CLAUSES, OBSERVATION_ITEMS } from '../data/content.js';
import { Reveal } from '../components/Motion.jsx';
import { CinemaStage } from '../components/CinemaStage.jsx';

export function AdultsChapter({ videosPaused }) {
  const [tab, setTab] = useState('agreement');
  const [clauseIds, setClauseIds] = useState(['ag1', 'ag2', 'ag3', 'ag4']);
  const [checked, setChecked] = useState([]);

  function toggleClause(id) {
    setClauseIds(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  }

  function toggleObs(id) {
    setChecked(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
  }

  const chosenClauses = AGREEMENT_CLAUSES.filter(c => clauseIds.includes(c.id));
  const selected = OBSERVATION_ITEMS.filter(item => checked.includes(item.id));
  const dimsTouched = [...new Set(selected.map(s => s.dim))];

  return (
    <CinemaStage
      id="adults"
      videoSrc="/videos/scene_03_campus_dialogue.mp4"
      posterSrc="/videos/scene_03_campus_dialogue_poster.jpg"
      videosPaused={videosPaused}
      ariaLabel="家庭共处契约与师长观察工作台"
    >
      <div className="container">
        <Reveal className="chapter-header">
          <div>
            <p className="reel-tag">05 / 共处契约与师长工作台</p>
            <h2 className="chapter-title">把单向没收变成双向协商，<br />把贴标签变成看见行为</h2>
          </div>
          <div>
            <p className="chapter-lead" style={{ marginBottom: 14 }}>
              融合 Common Sense Media 家庭共处契约与 52 分钟心理教师访谈：大人与学生一起勾出双方都认可的约定，支持一键打印签字。
            </p>
            <button type="button" className="btn-outline noprint" onClick={() => window.print()}>
              打印当前一页纸契约 / 清单
            </button>
          </div>
        </Reveal>

        <div className="stage-frame">
          <div className="seg-group noprint" role="tablist" aria-label="选择共治工具">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'agreement'}
              className={`seg-btn ${tab === 'agreement' ? 'is-on' : ''}`}
              onClick={() => setTab('agreement')}
            >
              01 · 家庭 / 班级《AI 共处契约》生成器
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'observe'}
              className={`seg-btn ${tab === 'observe' ? 'is-on' : ''}`}
              onClick={() => setTab('observe')}
            >
              02 · 心理教师四维互动观察工作台
            </button>
          </div>

          {tab === 'agreement' ? (
            <div className="split">
              <div className="noprint">
                <p className="kicker">一起勾选双方都同意的条款（{chosenClauses.length} / {AGREEMENT_CLAUSES.length}）</p>
                <div>
                  {AGREEMENT_CLAUSES.map(item => (
                    <label className="checklist-item" key={item.id}>
                      <input
                        type="checkbox"
                        checked={clauseIds.includes(item.id)}
                        onChange={() => toggleClause(item.id)}
                      />
                      <span>
                        <strong className="accent" style={{ marginRight: 8 }}>{item.side}</strong>
                        <span>{item.text}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="agreement-sheet">
                <p className="reel-tag" style={{ marginBottom: 6 }}>家庭 / 班级双向协商单（可打印）</p>
                <h3 className="sec-title" style={{ marginBottom: 14 }}>我们的《AI 陪伴共处约定》</h3>
                {chosenClauses.length === 0 ? (
                  <p className="muted" style={{ margin: 0 }}>请在左侧勾选至少 1 条双方认可的约定，契约正文会在这里实时生成。</p>
                ) : (
                  <ul className="rule-list">
                    {chosenClauses.map((c, idx) => (
                      <li key={c.id}>
                        <strong>0{idx + 1} · {c.side}</strong>
                        <span>{c.text}</span>
                      </li>
                    ))}
                  </ul>
                )}
                <div className="sign-row">
                  <span>学生签字：________________</span>
                  <span>家长 / 老师签字：________________</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="split">
              <div>
                <p className="kicker">第一步 · 勾选近两周持续观察到的具体行为</p>
                <div>
                  {OBSERVATION_ITEMS.map(item => (
                    <label className="checklist-item" key={item.id}>
                      <input
                        type="checkbox"
                        checked={checked.includes(item.id)}
                        onChange={() => toggleObs(item.id)}
                      />
                      <span>
                        <strong className="accent" style={{ marginRight: 8 }}>{item.dim}</strong>
                        <span>{item.text}</span>
                      </span>
                    </label>
                  ))}
                </div>
                {checked.length > 0 && (
                  <button
                    type="button"
                    className="seg-btn noprint"
                    style={{ marginTop: 10 }}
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
                    <p style={{ margin: '0 0 8px', fontWeight: 600 }}>尚未勾选任何具体行为</p>
                    <p className="muted" style={{ margin: 0, fontSize: 15 }}>
                      在清单中勾选 1–5 项近期真实观察到的表现，这里会即时生成对应的温和开场白与一线沟通建议。访谈全程遵循匿名伦理，只描述具体行为，绝不贴“成瘾”标签。
                    </p>
                  </div>
                ) : (
                  <div>
                    <p style={{ marginTop: 0, fontSize: 15 }}>
                      已标记 <strong className="accent">{selected.length} 项</strong> 行为，涉及{' '}
                      <strong>{dimsTouched.join(' · ')}</strong>：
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
          )}
        </div>
      </div>
    </CinemaStage>
  );
}
