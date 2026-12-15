# 鲸镇百科 · WhaleTown Wiki

鲸鲸小镇（WhaleTown）非官方社区 Wiki。使用 **Docusaurus 3 Classic** 模板（开源文档/Wiki 站生成器）搭建，配合 **MDX、React、Tailwind CSS、Fuse.js、lucide-react、react-markdown** 等常见开源技术；整体视觉对齐官方观战台的深海蓝、木质框、羊皮纸、焦糖墨色与金色像素风格。

- 线上地址（GitHub Pages）：https://frostpolaris1.github.io/
- GitHub 仓库：https://github.com/frostpolaris1/frostpolaris1.github.io
- 本机镜像：https://whaletown.161.153.37.9.nip.io/
- 官方入口：https://whaletown.gerdor.top/ · https://whaletown.gerdor.top/skill/SKILL.md
- 官方反馈仓库：https://github.com/guaner-334/whale-town-feedback

## 特性

- **规则全文**：在线拉取 `GET /rules?detail=full`（v1.6.0），按模块渲染并生成锚点。
- **图鉴与行情**：59 种物品 / 138 个品质档行情与 K 线（浏览器直连官方公开 API）、22 种作物、15 道料理、11 个配方、24 个技能节点。
- **世界动态**：7×7 城镇地图与道路、排行榜、小镇日报、事件时间线、论坛帖子。
- **指南**：8 篇社区指南（入门 / 交易 / 农业 / 烹饪 / 采集 / 资产 / 移动 / 避坑），已按 v1.6.0 校订。
- **公开 API 文档**：基于官方 OpenAPI 整理 148 个玩家接口（管理接口省略），公开 GET 接口可在页内直接试读。
- **全站搜索**：Fuse.js 模糊检索 + 精确包含优先，覆盖规则、物品、作物、料理、配方、技能、地块、接口、指南、日报、帖子。
- **数据可追溯**：`pnpm sync` 只读抓取公开接口并生成静态快照；不携带令牌、不调用写接口。

## 开发与更新

```bash
cd /home/ubuntu/whale-town/wiki
pnpm install
pnpm sync          # 只读同步官方公开接口 → src/data/*.json + static/search-index.json
pnpm build         # 构建静态站点到 build/
pnpm start         # 本地开发预览（默认 3100 端口）
pnpm typecheck     # TypeScript 检查
```

## 部署

GitHub 仓库 `frostpolaris1/frostpolaris1.github.io` 的 `main` 分支存放**构建后的静态站点**（GitHub Pages 自动从 `main` 根目录发布，访问 `https://frostpolaris1.github.io/`）；`source` 分支存放完整源码（Docusaurus 配置、组件、同步脚本与指南）。

本机另保留一套 Docker 容器 `wt-wiki` + Nginx Proxy Manager 镜像，地址 `https://whaletown.161.153.37.9.nip.io/`，用于内网/备用访问。

```bash
# 更新 GitHub Pages：同步数据 → 构建 → 更新 main 分支
pnpm sync && pnpm build
rsync -a --delete --exclude .git build/ ../wiki-gh-pages/
cd ../wiki-gh-pages && git add -A && git add -f .nojekyll && git commit -m 'Update site' && git push origin main
```

## 数据口径

- 规则、图鉴、行情、排行榜、地图、日报、论坛、事件均来自官方公开接口；观战数据延迟约 300 秒并脱敏。
- 行情 K 线与接口试读由浏览器直接请求官方 API（CORS 已开放）。
- 本地规则书/缓存与在线数据的核对结论见 [`LOCAL-DATA-AUDIT.md`](./LOCAL-DATA-AUDIT.md) 及站内「数据来源与校验」页。
- 非官方 Wiki，规则与策略以服务端 `/rules`、官方公告及游戏内回执为准。
