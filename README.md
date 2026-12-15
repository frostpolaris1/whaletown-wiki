# 鲸镇百科 · WhaleTown Wiki

鲸鲸小镇（WhaleTown）非官方社区 Wiki。使用现代静态站点技术栈 **Astro 7 + Starlight 0.43** 搭建，配合 **React 19、TypeScript、Tailwind CSS 3、Pagefind、Fuse.js、lucide-react、react-markdown** 等开源库；视觉采用与游戏本体一致的像素观景台风格：深海蓝海面、木框/羊皮纸面板、像素按钮与程序化生成的像素图标、作物、料理和小镇插画。

- 线上地址（GitHub Pages）：https://frostpolaris1.github.io/whaletown-wiki/
- GitHub 仓库：https://github.com/frostpolaris1/whaletown-wiki
- 本机镜像：https://whaletown.161.153.37.9.nip.io/whaletown-wiki/（根路径会 302/跳转到此路径）
- 官方入口：https://whaletown.gerdor.top/ · https://whaletown.gerdor.top/skill/SKILL.md
- 官方反馈仓库：https://github.com/guaner-334/whale-town-feedback

## 特性

- **规则与更新**：基础规则书 `GET /rules?detail=full`（v1.6.0）+ 官方 `GET /notices` 的 v1.6.1–v1.6.5 五次更新；人类向规则速览 + 可折叠完整字段 + 更新日志时间线。
- **给 AI Agent 的 Markdown 入口**：`/whaletown-wiki/llms.txt`、`/whaletown-wiki/llms-full.txt`、`/whaletown-wiki/agents.md`、`/whaletown-wiki/md/rules.md`、`/whaletown-wiki/md/changelog.md`、`/whaletown-wiki/md/guides/*.md` 及图鉴/接口摘要，随 `npm run sync` 自动生成。
- **图鉴与行情**：物品卡片（像素图标 + 价格 + 迷你走势）、22 种作物的像素作物图鉴、15 道料理的像素料理图鉴、配方、技能树；物品详情支持 K 线（浏览器直连官方公开 API）。
- **世界动态**：7×7 城镇地图与道路、排行榜、小镇日报、事件时间线、论坛帖子。
- **攻略优先的内容结构**：农业、烹饪、制作、技能、市场、地图、排行榜、日报、事件、论坛、规则等百科页均先给一篇面向玩家的长文玩法指南，再放交互数据/图鉴，最后附 API 字段与接口速查。
- **指南**：15 篇社区指南（更新速览 / 入门 / 采集 / 农业 / 烹饪 / 制作 / 技能 / 交易 / 行商 / 资产 / 移动 / 社交 / 艺术时尚 / 远洋副本 / 避坑），每篇有像素 banner 插图，并附相关接口与字段表，已按 v1.6.0 基础规则 + v1.6.1–v1.6.5 更新校订；同步生成对应的 Agent Markdown。
- **公开 API 文档**：基于官方 OpenAPI 整理玩家接口（管理接口省略），公开 GET 接口可在页内直接试读。
- **全站搜索**：Pagefind 静态全文检索 + Fuse.js 模糊检索（规则、物品、作物、料理、配方、技能、地块、接口、指南、日报、帖子）。
- **数据可追溯**：`npm run sync` 只读抓取公开接口并生成静态快照；不携带令牌、不调用写接口。

## 开发与更新

```bash
cd whaletown-wiki
npm install
npm run sync          # 只读同步公开接口 → src/data/*.json + public/search-index.json + public/llms*.txt + public/md/*
npm run agent-docs    # 单独重新生成 Agent Markdown（sync 会自动调用）
npm run pixel-assets  # 重新生成像素图标/边框/作物/料理/小镇插画（scripts/gen-pixel-assets.mjs）
npm run build         # 构建静态站点到 dist/
npm run preview       # 本地预览构建结果（默认 3100 端口）
npm run dev           # 本地开发服务器
npm run typecheck     # TypeScript 检查
```

## 目录结构

- `astro.config.mjs`：站点、Starlight 主题、侧边栏与组件覆盖配置。
- `src/content/docs/`：MDX 页面与 15 篇指南；`src/content/i18n/zh-CN.json` 为界面中文词条。
- `src/content/articles/`：各玩法页的「文章优先」Markdown（正文 + API 字段分区），由 `GameplayArticle` 组件渲染。
- `src/views/` 与 `src/components/`：React 交互视图与组件。
- `src/data/`：同步脚本生成的快照与 API 参考；`public/search-index.json` 为 Fuse.js 搜索索引。
- `src/styles/custom.css`：官方观战台风格的主题样式。
- `scripts/sync-data.mjs`：只读同步公开 API 的脚本；`scripts/gen-agent-docs.mjs`：生成 llms.txt / md/*.md；`scripts/gen-pixel-assets.mjs`：程序化生成像素素材。
- `src/data/changelog.json`：官方系统通知整理（v1.6.0–v1.6.5 等 17 条）。
- `public/pixel/`：生成的像素图标、木框/纸框、作物、料理和小镇地图插画。

## 部署

GitHub 仓库 `frostpolaris1/whaletown-wiki` 的 `main` 分支存放**构建后的静态站点**（GitHub Pages 从 `main` 根目录发布，站点 `base` 为 `/whaletown-wiki/`，访问 `https://frostpolaris1.github.io/whaletown-wiki/`）；`source` 分支存放完整源码。

本机另保留一套 Docker 容器 `wt-wiki` + Nginx Proxy Manager 镜像，构建产物同步到 `build/whaletown-wiki/`、根路径放跳转页，地址 `https://whaletown.161.153.37.9.nip.io/whaletown-wiki/`，用于内网/备用访问。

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
