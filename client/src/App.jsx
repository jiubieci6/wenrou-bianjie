import { useCallback, useEffect, useState } from 'react';
import { CHAPTERS } from './data/content.js';
import { FilmGrain, ReadingBar } from './components/Motion.jsx';
import { HeroChapter } from './sections/HeroChapter.jsx';
import { MicroscopeChapter } from './sections/MicroscopeChapter.jsx';
import { SelfCheckChapter } from './sections/SelfCheckChapter.jsx';
import { ToolkitChapter } from './sections/ToolkitChapter.jsx';
import { AdultsChapter } from './sections/AdultsChapter.jsx';
import { DataChapter } from './sections/DataChapter.jsx';
import { ClosingHelpChapter } from './sections/ClosingHelpChapter.jsx';

const PATH_TO_ID = Object.fromEntries(CHAPTERS.map(c => [c.path, c.id]));
const ID_TO_CHAPTER = Object.fromEntries(CHAPTERS.map(c => [c.id, c]));
const DARK_CHAPTERS = new Set(['home', 'understand', 'help']);

function initialChapterId() {
  const hashId = (window.location.hash || '').slice(1);
  if (hashId && ID_TO_CHAPTER[hashId]) return hashId;
  const clean = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_ID[clean] || 'home';
}

export function App() {
  const [activeId, setActiveId] = useState(initialChapterId);

  const jumpTo = useCallback((e, id) => {
    if (e) e.preventDefault();
    const target = ID_TO_CHAPTER[id];
    if (!target) return;
    if (window.location.pathname !== target.path) {
      window.history.pushState(null, '', target.path);
    }
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  // 初次直访 /check、/data 等 SEO 干净链接时自动定位到对应章节
  useEffect(() => {
    const startId = initialChapterId();
    const target = ID_TO_CHAPTER[startId];
    if (window.location.hash && target) {
      window.history.replaceState(null, '', target.path);
    }
    if (startId !== 'home') {
      requestAnimationFrame(() => {
        const el = document.getElementById(startId);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      });
    }
  }, []);

  // 滚动联动：按视口基准线实时确定当前幕次与顶栏明暗
  useEffect(() => {
    let raf = 0;
    const syncActive = () => {
      raf = 0;
      if (window.scrollY < 140) {
        setActiveId('home');
        return;
      }
      let currentId = 'home';
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= 160) {
          currentId = c.id;
        }
      }
      setActiveId(currentId);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(syncActive);
    };
    syncActive();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    const cur = ID_TO_CHAPTER[activeId];
    if (cur) document.title = cur.title;
  }, [activeId]);

  useEffect(() => {
    const onPop = () => {
      const id = initialChapterId();
      setActiveId(id);
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const current = ID_TO_CHAPTER[activeId] || CHAPTERS[0];
  const isLightNav = !DARK_CHAPTERS.has(activeId);

  return (
    <>
      <FilmGrain />
      <ReadingBar />
      <header className={`site-nav ${isLightNav ? 'is-light' : ''}`}>
        <div className="nav-inner">
          <a href="/" className="nav-brand" onClick={e => jumpTo(e, 'home')}>
            <span>温柔的边界</span>
            <span className="nav-timecode">{current.num} / 07</span>
          </a>
          <nav className="nav-links" aria-label="电影章节导航">
            {CHAPTERS.map(c => (
              <a
                key={c.id}
                href={c.path}
                className={`nav-link ${activeId === c.id ? 'is-active' : ''}`}
                onClick={e => jumpTo(e, c.id)}
              >
                {c.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <main>
        <HeroChapter onJump={jumpTo} />
        <MicroscopeChapter onJump={jumpTo} />
        <SelfCheckChapter onJump={jumpTo} />
        <ToolkitChapter />
        <AdultsChapter />
        <DataChapter onJump={jumpTo} />
        <ClosingHelpChapter onJump={jumpTo} />
      </main>

      <footer className="site-footer">
        <div className="footer-inner">
          <span>浙江工商大学 · “新时代实践教育”调研报告 · 《温柔的陷阱》调研小组</span>
          <span>不收集个人身份信息 · 全国心理援助热线 12356</span>
        </div>
      </footer>
    </>
  );
}
