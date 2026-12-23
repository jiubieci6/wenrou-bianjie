import { useState } from 'react';
import {
  CHECK_OPTIONS,
  CHECK_QUESTIONS,
  CHECK_TIERS,
  CHECK_TIPS,
  DIMS
} from '../data/content.js';
import { Reveal } from '../components/Motion.jsx';

export function SelfCheckChapter({ onJump }) {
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
  }

  function pick(val) {
    const next = answers.slice();
    next[step] = val;
    setAnswers(next);
    setStep(step + 1);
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
      if (!res.ok) throw new Error(j.error || '提交失败，请稍后重试。');
      setSummary(j.summary);
      setShareState('done');
    } catch (err) {
      setShareErr(err.message);
      setShareState('error');
    }
  }

  const dims = [0, 0, 0, 0];
  if (step >= CHECK_QUESTIONS.length) {
    CHECK_QUESTIONS.forEach(([dimIdx], idx) => { dims[dimIdx] += answers[idx]; });
  }
  const total = dims.reduce((a, b) => a + b, 0);
  const tierIdx = total <= 6 ? 0 : total <= 13 ? 1 : 2;
  const tier = CHECK_TIERS[tierIdx];
  const highDims = dims.map((v, k) => (v >= 4 ? k : -1)).filter(k => k >= 0);
  const lonely = answers[7] >= 2;

  return (
    <section id="check" className="chapter">
      <div className="container">
        <Reveal className="chapter-header">
          <div>
            <p className="reel-tag">03 / 一分钟匿名自查 · 本地计算</p>
            <h2 className="chapter-title">你和 AI 的相处方式，<br />还在掌控中吗？</h2>
          </div>
          <p className="chapter-lead">
            8 道日常行为小题，参考心理教师访谈的四维观察角度设计。全程在你的浏览器本地算分，不自动上传、不贴“成瘾”标签，也不是医学诊断。
          </p>
        </Reveal>

        {step < 0 && (
          <div className="split">
            <div>
              <p className="kicker">隐私与授权边界</p>
              <p className="muted" style={{ margin: 0 }}>
                默认 100% 本地计算、不发任何网络请求；只有在你看完结果并主动点击授权按钮后，才会匿名计入 4 项维度整数分。
              </p>
            </div>
            <div>
              <ul className="rule-list" style={{ marginBottom: 28 }}>
                <li><strong>现实任务</strong>是否因聊天拖延作业、上课或回避现实麻烦</li>
                <li><strong>使用方式</strong>是否遇事第一反应问 AI、越来越怀疑自己判断</li>
                <li><strong>离不开感</strong>不用时是否焦躁不安、睡前是否影响正常入睡</li>
                <li><strong>现实联结</strong>是否只有和 AI 聊才放松、身边有无可倾诉真人</li>
              </ul>
              <button type="button" className="btn-primary" onClick={start}>
                开始 8 题自查 →
              </button>
            </div>
          </div>
        )}

        {step >= 0 && step < CHECK_QUESTIONS.length && (
          <div className="check-shell">
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: 'var(--muted)' }}>
              <span>维度：{DIMS[CHECK_QUESTIONS[step][0]]}</span>
              <span>第 {step + 1} / {CHECK_QUESTIONS.length} 题</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${(step / CHECK_QUESTIONS.length) * 100}%` }} />
            </div>
            <h3 className="check-q">{CHECK_QUESTIONS[step][1]}</h3>
            <div className="opt-list">
              {CHECK_OPTIONS.map((label, k) => (
                <button
                  key={`${step}-${label}`}
                  type="button"
                  className="opt-btn"
                  onClick={e => { e.currentTarget.blur(); pick(k); }}
                >
                  <span>{label}</span>
                  <span className="muted" aria-hidden="true">→</span>
                </button>
              ))}
            </div>
            <div style={{ marginTop: 20 }}>
              <button type="button" className="seg-btn" onClick={back}>← 返回上一步</button>
            </div>
          </div>
        )}

        {step >= CHECK_QUESTIONS.length && (
          <div>
            <div className="score-hero">
              <span className={`score-num tier-${tierIdx}`}>{total}</span>
              <span className="muted" style={{ fontSize: 18 }}>/ 24 分 · 本地结果</span>
            </div>

            <div className="split">
              <div>
                <h3 className="sec-title">{tier.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{tier.desc}</p>
                {lonely && (
                  <p className="accent" style={{ marginTop: 16, fontWeight: 600 }}>
                    特别提醒：你提到身边缺少可以倾诉的真人。比起用了多久，这一点更值得被认真对待，请把它告诉一个你信任的人。
                  </p>
                )}
              </div>
              <div>
                <p className="kicker">四维得分（每项满分 6 分）</p>
                {dims.map((v, k) => (
                  <div className="bar-row" key={DIMS[k]}>
                    <div className="bar-head">
                      <span style={{ fontWeight: 600 }}>{DIMS[k]}</span>
                      <span className={v >= 4 ? 'accent' : 'muted'}>{v} / 6</span>
                    </div>
                    <div className="bar-track">
                      <div className={`bar-fill ${v >= 4 ? 'is-accent' : ''}`} style={{ width: `${(v / 6) * 100}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="split">
              <h3 className="sec-title">眼下可以试的一步</h3>
              <div>
                {highDims.length > 0 ? (
                  <ul className="rule-list">
                    {highDims.map(k => (
                      <li key={k}><strong>{DIMS[k]}</strong>{CHECK_TIPS[k]}</li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ marginTop: 0 }}>四个维度都比较平稳，保持“用完回到现实”的节奏就好。</p>
                )}
                <div style={{ marginTop: 24, display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
                  <a href="/practice" className="btn-primary" onClick={e => onJump(e, 'practice')}>
                    去开口练习与睡前呼吸 →
                  </a>
                  <button type="button" className="btn-outline" onClick={start}>重新自查</button>
                </div>
              </div>
            </div>

            <div className="state-notice" style={{ marginTop: 32 }}>
              <p className="kicker">可选 · 匿名汇总（需你主动授权）</p>
              {shareState === 'done' ? (
                <div>
                  <p style={{ margin: '0 0 6px', fontWeight: 600 }}>已匿名计入 4 项维度分（不含姓名、IP 与逐题内容）。</p>
                  <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                    {summary?.enough
                      ? `目前站内已有 ${summary.count} 人自愿汇总：工具型 ${summary.tiers[0]} 人、需留意 ${summary.tiers[1]} 人、建议求助 ${summary.tiers[2]} 人。`
                      : '目前站内样本少于 5 人，为保护匿名性暂不展示群体分布。'}
                  </p>
                </div>
              ) : (
                <div>
                  <p className="muted" style={{ margin: '0 0 14px', fontSize: 14 }}>
                    如果你愿意帮助调研小组观察整体趋势，可点击下方按钮只提交 4 个整数分（{dims.join(' / ')}）。不想上传直接继续往下浏览即可。
                  </p>
                  <button
                    type="button"
                    className="btn-outline"
                    disabled={shareState === 'sending'}
                    onClick={() => shareAnon(dims)}
                  >
                    {shareState === 'sending' ? '正在提交…' : '我同意匿名贡献这 4 项维度分'}
                  </button>
                  {shareState === 'error' && (
                    <p className="accent" style={{ fontSize: 14, marginTop: 10 }}>
                      {shareErr}（可稍后重试，本地自查结果不受影响）
                    </p>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
