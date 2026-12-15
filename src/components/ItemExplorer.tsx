import { useEffect, useMemo, useState } from 'react';
import Link from '@site/src/components/Link';
import type { ItemGroup } from '@site/src/lib/types';
import { getSnapshot } from '@site/src/lib/data';
import { changeColorClass, categoryLabel, formatCompact, formatPct, formatPrice, qualityLabel } from '@site/src/lib/format';
import { CATEGORY_META, QUALITY_META } from '@site/src/lib/labels';
import { Sparkline } from './Sparkline';
import { Icon } from './Icon';
import { ItemDetailClient } from './ItemDetailClient';

const CATEGORIES = ['RESOURCE', 'MATERIAL', 'CROP', 'DISH', 'EQUIPMENT', 'EXPEDITION'] as const;
const QUALITIES = ['NORMAL', 'FINE', 'RARE'] as const;

type SortKey = 'turnover' | 'volume' | 'change-desc' | 'change-asc' | 'price-desc' | 'name';

export function ItemExplorer({ groups }: { groups: ItemGroup[] }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [quality, setQuality] = useState<string>('ALL');
  const [sort, setSort] = useState<SortKey>('turnover');
  const [selectedCode, setSelectedCode] = useState<string | null>(null);
  const snapshot = getSnapshot();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const code = new URLSearchParams(window.location.search).get('item');
    if (code && groups.some((group) => group.code === code)) setSelectedCode(code);
  }, [groups]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = groups
      .filter((group) => category === 'ALL' || group.category === category)
      .filter((group) => quality === 'ALL' || Boolean(group.qualities[quality]))
      .filter((group) => !q || group.code.toLowerCase().includes(q) || group.name.toLowerCase().includes(q))
      .map((group) => {
        const item = quality !== 'ALL' ? group.qualities[quality] : group.qualities.NORMAL || group.qualities[group.qualityOrder[0]];
        const vwap = item && item.volume_24h > 0 ? item.turnover_24h / item.volume_24h : null;
        return { group, item, vwap };
      })
      .filter((row) => row.item);
    list.sort((a, b) => {
      if (sort === 'name') return a.group.name.localeCompare(b.group.name, 'zh-CN');
      if (sort === 'change-desc') return (b.item.change_24h_pct || 0) - (a.item.change_24h_pct || 0);
      if (sort === 'change-asc') return (a.item.change_24h_pct || 0) - (b.item.change_24h_pct || 0);
      if (sort === 'price-desc') return (b.item.last_price || 0) - (a.item.last_price || 0);
      if (sort === 'volume') return (b.item.volume_24h || 0) - (a.item.volume_24h || 0);
      return (b.item.turnover_24h || 0) - (a.item.turnover_24h || 0);
    });
    return list;
  }, [groups, query, category, quality, sort]);

  const selectedGroup = selectedCode ? groups.find((group) => group.code === selectedCode) || null : null;
  const crop = selectedGroup ? (snapshot.farm?.crops || []).find((item: any) => item.crop_code === selectedGroup.code) : null;
  const dish = selectedGroup ? (snapshot.cook?.dishes || []).find((item: any) => item.dish_code === selectedGroup.code) : null;
  const recipe = selectedGroup ? (snapshot.recipes?.items || []).find((item: any) => item.recipe_id === selectedGroup.code) : null;
  const tierCount = rows.reduce((sum, row) => sum + Object.keys(row.group.qualities).length, 0);
  const reset = () => { setQuery(''); setCategory('ALL'); setQuality('ALL'); setSort('turnover'); };

  return (
    <div className="space-y-4">
      <div className="wt-card space-y-3 p-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon name="Search" className="h-4 w-4" /></span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索物品名称或代码，例如 ORE、麦饼、FIELD_BREAD…" className="wt-input pl-9" aria-label="搜索物品" />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="item-sort" className="whitespace-nowrap text-xs text-muted">排序</label>
            <select id="item-sort" value={sort} onChange={(event) => setSort(event.target.value as SortKey)} className="wt-input w-auto min-w-[138px] py-2">
              <option value="turnover">24h 成交额</option>
              <option value="volume">24h 成交量</option>
              <option value="change-desc">24h 涨幅从高到低</option>
              <option value="change-asc">24h 跌幅从高到低</option>
              <option value="price-desc">最新价从高到低</option>
              <option value="name">名称拼音</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-muted">分类</span>
          <button onClick={() => setCategory('ALL')} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${category === 'ALL' ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>全部</button>
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${category === cat ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>
              {CATEGORY_META[cat]?.label || cat}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-muted">品质</span>
          <button onClick={() => setQuality('ALL')} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${quality === 'ALL' ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>全部品质</button>
          {QUALITIES.map((q) => (
            <button key={q} onClick={() => setQuality(q)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${quality === q ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>
              {qualityLabel(q)}
            </button>
          ))}
          <span className="ml-auto text-[11px] text-muted">显示 {rows.length} 种 / {tierCount} 个品质档</span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="wt-card flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
          <div className="text-sm font-medium text-ink">没有匹配的物品</div>
          <p className="text-xs text-muted">试试更换关键词、分类或品质筛选。</p>
          <button onClick={reset} className="wt-btn wt-btn-secondary text-xs">重置全部筛选</button>
        </div>
      ) : (
        <div className="wt-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-line bg-surface-2/40 text-left text-[11px] text-muted">
                  <th className="px-5 py-3 font-medium">物品</th>
                  <th className="px-3 py-3 text-right font-medium">最新价 / VWAP</th>
                  <th className="px-3 py-3 text-right font-medium">24h 涨跌</th>
                  <th className="px-3 py-3 text-right font-medium">24h 成交量</th>
                  <th className="px-3 py-3 text-right font-medium">24h 成交额</th>
                  <th className="px-3 py-3 text-right font-medium">走势</th>
                  <th className="px-4 py-3 text-right font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {rows.map(({ group, item, vwap }) => {
                  const tier = item!.quality_tier;
                  return (
                    <tr key={`${group.code}-${tier}`} className="group border-b border-line/70 last:border-0 hover:bg-surface-2/45">
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <span className={`h-8 w-1 rounded-full ${group.category === 'RESOURCE' ? 'bg-teal-500' : group.category === 'CROP' ? 'bg-lime-500' : group.category === 'DISH' ? 'bg-orange-500' : group.category === 'EQUIPMENT' ? 'bg-sky-500' : 'bg-violet-500'}`} />
                          <div className="min-w-0">
                            <button onClick={() => setSelectedCode(group.code)} className="text-left font-semibold text-ink transition-colors group-hover:text-brand-strong">{group.name}</button>
                            <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[10px] text-muted">
                              <span className="font-mono">{group.code}</span>
                              <span>·</span>
                              <span>{CATEGORY_META[group.category]?.label || group.category}</span>
                              <span className={`rounded border px-1 py-px text-[9px] font-semibold ${QUALITY_META[tier]?.badge || ''}`}>{qualityLabel(tier)}</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3.5 text-right">
                        <div className="font-semibold tabular-nums text-ink">{formatPrice(item!.last_price)}</div>
                        <div className="text-[10px] tabular-nums text-muted">VWAP {vwap !== null ? formatPrice(vwap) : '—'}</div>
                      </td>
                      <td className={`px-3 py-3.5 text-right text-xs font-semibold tabular-nums ${changeColorClass(item!.change_24h_pct)}`}>{formatPct(item!.change_24h_pct)}</td>
                      <td className="px-3 py-3.5 text-right">
                        <div className="text-xs font-medium tabular-nums text-ink-2">{formatCompact(item!.volume_24h)}</div>
                        <div className="text-[10px] tabular-nums text-muted">{formatCompact(item!.trade_count_24h)} 笔</div>
                      </td>
                      <td className="px-3 py-3.5 text-right text-xs tabular-nums text-ink-2">{formatCompact(item!.turnover_24h)}</td>
                      <td className="px-3 py-3.5 text-right"><span className="inline-flex justify-end"><Sparkline values={item!.sparkline} width={96} height={28} /></span></td>
                      <td className="px-4 py-3.5 text-right">
                        <button onClick={() => setSelectedCode(group.code)} className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-brand-soft hover:text-brand" aria-label={`查看 ${group.name} 详情`}>
                          <Icon name="ChevronRight" className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedGroup && (
        <div className="fixed inset-0 z-[300] flex items-start justify-center overflow-y-auto bg-black/55 p-3 pt-8 backdrop-blur-sm" onClick={() => setSelectedCode(null)} role="dialog" aria-modal="true" aria-label={`${selectedGroup.name} 详情`}>
          <div className="wt-card relative w-full max-w-4xl p-4 sm:p-6" onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-line pb-4">
              <div className="flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon name="Package" className="h-5 w-5" /></span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-ink">{selectedGroup.name}</h2>
                    <span className="font-mono text-[11px] text-muted">{selectedGroup.code}</span>
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${CATEGORY_META[selectedGroup.category]?.badge || ''}`}>{categoryLabel(selectedGroup.category)}</span>
                  </div>
                  <div className="mt-1 flex flex-wrap gap-2 text-[11px] text-muted">
                    <span>24h 总成交额 {formatCompact(selectedGroup.totalTurnover24h)}</span>
                    <span>·</span>
                    <span>品质档 {selectedGroup.qualityOrder.length} 个</span>
                  </div>
                </div>
              </div>
              <button onClick={() => setSelectedCode(null)} className="wt-btn wt-btn-secondary px-3 py-1.5 text-xs" aria-label="关闭详情">关闭</button>
            </div>
            <ItemDetailClient group={selectedGroup} />
            {(crop || dish || recipe) && (
              <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-dashed border-line pt-4">
                {crop && <Link href={`/farm?crop=${encodeURIComponent(crop.crop_code)}`} className="wt-btn wt-btn-secondary text-xs"><Icon name="Sprout" className="h-3.5 w-3.5" /> 作物图鉴</Link>}
                {dish && <Link href={`/cook?dish=${encodeURIComponent(dish.dish_code)}`} className="wt-btn wt-btn-secondary text-xs"><Icon name="Utensils" className="h-3.5 w-3.5" /> 料理图鉴</Link>}
                {recipe && <Link href={`/recipes#recipe-${encodeURIComponent(recipe.recipe_id)}`} className="wt-btn wt-btn-secondary text-xs"><Icon name="Wrench" className="h-3.5 w-3.5" /> 制作配方</Link>}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
