import { useState } from 'react';

const INTENTS = [
  { label: '-> 刚和 AI 聊完觉得更低落，想理清情绪', chapter: 'check', hint: '正在前往：情绪颗粒度坐标盘' },
  { label: '-> 半夜停不下来，想 60 秒放下手机', chapter: 'practice', hint: '正在前往：脱屏工具箱' },
  { label: '-> 测测自己能不能认出 AI 话术红旗', chapter: 'understand', hint: '正在前往：AI 红旗识别实验室' },
  { label: '-> 我是老师 / 家长，想拟一份共处契约', chapter: 'adults', hint: '正在前往：双向共处契约与工作台' },
  { label: '-> 查看 N=123 完整调研统计数据', chapter: 'data', hint: '正在前往：调研数据实验室' },
  { label: '-> 眼下很难受，需要联系真人或 12356', chapter: 'help', hint: '正在前往：12356 心理援助入口' }
];

function matchRoute(query) {
  const q = query.trim();
  if (/睡|熬夜|呼吸|摩擦|手机|便签|即焚|倾诉/.test(q)) return 'practice';
  if (/红旗|迎合|话术|原理|懂你|欺骗/.test(q)) return 'understand';
  if (/自查|自测|情绪|孤单|焦躁|多久|时长/.test(q)) return 'check';
  if (/老师|家长|父母|契约|清单|孩子|班主任/.test(q)) return 'adults';
  if (/数据|问卷|123|比例|统计|图表/.test(q)) return 'data';
  if (/求助|热线|12356|撑不住|难受|咨询/.test(q)) return 'help';
  return 'check';
}

export function TerminalGuide({ onJump }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  function submit(e) {
    e.preventDefault();
    if (!query.trim()) return;
    const target = matchRoute(query);
    setQuery('');
    setOpen(false);
    onJump(null, target);
  }

  return (
    <div className={`terminal-guide noprint ${open ? 'is-open' : ''}`} role="region" aria-label="快速情境导航终端">
      {open ? (
        <div className="terminal-panel">
          <div className="terminal-head">
            <span className="terminal-prompt">// 你此刻最想解决什么？</span>
            <button type="button" className="terminal-close" onClick={() => setOpen(false)}>CLOSE ×</button>
          </div>
          <div className="terminal-links">
            {INTENTS.map(item => (
              <button
                key={item.label}
                type="button"
                className="terminal-link"
                onClick={e => { setOpen(false); onJump(e, item.chapter); }}
              >
                {item.label}
              </button>
            ))}
          </div>
          <form onSubmit={submit} className="terminal-form">
            <input
              type="text"
              className="terminal-input"
              maxLength={60}
              placeholder="输入关键词（睡不着 / 家长 / 123）"
              value={query}
              onChange={e => setQuery(e.target.value)}
            />
            <button type="submit" className="terminal-send">GO →</button>
          </form>
        </div>
      ) : (
        <button
          type="button"
          className="terminal-trigger"
          onClick={() => setOpen(true)}
        >
          <span className="terminal-dot" aria-hidden="true" />
          <span>-&gt; 快速找工具</span>
        </button>
      )}
    </div>
  );
}
