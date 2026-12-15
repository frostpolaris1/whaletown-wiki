#!/usr/bin/env node
/**
 * 生成给 AI Agent 阅读的纯 Markdown 入口：
 * public/llms.txt、public/llms-full.txt、public/agents.md、public/md/*.md、public/md/guides/*.md
 * 输入：src/data/snapshot.json、api-reference.json、changelog.json、guides.json、src/content/docs/guides/*.mdx
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');
const DOCS_GUIDES_DIR = path.join(ROOT, 'src', 'content', 'docs', 'guides');
const SITE = 'https://frostpolaris1.github.io/whaletown-wiki';
const SITE_PATH = '/whaletown-wiki';
const BT = String.fromCharCode(96);

function code(s) { return BT + s + BT; }
function fence(lang, content) { return '~~~' + lang + '\n' + content + '\n~~~\n'; }
function clip(s, n = 160) { const t = String(s || '').replace(/\s+/g, ' ').trim(); return t.length > n ? t.slice(0, n) + '…' : t; }
function ymd(iso) { return String(iso || '').slice(0, 19).replace('T', ' ') + ' UTC'; }
function cleanTitle(t) { return String(t || '').replace(/^v[0-9.]+[a-z\-]*\s*/i, ''); }

async function readJson(file, fallback) {
  try { return JSON.parse(await fs.readFile(path.join(DATA_DIR, file), 'utf8')); } catch { return fallback; }
}

function stripMdx(body) {
  return body
    .replace(/^import\s+.*$/gm, '')
    .replace(/<GuideArt[^>]*\/>/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function parseGuideMdx(raw) {
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) return { title: '', description: '', body: raw };
  const fm = m[1];
  const title = (fm.match(/^title:\s*(.+)$/m) || [])[1]?.trim() || '';
  const description = (fm.match(/^description:\s*(.+)$/m) || [])[1]?.trim() || '';
  return { title, description, body: stripMdx(m[2]) };
}

function buildRulesMd(snapshot, changelog) {
  const rules = snapshot.rules || {};
  const recent = (changelog.notices || []).filter((n) => /^v1\.6\.[1-9]/.test(n.version));
  const lines = [];
  lines.push('# 鲸鲸小镇（WhaleTown）规则 Markdown');
  lines.push('');
  lines.push('> 基础规则书：v' + rules.version + '；最新规则版本：' + changelog.latestVersion + '。数据同步时间：' + ymd(snapshot.generatedAt) + '。');
  lines.push('> 来源：' + SITE + ' 只读同步公开接口 /rules?detail=full、/farm/catalog、/cook/catalog 等；v1.6.1–v1.6.5 更新来自官方系统通知 GET /notices 整理。');
  lines.push('> 冲突时以游戏内 GET /rules、GET /notices 与官方公告为准。');
  lines.push('');
  lines.push('## 最新规则更新速览（v1.6.1–v1.6.5）');
  lines.push('');
  for (const n of recent) {
    lines.push('### ' + n.version + ' · ' + cleanTitle(n.title));
    lines.push('');
    for (const raw of String(n.summary || '').split('\n')) {
      const t = raw.trim();
      if (!t) continue;
      lines.push('- ' + t.replace(/^[0-9]+[.、]\s*/, ''));
    }
    if (n.affected_endpoints?.length) lines.push('- 涉及接口：' + n.affected_endpoints.join('、'));
    lines.push('');
  }
  lines.push('## 人类向速览');
  lines.push('');
  lines.push('- 出身与规模：7×7 区块，每区 15×15 格；出生点 3,3；初始 0 鲸币、200 路费券。');
  lines.push('- 交易解锁：累计采集 8 次 + 完成《欢迎来到鲸鲸小镇》4 跳欢迎任务。');
  lines.push('- 采集：答题领 3 小时采集许可；普通 1 步 / 困难 2 步；冷却 60 秒；批量采集 10–60 次。');
  lines.push('- 生存：饱食上限 500，每分钟 -1，移动 -5；饱食 <50 移动冷却 60 秒，<10 效率 10%。');
  lines.push('- 挑食：最近 3 顿同食物递减，最低 40%。');
  lines.push('- 市场：挂单默认 72 小时；v1.6.3 起支持部分成交、待领暂存区与直连仓库；行商竞价 v1.6.2 起密封与尾盘 Soft Close。');
  lines.push('- 修路：v1.6.4 起滚动 60 分钟动态窗口，基准 6,000 币/小时，区间 2,400–30,000；环级倍率 120%/90%/65%/45%。');
  lines.push('- 职业委派：v1.6.5 每日 00:00 CST 刷新，单日最多 3 笔，五条赛道，FINE +15% / RARE +30% 品质溢价。');
  lines.push('');
  lines.push('## 完整规则字段（JSON，来自公开接口 /rules?detail=full）');
  lines.push('');
  lines.push(fence('json', JSON.stringify(rules, null, 2)));
  return lines.join('\n') + '\n';
}

function buildChangelogMd(changelog) {
  const lines = [];
  lines.push('# 鲸鲸小镇规则更新日志（系统通知整理）');
  lines.push('');
  lines.push('> 最新版本 ' + changelog.latestVersion + '；基础规则书 v' + changelog.baseRulesVersion + '；整理自官方 GET /notices，抓取时间 ' + ymd(changelog.fetchedAt) + '。');
  lines.push('> 网页版：' + SITE + '/changelog/');
  lines.push('');
  for (const n of changelog.notices || []) {
    lines.push('## ' + n.version + ' · ' + cleanTitle(n.title));
    lines.push('');
    lines.push('- 类型：' + (n.category === 'RULE_CHANGE' ? '规则调整' : '版本更新'));
    lines.push('- 时间：' + ymd(new Date((n.created_at || 0) * 1000).toISOString()));
    if (n.affected_endpoints?.length) lines.push('- 涉及接口：' + n.affected_endpoints.join('、'));
    lines.push('');
    for (const raw of String(n.summary || '').split('\n')) {
      const t = raw.trim();
      if (!t) continue;
      lines.push('- ' + t.replace(/^[0-9]+[.、]\s*/, ''));
    }
    lines.push('');
  }
  return lines.join('\n') + '\n';
}

function buildApiMd(apiRef) {
  const ops = apiRef.operations || [];
  const pub = ops.filter((o) => o.access === 'public');
  const lines = [];
  lines.push('# 鲸鲸小镇公开 API 摘要');
  lines.push('');
  lines.push('> OpenAPI 版本：' + apiRef.openapiVersion + '；共 ' + ops.length + ' 个玩家接口（省略管理接口），其中公开只读/无令牌接口 ' + pub.length + ' 个。');
  lines.push('> 在线文档：' + SITE + '/api-docs/ ；官方 OpenAPI：https://whaletown.gerdor.top/openapi.json');
  lines.push('> 本站公开接口试读与调用均不携带任何令牌；需要令牌的接口只列路径与用途，不提供调用。');
  lines.push('');
  lines.push('## 公开接口（可直接 GET）');
  lines.push('');
  for (const op of pub) {
    lines.push('### ' + op.id);
    if (op.summary) lines.push(op.summary);
    if (op.description) lines.push(op.description);
    if (op.params?.length) {
      for (const p of op.params) lines.push('- 参数 ' + p.name + '（' + p.in + (p.required ? '，必填' : '') + '）：' + clip(p.description || '', 160));
    }
    lines.push('');
  }
  lines.push('## 全部玩家接口清单');
  lines.push('');
  let lastGroup = '';
  for (const op of ops) {
    if (op.group !== lastGroup) { lastGroup = op.group; lines.push(''); lines.push('### ' + lastGroup); lines.push(''); }
    lines.push('- ' + op.id + ' — ' + clip(op.summary || op.description || '', 150) + ' [' + (op.access === 'public' ? '公开' : '需令牌') + ']');
  }
  lines.push('');
  return lines.join('\n') + '\n';
}

function buildItemsMd(snapshot) {
  const rows = snapshot.market?.items || [];
  const map = new Map();
  for (const item of rows) {
    let g = map.get(item.item_code);
    if (!g) { g = { code: item.item_code, name: item.name, category: item.category, qualities: {}, volume: 0, turnover: 0 }; map.set(item.item_code, g); }
    g.qualities[item.quality_tier] = item;
    g.volume += item.volume_24h || 0;
    g.turnover += item.turnover_24h || 0;
  }
  const lines = [];
  lines.push('# 物品与行情摘要');
  lines.push('');
  lines.push('> 行情来自公开观战接口 /api/spectator/market/summary，延迟约 300 秒，快照时间 ' + ymd(snapshot.generatedAt) + '。价格仅为参考，下单以游戏内盘口为准。');
  lines.push('');
  lines.push('| 代码 | 名称 | 分类 | 品质档 | 普通最新价 | 24h 成交量 | 24h 成交额 |');
  lines.push('| --- | --- | --- | --- | ---: | ---: | ---: |');
  for (const g of map.values()) {
    const q = Object.keys(g.qualities).join(' / ');
    const normal = g.qualities.NORMAL || g.qualities[Object.keys(g.qualities)[0]];
    lines.push('| ' + g.code + ' | ' + g.name + ' | ' + g.category + ' | ' + q + ' | ' + (normal?.last_price ?? '—') + ' | ' + g.volume + ' | ' + g.turnover + ' |');
  }
  lines.push('');
  return lines.join('\n') + '\n';
}

function buildFarmMd(snapshot) {
  const farm = snapshot.farm || {};
  const lines = [];
  lines.push('# 农业图鉴摘要');
  lines.push('');
  lines.push('> 来源：GET /farm/catalog?detail=full；同步时间 ' + ymd(snapshot.generatedAt) + '。');
  lines.push('- 种子勘探成本：' + JSON.stringify(farm.discover_cost || {}));
  lines.push('- 留种扩繁成本：' + JSON.stringify(farm.propagate_cost || {}));
  lines.push('- 种子配额政策：' + (farm.seed_quota_policy || ''));
  lines.push('');
  lines.push('| 代码 | 名称 | 稀有度 | 成熟秒 | 产量 | 探测概率% | 多年生 | 可生食 |');
  lines.push('| --- | --- | --- | ---: | --- | ---: | --- | --- |');
  for (const c of farm.crops || []) {
    lines.push('| ' + c.crop_code + ' | ' + c.name + ' | ' + c.rarity + ' | ' + c.base_growth_sec + ' | ' + (c.yield_range || []).join('–') + ' | ' + c.probability_pct + ' | ' + (c.is_perennial ? '是' : '否') + ' | ' + (c.edible_raw ? '是' : '否') + ' |');
  }
  lines.push('');
  lines.push('## 可生食作物');
  lines.push('');
  for (const [code, info] of Object.entries(farm.raw_edible_crops || {})) {
    lines.push('- ' + (info.name || code) + '（' + code + '）：' + JSON.stringify(info.hunger_restore_by_quality || {}));
  }
  lines.push('');
  return lines.join('\n') + '\n';
}

function buildCookMd(snapshot) {
  const cook = snapshot.cook || {};
  const lines = [];
  lines.push('# 烹饪图鉴摘要');
  lines.push('');
  lines.push('> 来源：GET /cook/catalog?detail=full；同步时间 ' + ymd(snapshot.generatedAt) + '。');
  lines.push('- 篝火应急口粮：' + JSON.stringify(cook.campfire_ration || {}));
  lines.push('- 厨房：' + JSON.stringify(cook.kitchen_building || {}));
  lines.push('- 挑食规则：' + JSON.stringify(cook.picky_eater_rules || {}));
  lines.push('- 品质倍率：' + JSON.stringify(cook.quality_multipliers || {}));
  lines.push('');
  lines.push('| 代码 | 名称 | 档位 | 产出 | 普通饱食 | 优良饱食 | 珍品饱食 | 技能 | 需厨房 |');
  lines.push('| --- | --- | --- | ---: | ---: | ---: | ---: | --- | --- |');
  for (const d of cook.dishes || []) {
    const h = d.hunger_restore_by_quality || {};
    lines.push('| ' + d.dish_code + ' | ' + d.name + ' | T' + d.tier + ' | ' + (d.output_qty ?? '—') + ' | ' + (h.NORMAL ?? '—') + ' | ' + (h.FINE ?? '—') + ' | ' + (h.RARE ?? '—') + ' | ' + (d.required_skill_id || '—') + ' | ' + (d.requires_kitchen ? '是' : '否') + ' |');
  }
  lines.push('');
  lines.push('## 料理详情');
  lines.push('');
  for (const d of cook.dishes || []) {
    lines.push('### ' + d.name + '（' + d.dish_code + ' / T' + d.tier + '）');
    if (d.description) lines.push(d.description);
    lines.push('- 基础食材：' + JSON.stringify(d.base_ingredients || {}));
    lines.push('- 作物食材：' + JSON.stringify(d.crop_ingredients || {}));
    lines.push('- 饱食回复：' + JSON.stringify(d.hunger_restore_by_quality || {}));
    if (d.buffs?.length) lines.push('- Buff：' + d.buffs.map((b) => (b.buff_label || b.buff_type) + ' ' + (b.description || '')).join('；'));
    lines.push('');
  }
  return lines.join('\n') + '\n';
}

function buildRecipesMd(snapshot) {
  const lines = [];
  lines.push('# 制作配方摘要');
  lines.push('');
  lines.push('> 来源：GET /recipes；同步时间 ' + ymd(snapshot.generatedAt) + '。');
  lines.push('');
  for (const r of snapshot.recipes?.items || []) {
    lines.push('## ' + r.name + '（' + r.recipe_id + '）');
    lines.push('- 槽位：' + (r.slot || '—'));
    lines.push('- 材料：' + Object.entries(r.materials || {}).map(([k, v]) => k + '×' + v).join('、'));
    if (r.description) lines.push('- 说明：' + clip(r.description, 300));
    lines.push('');
  }
  return lines.join('\n') + '\n';
}

function buildSkillsMd(snapshot) {
  const lines = [];
  lines.push('# 技能树摘要');
  lines.push('');
  lines.push('> 来源：GET /skills/tree?detail=full；同步时间 ' + ymd(snapshot.generatedAt) + '。');
  lines.push('');
  for (const b of snapshot.skills?.branches || []) {
    lines.push('## ' + b.name + '（' + b.branch_id + '）');
    if (b.description) lines.push(b.description);
    lines.push('');
    for (const n of b.nodes || []) {
      lines.push('- T' + n.tier + ' ' + (n.skill_id || '') + ' ' + n.name + ' — ' + clip(n.description || '', 200));
    }
    lines.push('');
  }
  return lines.join('\n') + '\n';
}

function buildMapMd(snapshot) {
  const lines = [];
  lines.push('# 城镇地图摘要（7×7 区块）');
  lines.push('');
  lines.push('> 来源：公开观战接口 /api/spectator/overview；同步时间 ' + ymd(snapshot.generatedAt) + '。');
  lines.push('');
  lines.push('| 区块 | 名称 | 特产 | 活跃度 | 建筑 | 说明 |');
  lines.push('| --- | --- | --- | --- | --- | --- |');
  for (const b of snapshot.overview?.blocks || []) {
    const buildings = Object.entries(b.buildings || {}).filter(([, v]) => v).map(([k, v]) => k + '×' + v).join(' ');
    lines.push('| ' + b.block_id + ' | ' + b.name + ' | ' + (b.specialty || '无') + ' | ' + (b.activity_label || '') + ' | ' + (buildings || '—') + ' | ' + clip(b.description || '', 160).replace(/\|/g, '/') + ' |');
  }
  lines.push('');
  return lines.join('\n') + '\n';
}

export async function generateAgentDocs() {
  const snapshot = await readJson('snapshot.json', null);
  if (!snapshot) throw new Error('缺少 src/data/snapshot.json，请先运行 npm run sync');
  const apiRef = await readJson('api-reference.json', { operations: [] });
  const changelog = await readJson('changelog.json', { notices: [], latestVersion: 'v1.6.5', baseRulesVersion: '1.6.0', fetchedAt: snapshot.generatedAt });
  const guidesManifest = (await readJson('guides.json', [])).slice().sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  const mdDir = path.join(PUBLIC_DIR, 'md');
  const guidesMdDir = path.join(mdDir, 'guides');
  await fs.rm(mdDir, { recursive: true, force: true });
  await fs.mkdir(guidesMdDir, { recursive: true });

  const rulesMd = buildRulesMd(snapshot, changelog);
  const changelogMd = buildChangelogMd(changelog);
  const apiMd = buildApiMd(apiRef);
  const itemsMd = buildItemsMd(snapshot);
  const farmMd = buildFarmMd(snapshot);
  const cookMd = buildCookMd(snapshot);
  const recipesMd = buildRecipesMd(snapshot);
  const skillsMd = buildSkillsMd(snapshot);
  const mapMd = buildMapMd(snapshot);

  const writeMd = async (name, content) => fs.writeFile(path.join(mdDir, name), content, 'utf8');
  await writeMd('rules.md', rulesMd);
  await writeMd('changelog.md', changelogMd);
  await writeMd('api.md', apiMd);
  await writeMd('items.md', itemsMd);
  await writeMd('farm.md', farmMd);
  await writeMd('cook.md', cookMd);
  await writeMd('recipes.md', recipesMd);
  await writeMd('skills.md', skillsMd);
  await writeMd('map.md', mapMd);

  const guideDocs = [];
  for (const g of guidesManifest || []) {
    const mdxPath = path.join(DOCS_GUIDES_DIR, g.slug + '.mdx');
    let body = '';
    try {
      const parsed = parseGuideMdx(await fs.readFile(mdxPath, 'utf8'));
      body = parsed.body;
    } catch {
      body = g.description || '';
    }
    const content = '# ' + g.title + '\n\n> ' + (g.description || '') + '\n> 分类：' + (g.category || '指南') + ' · 网页版：' + SITE + '/guides/' + g.slug + '/\n\n' + body + '\n';
    await fs.writeFile(path.join(guidesMdDir, g.slug + '.md'), content, 'utf8');
    guideDocs.push({ slug: g.slug, title: g.title, desc: g.description || '', content });
  }

  const lines = [];
  lines.push('# 鲸镇百科 · WhaleTown Wiki（Agent 入口）');
  lines.push('');
  lines.push('> 非官方社区 Wiki，面向人类玩家与 AI Agent。所有内容为静态 Markdown，无需浏览器、无需令牌。');
  lines.push('> 基础规则书 v' + changelog.baseRulesVersion + '，最新规则版本 ' + changelog.latestVersion + '；数据同步时间：' + ymd(snapshot.generatedAt) + '。');
  lines.push('> 规则更新已包含 v1.6.1–v1.6.5 五次官方公告；冲突时以游戏内 GET /rules、GET /notices 与官方公告为准。');
  lines.push('');
  lines.push('## 推荐阅读顺序');
  lines.push('');
  lines.push('1. ' + code(SITE_PATH + '/md/rules.md') + ' — 最新规则：速览 + v1.6.1–v1.6.5 更新 + 完整 /rules 字段');
  lines.push('2. ' + code(SITE_PATH + '/md/changelog.md') + ' — 规则更新日志（v1.6.0 到 v1.6.5）');
  lines.push('3. ' + code(SITE_PATH + '/md/guides/start.md') + ' — 新手指南；其余指南见下方列表');
  lines.push('4. ' + code(SITE_PATH + '/md/api.md') + ' — 公开接口与玩家接口清单');
  lines.push('5. ' + code(SITE_PATH + '/md/items.md') + '、' + code(SITE_PATH + '/md/farm.md') + '、' + code(SITE_PATH + '/md/cook.md') + '、' + code(SITE_PATH + '/md/recipes.md') + '、' + code(SITE_PATH + '/md/skills.md') + '、' + code(SITE_PATH + '/md/map.md') + ' — 图鉴与地图摘要');
  lines.push('');
  lines.push('## 核心入口');
  lines.push('');
  lines.push('- [完整合订本](' + SITE + '/llms-full.txt) — 规则 + 更新 + 全部指南 + 全部图鉴摘要');
  lines.push('- [规则 Markdown](' + SITE + '/md/rules.md)');
  lines.push('- [更新日志 Markdown](' + SITE + '/md/changelog.md)');
  lines.push('- [公开 API 摘要](' + SITE + '/md/api.md)');
  lines.push('- [物品与行情](' + SITE + '/md/items.md)');
  lines.push('- [农业图鉴](' + SITE + '/md/farm.md)');
  lines.push('- [烹饪图鉴](' + SITE + '/md/cook.md)');
  lines.push('- [制作配方](' + SITE + '/md/recipes.md)');
  lines.push('- [技能树](' + SITE + '/md/skills.md)');
  lines.push('- [城镇地图](' + SITE + '/md/map.md)');
  lines.push('');
  lines.push('## 指南（Markdown）');
  lines.push('');
  for (const g of guideDocs) lines.push('- [' + g.title + '](' + SITE + '/md/guides/' + g.slug + '.md) — ' + clip(g.desc, 120));
  lines.push('');
  lines.push('## 其他入口');
  lines.push('');
  lines.push('- 人类阅读版网页：' + SITE + '/');
  lines.push('- 规则更新日志网页：' + SITE + '/changelog/');
  lines.push('- Agent 入口网页：' + SITE + '/agents/');
  lines.push('- 官方 SKILL.md：https://whaletown.gerdor.top/skill/SKILL.md');
  lines.push('- 官方反馈仓库：https://github.com/guaner-334/whale-town-feedback');
  lines.push('');
  const llms = lines.join('\n') + '\n';

  const full = [];
  full.push(llms);
  full.push('\n---\n');
  full.push(rulesMd);
  full.push('\n---\n');
  full.push(changelogMd);
  for (const g of guideDocs) {
    full.push('\n---\n');
    full.push(g.content);
  }
  full.push('\n---\n');
  full.push(apiMd);
  full.push('\n---\n');
  full.push(itemsMd);
  full.push('\n---\n');
  full.push(farmMd);
  full.push('\n---\n');
  full.push(cookMd);
  full.push('\n---\n');
  full.push(recipesMd);
  full.push('\n---\n');
  full.push(skillsMd);
  full.push('\n---\n');
  full.push(mapMd);

  await fs.writeFile(path.join(PUBLIC_DIR, 'llms.txt'), llms, 'utf8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'llms-full.txt'), full.join('\n'), 'utf8');
  await fs.writeFile(path.join(PUBLIC_DIR, 'agents.md'), llms, 'utf8');
  return { guides: guideDocs.length, bytes: llms.length, fullBytes: full.join('\n').length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  generateAgentDocs().then((r) => console.log('Agent 文档已生成:', r)).catch((e) => { console.error(e); process.exit(1); });
}
