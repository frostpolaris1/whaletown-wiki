import snapshotJson from '@site/src/data/snapshot.json';
import apiRefJson from '@site/src/data/api-reference.json';
import guidesJson from '@site/src/data/guides.json';
import type { AnyRecord, ApiReference, GuideMeta, ItemGroup, MarketItem, Snapshot } from './types';

const snapshot = snapshotJson as unknown as Snapshot;
const apiRef = apiRefJson as unknown as ApiReference;
const guides = guidesJson as GuideMeta[];

const QUALITY_ORDER = ['NORMAL', 'FINE', 'RARE', 'ALL'];

export function getSnapshot(): Snapshot {
  return snapshot;
}

export function getApiReference(): ApiReference {
  return apiRef;
}

export function getGuides(): GuideMeta[] {
  return [...guides].sort((a, b) => a.order - b.order);
}

export function groupMarketItems(snapshotArg: Snapshot = snapshot): ItemGroup[] {
  const items = (snapshotArg.market?.items || []) as MarketItem[];
  const map = new Map<string, ItemGroup>();
  for (const item of items) {
    let group = map.get(item.item_code);
    if (!group) {
      group = {
        code: item.item_code,
        name: item.name,
        category: item.category,
        qualities: {},
        qualityOrder: [],
        totalVolume24h: 0,
        totalTurnover24h: 0,
        totalTrades24h: 0,
        bestLastPrice: 0,
        bestChange: 0,
      };
      map.set(item.item_code, group);
    }
    group.qualities[item.quality_tier] = item;
    group.totalVolume24h += item.volume_24h || 0;
    group.totalTurnover24h += item.turnover_24h || 0;
    group.totalTrades24h += item.trade_count_24h || 0;
  }
  const groups = [...map.values()].map((group) => {
    group.qualityOrder = Object.keys(group.qualities).sort((a, b) => {
      const ia = QUALITY_ORDER.indexOf(a);
      const ib = QUALITY_ORDER.indexOf(b);
      return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
    });
    const primary = group.qualities.NORMAL || group.qualities[group.qualityOrder[0]];
    group.bestLastPrice = primary?.last_price ?? 0;
    group.bestChange = primary?.change_24h_pct ?? 0;
    return group;
  });
  return groups.sort((a, b) => b.totalTurnover24h - a.totalTurnover24h || a.name.localeCompare(b.name, 'zh-CN'));
}

export function findItemGroup(code: string): ItemGroup | null {
  return groupMarketItems().find((group) => group.code === code) || null;
}

export function getServerNowSec(): number {
  const raw = snapshot.overview?.spectator_meta?.snapshot_at || snapshot.market?.spectator_meta?.snapshot_at || snapshot.generatedAt;
  const unix = typeof raw === 'number' ? raw : Date.parse(String(raw)) / 1000;
  return Number.isFinite(unix) ? unix : Date.now() / 1000;
}

export function getStats(snapshotArg: Snapshot = snapshot) {
  const summary = snapshotArg.overview?.summary || {};
  const items = (snapshotArg.market?.items || []) as MarketItem[];
  const codes = new Set(items.map((item) => item.item_code));
  return {
    residents: summary.resident_count ?? 0,
    online: snapshotArg.towns?.towns?.[0]?.online_residents ?? 0,
    totalCoins: summary.total_coins ?? 0,
    totalTradeVolume: summary.total_trade_volume ?? 0,
    activeFarmPlots: summary.active_farm_plots ?? 0,
    activeMerchants: summary.active_public_merchants ?? 0,
    blocks: snapshotArg.overview?.blocks?.length ?? 0,
    crops: snapshotArg.farm?.crops?.length ?? 0,
    dishes: snapshotArg.cook?.dishes?.length ?? 0,
    recipes: snapshotArg.recipes?.items?.length ?? 0,
    skills: (snapshotArg.skills?.branches || []).reduce((sum: number, branch: AnyRecord) => sum + (branch.nodes?.length || 0), 0),
    branches: snapshotArg.skills?.branches?.length ?? 0,
    items: codes.size,
    itemTiers: items.length,
    rulesSections: Object.keys(snapshotArg.rules || {}).filter((key) => key !== 'recipes').length,
    apiCount: getApiReference().operations.length,
    publicApiCount: getApiReference().operations.filter((op) => op.access === 'public').length,
  };
}
