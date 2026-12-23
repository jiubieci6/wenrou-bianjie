import { useCallback, useEffect, useState } from 'react';
import { DIMS } from '../data/content.js';
import { Reveal } from '../components/Motion.jsx';
import { CinemaStage } from '../components/CinemaStage.jsx';

const FILTERS = [
  { id: 'all', label: '全部 10 题' },
  { id: '0', label: '使用结构（Q1–Q3）' },
  { id: '1', label: '风险与变化（Q4–Q6）' },
  { id: '2', label: '认知与供给（Q7–Q10）' },
  { id: 'compare', label: 'N=67 初探 vs N=123 扩样' }
];

export function DataChapter({ onJump, videosPaused }) {
  const [survey, setSurvey] = useState(null);
  const [checkins, setCheckins] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [partialWarn, setPartialWarn] = useState(false);
  const [filter, setFilter] = useState('compare');

  const loadAll = useCallback(() => {
    setLoading(true);
    setError('');
    setPartialWarn(false);
    Promise.all([
      fetch('/api/survey').then(r => {
        if (!r.ok) throw new Error(`调研接口返回 ${r.status}`);
        return r.json();
      }),
      fetch('/api/checkins/summary')
        .then(r => (r.ok ? r.json() : null))
        .catch(() => null)
    ])
      .then(([s, c]) => {
        setSurvey(s);
        if (c) setCheckins(c);
        else setPartialWarn(true);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || '调研数据加载失败');
        setLoading(false);
      });
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const byId = survey ? Object.fromEntries(survey.questions.map(q => [q.id, q])) : {};

  function visibleGroups() {
    if (!survey) return [];
    if (filter === 'all') return survey.groups;
    if (filter === '0') return [survey.groups[0]];
    if (filter === '1') return [survey.groups[1]];
    if (filter === '2') return [survey.groups[2], survey.groups[3]];
    return [];
  }

  return (
    <CinemaStage
      id="data"
      videoSrc="/videos/scene_03_campus_dialogue.mp4"
      posterSrc="/videos/scene_03_campus_dialogue_poster.jpg"
      videosPaused={videosPaused}
      ariaLabel="N=123 调研数据实验室"
    >
      <div className="container">
        <Reveal className="chapter-header">
          <div>
            <p className="reel-tag">06 / 调研数据实验室 · 实时接口</p>
            <h2 className="chapter-title">N=123 匿名问卷完整图景</h2>
          </div>
          <p className="chapter-lead">
            来自杭州中学生匿名问卷（由前期 67 份扩样至 123 份）。数据由后端 `/api/survey` 实时提供，严守“全体受访者 123 人”为分母的统一统计口径。
          </p>
        </Reveal>

        <div className="stage-frame">
          {loading && (
            <div className="state-notice" aria-busy="true">
              <p className="muted" style={{ margin: '0 0 12px' }}>正在从后端读取 N=123 调研数据…</p>
              <div className="skeleton-line" style={{ width: '78%' }} />
              <div className="skeleton-line" style={{ width: '56%' }} />
              <div className="skeleton-line" style={{ width: '64%' }} />
            </div>
          )}

          {!loading && error && (
            <div className="state-notice" role="alert">
              <p className="accent" style={{ margin: '0 0 12px', fontWeight: 600 }}>数据加载失败：{error}</p>
              <button type="button" className="btn-outline" onClick={loadAll}>重新加载数据</button>
            </div>
          )}

          {!loading && !error && survey && (
            <>
              <div className="seg-group" role="tablist" aria-label="筛选数据视图">
                {FILTERS.map(f => (
                  <button
                    key={f.id}
                    type="button"
                    role="tab"
                    aria-selected={filter === f.id}
                    className={`seg-btn ${filter === f.id ? 'is-on' : ''}`}
                    onClick={() => setFilter(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              {filter === 'compare' && Array.isArray(survey.pilotCompare) ? (
                <div className="split">
                  <div>
                    <p className="kicker">扩样前后趋势对比</p>
                    <h3 className="sec-title">为什么扩样至 N=123 很关键？</h3>
                    <p className="muted">
                      暖琥珀/深蓝实条为最新 <strong>N=123</strong> 全量结果，浅灰短条为前期 <strong>N=67</strong> 初探结果。扩样后，每周 7 小时以上高频使用与情绪/边界风险信号显著浮出水面。
                    </p>
                  </div>
                  <div>
                    {survey.pilotCompare.map(row => (
                      <div key={row.label} style={{ padding: '14px 0', borderBottom: '1px solid var(--line)' }}>
                        <div className="bar-head">
                          <span style={{ fontWeight: 600 }}>{row.label}</span>
                          <span className={row.flag ? 'accent' : 'muted'} style={{ fontWeight: 600 }}>
                            初探 {row.pilot}% → 现 {row.current}%
                          </span>
                        </div>
                        <div className="bar-track" style={{ marginBottom: 4 }}>
                          <div className="bar-fill is-pilot" style={{ width: `${row.pilot}%` }} />
                        </div>
                        <div className="bar-track">
                          <div className={`bar-fill ${row.flag ? 'is-accent' : ''}`} style={{ width: `${row.current}%` }} />
                        </div>
                        <p className="muted" style={{ fontSize: 13, margin: '6px 0 0' }}>{row.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                visibleGroups().map((group, gIdx) => (
                  <div className="split" key={group.title}>
                    <div>
                      <p className="kicker">0{gIdx + 1} · {group.ids.join(' / ')}</p>
                      <h3 className="sec-title">{group.title}</h3>
                    </div>
                    <div>
                      {group.ids.map(id => {
                        const q = byId[id];
                        return (
                          <div key={id} style={{ padding: '18px 0', borderBottom: '1px solid var(--line)' }}>
                            <p style={{ margin: '0 0 12px', fontWeight: 600 }}>{id}. {q.title}</p>
                            {q.options.map(([label, count], oIdx) => {
                              const pct = ((count / survey.n) * 100).toFixed(1);
                              const flagged = q.flag.includes(oIdx);
                              return (
                                <div className="bar-row" key={label} style={{ margin: '9px 0' }}>
                                  <div className="bar-head">
                                    <span>{label}</span>
                                    <span className={flagged ? 'accent' : 'muted'} style={{ fontWeight: flagged ? 600 : 400 }}>
                                      {count} 人 · {pct}%
                                    </span>
                                  </div>
                                  <div className="bar-track">
                                    <div className={`bar-fill ${flagged ? 'is-accent' : ''}`} style={{ width: `${pct}%` }} />
                                  </div>
                                </div>
                              );
                            })}
                            <p className="muted" style={{ fontSize: 14, margin: '10px 0 0' }}>{q.note}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}

              <div className="split">
                <div>
                  <p className="kicker">实时匿名自查汇总</p>
                  <h3 className="sec-title">站内自愿共享样本</h3>
                </div>
                <div>
                  {partialWarn ? (
                    <div className="state-notice">
                      <p className="muted" style={{ margin: '0 0 10px' }}>
                        上方 N=123 调研主数据已正常加载，但站内实时汇总接口暂不可用（局部降级）。
                      </p>
                      <button type="button" className="btn-outline" onClick={loadAll}>重试实时汇总</button>
                    </div>
                  ) : checkins?.enough ? (
                    <div>
                      <p style={{ marginTop: 0 }}>
                        截至目前共有 <strong>{checkins.count}</strong> 位读者在完成自查后自愿匿名提交了维度分：工具型 {checkins.tiers[0]} 人、需留意 {checkins.tiers[1]} 人、建议求助 {checkins.tiers[2]} 人。
                      </p>
                      {checkins.dimAvg.map((avg, k) => (
                        <div className="bar-row" key={DIMS[k]}>
                          <div className="bar-head">
                            <span>{DIMS[k]}（站内均分）</span>
                            <span className="muted">{avg} / 6</span>
                          </div>
                          <div className="bar-track">
                            <div className="bar-fill" style={{ width: `${(avg / 6) * 100}%` }} />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="muted" style={{ marginTop: 0 }}>
                      目前站内自愿汇总样本为 {checkins?.count ?? 0} 人（不足 5 人时隐藏群体分布以保护匿名性）。你可以先完成
                      <a href="/check" className="link-text" style={{ marginLeft: 6 }} onClick={e => onJump(e, 'check')}>
                        一分钟自查
                      </a>
                      后自主决定是否计入。
                    </p>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </CinemaStage>
  );
}
