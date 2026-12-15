const numberFormatters = new Map<string, Intl.NumberFormat>();

function getFormatter(digits: number, minDigits = 0): Intl.NumberFormat {
  const key = `${minDigits}:${digits}`;
  let formatter = numberFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat('zh-CN', {
      minimumFractionDigits: minDigits,
      maximumFractionDigits: digits,
    });
    numberFormatters.set(key, formatter);
  }
  return formatter;
}

export function parseUnix(input: number | string | null | undefined): number | null {
  if (input === null || input === undefined || input === '') return null;
  if (typeof input === 'number') {
    if (!Number.isFinite(input) || input <= 0) return null;
    return input > 1e12 ? input / 1000 : input;
  }
  const ms = Date.parse(input);
  return Number.isNaN(ms) ? null : ms / 1000;
}

export function formatNumber(value: number | null | undefined, digits = 0): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return getFormatter(digits).format(Number(value));
}

export function formatCompact(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const abs = Math.abs(n);
  if (abs >= 1e8) return `${trimZero(n / 1e8, 2)} 亿`;
  if (abs >= 1e4) return `${trimZero(n / 1e4, abs >= 1e6 ? 1 : 2)} 万`;
  return formatNumber(n, abs < 10 && abs % 1 !== 0 ? 2 : 0);
}

function trimZero(value: number, digits: number): string {
  return getFormatter(digits).format(value).replace(/\.0+$/, '');
}

export function formatPrice(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const abs = Math.abs(n);
  if (abs >= 1000) return getFormatter(abs >= 10000 ? 0 : 0).format(n);
  if (abs >= 100) return trimZero(n, 1);
  if (abs >= 1) return trimZero(n, 2);
  return trimZero(n, 3);
}

export function formatPct(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  const n = Number(value);
  const sign = n > 0 ? '+' : '';
  return `${sign}${n.toFixed(1)}%`;
}

export function formatRatioPct(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return '—';
  return `${(Number(value) * 100).toFixed(1)}%`;
}

function dateParts(input: number | string | null | undefined): Intl.DateTimeFormatPart[] | null {
  const unix = parseUnix(input);
  if (unix === null) return null;
  const formatter = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  return formatter.formatToParts(unix * 1000);
}

function partsMap(parts: Intl.DateTimeFormatPart[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const part of parts) map[part.type] = part.value;
  return map;
}

export function formatDateTime(input: number | string | null | undefined): string {
  const parts = dateParts(input);
  if (!parts) return '—';
  const p = partsMap(parts);
  return `${p.year}-${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

export function formatShortDate(input: number | string | null | undefined): string {
  const parts = dateParts(input);
  if (!parts) return '—';
  const p = partsMap(parts);
  return `${p.month}-${p.day} ${p.hour}:${p.minute}`;
}

export function formatDateOnly(input: number | string | null | undefined): string {
  const parts = dateParts(input);
  if (!parts) return '—';
  const p = partsMap(parts);
  return `${p.year}-${p.month}-${p.day}`;
}

export function formatTimeOnly(input: number | string | null | undefined): string {
  const parts = dateParts(input);
  if (!parts) return '—';
  const p = partsMap(parts);
  return `${p.hour}:${p.minute}`;
}

export function formatAgo(input: number | string | null | undefined, nowSec: number = Date.now() / 1000): string {
  const unix = parseUnix(input);
  if (unix === null) return '—';
  const diff = Math.floor(nowSec - unix);
  if (diff < 60) return '刚刚';
  if (diff < 3600) return `${Math.floor(diff / 60)} 分钟前`;
  if (diff < 86400) return `${Math.floor(diff / 3600)} 小时前`;
  if (diff < 86400 * 7) return `${Math.floor(diff / 86400)} 天前`;
  return formatShortDate(unix);
}

export function formatDuration(seconds: number | null | undefined, style: 'short' | 'long' = 'short'): string {
  if (seconds === null || seconds === undefined || !Number.isFinite(Number(seconds))) return '—';
  const s = Math.max(0, Math.round(Number(seconds)));
  if (s < 60) return `${s} 秒`;
  const minutes = Math.floor(s / 60);
  if (s < 3600) return `${minutes} 分钟`;
  const hours = Math.floor(minutes / 60);
  const remMin = minutes % 60;
  if (s < 86400) {
    if (style === 'short') return remMin ? `${hours} 小时 ${remMin} 分` : `${hours} 小时`;
    return remMin ? `${hours} 小时 ${remMin} 分钟` : `${hours} 小时`;
  }
  const days = Math.floor(hours / 24);
  const remHours = hours % 24;
  return remHours ? `${days} 天 ${remHours} 小时` : `${days} 天`;
}

export function qualityLabel(tier: string | null | undefined): string {
  if (!tier) return '—';
  if (tier === 'NORMAL') return '普通';
  if (tier === 'FINE') return '优良';
  if (tier === 'RARE') return '珍品';
  if (tier === 'ALL') return '全部品质';
  return tier;
}

export function categoryLabel(category: string | null | undefined): string {
  switch (category) {
    case 'RESOURCE':
      return '基础资源';
    case 'MATERIAL':
      return '材料';
    case 'CROP':
      return '作物';
    case 'DISH':
      return '料理';
    case 'EQUIPMENT':
      return '装备';
    case 'EXPEDITION':
      return '远洋物品';
    default:
      return category || '其他';
  }
}

export function slotLabel(slot: string | null | undefined): string {
  switch (slot) {
    case 'backpack':
      return '背包';
    case 'vehicle':
      return '载具';
    case 'farm_tool':
      return '农具';
    case 'cookware':
      return '厨具';
    case 'gear':
      return '装备';
    default:
      return slot || '其他';
  }
}

export function eventTypeLabel(type: string | null | undefined): string {
  switch (type) {
    case 'road_repair':
      return '道路修缮';
    case 'build':
      return '建筑落成';
    case 'farm_discover':
      return '发现新种';
    case 'skill_unlocked':
      return '技能解锁';
    case 'art_create':
      return '艺术品创作';
    case 'fashion_design':
      return '服饰设计';
    case 'merchant_public':
      return '行商招标';
    case 'merchant_completed':
      return '行商成交';
    case 'merchant_defaulted':
      return '行商违约';
    case 'system':
      return '系统公告';
    default:
      return type || '事件';
  }
}

export function formatBytes(bytes: number | null | undefined): string {
  if (bytes === null || bytes === undefined) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

export function changeColorClass(value: number | null | undefined): string {
  if (value === null || value === undefined || Number.isNaN(Number(value)) || Number(value) === 0) return 'text-muted';
  return Number(value) > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400';
}
