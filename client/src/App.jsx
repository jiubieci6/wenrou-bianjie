import { useEffect, useState } from 'react';
import { NAV_ITEMS } from './data/content.js';
import { ReadingBar } from './components/Motion.jsx';
import { HomePage } from './pages/HomePage.jsx';
import { CheckPage } from './pages/CheckPage.jsx';
import { UnderstandPage } from './pages/UnderstandPage.jsx';
import { PracticePage } from './pages/PracticePage.jsx';
import { AdultsPage } from './pages/AdultsPage.jsx';
import { HelpPage } from './pages/HelpPage.jsx';
import { DataPage } from './pages/DataPage.jsx';

const ROUTES = {
  home: { component: HomePage, path: '/', title: '温柔的边界 · 看懂 AI 陪伴，回到真人身边' },
  check: { component: CheckPage, path: '/check', title: 'AI 陪伴使用自查｜温柔的边界' },
  understand: { component: UnderstandPage, path: '/understand', title: '看懂 AI｜温柔的边界' },
  practice: { component: PracticePage, path: '/practice', title: '开口练习｜温柔的边界' },
  adults: { component: AdultsPage, path: '/adults', title: '给老师和家长：四维观察清单｜温柔的边界' },
  help: { component: HelpPage, path: '/help', title: '求助入口与 12356 热线｜温柔的边界' },
  data: { component: DataPage, path: '/data', title: 'N=123 调研数据看板｜温柔的边界' }
};

const PATH_TO_ID = Object.fromEntries(Object.entries(ROUTES).map(([id, cfg]) => [cfg.path, id]));

function resolveRoute() {
  const hashId = (window.location.hash || '').slice(1);
  if (hashId && ROUTES[hashId]) return hashId;
  const clean = window.location.pathname.replace(/\/+$/, '') || '/';
  return PATH_TO_ID[clean] || 'home';
}

export function routeHref(id) {
  return ROUTES[id]?.path || '/';
}

export function App() {
  const [route, setRoute] = useState(resolveRoute);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const hashId = (window.location.hash || '').slice(1);
    if (hashId && ROUTES[hashId]) {
      window.history.replaceState(null, '', ROUTES[hashId].path);
    }
  }, []);

  useEffect(() => {
    document.title = ROUTES[route].title;
  }, [route]);

  useEffect(() => {
    const sync = () => {
      setRoute(resolveRoute());
      window.scrollTo(0, 0);
    };
    const onClick = e => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      const a = e.target.closest('a[href]');
      if (!a || a.target) return;
      const url = new URL(a.href, window.location.origin);
      if (url.origin !== window.location.origin) return;
      const clean = url.pathname.replace(/\/+$/, '') || '/';
      const nextId = PATH_TO_ID[clean];
      if (!nextId) return;
      e.preventDefault();
      if (window.location.pathname !== clean) {
        window.history.pushState(null, '', clean);
      }
      setRoute(nextId);
      window.scrollTo(0, 0);
    };
    window.addEventListener('popstate', sync);
    window.addEventListener('hashchange', sync);
    document.addEventListener('click', onClick);
    return () => {
      window.removeEventListener('popstate', sync);
      window.removeEventListener('hashchange', sync);
      document.removeEventListener('click', onClick);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [route]);

  const Page = ROUTES[route].component;
  const isHome = route === 'home';

  return (
    <>
      <ReadingBar />
      <header
        className={`site-nav ${isHome ? 'site-nav--over-hero' : ''} ${scrolled ? 'site-nav--scrolled' : ''}`}
      >
        <div className="nav-inner">
          <a href="/" className="nav-brand">温柔的边界</a>
          <nav className="nav-links" aria-label="主导航">
            {NAV_ITEMS.map(item => (
              <a
                key={item.id}
                href={routeHref(item.id)}
                className={`nav-link ${route === item.id ? 'is-active' : ''}`}
              >
                {item.label}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <Page />

      <footer className="site-footer">
        <div className="footer-inner">
          <span>浙江工商大学 · “新时代实践教育”调研报告 · 《温柔的陷阱》调研小组</span>
          <span>不收集个人身份信息 · 全国心理援助热线 12356</span>
        </div>
      </footer>
    </>
  );
}
