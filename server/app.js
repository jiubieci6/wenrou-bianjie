import express from 'express';
import { timingSafeEqual } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import {
  buildRobotsTxt,
  buildSitemapXml,
  injectSeoHtml,
  resolveBaseUrl,
  SEO_ROUTES
} from './seo.js';

export const PAGES = ['check', 'understand', 'practice', 'adults', 'help', 'data'];
export const MIN_GROUP = 5;

export function tierOf(total) {
  return total <= 6 ? 0 : total <= 13 ? 1 : 2;
}

const today = () => new Date().toISOString().slice(0, 10);

export function checkinSummary(list) {
  const count = list.length;
  if (count < MIN_GROUP) return { count, enough: false };
  const tiers = [0, 0, 0];
  const sums = [0, 0, 0, 0];
  for (const c of list) {
    tiers[c.tier] += 1;
    c.dims.forEach((v, k) => { sums[k] += v; });
  }
  return {
    count,
    enough: true,
    tiers,
    dimAvg: sums.map(s => Math.round((s / count) * 10) / 10)
  };
}

function feedbackSummary(list) {
  const out = Object.fromEntries(PAGES.map(p => [p, { yes: 0, no: 0 }]));
  for (const f of list) out[f.page][f.helpful ? 'yes' : 'no'] += 1;
  return out;
}

function safeEqual(a, b) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

// 只在内存里按 IP 计数，不写盘，一小时后清掉。
function makeLimiter() {
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [k, v] of hits) if (now - v.t > 3_600_000) hits.delete(k);
  }, 600_000).unref();
  return (max, windowMs) => (req, res, next) => {
    const key = `${req.ip}|${req.path}`;
    const now = Date.now();
    const rec = hits.get(key) || { n: 0, t: now };
    if (now - rec.t > windowMs) { rec.n = 0; rec.t = now; }
    rec.n += 1;
    hits.set(key, rec);
    if (rec.n > max) return res.status(429).json({ error: '提交得太频繁了，过一会儿再试。' });
    next();
  };
}

export function createApp({
  store,
  survey,
  adminToken = '',
  staticDir = null,
  publicUrl = '',
  verify = {}
}) {
  const app = express();
  const limit = makeLimiter();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8kb' }));
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    res.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.get('/robots.txt', (req, res) => {
    const baseUrl = resolveBaseUrl(req, publicUrl);
    res.type('text/plain; charset=utf-8').send(buildRobotsTxt(baseUrl));
  });

  app.get('/sitemap.xml', (req, res) => {
    const baseUrl = resolveBaseUrl(req, publicUrl);
    res.type('application/xml; charset=utf-8').send(buildSitemapXml(baseUrl));
  });

  app.get('/api/health', (req, res) => res.json({ ok: true }));

  app.get('/api/survey', (req, res) => {
    res.set('Cache-Control', 'public, max-age=600');
    res.json(survey);
  });

  app.get('/api/checkins/summary', (req, res) => {
    res.json(checkinSummary(store.data.checkins));
  });

  app.post('/api/checkins', limit(5, 10 * 60_000), (req, res) => {
    const dims = req.body?.dims;
    const valid = Array.isArray(dims) && dims.length === 4
      && dims.every(v => Number.isInteger(v) && v >= 0 && v <= 6);
    if (!valid) return res.status(400).json({ error: '数据格式不对。' });
    const total = dims.reduce((a, b) => a + b, 0);
    store.add('checkins', { dims, tier: tierOf(total), day: today() });
    res.status(201).json({ ok: true, summary: checkinSummary(store.data.checkins) });
  });

  app.get('/api/feedback/summary', (req, res) => {
    res.json(feedbackSummary(store.data.feedback));
  });

  app.post('/api/feedback', limit(10, 10 * 60_000), (req, res) => {
    const { page, helpful, note } = req.body || {};
    if (!PAGES.includes(page) || typeof helpful !== 'boolean') {
      return res.status(400).json({ error: '数据格式不对。' });
    }
    const text = typeof note === 'string' ? note.trim().slice(0, 200) : '';
    const record = { page, helpful, day: today() };
    if (text) record.note = text;
    store.add('feedback', record);
    res.status(201).json({ ok: true });
  });

  // 小组成员查看留言：需要在环境变量里设置 ADMIN_TOKEN，否则这个接口不存在。
  app.get('/api/admin/feedback', (req, res) => {
    if (!adminToken) return res.status(404).json({ error: '没有这个接口' });
    if (!safeEqual(req.get('authorization') || '', `Bearer ${adminToken}`)) {
      return res.status(401).json({ error: '没有权限' });
    }
    res.json({
      notes: store.data.feedback.filter(f => f.note).slice(-500).reverse(),
      pages: feedbackSummary(store.data.feedback),
      checkins: checkinSummary(store.data.checkins)
    });
  });

  app.use('/api', (req, res) => res.status(404).json({ error: '没有这个接口' }));

  if (staticDir && existsSync(staticDir)) {
    const indexPath = path.join(staticDir, 'index.html');
    app.use(express.static(staticDir, {
      index: false,
      maxAge: '7d',
      setHeaders: (res, file) => {
        if (file.endsWith('.html')) res.set('Cache-Control', 'no-cache');
      }
    }));

    const renderPage = (req, res, routePath, status = 200) => {
      const template = readFileSync(indexPath, 'utf8');
      const baseUrl = resolveBaseUrl(req, publicUrl);
      const html = injectSeoHtml(template, { routePath, baseUrl, verify });
      res.status(status).set('Cache-Control', 'no-cache').type('text/html; charset=utf-8').send(html);
    };

    for (const routePath of Object.keys(SEO_ROUTES)) {
      app.get(routePath, (req, res) => renderPage(req, res, routePath, 200));
    }

    app.get('*', (req, res) => renderPage(req, res, '/', 404));
  }

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed' || err.type === 'entity.too.large') {
      return res.status(400).json({ error: '请求内容不对。' });
    }
    console.error(err);
    res.status(500).json({ error: '服务器出错了，稍后再试。' });
  });

  return app;
}
