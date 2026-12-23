import { useEffect, useRef, useState } from 'react';

export function AmbientControl({ videosPaused, onToggleVideos, onJumpHelp }) {
  const [rainOn, setRainOn] = useState(false);
  const ctxRef = useRef(null);
  const gainRef = useRef(null);

  function toggleRain() {
    if (rainOn) {
      if (gainRef.current && ctxRef.current) {
        gainRef.current.gain.linearRampToValueAtTime(0.0001, ctxRef.current.currentTime + 0.35);
      }
      setTimeout(() => {
        try { ctxRef.current?.suspend(); } catch {}
      }, 380);
      setRainOn(false);
      return;
    }
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!ctxRef.current) {
        const ctx = new AudioCtx();
        const len = ctx.sampleRate * 3;
        const buf = ctx.createBuffer(1, len, ctx.sampleRate);
        const data = buf.getChannelData(0);
        // 柔和棕噪（模拟窗外细雨，不刺耳）
        let last = 0;
        for (let i = 0; i < len; i += 1) {
          const white = Math.random() * 2 - 1;
          last = (last + 0.03 * white) / 1.03;
          data[i] = last * 3.0;
        }
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 680;

        const gain = ctx.createGain();
        gain.gain.value = 0.0001;

        src.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        src.start();

        ctxRef.current = ctx;
        gainRef.current = gain;
      }
      ctxRef.current.resume().then(() => {
        gainRef.current.gain.linearRampToValueAtTime(0.14, ctxRef.current.currentTime + 0.6);
      });
      setRainOn(true);
    } catch {
      setRainOn(false);
    }
  }

  useEffect(() => () => {
    try { ctxRef.current?.close(); } catch {}
  }, []);

  return (
    <div className="cinema-dock noprint" role="region" aria-label="放映与氛围控制">
      <button
        type="button"
        className={`dock-btn ${!videosPaused ? 'is-active' : ''}`}
        onClick={onToggleVideos}
      >
        {videosPaused ? '▶ 恢复动态影像' : '❚❚ 暂停动态影像'}
      </button>
      <button
        type="button"
        className={`dock-btn ${rainOn ? 'is-active' : ''}`}
        onClick={toggleRain}
      >
        {rainOn ? '♪ 关闭雨夜白噪音' : '♪ 雨夜白噪音'}
      </button>
      <a
        href="/help"
        className="dock-btn dock-btn--accent"
        onClick={e => onJumpHelp(e, 'help')}
      >
        12356 心理援助
      </a>
    </div>
  );
}
