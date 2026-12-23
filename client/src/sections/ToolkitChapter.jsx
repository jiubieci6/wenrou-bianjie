import { useEffect, useState } from 'react';
import {
  buildScripts,
  PRACTICE_SCENES,
  PRACTICE_TARGETS
} from '../data/content.js';
import { Reveal } from '../components/Motion.jsx';

const NOTE_KEY = 'wenrou_tomorrow_step_v1';
const PHASES = [
  { key: 'inhale', label: '慢慢吸气', sec: 4 },
  { key: 'hold', label: '轻停片刻', sec: 4 },
  { key: 'exhale', label: '缓缓呼气', sec: 6 }
];

export function ToolkitChapter() {
  const [tg, setTg] = useState(0);
  const [sc, setSc] = useState(0);
  const [copied, setCopied] = useState(-1);

  // 睡前 60 秒 4-4-6 呼吸计时器
  const [running, setRunning] = useState(false);
  const [leftSec, setLeftSec] = useState(60);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseSec, setPhaseSec] = useState(PHASES[0].sec);

  // 本地“明早小步”便签（纯 localStorage，不上传）
  const [noteInput, setNoteInput] = useState('');
  const [savedNote, setSavedNote] = useState(() => {
    try { return localStorage.getItem(NOTE_KEY) || ''; } catch { return ''; }
  });
  const [noteSavedMsg, setNoteSavedMsg] = useState(false);

  const scripts = buildScripts(tg, sc);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setLeftSec(s => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
      setPhaseSec(ps => {
        if (ps > 1) return ps - 1;
        setPhaseIdx(idx => {
          const next = (idx + 1) % PHASES.length;
          setPhaseSec(PHASES[next].sec);
          return next;
        });
        return 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  function toggleBreath() {
    if (leftSec === 0) {
      setLeftSec(60);
      setPhaseIdx(0);
      setPhaseSec(PHASES[0].sec);
      setRunning(true);
    } else {
      setRunning(r => !r);
    }
  }

  function resetBreath() {
    setRunning(false);
    setLeftSec(60);
    setPhaseIdx(0);
    setPhaseSec(PHASES[0].sec);
  }

  async function copy(idx, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(idx);
      setTimeout(() => setCopied(-1), 1800);
    } catch {
      setCopied(-1);
    }
  }

  function saveTomorrow(e) {
    e.preventDefault();
    const trimmed = noteInput.trim();
    if (!trimmed) return;
    try { localStorage.setItem(NOTE_KEY, trimmed); } catch {}
    setSavedNote(trimmed);
    setNoteInput('');
    setNoteSavedMsg(true);
    setTimeout(() => setNoteSavedMsg(false), 2400);
  }

  function clearTomorrow() {
    try { localStorage.removeItem(NOTE_KEY); } catch {}
    setSavedNote('');
  }

  const curPhase = PHASES[phaseIdx];

  return (
    <>
      <section id="practice" className="chapter chapter--alt">
        <div className="container">
          <Reveal className="chapter-header">
            <div>
              <p className="reel-tag">04 / 实用工具 · 开口练习</p>
              <h2 className="chapter-title">不知道怎么向真人开口？<br />先选一句照着说</h2>
            </div>
            <p className="chapter-lead">
              调研中 13.8% 的同学和 AI 聊完后反而更愿和真人聊——AI 可以拿来排练，但真正接住你的是身边的人。
            </p>
          </Reveal>

          <div className="split">
            <div>
              <p className="kicker">第一步 · 想找谁聊</p>
              <div className="seg-group" role="tablist" aria-label="倾诉对象">
                {PRACTICE_TARGETS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    className={`seg-btn ${tg === idx ? 'is-on' : ''}`}
                    onClick={() => { setTg(idx); setCopied(-1); }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <p className="kicker">第二步 · 眼下的处境</p>
              <div className="seg-group" role="tablist" aria-label="当前处境">
                {PRACTICE_SCENES.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    className={`seg-btn ${sc === idx ? 'is-on' : ''}`}
                    onClick={() => { setSc(idx); setCopied(-1); }}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="kicker">可以直接复制或照着念的三句话</p>
              <div style={{ borderTop: '1.5px solid var(--primary)' }}>
                {scripts.map((item, idx) => (
                  <div className="script-row" key={item.label}>
                    <span className="muted" style={{ fontSize: 13, paddingTop: 4 }}>{item.label}</span>
                    <p className="script-quote">“{item.text}”</p>
                    <button
                      type="button"
                      className="btn-outline"
                      onClick={() => copy(idx, item.text)}
                    >
                      {copied === idx ? '已复制' : '复制'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="chapter chapter--dark" aria-label="睡前 60 秒脱屏呼吸与明日小步">
        <div className="container">
          <Reveal className="breath-grid">
            <div className="breath-stage">
              <p className="reel-tag">实用微工具 · 睡前 60 秒脱屏缓冲</p>
              <h2 className="sec-title" style={{ margin: 0 }}>
                想继续找 AI 聊的冲动，<br />通常 60 秒就会退潮
              </h2>
              <div className="breath-ring-wrap" aria-live="polite">
                <div className={`breath-ring ${running ? `phase-${curPhase.key}` : ''}`} />
                <div className="breath-center">
                  <p className="breath-phase-label">
                    {leftSec === 0 ? '已完成' : running ? curPhase.label : '4-4-6 呼吸'}
                  </p>
                  <p className="breath-timer">
                    {leftSec === 0 ? '现在可以把手机放远一点' : running ? `本段 ${phaseSec}s · 剩余 ${leftSec}s` : '总时长 60 秒'}
                  </p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 14 }}>
                <button type="button" className="btn-primary btn-on-dark" onClick={toggleBreath}>
                  {leftSec === 0 ? '再来一轮 60 秒' : running ? '暂停呼吸' : '开始 60 秒呼吸'}
                </button>
                <button type="button" className="btn-outline" onClick={resetBreath}>重置</button>
              </div>
            </div>

            <div>
              <p className="kicker">明早的一件现实小事（仅存在你的设备本地）</p>
              <p className="muted" style={{ marginTop: 0 }}>
                放下手机前，写下一件明天醒来想做的小事或想联系的一个真人，帮大脑从深夜屏幕切换到明天的现实生活。
              </p>

              {savedNote ? (
                <div className="state-notice" style={{ borderColor: 'var(--dark-line)', marginBottom: 20 }}>
                  <span className="chat-speaker accent">已留在本地的明日小步</span>
                  <p style={{ fontFamily: 'var(--serif)', fontSize: 21, margin: '6px 0 14px' }}>“{savedNote}”</p>
                  <button type="button" className="btn-outline" onClick={clearTomorrow}>清空重改</button>
                </div>
              ) : (
                <p className="muted" style={{ fontSize: 14, borderLeft: '2px solid var(--accent-light)', paddingLeft: 12 }}>
                  还没有写下明日小步——比如：“明早课间约同桌去操场走五分钟”或“下课去问心理老师怎么预约”。
                </p>
              )}

              <form onSubmit={saveTomorrow} className="note-input-row">
                <input
                  className="ed-input"
                  type="text"
                  maxLength={80}
                  placeholder="写一句明天想做的小事（仅本地保存）"
                  value={noteInput}
                  onChange={e => setNoteInput(e.target.value)}
                />
                <button type="submit" className="btn-primary btn-on-dark">存到本地</button>
              </form>
              {noteSavedMsg && <p className="accent" style={{ fontSize: 13, marginTop: 8 }}>已保存在本机浏览器，未发送至服务器。</p>}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
