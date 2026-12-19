# 上公网 & 让任意设备搜索软件搜到《温柔的边界》指南

目前网站已完成全部搜索引擎收录所需的技术准备（干净 URL、服务端每页独立标题/描述/结构化数据、`/robots.txt`、`/sitemap.xml`、移动端适配与站长验证钩子）。要让任何手机/电脑在百度、必应、谷歌、夸克、Safari 里都能搜到，只需完成以下两步：

## 第一步：部署到公网（免费 HTTPS，参考视频里的 GitHub + Render）

1. 在 GitHub 新建一个公开仓库（如 `wenrou-bianjie`），把本项目目录推送上去：
   ```powershell
   git init
   git add .
   git commit -m "Initial release of 温柔的边界"
   git branch -M main
   git remote add origin https://github.com/<你的用户名>/wenrou-bianjie.git
   git push -u origin main
   ```
2. 打开 https://render.com 并用 GitHub 登录 → 点击 **New + → Blueprint**（或 Web Service）→ 选中 `wenrou-bianjie` 仓库。
   - 仓库已内置 `render.yaml`，会自动执行 `npm install && npm run build` 并用 `npm start` 启动前后端。
3. 部署成功后你会得到一个公网 HTTPS 地址（例如 `https://wenrou-bianjie.onrender.com`；如果你有自己的域名，可在 Render → Settings → Custom Domains 绑定）。
4. 在 Render 的 **Environment** 中填入 `PUBLIC_URL = https://wenrou-bianjie.onrender.com`（或你的自定义域名），这样 `/sitemap.xml` 和规范链接会自动指向正式域名。

## 第二步：提交给搜索引擎收录

上线后，访问 `https://<你的域名>/sitemap.xml` 和 `https://<你的域名>/robots.txt` 确认能正常打开，然后把站点提交到以下平台（填完站长验证码后，把验证码填到 Render 环境变量即可，**无需改代码**）：

1. **必应 Bing（最快，通常 1–3 天收录，同时覆盖 Edge / 夸克部分结果 / DuckDuckGo）**
   - 打开 https://www.bing.com/webmasters → 添加网站 → 选择 HTML Meta 标签验证 → 复制 `content="..."` 里的验证码 → 填入 Render 环境变量 `BING_SITE_VERIFICATION` → 保存重启后点击验证，再提交 `https://<你的域名>/sitemap.xml`。
2. **Google Search Console（覆盖谷歌、海外及 Safari 默认搜索）**
   - 打开 https://search.google.com/search-console → 添加网址前缀 → HTML 标记验证 → 验证码填入 Render 环境变量 `GOOGLE_SITE_VERIFICATION` → 验证后提交 `sitemap.xml`。
3. **百度搜索资源平台（覆盖百度 App / 手机浏览器百度搜索）**
   - 打开 https://ziyuan.baidu.com → 用户中心 → 站点管理 → 添加网站 → HTML 标签验证 → 验证码填入 Render 环境变量 `BAIDU_SITE_VERIFICATION` → 验证后在「普通收录 → sitemap」提交 `https://<你的域名>/sitemap.xml`。
   - *说明*：百度对免费二级子域名（如 `.onrender.com`）抓取较慢，如果希望百度稳定、快速搜到，建议后续配一个独立域名（如 `.cn` / `.com`）并配合国内云服务备案。
