import { useState } from 'react';
import {
  CHECK_OPTIONS,
  CHECK_QUESTIONS,
  CHECK_TIERS,
  CHECK_TIPS,
  DIMS,
  MOOD_QUADRANTS
} from '../data/content.js';
import { Reveal } from '../components/Motion.jsx';
import { CinemaStage } from '../components/CinemaStage.jsx';

const MOOD_LOG_KEY = 'wenrou_mood_log_v1';

function estimateRhythm(hours, lateNight) {
  if (hours === 0 && !lateNight) {
    return {
      band: '几乎不用区间（占 N=123 的 48.8%）',
      risk: '当前节奏平稳',
      tip: '保持把 AI 当作清晰边界的检索与学习助手即可。'
    };
  }
  if (hours < 3 && !lateNight) {
    return {
      band: '中低频区间（占 N=123 的 32.5%）',
      risk: '轻度使用 · 留意入口混用',
      tip: '写作业和倾诉常在同一个对话框里发生，建议聊完学习问题就合上页面。'
    };
  }
  if (hours >= 7 || (hours >= 3 && lateNight)) {
    return {
      band: hours >= 7 ? '每周 7h+ 高频长尾区（N=123 中仅 13.0%）' : '中高时长 + 深夜叠加区',
      risk: '高风险节律信号（易干扰睡眠与现实社交）',
      tip: lateNight
        ? '23 点后对话最容易拖垮次日精力：今晚试着提前 30 分钟把手机放到床外，用下方 60 秒呼吸过渡。'
        : '建议把单次聊天设一个 20 分钟定时器，并把其中 1 次倾诉留给身边的真人。'
    };
  }
  return {
    band: '3–7 小时过渡区（占 N=123 的 5.7%）',
    risk: lateNight ? '存在深夜节律漂移' : '需要留意是否挤占线下时间',
    tip: '观察一下最近两周是否减少了和朋友/家人的当面聊天，定好每周固定停屏时段。'
  };
}

export function SelfCheckChapter({ onJump, videosPaused }) {
  const [tab, setTab] = useState('mood');

  // 新工具：耶鲁 How We Feel 16 词情绪颗粒度坐标盘（纯本地轨迹）
  const [selectedMood, setSelectedMood] = useState(MOOD_QUADRANTS[0].items[0]);
  const [moodLog, setMoodLog] = useState(() => {
    try { return JSON.parse(localStorage.getItem(MOOD_LOG_KEY) || '[]'); } catch { return []; }
  });

  // 8 题四维自查 + 时长估算
  const [step, setStep] = useState(-1);
  const [answers, setAnswers] = useState([]);
  const [shareState, setShareState] = useState('idle');
  const [summary, setSummary] = useState(null);
  const [shareErr, setShareErr] = useState('');
  const [weeklyHours, setWeeklyHours] = useState(2);
  const [lateNight, setLateNight] = useState(false);

  function logCurrentMood() {
    const entry = { word: selectedMood.word, time: new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }) };
    const next = [entry, ...moodLog].slice(0, 6);
    setMoodLog(next);
    try { localStorage.setItem(MOOD_LOG_KEY, JSON.stringify(next)); } catch {}
  }

  function clearMoodLog() {
    setMoodLog([]);
    try { localStorage.removeItem(MOOD_LOG_KEY); } catch {}
  }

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
  const rhythm = estimateRhythm(weeklyHours, lateNight);

  return (
    <CinemaStage
      id="check"
      videoSrc="/videos/scene_02_inner_pause.mp4"
      posterSrc="/videos/scene_02_inner_pause_poster.jpg"
      videosPaused={videosPaused}
      ariaLabel="情绪颗粒度坐标盘与使用自查"
    >
      <div className="container">
        <Reveal className="chapter-header">
          <div>
            <p className="reel-tag">03 / 情绪与自查 · 耶鲁情绪智能 × 四维自测</p>
            <h2 className="chapter-title">先叫出此刻的情绪名字，<br />再看你和 AI 的距离</h2>
          </div>
          <p className="chapter-lead">
            调研中 17.9% 的同学对情绪变化“说不清”。参考耶鲁大学 How We Feel 情绪坐标盘，把笼统的“好烦”细化为 16 种精准状态，再配一分钟四维自查。
          </p>
        </Reveal>

        <div className="stage-frame">
          <div className="seg-group" role="tablist" aria-label="选择情绪或自查工具">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'mood'}
              className={`seg-btn ${tab === 'mood' ? 'is-on' : ''}`}
              onClick={() => setTab('mood')}
            >
              01 · 情绪颗粒度坐标盘（How We Feel）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'check'}
              className={`seg-btn ${tab === 'check' ? 'is-on' : ''}`}
              onClick={() => setTab('check')}
            >
              02 · 一分钟四维自查与时长估算
            </button>
          </div>

          {tab === 'mood' && (
            <div className="split">
              <div className="mood-grid">
                {MOOD_QUADRANTS.map(q => (
                  <div className="mood-quad" key={q.id}>
                    <p className="kicker" style={{ marginBottom: 4 }}>{q.quad}</p>
                    <div className="mood-words">
                      {q.items.map(item => (
                        <button
                          key={item.word}
                          type="button"
                          className={`mood-btn ${selectedMood.word === item.word ? 'is-selected' : ''}`}
                          onClick={() => setSelectedMood(item)}
                        >
                          {item.word}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div>
                <p className="kicker">此刻被点亮的情绪词</p>
                <h3 className="sec-title" style={{ fontSize: 34, marginBottom: 8 }}>
                  <span className="accent">{selectedMood.word}</span>
                </h3>
                <p style={{ margin: '0 0 18px', fontSize: 16 }}>{selectedMood.meaning}</p>
                <div className="state-notice" style={{ marginBottom: 20 }}>
                  <p className="kicker accent" style={{ marginBottom: 6 }}>1 分钟现实微调节策略</p>
                  <p style={{ margin: 0, fontSize: 15 }}>{selectedMood.pathway}</p>
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginBottom: 22 }}>
                  <button type="button" className="btn-primary" onClick={logCurrentMood}>
                    记入本机情绪轨迹
                  </button>
                  <button type="button" className="btn-outline" onClick={() => setTab('check')}>
                    继续做 8 题四维自查 →
                  </button>
                </div>

                <p className="kicker">最近的情绪记录（仅保存在你的设备本地）</p>
                {moodLog.length === 0 ? (
                  <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                    暂无记录。点选上方任一情绪词并点击「记入本机情绪轨迹」，就能看到自己最近的情绪起伏。
                  </p>
                ) : (
                  <div>
                    <p style={{ margin: '0 0 10px', fontSize: 14 }}>
                      {moodLog.map((m, i) => (
                        <span key={`${m.time}-${i}`} style={{ marginRight: 14, display: 'inline-block' }}>
                          <strong className="accent">{m.word}</strong> <span className="muted">{m.time}</span>
                        </span>
                      ))}
                    </p>
                    <button type="button" className="seg-btn" onClick={clearMoodLog}>清空本机轨迹</button>
                  </div>
                )}
              </div>
            </div>
          )}

          {tab === 'check' && step < 0 && (
            <div className="split">
              <div>
                <p className="kicker">隐私与授权边界</p>
                <p className="muted" style={{ margin: '0 0 22px' }}>
                  默认 100% 本地算分、不发任何请求；仅在你看完结果并主动点击授权按钮后，才会匿名计入 4 项维度整数分。
                </p>
                <button type="button" className="btn-primary" onClick={start}>
                  开始 8 题四维自查 →
                </button>
              </div>

              <div>
                <p className="kicker">使用时长与深夜节律估算（对照 N=123）</p>
                <div className="bar-head">
                  <span>我每周和 AI 聊大约多久？</span>
                  <strong className="accent">{weeklyHours} 小时 / 周</strong>
                </div>
                <input
                  className="cinema-range"
                  type="range"
                  min="0"
                  max="14"
                  step="1"
                  aria-label="每周与 AI 聊天小时数"
                  value={weeklyHours}
                  onChange={e => setWeeklyHours(Number(e.target.value))}
                />
                <label className="checklist-item" style={{ borderBottom: 0, padding: '8px 0 14px' }}>
                  <input
                    type="checkbox"
                    checked={lateNight}
                    onChange={e => setLateNight(e.target.checked)}
                  />
                  <span>经常在 23:00 以后或躺床后继续和 AI 聊天</span>
                </label>
                <div className="state-notice" style={{ padding: '14px 0' }}>
                  <p style={{ margin: '0 0 4px', fontWeight: 600 }}>
                    {rhythm.band} · <span className="accent">{rhythm.risk}</span>
                  </p>
                  <p className="muted" style={{ margin: 0, fontSize: 14 }}>{rhythm.tip}</p>
                </div>
              </div>
            </div>
          )}

          {tab === 'check' && step >= 0 && step < CHECK_QUESTIONS.length && (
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
              <div style={{ marginTop: 18 }}>
                <button type="button" className="seg-btn" onClick={back}>← 返回上一步</button>
              </div>
            </div>
          )}

          {tab === 'check' && step >= CHECK_QUESTIONS.length && (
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
                  <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'center' }}>
                    <a href="/practice" className="btn-primary" onClick={e => onJump(e, 'practice')}>
                      去数字摩擦改造与脱屏工具 →
                    </a>
                    <button type="button" className="btn-outline" onClick={start}>重新自查</button>
                  </div>
                </div>
              </div>

              <div className="state-notice" style={{ marginTop: 24 }}>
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
                    <p className="muted" style={{ margin: '0 0 12px', fontSize: 14 }}>
                      如愿帮助调研小组观察趋势，可点击下方按钮只提交 4 个整数分（{dims.join(' / ')}）。不想上传直接继续往下滑即可。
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
      </div>
    </CinemaStage>
  );
}
