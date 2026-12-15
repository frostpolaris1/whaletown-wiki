import { withBase } from '../lib/base';
import { useEffect, useMemo, useState } from 'react';
import Link from './Link';
import type { ItemGroup } from '../lib/types';
import { getSnapshot } from '../lib/data';
import { changeColorClass, categoryLabel, formatCompact, formatPct, formatPrice, qualityLabel } from '../lib/format';
import { CATEGORY_META, QUALITY_META } from '../lib/labels';
import { Sparkline } from './Sparkline';
import { Icon } from './Icon';
import { ItemDetailClient } from './ItemDetailClient';

const CATEGORIES = ['RESOURCE', 'MATERIAL', 'CROP', 'DISH', 'EQUIPMENT', 'EXPEDITION'] as const;
const QUALITIES = ['NORMAL', 'FINE', 'RARE'] as const;
type SortKey = 'turnover' | 'volume' | 'change-desc' | 'change-asc' | 'price-desc' | 'name';

function artFor(group: ItemGroup, crops: any[], dishes: any[]): string {
  const res: Record<string, string> = { ORE: 'ore', WOOD: 'wood', SALT: 'salt', FRUIT: 'fruit', RUBBER: 'rubber' };
  if (res[group.code]) return withBase('/pixel/' + res[group.code] + '.png');
  if (crops.some((c) => c.crop_code === group.code)) return withBase('/pixel/crop-' + group.code + '.png');
  if (dishes.some((d) => d.dish_code === group.code)) return withBase('/pixel/dish-' + group.code + '.png');
  const cat: Record<string, string> = { RESOURCE: 'ore', MATERIAL: 'rubber', CROP: 'sprout', DISH: 'pot', EQUIPMENT: 'backpack', EXPEDITION: 'whale' };
  return withBase('/pixel/' + (cat[group.category] || 'crate') + '.png');
}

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
  const crops = snapshot.farm?.crops || [];
  const dishes = snapshot.cook?.dishes || [];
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
          <button onClick={() => setCategory('ALL')} className={'filter-chip' + (category === 'ALL' ? ' is-on' : '')}>全部</button>
          {CATEGORIES.map((cat) => (
            <button key={cat} onClick={() => setCategory(cat)} className={'filter-chip' + (category === cat ? ' is-on' : '')}>
              {CATEGORY_META[cat]?.label || cat}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-[11px] font-medium text-muted">品质</span>
          <button onClick={() => setQuality('ALL')} className={'filter-chip' + (quality === 'ALL' ? ' is-on' : '')}>全部品质</button>
          {QUALITIES.map((q) => (
            <button key={q} onClick={() => setQuality(q)} className={'filter-chip' + (quality === q ? ' is-on' : '')}>
              {qualityLabel(q)}
            </button>
          ))}
          <span className="ml-auto text-[11px] text-muted">显示 {rows.length} 种物品</span>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="wt-card flex flex-col items-center justify-center gap-3 px-4 py-16 text-center">
          <img src={withBase('/pixel/crate.png')} alt="" className="pixel-icon h-10 w-10" />
          <div className="text-sm font-medium text-ink">没有匹配的物品</div>
          <p className="text-xs text-muted">试试更换关键词、分类或品质筛选。</p>
          <button onClick={reset} className="wt-btn wt-btn-secondary text-xs">重置全部筛选</button>
        </div>
      ) : (
        <div className="item-card-grid">
          {rows.map(({ group, item, vwap }) => {
            const tier = item!.quality_tier;
            return (
              <button type="button" key={group.code + '-' + tier} onClick={() => setSelectedCode(group.code)} className="wt-card wt-card-hover item-card">
                <div className="item-card-top">
                  <span className="item-art"><img src={artFor(group, crops, dishes)} alt="" className="pixel-icon" /></span>
                  <div className="item-card-title">
                    <b>{group.name}</b>
                    <span>{group.code} · {CATEGORY_META[group.category]?.label || group.category}</span>
                  </div>
                  <span className={'wt-badge item-quality ' + (QUALITY_META[tier]?.badge || '')}>{qualityLabel(tier)}</span>
                </div>
                <div className="item-card-price">
                  <div>
                    <strong>{formatPrice(item!.last_price)}</strong>
                    <small>VWAP {vwap !== null ? formatPrice(vwap) : '—'}</small>
                  </div>
                  <div className={'item-change ' + changeColorClass(item!.change_24h_pct)}>
                    <b>{formatPct(item!.change_24h_pct)}</b>
                    <small>24h 涨跌</small>
                  </div>
                </div>
                <div className="item-card-bottom">
                  <span><span className="text-muted">成交量</span> {formatCompact(item!.volume_24h)}</span>
                  <Sparkline values={item!.sparkline} width={84} height={26} />
                  <span className="item-arrow"><Icon name="ChevronRight" className="h-4 w-4" /></span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {selectedGroup && (
        <div className="fixed inset-0 z-[300] flex items-start justify-center overflow-y-auto bg-black/55 p-3 pt-8 backdrop-blur-sm" onClick={() => setSelectedCode(null)} role="dialog" aria-modal="true" aria-label={selectedGroup.name + ' 详情'}>
          <div className="wt-card relative w-full max-w-4xl p-4 sm:p-6" onClick={(event) => event.stopPropagation()}>
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-line pb-4">
              <div className="flex items-center gap-3">
                <span className="item-art item-art-lg"><img src={artFor(selectedGroup, crops, dishes)} alt="" className="pixel-icon" /></span>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-xl font-bold text-ink">{selectedGroup.name}</h2>
                    <span className="font-mono text-[11px] text-muted">{selectedGroup.code}</span>
                    <span className="wt-badge">{categoryLabel(selectedGroup.category)}</span>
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
            {(crops.find((c: any) => c.crop_code === selectedGroup.code) || dishes.find((d: any) => d.dish_code === selectedGroup.code)) && (
              <div className="mt-4 flex flex-wrap gap-2 border-t-2 border-dashed border-line pt-4">
                {crops.find((c: any) => c.crop_code === selectedGroup.code) && (
                  <Link href={'/farm/?crop=' + encodeURIComponent(selectedGroup.code)} className="wt-btn wt-btn-secondary text-xs"><Icon name="Sprout" className="h-3.5 w-3.5" /> 作物图鉴</Link>
                )}
                {dishes.find((d: any) => d.dish_code === selectedGroup.code) && (
                  <Link href={'/cook/?dish=' + encodeURIComponent(selectedGroup.code)} className="wt-btn wt-btn-secondary text-xs"><Icon name="Utensils" className="h-3.5 w-3.5" /> 料理图鉴</Link>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
