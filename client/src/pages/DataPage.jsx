import { useEffect, useState } from 'react';
import { DIMS } from '../data/content.js';
import { FeedbackBox } from '../components/FeedbackBox.jsx';
import { Reveal } from '../components/Motion.jsx';

export function DataPage() {
  const [survey, setSurvey] = useState(null);
  const [checkins, setCheckins] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let alive = true;
    Promise.all([
      fetch('/api/survey').then(r => { if (!r.ok) throw new Error('调研数据加载失败'); return r.json(); }),
      fetch('/api/checkins/summary').then(r => (r.ok ? r.json() : null)).catch(() => null)
    ])
      .then(([s, c]) => {
        if (!alive) return;
        setSurvey(s);
        setCheckins(c);
      })
      .catch(err => {
        if (alive) setError(err.message);
      });
    return () => { alive = false; };
  }, []);

  if (error) {
    return (
      <main className="page-shell">
        <div className="container">
          <p className="accent">{error}</p>
        </div>
      </main>
    );
  }

  if (!survey) {
    return (
      <main className="page-shell">
        <div className="container">
          <p className="muted">正在从后端读取 N=123 调研数据…</p>
        </div>
      </main>
    );
  }

  const byId = Object.fromEntries(survey.questions.map(q => [q.id, q]));

  return (
    <main className="page-shell">
      <div className="container">
        <header className="page-head">
          <div>
            <p className="kicker">06 · 数据看板</p>
            <h1 className="page-title">N={survey.n} 问卷完整数据</h1>
          </div>
          <p className="page-lead">
            {survey.source}。{survey.base}
          </p>
        </header>

        <Reveal className="band" style={{ paddingTop: 0 }}>
          <div className="metrics-strip">
            <div className="metric-item">
              <p className="metric-num">74.0%</p>
              <p className="metric-label">听说或用过（91 人）</p>
              <p className="metric-sub">实际使用过 52 人（42.3%）</p>
            </div>
            <div className="metric-item">
              <p className="metric-num is-accent">13.0%</p>
              <p className="metric-label">每周 7 小时以上（16 人）</p>
              <p className="metric-sub">较初探样本 3.0% 明显抬升</p>
            </div>
            <div className="metric-item">
              <p className="metric-num is-accent">28.5%</p>
              <p className="metric-label">AI 回应曾加重低落（35 人）</p>
              <p className="metric-sub">仅 13.0% 自评“负面为主”</p>
            </div>
            <div className="metric-item">
              <p className="metric-num">45.5%</p>
              <p className="metric-label">家校均未讲过风险（56 人）</p>
              <p className="metric-sub">72.4% 期待 AI 媒介素养课</p>
            </div>
          </div>
        </Reveal>

        {survey.groups.map((group, gIdx) => (
          <section className="survey-group" key={group.title}>
            <div className="split" style={{ padding: 0, borderBottom: 0 }}>
              <div>
                <p className="kicker">0{gIdx + 1} · {group.ids.join(' / ')}</p>
                <h2 className="sec-title">{group.title}</h2>
              </div>
              <div>
                {group.ids.map(id => {
                  const q = byId[id];
                  return (
                    <div className="survey-q" key={id}>
                      <p className="survey-q-title">{id}. {q.title}</p>
                      {q.options.map(([label, count], oIdx) => {
                        const pct = ((count / survey.n) * 100).toFixed(1);
                        const flagged = q.flag.includes(oIdx);
                        return (
                          <div className="bar-row" key={label} style={{ margin: '10px 0' }}>
                            <div className="bar-head">
                              <span>{label}</span>
                              <span className={flagged ? 'accent' : 'muted'} style={{ fontWeight: flagged ? 600 : 400 }}>
                                {count} 人 · {pct}%
                              </span>
                            </div>
                            <div className="bar-track">
                              <div
                                className={`bar-fill ${flagged ? 'is-accent' : ''}`}
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                      <p className="survey-note">{q.note}</p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        ))}

        <Reveal className="split">
          <h2 className="sec-title">心理教师访谈摘录</h2>
          <ul className="rule-list">
            {survey.teacher.map(line => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Reveal>

        {checkins && (
          <Reveal className="split" style={{ borderBottom: 0 }}>
            <div>
              <p className="kicker">实时匿名自查汇总</p>
              <h2 className="sec-title">站内自愿共享样本</h2>
            </div>
            <div>
              {checkins.enough ? (
                <>
                  <p style={{ marginTop: 0 }}>
                    截至目前共有 <strong>{checkins.count}</strong> 位读者在完成自查后自愿匿名提交了维度分：工具型 {checkins.tiers[0]} 人、需留意 {checkins.tiers[1]} 人、建议求助 {checkins.tiers[2]} 人。
                  </p>
                  {checkins.dimAvg.map((avg, k) => (
                    <div className="bar-row" key={DIMS[k]}>
                      <div className="bar-head">
                        <span>{DIMS[k]}（平均分）</span>
                        <span className="muted">{avg} / 6</span>
                      </div>
                      <div className="bar-track">
                        <div className="bar-fill" style={{ width: `${(avg / 6) * 100}%` }} />
                      </div>
                    </div>
                  ))}
                </>
              ) : (
                <p className="muted" style={{ marginTop: 0 }}>
                  目前站内自愿汇总样本为 {checkins.count} 人（不足 5 人时隐藏群体分布，以保护匿名性）。你可以在<a href="/check" className="link-text" style={{ marginLeft: 6 }}>使用自查</a>完成后自主决定是否匿名计入。
                </p>
              )}
            </div>
          </Reveal>
        )}

        <FeedbackBox page="data" />
      </div>
    </main>
  );
}
