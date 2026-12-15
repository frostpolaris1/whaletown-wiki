import { useMemo, useState } from 'react';
import { Icon } from './Icon';
import { QUALITY_META } from '@site/src/lib/labels';
import { formatDuration, formatNumber, qualityLabel } from '@site/src/lib/format';

interface Dish {
  dish_code: string;
  name: string;
  tier: number;
  required_skill_id?: string;
  requires_kitchen?: boolean;
  requires_unlock?: boolean;
  required_cookware_tier?: number;
  clears_picky_eater?: boolean;
  base_ingredients?: Record<string, number>;
  crop_ingredients?: Record<string, number>;
  output_qty?: number;
  hunger_restore_by_quality?: Record<string, number>;
  buffs?: { buff_type?: string; buff_label?: string; description?: string; duration_sec_by_quality?: Record<string, number>; value?: number }[];
  description?: string;
}

const TIER_STYLES: Record<number, string> = {
  1: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  2: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  3: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
};

function IngredientChips({ base = {}, crops = {}, names }: { base?: Record<string, number>; crops?: Record<string, number>; names: Record<string, string> }) {
  const entries = [...Object.entries(base), ...Object.entries(crops)];
  return (
    <div className="flex flex-wrap gap-1.5">
      {entries.map(([code, qty]) => (
        <span key={code} className="wt-badge border-line bg-surface-2 text-[10px] text-ink-2">
          {names[code] || code} <span className="font-semibold text-ink">×{qty}</span>
        </span>
      ))}
      {entries.length === 0 && <span className="text-[11px] text-muted">无食材</span>}
    </div>
  );
}

type SortKey = 'tier' | 'hunger' | 'name';

export function CookExplorer({ dishes, ingredientNames, onSelect }: { dishes: Dish[]; ingredientNames: Record<string, string>; onSelect?: (code: string) => void }) {
  const [query, setQuery] = useState('');
  const [tier, setTier] = useState<string>('ALL');
  const [sort, setSort] = useState<SortKey>('tier');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = dishes
      .filter((dish) => tier === 'ALL' || String(dish.tier) === tier)
      .filter((dish) => !q || dish.name.toLowerCase().includes(q) || dish.dish_code.toLowerCase().includes(q) || (dish.description || '').toLowerCase().includes(q));
    return [...list].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name, 'zh-CN');
      if (sort === 'hunger') return (b.hunger_restore_by_quality?.NORMAL || 0) - (a.hunger_restore_by_quality?.NORMAL || 0);
      return a.tier - b.tier || (b.hunger_restore_by_quality?.NORMAL || 0) - (a.hunger_restore_by_quality?.NORMAL || 0);
    });
  }, [dishes, query, tier, sort]);

  return (
    <div className="space-y-4">
      <div className="wt-card flex flex-col gap-3 p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon name="Search" className="h-4 w-4" /></span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索料理名称、代码或描述，例如 麦饼、FIELD_BREAD、便当…" className="wt-input pl-9" aria-label="搜索料理" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          {['ALL', '1', '2', '3'].map((item) => (
            <button key={item} onClick={() => setTier(item)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${tier === item ? 'border-brand bg-brand-soft text-brand-strong dark:text-brand' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>
              {item === 'ALL' ? '全部档位' : `T${item}`}
            </button>
          ))}
          <select value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="wt-input ml-1 w-auto min-w-[124px] py-1.5 text-xs" aria-label="料理排序">
            <option value="tier">按档位</option>
            <option value="hunger">按饱食回复</option>
            <option value="name">按名称</option>
          </select>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted">
        <span>共 {filtered.length} 道料理</span>
        <span>饱食回复为 NORMAL / FINE / RARE 三档基础值；Buff 时长随品质提升。</span>
      </div>

      {filtered.length === 0 ? (
        <div className="wt-card px-4 py-16 text-center text-sm text-muted">没有匹配的料理，试试其他关键词。</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {filtered.map((dish) => {
            const hunger = dish.hunger_restore_by_quality || {};
            return (
              <button type="button" key={dish.dish_code} onClick={() => onSelect?.(dish.dish_code)} className="wt-card wt-card-hover group flex w-full flex-col p-5 text-left">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/15 text-orange-700 dark:text-orange-300">
                      <Icon name="Utensils" className="h-5 w-5" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-ink group-hover:text-brand-strong dark:group-hover:text-brand">{dish.name}</h3>
                        <span className={`wt-badge text-[10px] ${TIER_STYLES[dish.tier] || ''}`}>T{dish.tier}</span>
                        {dish.requires_kitchen && <span className="wt-badge text-[10px]">需厨房</span>}
                        {dish.requires_unlock && <span className="wt-badge border-violet-500/25 bg-violet-500/10 text-[10px] text-violet-700 dark:text-violet-300">需解锁</span>}
                      </div>
                      <div className="mt-0.5 font-mono text-[10px] text-muted">{dish.dish_code}</div>
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="text-[10px] text-muted">每锅产出</div>
                    <div className="text-sm font-bold text-ink">{dish.output_qty ?? 2} 份</div>
                  </div>
                </div>

                <p className="mt-3 text-xs leading-relaxed text-muted">{dish.description}</p>

                <div className="mt-3">
                  <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">食材</div>
                  <IngredientChips base={dish.base_ingredients} crops={dish.crop_ingredients} names={ingredientNames} />
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                  <span className="text-[10px] text-muted">饱食回复</span>
                  {['NORMAL', 'FINE', 'RARE'].map((tierKey) => (
                    <span key={tierKey} className="inline-flex items-center gap-1 text-[11px] text-ink-2">
                      <span className={`rounded border px-1 py-px text-[9px] font-semibold ${QUALITY_META[tierKey]?.badge || ''}`}>{qualityLabel(tierKey)}</span>
                      <b className="tabular-nums text-ink">{hunger[tierKey] ?? '—'}</b>
                    </span>
                  ))}
                </div>

                {(dish.buffs || []).length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {(dish.buffs || []).map((buff: any, index: number) => (
                      <span key={index} className="wt-badge border-brand/20 bg-brand-soft/70 text-[10px] text-brand-strong dark:text-brand">
                        {buff.buff_label || buff.buff_type} · {buff.description || formatDuration(buff.duration_sec_by_quality?.NORMAL)}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-4 flex items-center justify-between border-t border-line pt-3 text-[11px] text-muted">
                  <span>{dish.required_skill_id ? `技能：${dish.required_skill_id}` : '无技能要求'}{dish.required_cookware_tier ? ` · 厨具 T${dish.required_cookware_tier}+` : ''}</span>
                  <span className="inline-flex items-center gap-1 font-semibold text-brand-strong dark:text-brand">详情 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
