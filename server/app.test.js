import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { createApp, tierOf } from './app.js';
import { Store } from './store.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const survey = JSON.parse(readFileSync(path.join(here, 'survey.json'), 'utf8'));
let server;
let base;
let store;

before(async () => {
  const dir = mkdtempSync(path.join(tmpdir(), 'wenrou-'));
  writeFileSync(
    path.join(dir, 'index.html'),
    '<!doctype html><html><head><!--SEO_META--></head><body><div id="root"></div><!--SEO_NOSCRIPT--></body></html>'
  );
  store = new Store(path.join(dir, 'store.json'));
  const app = createApp({
    store,
    survey,
    adminToken: 'secret',
    staticDir: dir,
    publicUrl: 'https://wenrou-bianjie.example.com',
    verify: { baidu: 'bd-code', bing: 'bing-code', google: 'g-code' }
  });
  await new Promise(resolve => { server = app.listen(0, resolve); });
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server.close());

const post = (url, body) => fetch(base + url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body)
});

test('survey data adds up to 123 for single-choice questions', () => {
  for (const q of survey.questions.filter(q => q.type === 'single')) {
    const sum = q.options.reduce((a, [, n]) => a + n, 0);
    assert.equal(sum, survey.n, q.id);
  }
});

test('tier thresholds match the self-check', () => {
  assert.equal(tierOf(0), 0);
  assert.equal(tierOf(6), 0);
  assert.equal(tierOf(7), 1);
  assert.equal(tierOf(13), 1);
  assert.equal(tierOf(14), 2);
});

test('health and survey endpoints respond', async () => {
  assert.equal((await fetch(`${base}/api/health`)).status, 200);
  const s = await (await fetch(`${base}/api/survey`)).json();
  assert.equal(s.n, 123);
  assert.equal(s.questions.length, 10);
});

test('check-in rejects bad payloads', async () => {
  assert.equal((await post('/api/checkins', { dims: [1, 2, 3] })).status, 400);
  assert.equal((await post('/api/checkins', { dims: [1, 2, 3, 7] })).status, 400);
  assert.equal((await post('/api/checkins', { dims: [1, 2, 3, 1.5] })).status, 400);
  const bad = await fetch(`${base}/api/checkins`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{oops'
  });
  assert.equal(bad.status, 400);
});

test('check-in summary hides distribution below 5 people', async () => {
  const r = await post('/api/checkins', { dims: [0, 1, 0, 1] });
  assert.equal(r.status, 201);
  const j = await r.json();
  assert.equal(j.summary.enough, false);
  for (let k = 0; k < 4; k += 1) store.add('checkins', { dims: [6, 6, 6, 6], tier: 2, day: 'x' });
  const s = await (await fetch(`${base}/api/checkins/summary`)).json();
  assert.equal(s.enough, true);
  assert.deepEqual(s.tiers, [1, 0, 4]);
});

test('check-in is rate limited', async () => {
  let last;
  for (let k = 0; k < 6; k += 1) last = await post('/api/checkins', { dims: [0, 0, 0, 0] });
  assert.equal(last.status, 429);
});

test('feedback validates page and trims note', async () => {
  assert.equal((await post('/api/feedback', { page: 'nope', helpful: true })).status, 400);
  assert.equal((await post('/api/feedback', { page: 'help', helpful: 'yes' })).status, 400);
  const r = await post('/api/feedback', { page: 'help', helpful: true, note: 'x'.repeat(400) });
  assert.equal(r.status, 201);
  assert.equal(store.data.feedback.at(-1).note.length, 200);
});

test('admin endpoint requires the token', async () => {
  assert.equal((await fetch(`${base}/api/admin/feedback`)).status, 401);
  const ok = await fetch(`${base}/api/admin/feedback`, { headers: { Authorization: 'Bearer secret' } });
  assert.equal(ok.status, 200);
  assert.equal((await ok.json()).notes.length, 1);
});

test('unknown api route is a JSON 404', async () => {
  const r = await fetch(`${base}/api/nothing`);
  assert.equal(r.status, 404);
});

test('robots.txt and sitemap.xml expose all public routes', async () => {
  const robots = await (await fetch(`${base}/robots.txt`)).text();
  assert.match(robots, /Sitemap: https:\/\/wenrou-bianjie\.example\.com\/sitemap\.xml/);
  const sm = await (await fetch(`${base}/sitemap.xml`)).text();
  assert.match(sm, /<loc>https:\/\/wenrou-bianjie\.example\.com\/<\/loc>/);
  assert.match(sm, /<loc>https:\/\/wenrou-bianjie\.example\.com\/data<\/loc>/);
  assert.match(sm, /<loc>https:\/\/wenrou-bianjie\.example\.com\/check<\/loc>/);
});

test('page routes inject per-route SEO meta, verification tags, and 404 on unknown paths', async () => {
  const res = await fetch(`${base}/data`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /<title>N=123 青少年 AI 拟人陪伴调研数据看板｜温柔的边界<\/title>/);
  assert.match(html, /rel="canonical" href="https:\/\/wenrou-bianjie\.example\.com\/data"/);
  assert.match(html, /baidu-site-verification" content="bd-code"/);
  assert.match(html, /msvalidate\.01" content="bing-code"/);
  assert.match(html, /google-site-verification" content="g-code"/);
  assert.match(html, /<noscript>/);

  const missing = await fetch(`${base}/does-not-exist`);
  assert.equal(missing.status, 404);
});
