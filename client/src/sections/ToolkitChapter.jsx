import { useEffect, useState } from 'react';
import { FRICTION_PLAYBOOK } from '../data/content.js';
import { Reveal } from '../components/Motion.jsx';
import { CinemaStage } from '../components/CinemaStage.jsx';

const NOTE_KEY = 'wenrou_tomorrow_step_v1';
const FRICTION_KEY = 'wenrou_friction_done_v1';
const PHASES = [
  { key: 'inhale', label: '慢慢吸气', sec: 4 },
  { key: 'hold', label: '轻停片刻', sec: 4 },
  { key: 'exhale', label: '缓缓呼气', sec: 6 }
];

function distillToHuman(raw) {
  const clean = raw.replace(/\s+/g, ' ').trim();
  const moodHints = [
    [/考|成绩|作业|学|卷|排名/, '最近学习上的压力让我有点喘不过气'],
    [/睡|熬夜|两点|三点|累|困/, '最近作息乱了，整个人一直很累'],
    [/吵|矛盾|朋友|同学|孤单|没人/, '最近和身边人的相处让我有点难受'],
    [/爸|妈|家|父母/, '最近和家里沟通不太顺畅，心里堵着事']
  ];
  const matched = moodHints.find(([re]) => re.test(clean));
  const summary = matched ? matched[1] : '最近心里积了不少事，有点理不清头绪';
  const snippet = clean.length > 26 ? `${clean.slice(0, 26)}……` : clean;
  return [
    `有空吗？${summary}，想找你聊几分钟。`,
    `具体来说，我最近一直在反复想：“${snippet}”`,
    '你不用马上给我讲道理或答案，先听我说完我就轻松很多了。'
  ];
}

export function ToolkitChapter({ videosPaused }) {
  const [toolTab, setToolTab] = useState('friction');

  // 新工具：Center for Humane Technology 数字摩擦改造清单
  const [doneIds, setDoneIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem(FRICTION_KEY) || '[]'); } catch { return []; }
  });

  // 深夜倾诉预处理台 + 阅后即焚
  const [ventText, setVentText] = useState('');
  const [distilled, setDistilled] = useState(null);
  const [burning, setBurning] = useState(false);
  const [copiedDistill, setCopiedDistill] = useState(false);

  // 睡前 60 秒 4-4-6 呼吸计时器
  const [running, setRunning] = useState(false);
  const [leftSec, setLeftSec] = useState(60);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [phaseSec, setPhaseSec] = useState(PHASES[0].sec);

  // 本地“明早小步”便签
  const [noteInput, setNoteInput] = useState('');
  const [savedNote, setSavedNote] = useState(() => {
    try { return localStorage.getItem(NOTE_KEY) || ''; } catch { return ''; }
  });
  const [noteSavedMsg, setNoteSavedMsg] = useState(false);

  function toggleFriction(id) {
    setDoneIds(prev => {
      const next = prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id];
      try { localStorage.setItem(FRICTION_KEY, JSON.stringify(next)); } catch {}
      return next;
    });
  }

  const armorScore = FRICTION_PLAYBOOK.reduce((sum, item) => sum + (doneIds.includes(item.id) ? item.impact : 0), 0);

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

  function handleDistill(e) {
    e.preventDefault();
    if (!ventText.trim()) return;
    setDistilled(distillToHuman(ventText));
    setCopiedDistill(false);
  }

  async function copyDistilled() {
    if (!distilled) return;
    try {
      await navigator.clipboard.writeText(distilled.join('\n'));
      setCopiedDistill(true);
      setTimeout(() => setCopiedDistill(false), 2000);
    } catch {}
  }

  function burnDraft() {
    setBurning(true);
    setTimeout(() => {
      setVentText('');
      setDistilled(null);
      setBurning(false);
    }, 520);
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
    <CinemaStage
      id="practice"
      videoSrc="/videos/scene_02_inner_pause.mp4"
      posterSrc="/videos/scene_02_inner_pause_poster.jpg"
      videosPaused={videosPaused}
      ariaLabel="脱屏工具箱"
    >
      <div className="container">
        <Reveal className="chapter-header">
          <div>
            <p className="reel-tag">04 / 脱屏工具箱 · 人性化科技实操</p>
            <h2 className="chapter-title">不靠硬扛意志力，<br />用环境摩擦把手机控制权拿回来</h2>
          </div>
          <p className="chapter-lead">
            参考人性化科技中心（Center for Humane Technology）青年行动指南：用 6 项手机摩擦改造、深夜倾诉阅后即焚预处理与 60 秒呼吸，把使用主动权握在自己手里。
          </p>
        </Reveal>

        <div className="stage-frame">
          <div className="seg-group" role="tablist" aria-label="选择脱屏实用工具">
            <button
              type="button"
              role="tab"
              aria-selected={toolTab === 'friction'}
              className={`seg-btn ${toolTab === 'friction' ? 'is-on' : ''}`}
              onClick={() => setToolTab('friction')}
            >
              01 · 数字摩擦改造清单（{armorScore}%）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={toolTab === 'distill'}
              className={`seg-btn ${toolTab === 'distill' ? 'is-on' : ''}`}
              onClick={() => setToolTab('distill')}
            >
              02 · 深夜倾诉预处理（阅后即焚）
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={toolTab === 'breath'}
              className={`seg-btn ${toolTab === 'breath' ? 'is-on' : ''}`}
              onClick={() => setToolTab('breath')}
            >
              03 · 睡前 60 秒呼吸与明日小步
            </button>
          </div>

          {toolTab === 'friction' && (
            <div className="split">
              <div>
                <p className="kicker">数字抗沉迷护甲值（本机自动记住）</p>
                <p className="score-num" style={{ color: armorScore >= 60 ? 'var(--accent)' : 'var(--ink)', margin: '0 0 12px' }}>
                  {armorScore}%
                </p>
                <div className="bar-track" style={{ marginBottom: 18 }}>
                  <div className={`bar-fill ${armorScore >= 60 ? 'is-accent' : ''}`} style={{ width: `${armorScore}%` }} />
                </div>
                <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                  {armorScore === 0
                    ? '勾出你今天愿意立刻调整的 1–2 项手机设置。哪怕只是把充电线移出床头，也能立刻降低深夜刷屏冲动。'
                    : armorScore < 60
                      ? `已完成 ${doneIds.length} 项环境改造，已经比单靠意志力可靠得多。试着再加一项睡前设置。`
                      : `已建成 ${armorScore}% 的环境摩擦防线——你正在用主动设计替代被动滑屏。`}
                </p>
              </div>

              <div>
                <p className="kicker">立刻可落地的 6 项手机与生活微调</p>
                <div>
                  {FRICTION_PLAYBOOK.map(item => {
                    const checked = doneIds.includes(item.id);
                    return (
                      <label className="checklist-item" key={item.id}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleFriction(item.id)}
                        />
                        <span>
                          <strong className={checked ? 'accent' : ''} style={{ display: 'block', marginBottom: 2 }}>
                            {item.title} <span className="muted" style={{ fontWeight: 400, fontSize: 13 }}>+{item.impact}%</span>
                          </strong>
                          <span className="muted" style={{ fontSize: 14 }}>{item.detail}</span>
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {toolTab === 'distill' && (
            <div className={`split ${burning ? 'burn-fade' : ''}`}>
              <div>
                <p className="kicker">只在本地内存处理 · 绝不上传</p>
                <p className="muted" style={{ marginTop: 0 }}>
                  满肚子话乱成一团、不知道怎么发给真人？先在这里随便倾倒出来，点击提炼成 3 句克制短消息，复制完一键「阅后即焚」清空痕迹。
                </p>
                <form onSubmit={handleDistill}>
                  <textarea
                    className="ed-textarea"
                    maxLength={400}
                    placeholder="把你此刻烦心的事随便写在这里（仅停留在本页面内存）……"
                    value={ventText}
                    onChange={e => setVentText(e.target.value)}
                  />
                  <div style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
                    <button type="submit" className="btn-primary">提炼成给真人的 3 句话</button>
                    {(ventText || distilled) && (
                      <button type="button" className="btn-outline" onClick={burnDraft}>
                        阅后即焚（清空原稿）
                      </button>
                    )}
                  </div>
                </form>
              </div>

              <div>
                <p className="kicker">可直接发给老师、家人或朋友的精简版</p>
                {!distilled ? (
                  <div className="state-notice">
                    <p style={{ margin: '0 0 6px', fontWeight: 600 }}>等待你写下一段倾诉草稿</p>
                    <p className="muted" style={{ margin: 0, fontSize: 14 }}>
                      写完点击提炼，系统会在本地把零散情绪整理成“开场 + 困惑焦点 + 降低对方压力”三句现成私信，帮你跨出向真人开口的第一步。
                    </p>
                  </div>
                ) : (
                  <div>
                    <ul className="rule-list">
                      {distilled.map((line, i) => (
                        <li key={i}><strong>0{i + 1}</strong>{line}</li>
                      ))}
                    </ul>
                    <div style={{ marginTop: 18, display: 'flex', gap: 12 }}>
                      <button type="button" className="btn-primary" onClick={copyDistilled}>
                        {copiedDistill ? '已复制全部 3 句' : '一键复制发给真人'}
                      </button>
                      <button type="button" className="btn-outline" onClick={burnDraft}>
                        销毁本页原稿
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {toolTab === 'breath' && (
            <div className="breath-grid">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <p className="kicker" style={{ margin: 0 }}>可配合右下角“雨夜白噪音”一起使用</p>
                <h3 className="sec-title" style={{ margin: 0 }}>
                  想继续找 AI 聊的冲动，<br />通常 60 秒就会退潮
                </h3>
                <div className="breath-ring-wrap" aria-live="polite">
                  <div className={`breath-ring ${running ? `phase-${curPhase.key}` : ''}`} />
                  <div className="breath-center">
                    <p className="breath-phase-label">
                      {leftSec === 0 ? '已完成' : running ? curPhase.label : '4-4-6 呼吸'}
                    </p>
                    <p className="breath-timer">
                      {leftSec === 0 ? '把手机放到床外吧' : running ? `本段 ${phaseSec}s · 剩余 ${leftSec}s` : '总时长 60 秒'}
                    </p>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 14 }}>
                  <button type="button" className="btn-primary" onClick={toggleBreath}>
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
                  <div className="state-notice" style={{ marginBottom: 18 }}>
                    <span className="chat-speaker accent">已留在本地的明日小步</span>
                    <p style={{ fontFamily: 'var(--serif)', fontSize: 20, margin: '6px 0 14px' }}>“{savedNote}”</p>
                    <button type="button" className="btn-outline" onClick={clearTomorrow}>清空重改</button>
                  </div>
                ) : (
                  <p className="muted" style={{ fontSize: 14, borderLeft: '2px solid var(--accent)', paddingLeft: 12 }}>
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
                  <button type="submit" className="btn-primary">存到本地</button>
                </form>
                {noteSavedMsg && <p className="accent" style={{ fontSize: 13, marginTop: 8 }}>已保存在本机浏览器，未发送至服务器。</p>}
              </div>
            </div>
          )}
        </div>
      </div>
    </CinemaStage>
  );
}
