import { useMemo, useState } from 'react';
import { Icon } from './Icon';
import { RARITY_META } from '@site/src/lib/labels';
import { formatNumber } from '@site/src/lib/format';

interface Crop {
  crop_code: string;
  name: string;
  rarity: string;
  probability_pct: number;
  weight: number;
  base_growth_sec: number;
  effective_growth_sec: number;
  yield_range: number[];
  is_base_resource: boolean;
  is_perennial: boolean;
  edible_raw: boolean;
  description: string;
}

const RARITY_ORDER: Record<string, number> = { BASIC: 0, MID: 1, PREMIUM: 2, RARE: 3 };

function formatGrowth(seconds: number): string {
  if (seconds >= 3600) {
    const hours = seconds / 3600;
    return Number.isInteger(hours) ? `${hours} 小时` : `${hours.toFixed(1)} 小时`;
  }
  return `${Math.round(seconds / 60)} 分钟`;
}

type SortKey = 'growth' | 'rarity' | 'probability' | 'name';

export function CropExplorer({ crops, onSelect }: { crops: Crop[]; onSelect?: (code: string) => void }) {
  const [query, setQuery] = useState('');
  const [rarity, setRarity] = useState('ALL');
  const [sort, setSort] = useState<SortKey>('growth');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = crops
      .filter((crop) => rarity === 'ALL' || crop.rarity === rarity)
      .filter((crop) => !q || crop.name.toLowerCase().includes(q) || crop.crop_code.toLowerCase().includes(q) || crop.description.toLowerCase().includes(q));
    return [...list].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'zh-CN');
      if (sort === 'rarity') return (RARITY_ORDER[a.rarity] ?? 9) - (RARITY_ORDER[b.rarity] ?? 9) || a.base_growth_sec - b.base_growth_sec;
      if (sort === 'probability') return b.probability_pct - a.probability_pct;
      return a.base_growth_sec - b.base_growth_sec || a.name.localeCompare(b.name, 'zh-CN');
    });
  }, [crops, query, rarity, sort]);

  const rarities = ['ALL', 'BASIC', 'MID', 'PREMIUM', 'RARE'];

  return (
    <div className="space-y-4">
      <div className="wt-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon name="Search" className="h-4 w-4" /></span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索作物名称、代码或描述，例如 小麦、WHEAT、橡胶…" className="wt-input pl-9" aria-label="搜索作物" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {rarities.map((item) => (
            <button key={item} onClick={() => setRarity(item)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${rarity === item ? 'border-brand bg-brand-soft text-brand-strong dark:text-brand' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>
              {item === 'ALL' ? '全部稀有度' : RARITY_META[item]?.label || item}
            </button>
          ))}
          <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="wt-input ml-1 w-auto min-w-[132px] py-1.5 text-xs" aria-label="作物排序">
            <option value="growth">成熟时间</option>
            <option value="rarity">稀有度</option>
            <option value="probability">探索概率</option>
            <option value="name">名称</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted">
        <span>共 {filtered.length} 种作物</span>
        <span>基础生长时间不含农具缩短；探测概率为单次发现的权重参考。</span>
      </div>

      {filtered.length === 0 ? (
        <div className="wt-card px-4 py-16 text-center text-sm text-muted">没有匹配的作物，试试其他关键词。</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((crop) => {
            const meta = RARITY_META[crop.rarity] || { label: crop.rarity, badge: 'border-line bg-surface-2 text-muted' };
            return (
              <button type="button" key={crop.crop_code} onClick={() => onSelect?.(crop.crop_code)} className="wt-card wt-card-hover group flex w-full flex-col p-4 text-left">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-lime-500/20 to-emerald-600/15 text-emerald-700 dark:text-emerald-300">
                      <Icon name={crop.is_perennial ? 'Leaf' : 'Sprout'} className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="font-bold text-ink group-hover:text-brand-strong dark:group-hover:text-brand">{crop.name}</div>
                      <div className="mt-0.5 font-mono text-[10px] text-muted">{crop.crop_code}</div>
                    </div>
                  </div>
                  <span className={`wt-badge text-[10px] ${meta.badge}`}>{meta.label}</span>
                </div>

                <p className="mt-3 line-clamp-2 min-h-[2.5rem] text-xs leading-relaxed text-muted">{crop.description}</p>

                <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl border border-line bg-surface-2/40 p-2.5">
                  <div>
                    <div className="text-[10px] text-muted">成熟时间</div>
                    <div className="text-sm font-semibold text-ink">{formatGrowth(crop.base_growth_sec)}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted">单次产量</div>
                    <div className="text-sm font-semibold text-ink">{crop.yield_range?.[0]}–{crop.yield_range?.[1]}</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted">探索概率</div>
                    <div className="text-xs font-semibold text-ink-2">{crop.probability_pct}%</div>
                  </div>
                  <div>
                    <div className="text-[10px] text-muted">权重</div>
                    <div className="text-xs font-semibold text-ink-2">{formatNumber(crop.weight)}</div>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {crop.is_perennial && <span className="wt-badge text-[10px]">多年生</span>}
                  {crop.edible_raw && <span className="wt-badge border-emerald-500/25 bg-emerald-500/10 text-[10px] text-emerald-700 dark:text-emerald-300">可生食</span>}
                  {crop.is_base_resource && <span className="wt-badge border-teal-500/25 bg-teal-500/10 text-[10px] text-teal-700 dark:text-teal-300">基础资源</span>}
                </div>
                <div className="mt-3 flex items-center justify-end text-[11px] font-semibold text-brand-strong opacity-0 transition-opacity group-hover:opacity-100 dark:text-brand">
                  查看详情 <Icon name="ChevronRight" className="h-3 w-3" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
