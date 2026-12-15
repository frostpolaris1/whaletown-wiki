import type { AnyRecord } from './types';
import { formatNumber } from './format';

const CODE_NAMES: Record<string, string> = {
  ORE: '矿石',
  WOOD: '木材',
  SALT: '晶盐',
  FRUIT: '水果',
  RUBBER: '橡胶',
};

function itemName(code: string | undefined): string {
  if (!code) return '物品';
  return CODE_NAMES[code] || code;
}

export function summarizeEvent(event: AnyRecord): string {
  const p = event?.payload || {};
  if (typeof p.message === 'string' && p.message.trim()) return p.message.trim();
  switch (event?.event_type) {
    case 'road_repair':
      return `${p.nickname || '居民'} 修缮道路 ${p.road || ''}，路费 ${p.old_toll ?? '?'} → ${p.new_toll ?? '?'}${p.subsidy_coins ? `，获补贴 ${formatNumber(p.subsidy_coins)}` : ''}`;
    case 'farm_discover':
      return `${p.nickname || '居民'} 发现新种子：${p.crop_name || itemName(p.crop_code)}（${p.quality_tier || '?'} · 批次 ${p.batch_tag || '?'}）`;
    case 'merchant_completed':
      return `${p.nickname || '居民'} 完成行商 ${p.merchant_name || '订单'}：${itemName(p.item_code)} ×${formatNumber(p.quantity)}，成交价 ${formatNumber(p.winning_price)}`;
    case 'merchant_public':
      return `${p.merchant_name || '行商'} 在区块 (${p.block_id || '?'}) 招标收购 ${itemName(p.item_code)} ×${formatNumber(p.quantity)}`;
    case 'merchant_defaulted':
      return `${p.nickname || '居民'} 行商订单违约：${itemName(p.item_code)} ×${formatNumber(p.quantity)}`;
    case 'skill_unlocked':
      return `${p.nickname || '居民'} 解锁技能 ${p.skill_name || p.skill_id || ''}`;
    case 'build':
      return `${p.nickname || '居民'} 在区块 (${p.block_id || '?'}) 建造 ${p.building_type || p.building || '建筑'}`;
    case 'art_create':
      return `${p.nickname || '居民'} 创作艺术品《${p.artwork_title || p.title || '未命名'}》`;
    case 'fashion_design':
      return `${p.nickname || '居民'} 设计服饰《${p.outfit_name || '未命名'}》`;
    case 'system':
      return p.title || p.text || '系统公告';
    default:
      return `${event?.event_type || '事件'} @ ${event?.block_id || '—'}`;
  }
}
