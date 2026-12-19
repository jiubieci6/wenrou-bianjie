import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createApp } from './app.js';
import { Store } from './store.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const survey = JSON.parse(readFileSync(path.join(here, 'survey.json'), 'utf8'));
const store = new Store(process.env.DATA_FILE || path.join(here, 'data', 'store.json'));

const app = createApp({
  store,
  survey,
  adminToken: process.env.ADMIN_TOKEN || '',
  publicUrl: process.env.PUBLIC_URL || '',
  verify: {
    baidu: process.env.BAIDU_SITE_VERIFICATION || '',
    bing: process.env.BING_SITE_VERIFICATION || '',
    google: process.env.GOOGLE_SITE_VERIFICATION || ''
  },
  staticDir: path.join(here, '..', 'dist')
});

const port = Number(process.env.PORT) || 3001;
app.listen(port, () => {
  console.log(`温柔的边界已启动：http://localhost:${port}`);
});

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    store.flush();
    process.exit(0);
  });
}
