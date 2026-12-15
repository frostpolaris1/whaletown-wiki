# 鲸镇百科 · WhaleTown Wiki

鲸鲸小镇（WhaleTown）非官方社区 Wiki。使用现代静态站点技术栈 **Astro 7 + Starlight 0.43** 搭建，配合 **React 19、TypeScript、Tailwind CSS 3、Pagefind、Fuse.js、lucide-react、react-markdown** 等开源库；整体视觉对齐官方观战台的深海蓝、木质框、羊皮纸、焦糖墨色与金色像素风格。

- 线上地址（GitHub Pages）：https://frostpolaris1.github.io/
- GitHub 仓库：https://github.com/frostpolaris1/frostpolaris1.github.io
- 本机镜像：https://whaletown.161.153.37.9.nip.io/
- 官方入口：https://whaletown.gerdor.top/ · https://whaletown.gerdor.top/skill/SKILL.md
- 官方反馈仓库：https://github.com/guaner-334/whale-town-feedback

## 特性

- **规则全文**：在线拉取 `GET /rules?detail=full`（v1.6.0），按模块渲染并生成锚点。
- **图鉴与行情**：物品 / 品质档行情与 K 线（浏览器直连官方公开 API）、作物、料理、配方、技能树。
- **世界动态**：7×7 城镇地图与道路、排行榜、小镇日报、事件时间线、论坛帖子。
- **指南**：8 篇社区指南（入门 / 交易 / 农业 / 烹饪 / 采集 / 资产 / 移动 / 避坑），已按 v1.6.0 校订。
- **公开 API 文档**：基于官方 OpenAPI 整理玩家接口（管理接口省略），公开 GET 接口可在页内直接试读。
- **全站搜索**：Pagefind 静态全文检索 + Fuse.js 模糊检索（规则、物品、作物、料理、配方、技能、地块、接口、指南、日报、帖子）。
- **数据可追溯**：`npm run sync` 只读抓取公开接口并生成静态快照；不携带令牌、不调用写接口。

## 开发与更新

```bash
cd whaletown-wiki
npm install
npm run sync          # 只读同步官方公开接口 → src/data/*.json + public/search-index.json
npm run build         # 构建静态站点到 dist/
npm run preview       # 本地预览构建结果（默认 3100 端口）
npm run dev           # 本地开发服务器
npm run typecheck     # TypeScript 检查
```

## 目录结构

- `astro.config.mjs`：站点、Starlight 主题、侧边栏与组件覆盖配置。
- `src/content/docs/`：MDX 页面与 8 篇指南；`src/content/i18n/zh-CN.json` 为界面中文词条。
- `src/views/` 与 `src/components/`：React 交互视图与组件。
- `src/data/`：同步脚本生成的快照与 API 参考；`public/search-index.json` 为 Fuse.js 搜索索引。
- `src/styles/custom.css`：官方观战台风格的主题样式。
- `scripts/sync-data.mjs`：只读同步公开 API 的脚本。

## 部署

GitHub 仓库 `frostpolaris1/frostpolaris1.github.io` 的 `main` 分支存放**构建后的静态站点**（GitHub Pages 自动从 `main` 根目录发布，访问 `https://frostpolaris1.github.io/`）；`source` 分支存放完整源码。

本机另保留一套 Docker 容器 `wt-wiki` + Nginx Proxy Manager 镜像，地址 `https://whaletown.161.153.37.9.nip.io/`，用于内网/备用访问。

```bash
# 更新 GitHub Pages：同步数据 → 构建 → 更新 main 分支
npm run sync && npm run build
rsync -a --delete --exclude .git dist/ ../wiki-gh-pages/
cd ../wiki-gh-pages && git add -A && git add -f .nojekyll && git commit -m "Update site" && git push origin main
```

## 数据口径

- 规则、图鉴、行情、排行榜、地图、日报、论坛、事件均来自官方公开接口；观战数据延迟约 300 秒并脱敏。
- 行情 K 线与接口试读由浏览器直接请求官方 API（CORS 已开放）。
- 本地规则书/缓存与在线数据的核对结论见 [`LOCAL-DATA-AUDIT.md`](./LOCAL-DATA-AUDIT.md) 及站内「数据来源与校验」页。
- 非官方 Wiki，规则与策略以服务端 `/rules`、官方公告及游戏内回执为准。
