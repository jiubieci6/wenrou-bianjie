export const SITE_NAME = '温柔的边界';

export const SEO_ROUTES = {
  '/': {
    title: '温柔的边界 · 看懂 AI 陪伴，回到真人身边｜浙江工商大学调研转化站',
    description: '浙江工商大学《温柔的陷阱》调研小组出品：面向中学生、老师与家长的 AI 拟人陪伴科普与匿名自查网站，公开 N=123 调研数据、四维观察清单、开口练习与 12356 心理援助入口。',
    keywords: '温柔的边界,温柔的陷阱,AI拟人陪伴,青少年心理,AI陪伴调研,使用自查,12356心理援助,浙江工商大学',
    priority: '1.0',
    summary: '温柔的边界——AI 很温柔，但别忘了回到真人身边。浙江工商大学《温柔的陷阱》调研小组成果转化站，提供 1 分钟匿名使用自查、看懂 AI 机制、求助开口练习、四维观察清单、12356 心理援助热线与 N=123 完整调研数据。'
  },
  '/check': {
    title: 'AI 陪伴使用自查（8 题匿名自测）｜温柔的边界',
    description: '8 道日常行为小题，约 1 分钟本地计算分数，不上传不保存，从现实任务、使用方式、离不开感、现实联结四个维度看清你和 AI 陪伴的相处状态。',
    keywords: 'AI陪伴自查,AI依赖自测,青少年AI使用自查,温柔的边界',
    priority: '0.9',
    summary: '使用自查：8 道日常行为小题，围绕现实任务、使用方式、离不开感、现实联结四个维度，默认纯本地计算，不评判也不贴标签。'
  },
  '/understand': {
    title: '看懂 AI：为什么 AI 总是“懂你”？｜温柔的边界',
    description: '拆解 AI 虚拟陪伴零摩擦、倾向迎合与模仿共情的机制，对比 AI 陪伴与真人关系的差异，帮青少年看清 AI 能帮什么、不能替你做什么。',
    keywords: '看懂AI,AI虚拟陪伴原理,AI陪伴与真人关系,温柔的陷阱',
    priority: '0.8',
    summary: '看懂 AI：为什么 AI 总是“懂你”？拆解没有压力、随时在线、倾向迎合、模仿共情四重机制，对比 AI 陪伴与真人关系。'
  },
  '/practice': {
    title: '开口练习：不知道怎么向老师家人朋友倾诉？｜温柔的边界',
    description: '选择倾诉对象（心理老师、班主任、家人、朋友）与当前处境，一键生成可以直接复制使用的求助开场白，降低向真人开口的门槛。',
    keywords: '心理求助开场白,怎么向心理老师开口,青少年倾诉话术,温柔的边界',
    priority: '0.8',
    summary: '开口练习：选择对象与眼下处境，生成可直接使用的求助开场白、降低期待句与备选方式。'
  },
  '/adults': {
    title: '给老师和家长：AI 陪伴四维观察清单与沟通指南｜温柔的边界',
    description: '整理自 52 分钟中学心理教师深度访谈，提供社会功能、使用方式、戒断反应、快乐来源四维可打印观察清单与家庭沟通建议。',
    keywords: '四维观察清单,中学生AI陪伴家长指南,班主任观察清单,心理教师访谈',
    priority: '0.9',
    summary: '给老师和家长：来自中学心理教师 52 分钟深度访谈的四维观察清单（社会功能、使用方式、戒断反应、快乐来源），唯一统摄判据是看现实生活与学习是否稳定，只描述行为不贴成瘾标签。'
  },
  '/help': {
    title: '求助入口与全国心理援助热线 12356｜温柔的边界',
    description: '需要人聊聊的时候：校园心理老师预约、身边信任的大人与全国统一公益心理援助热线 12356，以及紧急情况求助指引。',
    keywords: '12356,全国心理援助热线,青少年心理求助,温柔的边界',
    priority: '0.9',
    summary: '求助入口：全国统一公益心理援助热线 12356、校园心理老师、班主任、家人与朋友；紧急情况请立刻联系身边大人或拨打 120、110。'
  },
  '/data': {
    title: 'N=123 青少年 AI 拟人陪伴调研数据看板｜温柔的边界',
    description: '完整公开杭州中学生 123 份有效匿名问卷 10 道题统计结果：74.0% 听说或用过、28.5% 表达低落反被加重、45.5% 从未接受风险教育、72.4% 期待 AI 媒介素养课。',
    keywords: 'AI拟人陪伴调研数据,青少年AI使用统计,N=123问卷数据,温柔的陷阱',
    priority: '0.9',
    summary: '数据看板：公开 N=123 匿名问卷 10 道题完整统计与中学心理教师访谈核心摘录。74.0% 听说或用过，42.3% 实际使用过，28.5% 表示表达低落时 AI 回应反被加重，45.5% 家校均未讲过风险，72.4% 期待 AI 媒介素养课。'
  }
};

function escapeAttr(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('"', '&quot;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;');
}

export function resolveBaseUrl(req, configured = '') {
  if (configured) return configured.replace(/\/+$/, '');
  const proto = (req.get('x-forwarded-proto') || req.protocol || 'http').split(',')[0].trim();
  const host = req.get('x-forwarded-host') || req.get('host') || 'localhost:3001';
  return `${proto}://${host}`;
}

export function buildSitemapXml(baseUrl) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = Object.entries(SEO_ROUTES).map(([route, meta]) => `  <url>
    <loc>${escapeAttr(`${baseUrl}${route === '/' ? '/' : route}`)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>${meta.priority}</priority>
  </url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls}
</urlset>
`;
}

export function buildRobotsTxt(baseUrl) {
  return `User-agent: *
Allow: /
Disallow: /api/

Sitemap: ${baseUrl}/sitemap.xml
`;
}

export function injectSeoHtml(html, { routePath, baseUrl, verify = {} }) {
  const meta = SEO_ROUTES[routePath] || SEO_ROUTES['/'];
  const canonical = `${baseUrl}${routePath === '/' ? '/' : routePath}`;
  const image = `${baseUrl}/images/chapter_01.jpg`;

  const verifyTags = [
    verify.baidu ? `<meta name="baidu-site-verification" content="${escapeAttr(verify.baidu)}" />` : '',
    verify.bing ? `<meta name="msvalidate.01" content="${escapeAttr(verify.bing)}" />` : '',
    verify.google ? `<meta name="google-site-verification" content="${escapeAttr(verify.google)}" />` : ''
  ].filter(Boolean).join('\n    ');

  const jsonLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': routePath === '/' ? 'WebSite' : 'WebPage',
    name: meta.title,
    description: meta.description,
    url: canonical,
    inLanguage: 'zh-CN',
    publisher: {
      '@type': 'Organization',
      name: '浙江工商大学《温柔的陷阱》调研小组'
    }
  });

  const headBlock = `<title>${escapeAttr(meta.title)}</title>
    <meta name="description" content="${escapeAttr(meta.description)}" />
    <meta name="keywords" content="${escapeAttr(meta.keywords)}" />
    <meta name="robots" content="index, follow" />
    <link rel="canonical" href="${escapeAttr(canonical)}" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="${SITE_NAME}" />
    <meta property="og:locale" content="zh_CN" />
    <meta property="og:title" content="${escapeAttr(meta.title)}" />
    <meta property="og:description" content="${escapeAttr(meta.description)}" />
    <meta property="og:url" content="${escapeAttr(canonical)}" />
    <meta property="og:image" content="${escapeAttr(image)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${escapeAttr(meta.title)}" />
    <meta name="twitter:description" content="${escapeAttr(meta.description)}" />
    ${verifyTags}
    <script type="application/ld+json">${jsonLd}</script>`;

  const navLinks = Object.entries(SEO_ROUTES)
    .map(([p, m]) => `<a href="${p}">${escapeAttr(m.title.split('｜')[0])}</a>`)
    .join(' · ');

  const noscriptBlock = `<noscript><main style="max-width:720px;margin:40px auto;padding:0 20px;font-family:sans-serif;line-height:1.7"><h1>${escapeAttr(meta.title)}</h1><p>${escapeAttr(meta.summary)}</p><p>${navLinks}</p></main></noscript>`;

  return html
    .replace('<!--SEO_META-->', headBlock)
    .replace('<!--SEO_NOSCRIPT-->', noscriptBlock);
}
