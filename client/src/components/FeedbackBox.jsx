import { useState } from 'react';

export function FeedbackBox({ page }) {
  const [choice, setChoice] = useState(null);
  const [note, setNote] = useState('');
  const [status, setStatus] = useState('idle');
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    if (choice === null) return;
    setStatus('sending');
    setError('');
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ page, helpful: choice, note })
      });
      if (!res.ok) {
        const j = await res.json().catch(() => ({}));
        throw new Error(j.error || '提交失败，稍后再试。');
      }
      setStatus('done');
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  }

  return (
    <div aria-label="页面反馈">
      {status === 'done' ? (
        <p className="muted" style={{ margin: 0 }}>
          谢谢你的反馈，已匿名记录。如需要人聊聊，请拨打全国统一心理援助热线 <strong className="accent">12356</strong>。
        </p>
      ) : (
        <form onSubmit={submit}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 16 }}>
            <span style={{ fontWeight: 600, color: 'var(--ink)' }}>这个工具站对你有帮助吗？</span>
            <button
              type="button"
              className={`seg-btn ${choice === true ? 'is-on' : ''}`}
              onClick={() => setChoice(true)}
            >
              有帮助
            </button>
            <button
              type="button"
              className={`seg-btn ${choice === false ? 'is-on' : ''}`}
              onClick={() => setChoice(false)}
            >
              还可以更好
            </button>
          </div>
          {choice !== null && (
            <div style={{ marginTop: 12 }}>
              <textarea
                className="ed-textarea"
                style={{ maxWidth: 560, minHeight: 72 }}
                maxLength={200}
                placeholder="可选：留下改进建议（200 字以内）。这里不是求助渠道，如需紧急支持请拨打 12356。"
                value={note}
                onChange={e => setNote(e.target.value)}
              />
              <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 16 }}>
                <button className="btn-outline" type="submit" disabled={status === 'sending'}>
                  {status === 'sending' ? '正在提交…' : '匿名提交'}
                </button>
                <span className="muted" style={{ fontSize: 13 }}>不记录姓名、学号与 IP</span>
              </div>
              {error && <p className="accent" style={{ fontSize: 14, marginTop: 8 }}>{error}</p>}
            </div>
          )}
        </form>
      )}
    </div>
  );
}
