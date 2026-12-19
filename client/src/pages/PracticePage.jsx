import { useState } from 'react';
import {
  buildScripts,
  PRACTICE_SCENES,
  PRACTICE_TARGETS
} from '../data/content.js';
import { FeedbackBox } from '../components/FeedbackBox.jsx';

export function PracticePage() {
  const [tg, setTg] = useState(0);
  const [sc, setSc] = useState(0);
  const [copied, setCopied] = useState(-1);

  const scripts = buildScripts(tg, sc);

  async function copy(idx, text) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(idx);
      setTimeout(() => setCopied(-1), 1800);
    } catch {
      setCopied(-1);
    }
  }

  return (
    <main className="page-shell">
      <div className="container">
        <header className="page-head">
          <div>
            <p className="kicker">03 · 开口练习</p>
            <h1 className="page-title">不知道怎么开口？<br />先选一句照着说</h1>
          </div>
          <p className="page-lead">
            把“不知道说什么”变成一句现成的开场白。你可以直接发消息，或者先默念一遍再当面说。
          </p>
        </header>

        <div className="split">
          <div>
            <p className="kicker">第一步 · 选择对象</p>
            <div className="seg-group" role="tablist" aria-label="倾诉对象">
              {PRACTICE_TARGETS.map((label, idx) => (
                <button
                  key={label}
                  className={`seg-btn ${tg === idx ? 'is-on' : ''}`}
                  onClick={() => { setTg(idx); setCopied(-1); }}
                >
                  {label}
                </button>
              ))}
            </div>

            <p className="kicker">第二步 · 选择眼下的处境</p>
            <div className="seg-group" role="tablist" aria-label="当前处境">
              {PRACTICE_SCENES.map((label, idx) => (
                <button
                  key={label}
                  className={`seg-btn ${sc === idx ? 'is-on' : ''}`}
                  onClick={() => { setSc(idx); setCopied(-1); }}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="kicker">可以直接用的三句话</p>
            <div style={{ borderTop: '1.5px solid var(--primary)' }}>
              {scripts.map((item, idx) => (
                <div className="script-row" key={item.label}>
                  <span className="muted" style={{ fontSize: 13, paddingTop: 4 }}>{item.label}</span>
                  <p className="script-quote">“{item.text}”</p>
                  <button className="btn-outline" style={{ padding: '6px 14px', fontSize: 13 }} onClick={() => copy(idx, item.text)}>
                    {copied === idx ? '已复制' : '复制'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="split" style={{ borderBottom: 0 }}>
          <h2 className="sec-title">开口前的小提示</h2>
          <div>
            <ul className="rule-list">
              <li>选双方都不赶时间的时候，第一次只说一件小事，不用一次说完。</li>
              <li>当面说不出口，就先发一条消息或写一张纸条。</li>
              <li>可以先对 AI 排练一遍怎么说，再去找真人——这是 AI 很好的用法。</li>
              <li>如果第一个人反应不理想，不是你的问题，换一个信任的人试试。</li>
            </ul>
            <p className="muted" style={{ marginTop: 20 }}>
              在我们的 N=123 调研中，有 <strong style={{ color: 'var(--primary)' }}>13.8%</strong>（17 人）的同学和 AI 聊完后，反而更愿意和真人沟通了。
            </p>
          </div>
        </div>

        <FeedbackBox page="practice" />
      </div>
    </main>
  );
}
