import { useState } from 'react';
import {
  CHECK_OPTIONS,
  CHECK_QUESTIONS,
  CHECK_TIERS,
  CHECK_TIPS,
  DIMS
} from '../data/content.js';
import { FeedbackBox } from '../components/FeedbackBox.jsx';

export function CheckPage() {
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState([]);
  const [shareState, setShareState] = useState('idle');
  const [summary, setSummary] = useState(null);
  const [shareErr, setShareErr] = useState('');

  function start() {
    setStep(0);
    setAnswers([]);
    setShareState('idle');
    setSummary(null);
    setShareErr('');
    window.scrollTo(0, 0);
  }

  function pick(val) {
    const next = answers.slice();
    next[step] = val;
    setAnswers(next);
    setStep(step + 1);
    window.scrollTo(0, 0);
  }

  function back() {
    setStep(s => (s > 0 ? s - 1 : -1));
  }

  async function shareAnon(dims) {
    setShareState('sending');
    setShareErr('');
    try {
      const res = await fetch('/api/checkins', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dims })
      });
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error || '提交失败，稍后再试。');
      setSummary(j.summary);
      setShareState('done');
    } catch (err) {
      setShareErr(err.message);
      setShareState('idle');
    }
  }

  if (step < 0) {
    return (
      <main className="page-shell">
        <div className="container">
          <header className="page-head">
            <div>
              <p className="kicker">01 · 使用自查</p>
              <h1 className="page-title">你和 AI 聊天的方式，<br />还在你的掌控中吗？</h1>
            </div>
            <p className="page-lead">
              8 道日常行为小题，大约 1 分钟。作答默认只在你的浏览器里计算，不上传、不保存，也不是医学或心理诊断。
            </p>
          </header>

          <div className="split">
            <h2 className="sec-title">怎么设计的</h2>
            <div>
              <p style={{ marginTop: 0 }}>
                题目来自课题组对中学心理教师的 52 分钟深度访谈，围绕四个可观察角度展开：现实任务是否被拖延、是否遇事先依赖 AI、离开 AI 时是否焦躁或影响睡眠、快乐是否只剩下 AI。
              </p>
              <p className="muted">
                不贴“成瘾”标签，只帮你把模糊的感受摊开来看清楚。
              </p>
              <div style={{ marginTop: 28 }}>
                <button className="btn-primary" onClick={start}>开始自查 →</button>
              </div>
            </div>
          </div>

          <FeedbackBox page="check" />
        </div>
      </main>
    );
  }

  if (step < CHECK_QUESTIONS.length) {
    const [dimIdx, text] = CHECK_QUESTIONS[step];
    const pct = (step / CHECK_QUESTIONS.length) * 100;
    return (
      <main className="page-shell">
        <div className="container">
          <div className="check-stage">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)' }}>
              <span>{DIMS[dimIdx]}</span>
              <span>第 {step + 1} / {CHECK_QUESTIONS.length} 题</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <h1 className="check-q">{text}</h1>
            <div className="opt-list">
              {CHECK_OPTIONS.map((label, k) => (
                <button
                  key={`${step}-${label}`}
                  className="opt-btn"
                  onClick={e => { e.currentTarget.blur(); pick(k); }}
                >
                  <span>{label}</span>
                  <span className="muted" aria-hidden="true">→</span>
                </button>
              ))}
            </div>
            <div style={{ marginTop: 24 }}>
              <button className="seg-btn" onClick={back}>← 返回上一步</button>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const dims = [0, 0, 0, 0];
  CHECK_QUESTIONS.forEach(([dimIdx], idx) => { dims[dimIdx] += answers[idx]; });
  const total = dims.reduce((a, b) => a + b, 0);
  const tierIdx = total <= 6 ? 0 : total <= 13 ? 1 : 2;
  const tier = CHECK_TIERS[tierIdx];
  const highDims = dims.map((v, k) => (v >= 4 ? k : -1)).filter(k => k >= 0);
  const lonely = answers[7] >= 2;

  return (
    <main className="page-shell">
      <div className="container">
        <p className="kicker">你的自查结果 · 本地计算</p>
        <div className="score-hero">
          <span className={`score-num tier-${tierIdx}`}>{total}</span>
          <span className="muted" style={{ fontSize: 18 }}>/ 24 分</span>
        </div>

        <div className="split">
          <div>
            <h1 className="sec-title" style={{ marginBottom: 12 }}>{tier.title}</h1>
            <p className="muted" style={{ margin: 0 }}>{tier.desc}</p>
            {lonely && (
              <p className="accent" style={{ marginTop: 16, fontWeight: 600 }}>
                特别提醒：你提到身边缺少可以倾诉的真人。比起用了多久，这一点更值得被认真对待，请把它告诉一个你信任的人。
              </p>
            )}
          </div>
          <div>
            <p className="kicker" style={{ marginBottom: 12 }}>四个维度分布（每项满分 6 分）</p>
            {dims.map((v, k) => (
              <div className="bar-row" key={DIMS[k]}>
                <div className="bar-head">
                  <span style={{ fontWeight: 600 }}>{DIMS[k]}</span>
                  <span className={v >= 4 ? 'accent' : 'muted'}>{v} / 6</span>
                </div>
                <div className="bar-track">
                  <div
                    className={`bar-fill ${v >= 4 ? 'is-accent' : ''}`}
                    style={{ width: `${(v / 6) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="split">
          <h2 className="sec-title">现在可以试试</h2>
          <div>
            {highDims.length > 0 ? (
              <ul className="rule-list">
                {highDims.map(k => (
                  <li key={k}>
                    <strong>{DIMS[k]}</strong>
                    <span>{CHECK_TIPS[k]}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ marginTop: 0 }}>四个方面整体比较平稳，保持当前的现实生活节奏就可以。</p>
            )}
            <div style={{ marginTop: 28, display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'center' }}>
              <a href="/practice" className="btn-primary">去开口练习，生成开场白 →</a>
              <a href="/help" className="link-text">查看求助入口与 12356</a>
              <button className="btn-outline" onClick={start}>重新自查</button>
            </div>
          </div>
        </div>

        <div className="optin-box">
          <p className="kicker">可选 · 匿名汇总（默认不上传）</p>
          {shareState === 'done' ? (
            <div>
              <p style={{ margin: '0 0 8px' }}>已匿名计入 4 项维度分数（不含姓名、IP 与逐题原文）。</p>
              {summary?.enough ? (
                <p className="muted" style={{ margin: 0 }}>
                  目前已有 {summary.count} 人自愿汇总：工具型 {summary.tiers[0]} 人、需留意 {summary.tiers[1]} 人、建议求助 {summary.tiers[2]} 人。
                </p>
              ) : (
                <p className="muted" style={{ margin: 0 }}>
                  目前汇总样本少于 5 人，为保护匿名性暂不展示群体分布。
                </p>
              )}
            </div>
          ) : (
            <div>
              <p className="muted" style={{ margin: '0 0 14px', maxWidth: 680 }}>
                如果你愿意帮助调研小组观察整体趋势，可以把本次 4 个维度的整数分数（{dims.join(' / ')}）匿名计入汇总。只传这 4 个数字，不记录任何个人身份信息。
              </p>
              <button
                className="btn-outline"
                disabled={shareState === 'sending'}
                onClick={() => shareAnon(dims)}
              >
                {shareState === 'sending' ? '正在提交…' : '我同意匿名贡献本次 4 项维度分'}
              </button>
              {shareErr && <p className="accent" style={{ fontSize: 14, marginTop: 8 }}>{shareErr}</p>}
            </div>
          )}
        </div>

        <FeedbackBox page="check" />
      </div>
    </main>
  );
}
