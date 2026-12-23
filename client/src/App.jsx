import { useCallback, useEffect, useRef, useState } from 'react';
import { CHAPTERS } from './data/content.js';
import { FilmGrain, ReadingBar } from './components/Motion.jsx';
import { ActiveCanvas } from './components/ActiveCanvas.jsx';
import { AsciiLoader } from './components/AsciiLoader.jsx';
import { PointerReticle } from './components/PointerReticle.jsx';
import { HeroChapter } from './sections/HeroChapter.jsx';
import { OverviewChapter } from './sections/OverviewChapter.jsx';
import { MicroscopeChapter } from './sections/MicroscopeChapter.jsx';
import { SelfCheckChapter } from './sections/SelfCheckChapter.jsx';
import { ToolkitChapter } from './sections/ToolkitChapter.jsx';
import { AdultsChapter } from './sections/AdultsChapter.jsx';
import { DataChapter } from './sections/DataChapter.jsx';
import { ClosingHelpChapter } from './sections/ClosingHelpChapter.jsx';

const PATH_TO_VIEW = {
  '/': null,
  '/understand': 'understand',
  '/check': 'check',
  '/practice': 'practice',
  '/adults': 'adults',
  '/data': 'data',
  '/help': 'help'
};

const VIEW_TO_CHAPTER = {
  overview: CHAPTERS[0],
  understand: CHAPTERS[1],
  check: CHAPTERS[2],
  practice: CHAPTERS[3],
  adults: CHAPTERS[4],
  data: CHAPTERS[5],
  help: CHAPTERS[6]
};

const VIEW_ORDER = ['overview', 'understand', 'check', 'practice', 'adults', 'data', 'help'];

function initialViewFromLocation() {
  const clean = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_VIEW[clean] ?? null;
}

export function App() {
  const [activeView, setActiveView] = useState(initialViewFromLocation);
  const [orbitalIndex, setOrbitalIndex] = useState(() => {
    const v = initialViewFromLocation();
    return v ? Math.max(0, VIEW_ORDER.indexOf(v)) : 0;
  });
  const orbitalRef = useRef(orbitalIndex);

  const openChapter = useCallback((e, targetId) => {
    if (e) e.preventDefault();
    const resolved = targetId === 'home' ? 'overview' : targetId;
    const ch = VIEW_TO_CHAPTER[resolved];
    if (!ch) return;
    const idx = VIEW_ORDER.indexOf(resolved);
    if (idx >= 0) setOrbitalIndex(idx);
    setActiveView(resolved);
    if (window.location.pathname !== ch.path) {
      window.history.pushState({ view: resolved }, '', ch.path);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const backToStage = useCallback(e => {
    if (e) e.preventDefault();
    setActiveView(null);
    if (window.location.pathname !== '/') {
      window.history.pushState({ view: null }, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const cur = activeView ? VIEW_TO_CHAPTER[activeView] : CHAPTERS[orbitalIndex] || CHAPTERS[0];
    if (cur) document.title = cur.title;
  }, [activeView, orbitalIndex]);

  useEffect(() => {
    const onPop = () => {
      const next = initialViewFromLocation();
      setActiveView(next);
      if (next) {
        const idx = VIEW_ORDER.indexOf(next);
        if (idx >= 0) setOrbitalIndex(idx);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (!activeView) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        backToStage();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeView, backToStage]);

  const currentIdx = activeView ? VIEW_ORDER.indexOf(activeView) : orbitalIndex;
  const current = CHAPTERS[Math.max(0, currentIdx)] || CHAPTERS[0];
  const prevView = activeView ? VIEW_ORDER[(currentIdx - 1 + VIEW_ORDER.length) % VIEW_ORDER.length] : null;
  const nextView = activeView ? VIEW_ORDER[(currentIdx + 1) % VIEW_ORDER.length] : null;

  return (
    <>
      <AsciiLoader />

      {/* 进入任意部分后：直接以该部分的专属动态实拍图片作为全屏沉浸背景 */}
      {activeView && (
        <div className="chapter-photo-backdrop" aria-hidden="true" key={`bg-${activeView}`}>
          <img src={current.image} alt="" className="chapter-backdrop-img" />
          <video
            className="chapter-backdrop-video"
            src={current.video}
            poster={current.image}
            autoPlay
            loop
            muted
            playsInline
            preload="auto"
          />
          <div className="chapter-backdrop-veil" />
        </div>
      )}

      <ActiveCanvas orbitalRef={orbitalRef} showSpine={!activeView} />
      <PointerReticle />
      <FilmGrain />
      {activeView && <ReadingBar />}

      {/* 首页舞台复刻参考视频极简悬浮顶栏（左轻标 + 右悬浮双项胶囊），进入章节后展开返回与全章导航 */}
      {!activeView ? (
        <header className="video-top-hud">
          <a href="/" className="video-brand" onClick={backToStage}>
            <span className="video-brand-name">温柔的边界</span>
            <span className="video-brand-divider" aria-hidden="true" />
            <span className="video-brand-sub">《温柔的陷阱》调研成果转化站</span>
          </a>

          <nav className="video-top-pill" aria-label="快速切换">
            <button
              type="button"
              className="video-pill-link is-active"
              onClick={() => openChapter(null, VIEW_ORDER[orbitalIndex])}
            >
              进入「{current.headline}」
            </button>
            <span className="video-pill-line" aria-hidden="true" />
            <a
              href="/help"
              className="video-pill-link"
              onClick={e => openChapter(e, 'help')}
            >
              12356 心理热线
            </a>
          </nav>
        </header>
      ) : (
        <header className="site-nav site-nav--glass">
          <div className="nav-inner">
            <div className="nav-left">
              <a href="/" className="nav-brand" onClick={backToStage}>
                <span>温柔的边界</span>
                <span className="nav-timecode">//{current.num} · 07</span>
              </a>
              <button type="button" className="nav-back-pill" onClick={backToStage}>
                ← 返回旋转舞台
              </button>
            </div>
            <nav className="nav-links" aria-label="章节导航">
              {CHAPTERS.map((c, idx) => {
                const targetView = VIEW_ORDER[idx];
                const isActive = activeView === targetView;
                return (
                  <a
                    key={c.id}
                    href={c.path}
                    className={`nav-link ${isActive ? 'is-active' : ''}`}
                    onClick={e => openChapter(e, targetView)}
                  >
                    {c.label}
                  </a>
                );
              })}
            </nav>
          </div>
        </header>
      )}

      {!activeView ? (
        <main className="stage-only-main">
          <HeroChapter
            selectedIndex={orbitalIndex}
            onSelectIndex={setOrbitalIndex}
            onJump={openChapter}
            orbitalRef={orbitalRef}
          />
        </main>
      ) : (
        <>
          <main className="chapter-view-main" key={activeView}>
            {activeView === 'overview' && <OverviewChapter onJump={openChapter} onBackToStage={backToStage} />}
            {activeView === 'understand' && <MicroscopeChapter onJump={openChapter} />}
            {activeView === 'check' && <SelfCheckChapter onJump={openChapter} />}
            {activeView === 'practice' && <ToolkitChapter />}
            {activeView === 'adults' && <AdultsChapter />}
            {activeView === 'data' && <DataChapter onJump={openChapter} />}
            {activeView === 'help' && <ClosingHelpChapter onJump={openChapter} />}

            <nav className="chapter-pager noprint" aria-label="章节切换">
              <div className="container chapter-pager-inner">
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => openChapter(null, prevView)}
                >
                  ← 上一幕：{VIEW_TO_CHAPTER[prevView].headline}
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={backToStage}
                >
                  ↻ 返回 3D 旋转舞台
                </button>
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => openChapter(null, nextView)}
                >
                  下一幕：{VIEW_TO_CHAPTER[nextView].headline} →
                </button>
              </div>
            </nav>
          </main>

          <footer className="site-footer site-footer--glass">
            <div className="footer-inner">
              <span>浙江工商大学 · “新时代实践教育”调研报告 · 《温柔的陷阱》调研小组</span>
              <span>不收集个人身份信息 · 全国心理援助热线 12356</span>
            </div>
          </footer>
        </>
      )}
    </>
  );
}
