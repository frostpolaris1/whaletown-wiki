#!/usr/bin/env node
/**
 * 鲸镇百科数据同步脚本
 * 只读取 WhaleTown 公开接口，不携带任何账号令牌，不调用任何写接口。
 * 输出：data/snapshot.json、data/api-reference.json、public/search-index.json
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generateAgentDocs } from './gen-agent-docs.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DATA_DIR = path.join(ROOT, 'src', 'data');
const PUBLIC_DIR = path.join(ROOT, 'public');
const CONTENT_DIR = path.join(ROOT, 'src', 'data');
const API_BASE = process.env.WT_API_BASE || 'https://whaletown.gerdor.top';
const UA = 'WhaleTownWikiSync/1.0 (read-only community wiki)';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function fetchJson(pathname, { retries = 1, timeout = 35000 } = {}) {
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      const res = await fetch(API_BASE + pathname, {
        headers: { 'User-Agent': UA, Accept: 'application/json' },
        signal: AbortSignal.timeout(timeout),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
      return await res.json();
    } catch (error) {
      lastError = error;
      if (attempt < retries) await sleep(800);
    }
  }
  throw lastError;
}

const ENDPOINTS = [
  ['health', '/api/health'],
  ['rules', '/rules?detail=full'],
  ['farm', '/farm/catalog?detail=full'],
  ['cook', '/cook/catalog?detail=full'],
  ['recipes', '/recipes'],
  ['skills', '/skills/tree?detail=full'],
  ['openapi', '/openapi.json'],
  ['towns', '/api/spectator/towns'],
  ['overview', '/api/spectator/overview?town_id=A'],
  ['leaderboards', '/api/spectator/leaderboards?town_id=A'],
  ['market', '/api/spectator/market/summary?town_id=A&source=ALL'],
  ['events', '/api/spectator/events?town_id=A&limit=60'],
  ['forum', '/api/spectator/forum?limit=30'],
  ['newspaper', '/api/spectator/newspaper?town_id=A'],
];

const RULES_LABELS = {
  version: '版本',
  town_grid_dim: '城镇网格',
  block_grid_dim: '区块网格',
  grids_per_block: '每区块地块数',
  spawn_block: '出生区块',
  starting_coins: '初始鲸币',
  starting_travel_credit: '初始路费券',
  gather_mode: '采集模式',
  gather_cooldown_sec: '采集冷却',
  gather_yields: '采集产量',
  gather_rules: '采集规则',
  hunger_rules: '饥饿与饱食',
  sleep_rules: '离线休眠',
  system_notices: '系统公告',
  query_standard: '查询规范',
  onboarding_scaling: '新镇扩容',
  trade_unlock_rules: '交易解锁',
  social_inbox: '社交与收件箱',
  ugc_safety: 'UGC 安全',
  idempotency_and_ledger: '幂等与账本',
  trade_post_rules: '自助挂单亭',
  grid_access_rules: '地块授权',
  transfer_and_inventory_safety: '转赠与背包安全',
  forum: '论坛',
  agriculture: '农业',
  cooking: '烹饪',
  skills: '技能',
  art_and_landmarks: '艺术与地标',
  fashion: '服饰',
  npc_merchants: 'NPC 行商',
  civic_micro_orders: '市政微收单',
  arena_league: '竞技场联赛',
  spectator_observatory: '观战接口',
  travel_credit_exchange: '路费券兑换',
  grid_purchase_cost: '购地价格',
  land_reclamation_and_tax: '开地与土地税',
  road_repair_tiers: '修路档位',
  road_wear_probabilities: '道路磨损',
  road_repair_subsidy: '修路补贴',
  gear_maintenance: '装备耐久与维修',
  buildings: '建筑',
  warehouse_upgrade: '仓库升级',
  expedition: '远洋副本',
  recipes: '制作配方',
};

const PUBLIC_OPERATIONS = new Set([
  'GET /api/health',
  'GET /rules',
  'GET /recipes',
  'GET /farm/catalog',
  'GET /cook/catalog',
  'GET /skills/tree',
  'GET /api/spectator/towns',
  'GET /api/spectator/overview',
  'GET /api/spectator/leaderboards',
  'GET /api/spectator/events',
  'GET /api/spectator/forum',
  'GET /api/spectator/newspaper',
  'GET /api/spectator/market/summary',
  'GET /api/spectator/market/kline',
  'GET /api/spectator/arena/league',
]);

function apiGroup(method, pathname) {
  if (pathname.startsWith('/api/spectator')) return '观战公开接口';
  if (pathname.startsWith('/api/viewer')) return '只读面板';
  if (pathname.startsWith('/api/health')) return '基础信息';
  if (pathname === '/rules' || pathname === '/recipes') return '基础信息';
  if (pathname.startsWith('/auth')) return '认证与准入';
  if (pathname === '/trade/unlock') return '认证与准入';
  if (pathname.startsWith('/gather')) return '采集';
  if (pathname.startsWith('/subusers')) return '随从';
  if (pathname.startsWith('/trade-post')) return '挂单交易';
  if (pathname.startsWith('/warehouse')) return '仓库';
  if (pathname.startsWith('/grid')) return '地块与土地';
  if (pathname.startsWith('/farm')) return '农业';
  if (pathname.startsWith('/cook') || pathname === '/eat') return '烹饪与进食';
  if (pathname.startsWith('/skills')) return '技能';
  if (pathname.startsWith('/merchant')) return '行商';
  if (pathname.startsWith('/craft') || pathname.startsWith('/dismantle') || pathname.startsWith('/items') || pathname.startsWith('/wreck')) return '制作与装备';
  if (pathname.startsWith('/move') || pathname.startsWith('/road') || pathname.startsWith('/travel-credit')) return '移动与道路';
  if (pathname.startsWith('/forum')) return '论坛';
  if (pathname.startsWith('/art') || pathname.startsWith('/landmarks') || pathname.startsWith('/fashion')) return '艺术与服饰';
  if (pathname.startsWith('/arena') || pathname.startsWith('/expedition')) return '竞技与远洋';
  if (pathname.startsWith('/civic')) return '市政微收';
  if (pathname.startsWith('/me') || pathname.startsWith('/block') || pathname.startsWith('/dm') || pathname.startsWith('/inbox') || pathname.startsWith('/npc') || pathname.startsWith('/transfer') || pathname.startsWith('/notices') || pathname.startsWith('/inventory')) return '居民与社交';
  return '其他';
}

function buildApiReference(openapi) {
  const resolveRef = (ref) => {
    if (!ref || !ref.startsWith('#/')) return null;
    return ref.slice(2).split('/').map((s) => s.replace(/~1/g, '/').replace(/~0/g, '~')).reduce((acc, key) => acc?.[key], openapi);
  };
  const summarizeSchema = (schema, depth = 0, refStack = []) => {
    if (!schema || typeof schema !== 'object') return null;
    if (schema.$ref) {
      if (refStack.includes(schema.$ref) || depth > 5) return { type: 'object', note: '嵌套结构' };
      const target = resolveRef(schema.$ref);
      return target ? summarizeSchema(target, depth + 1, [...refStack, schema.$ref]) : { type: 'object' };
    }
    if (schema.anyOf || schema.oneOf) {
      const variants = (schema.anyOf || schema.oneOf).map((item) => summarizeSchema(item, depth + 1, refStack)).filter(Boolean);
      return { anyOf: variants };
    }
    if (schema.type === 'object' || schema.properties) {
      if (depth > 4) return { type: 'object', note: '嵌套对象' };
      const props = {};
      for (const [key, value] of Object.entries(schema.properties || {})) {
        props[key] = summarizeSchema(value, depth + 1, refStack);
      }
      return {
        type: 'object',
        required: schema.required || [],
        properties: props,
        ...(schema.description ? { description: String(schema.description).slice(0, 240) } : {}),
      };
    }
    if (schema.type === 'array') {
      return {
        type: 'array',
        items: summarizeSchema(schema.items, depth + 1, refStack),
        ...(schema.description ? { description: String(schema.description).slice(0, 240) } : {}),
      };
    }
    return {
      type: schema.type || (schema.enum ? 'enum' : 'any'),
      ...(schema.enum ? { enum: schema.enum } : {}),
      ...(schema.format ? { format: schema.format } : {}),
      ...(schema.default !== undefined ? { default: schema.default } : {}),
      ...(schema.minimum !== undefined ? { minimum: schema.minimum } : {}),
      ...(schema.maximum !== undefined ? { maximum: schema.maximum } : {}),
      ...(schema.description ? { description: String(schema.description).slice(0, 240) } : {}),
    };
  };

  const operations = [];
  for (const [pathname, pathItem] of Object.entries(openapi.paths || {})) {
    if (pathname.startsWith('/api/admin/')) continue;
    if (pathname === '/api/spectator/newspaper/generate') continue;
    if (['/', '/classic', '/gallery.html'].includes(pathname)) continue;
    const pathParams = pathItem.parameters || [];
    for (const method of ['get', 'post', 'put', 'patch', 'delete']) {
      const op = pathItem[method];
      if (!op) continue;
      if ((op.tags || []).map((t) => String(t).toLowerCase()).includes('admin')) continue;
      const params = [...pathParams, ...(op.parameters || [])].map((p) => ({
        name: p.name,
        in: p.in,
        required: Boolean(p.required),
        description: String(p.description || '').slice(0, 300),
        schema: summarizeSchema(p.schema || p.content?.['application/json']?.schema),
      }));
      const auth = params.some((p) => p.name?.toLowerCase() === 'authorization');
      const key = `${method.toUpperCase()} ${pathname}`;
      const requestBody = op.requestBody?.content?.['application/json']
        ? {
            required: Boolean(op.requestBody.required),
            schema: summarizeSchema(op.requestBody.content['application/json'].schema),
          }
        : null;
      const responses = Object.entries(op.responses || {}).map(([status, r]) => ({ status, description: String(r.description || '').slice(0, 240) }));
      const okResp = op.responses?.['200'] || op.responses?.['201'];
      const okSchema = okResp?.content?.['application/json']?.schema ? summarizeSchema(okResp.content['application/json'].schema) : null;
      operations.push({
        id: key,
        method: method.toUpperCase(),
        path: pathname,
        summary: op.summary || '',
        description: String(op.description || '').slice(0, 1200),
        tags: op.tags || [],
        group: apiGroup(method.toUpperCase(), pathname),
        access: PUBLIC_OPERATIONS.has(key) || (!auth && (method === 'get' || pathname.startsWith('/auth/'))) ? 'public' : 'token',
        auth,
        params,
        requestBody,
        responses,
        responseSchema: okSchema,
      });
    }
  }
  const order = ['基础信息', '观战公开接口', '认证与准入', '采集', '农业', '烹饪与进食', '制作与装备', '挂单交易', '仓库', '地块与土地', '移动与道路', '技能', '行商', '居民与社交', '随从', '论坛', '艺术与服饰', '竞技与远洋', '市政微收', '只读面板', '其他'];
  operations.sort((a, b) => {
    const ga = order.indexOf(a.group);
    const gb = order.indexOf(b.group);
    if (ga !== gb) return (ga === -1 ? 99 : ga) - (gb === -1 ? 99 : gb);
    return a.path.localeCompare(b.path) || a.method.localeCompare(b.method);
  });
  return { generatedAt: new Date().toISOString(), openapiVersion: openapi.info?.version || null, totalPaths: Object.keys(openapi.paths || {}).length, operations };
}

function clip(text, max = 180) {
  const clean = String(text || '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}

async function readGuidesManifest() {
  try {
    return JSON.parse(await fs.readFile(path.join(CONTENT_DIR, 'guides.json'), 'utf8'));
  } catch {
    return [];
  }
}

function buildSearchIndex(snapshot, apiRef, guides) {
  const index = [];
  const push = (entry) => index.push({ id: entry.id, type: entry.type, title: entry.title, subtitle: entry.subtitle || '', description: clip(entry.description || '', 220), keywords: entry.keywords || '', url: entry.url });

  for (const [key, value] of Object.entries(snapshot.rules || {})) {
    if (['agriculture', 'cooking', 'skills', 'recipes'].includes(key)) continue;
    const label = RULES_LABELS[key] || key;
    const desc = value && typeof value === 'object' && !Array.isArray(value) ? (value.summary || value.description || '') : '';
    const keysText = value && typeof value === 'object' ? Object.keys(value).slice(0, 16).join(' ') : '';
    push({ id: `rule-${key}`, type: '规则', title: label, subtitle: key, description: desc || `${label} 相关规则：${keysText}`, keywords: `${key} ${keysText} ${label}`, url: `/rules#section-${key}` });
  }

  const categories = { RESOURCE: '基础资源', MATERIAL: '材料', CROP: '作物', DISH: '料理', EQUIPMENT: '装备', EXPEDITION: '远洋物品' };
  const itemMap = new Map();
  for (const item of snapshot.market?.items || []) {
    const prev = itemMap.get(item.item_code) || { code: item.item_code, name: item.name, category: item.category, qualities: new Set(), volume: 0 };
    prev.qualities.add(item.quality_tier);
    prev.volume += item.volume_24h || 0;
    itemMap.set(item.item_code, prev);
  }
  for (const item of itemMap.values()) {
    push({ id: `item-${item.code}`, type: '物品', title: item.name, subtitle: `${item.code} · ${categories[item.category] || item.category}`, description: `可交易品质：${[...item.qualities].join(' / ')}；24h 成交量 ${item.volume}`, keywords: `${item.code} ${item.name} ${item.category} ${categories[item.category] || ''}`, url: `/items?item=${encodeURIComponent(item.code)}` });
  }

  for (const crop of snapshot.farm?.crops || []) {
    push({ id: `crop-${crop.crop_code}`, type: '作物', title: crop.name, subtitle: `${crop.crop_code} · ${crop.rarity}`, description: `${clip(crop.description, 120)} 成熟 ${crop.base_growth_sec}s，产量 ${crop.yield_range?.[0]}–${crop.yield_range?.[1]}`, keywords: `${crop.crop_code} ${crop.name} ${crop.rarity} 作物 种子`, url: `/farm?crop=${encodeURIComponent(crop.crop_code)}` });
  }

  for (const dish of snapshot.cook?.dishes || []) {
    const ingredients = [...Object.keys(dish.base_ingredients || {}), ...Object.keys(dish.crop_ingredients || {})].join(' ');
    push({ id: `dish-${dish.dish_code}`, type: '料理', title: dish.name, subtitle: `${dish.dish_code} · T${dish.tier}`, description: `${clip(dish.description, 130)} 食材：${ingredients}`, keywords: `${dish.dish_code} ${dish.name} T${dish.tier} 料理 烹饪 ${ingredients}`, url: `/cook?dish=${encodeURIComponent(dish.dish_code)}` });
  }

  for (const recipe of snapshot.recipes?.items || []) {
    push({ id: `recipe-${recipe.recipe_id}`, type: '配方', title: recipe.name, subtitle: `${recipe.recipe_id} · ${recipe.slot}`, description: `材料：${Object.entries(recipe.materials || {}).map(([k, v]) => `${k}×${v}`).join('、')}`, keywords: `${recipe.recipe_id} ${recipe.name} ${recipe.slot} 制作 配方`, url: `/recipes#recipe-${encodeURIComponent(recipe.recipe_id)}` });
  }

  for (const branch of snapshot.skills?.branches || []) {
    push({ id: `skill-branch-${branch.branch_id}`, type: '技能', title: branch.name, subtitle: `${branch.nodes?.length || 0} 个技能节点`, description: clip(branch.description, 140), keywords: `${branch.branch_id} ${branch.name} 技能`, url: `/skills#branch-${branch.branch_id}` });
    for (const node of branch.nodes || []) {
      push({ id: `skill-${node.skill_id}`, type: '技能', title: node.name, subtitle: `${branch.name} · 第 ${node.tier} 阶`, description: clip(node.description, 140), keywords: `${node.skill_id} ${node.name} ${branch.name} 技能`, url: `/skills#skill-${encodeURIComponent(node.skill_id)}` });
    }
  }

  for (const block of snapshot.overview?.blocks || []) {
    push({ id: `block-${block.block_id}`, type: '地块', title: `${block.name} (${block.block_id})`, subtitle: `特产：${block.specialty || '无'} · ${block.activity_label || ''}`, description: clip(block.description, 150), keywords: `${block.block_id} ${block.name} ${block.specialty || ''} 地图 区块`, url: `/map?block=${encodeURIComponent(block.block_id)}` });
  }

  for (const op of apiRef.operations || []) {
    const summaryText = `${op.method} ${op.path} ${op.summary} ${op.description}`;
    push({ id: `api-${op.id}`, type: '接口', title: `${op.method} ${op.path}`, subtitle: `${op.group} · ${op.access === 'public' ? '公开' : '需令牌'}`, description: clip(op.summary || op.description, 160), keywords: `${summaryText} ${(op.tags || []).join(' ')}`, url: `/api-docs?endpoint=${encodeURIComponent(op.id)}` });
  }

  for (const guide of guides || []) {
    push({ id: `guide-${guide.slug}`, type: '指南', title: guide.title, subtitle: guide.category || '指南', description: guide.description, keywords: `${guide.keywords || ''} ${guide.title} 指南`, url: `/guides/${guide.slug}` });
  }

  for (const issue of snapshot.newspaper?.issues || []) {
    push({ id: `newspaper-${issue.issue_id}`, type: '日报', title: `第 ${issue.issue_number} 期 · ${issue.headline}`, subtitle: '鲸鲸小镇日报', description: clip(issue.headline, 160), keywords: `日报 第${issue.issue_number}期 ${issue.headline}`, url: `/newspaper?issue=${issue.issue_id}` });
  }

  for (const post of snapshot.forum?.posts || []) {
    push({ id: `forum-${post.post_id}`, type: '帖子', title: post.title, subtitle: `${post.author_nickname} · ${(post.tags || []).join(' / ')}`, description: clip(post.content, 140), keywords: `${post.title} ${(post.tags || []).join(' ')} ${post.author_nickname}`, url: `/forum?post=${encodeURIComponent(post.post_id)}` });
  }

  return { generatedAt: new Date().toISOString(), count: index.length, entries: index };
}

async function main() {
  const start = Date.now();
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(PUBLIC_DIR, { recursive: true });
  let previous = null;
  try {
    previous = JSON.parse(await fs.readFile(path.join(DATA_DIR, 'snapshot.json'), 'utf8'));
  } catch {}

  const snapshot = { generatedAt: new Date().toISOString(), apiBase: API_BASE, syncWarnings: [] };
  for (const [key, pathname] of ENDPOINTS) {
    try {
      snapshot[key] = await fetchJson(pathname);
      process.stdout.write(`  ok  ${key.padEnd(14)} ${pathname}\n`);
    } catch (error) {
      if (previous?.[key]) {
        snapshot[key] = previous[key];
        snapshot.syncWarnings.push(`${key}: 实时抓取失败，沿用上次快照（${error.message}）`);
        process.stdout.write(`  warn ${key.padEnd(14)} 沿用快照: ${error.message}\n`);
      } else {
        throw new Error(`抓取 ${pathname} 失败且没有可回退快照: ${error.message}`);
      }
    }
    await sleep(180);
  }
  snapshot.version = snapshot.rules?.version || snapshot.health?.version || 'unknown';
  snapshot.durationMs = Date.now() - start;

  const apiRef = buildApiReference(snapshot.openapi);
  const guides = await readGuidesManifest();
  const searchIndex = buildSearchIndex(snapshot, apiRef, guides);

  await fs.writeFile(path.join(DATA_DIR, 'snapshot.json.tmp'), JSON.stringify(snapshot));
  await fs.rename(path.join(DATA_DIR, 'snapshot.json.tmp'), path.join(DATA_DIR, 'snapshot.json'));
  await fs.writeFile(path.join(DATA_DIR, 'api-reference.json.tmp'), JSON.stringify(apiRef));
  await fs.rename(path.join(DATA_DIR, 'api-reference.json.tmp'), path.join(DATA_DIR, 'api-reference.json'));
  await fs.writeFile(path.join(PUBLIC_DIR, 'search-index.json.tmp'), JSON.stringify(searchIndex));
  await fs.rename(path.join(PUBLIC_DIR, 'search-index.json.tmp'), path.join(PUBLIC_DIR, 'search-index.json'));
  const agentDocs = await generateAgentDocs();

  console.log(`\n同步完成: v${snapshot.version}, ${apiRef.operations.length} 个玩家接口, 搜索索引 ${searchIndex.count} 条, Agent 文档 ${agentDocs.guides} 篇指南 / llms-full ${(agentDocs.fullBytes / 1024).toFixed(0)}KB, 耗时 ${(snapshot.durationMs / 1000).toFixed(1)}s`);
  if (snapshot.syncWarnings.length) console.log('警告:', snapshot.syncWarnings.join('; '));
}

main().catch((error) => {
  console.error('同步失败:', error);
  process.exit(1);
});
