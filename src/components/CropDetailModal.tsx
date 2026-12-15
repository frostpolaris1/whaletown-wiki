import Link from '@site/src/components/Link';
import { getSnapshot, findItemGroup } from '@site/src/lib/data';
import { formatCompact, formatDuration, formatNumber, formatPrice, qualityLabel } from '@site/src/lib/format';
import { QUALITY_META, RARITY_META } from '@site/src/lib/labels';
import { Icon } from './Icon';

export function CropDetailModal({ code, onClose }: { code: string; onClose: () => void }) {
  const snapshot = getSnapshot();
  const crop = (snapshot.farm?.crops || []).find((item: any) => item.crop_code === code);
  if (!crop) return null;
  const rarity = RARITY_META[crop.rarity] || {label: crop.rarity, badge: 'border-line bg-surface-2 text-muted'};
  const rawEdible = snapshot.farm?.raw_edible_crops?.[code];
  const dishes = (snapshot.cook?.dishes || []).filter((dish: any) => dish.crop_ingredients && dish.crop_ingredients[code]);
  const market = findItemGroup(code);
  const dailyYield = !crop.is_perennial && crop.base_growth_sec > 0 && Array.isArray(crop.yield_range)
    ? ((86400 / crop.base_growth_sec) * ((crop.yield_range[0] + crop.yield_range[1]) / 2))
    : null;
  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center overflow-y-auto bg-black/55 p-3 pt-8 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${crop.name} 详情`}>
      <div className="wt-card relative w-full max-w-3xl p-4 sm:p-6" onClick={(event) => event.stopPropagation()}>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-line pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-lime-500/20 to-emerald-600/15 text-emerald-700"><Icon name={crop.is_perennial ? 'Leaf' : 'Sprout'} className="h-5 w-5" /></span>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-ink">{crop.name}</h2>
                <code className="font-mono text-[11px] text-muted">{crop.crop_code}</code>
                <span className={`wt-badge text-[10px] ${rarity.badge}`}>{rarity.label} · {crop.rarity}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">{crop.description}</p>
            </div>
          </div>
          <button onClick={onClose} className="wt-btn wt-btn-secondary px-3 py-1.5 text-xs" aria-label="关闭详情">关闭</button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2.5"><div className="text-[10px] text-muted">基础成熟时间</div><div className="mt-0.5 text-sm font-semibold text-ink">{formatDuration(crop.base_growth_sec)}</div></div>
          <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2.5"><div className="text-[10px] text-muted">单次产量</div><div className="mt-0.5 text-sm font-semibold text-ink">{crop.yield_range?.[0]}–{crop.yield_range?.[1]}</div></div>
          <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2.5"><div className="text-[10px] text-muted">探索概率 / 权重</div><div className="mt-0.5 text-sm font-semibold text-ink">{crop.probability_pct}% · {formatNumber(crop.weight)}</div></div>
          <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2.5"><div className="text-[10px] text-muted">特性</div><div className="mt-0.5 flex flex-wrap gap-1 text-[10px] font-semibold text-ink">{crop.is_base_resource ? '基础资源' : '普通作物'}{crop.is_perennial ? ' · 多年生' : ''}{crop.edible_raw ? ' · 可生食' : ''}</div></div>
        </div>

        {dailyYield !== null && (
          <div className="mt-4 rounded-xl border border-brand/25 bg-brand-soft/40 px-3.5 py-3 text-xs leading-relaxed text-ink-2">
            <b className="text-ink">理论日产量参考：</b>约 <b className="text-ink">{dailyYield.toFixed(1)}</b> 单位 / 天 / 块（86400 ÷ 成熟秒 × 平均产量，未计入农具、品质、轮作与收获耗时）。
          </div>
        )}

        {rawEdible && (
          <div className="mt-4">
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">生食恢复</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {Object.entries(rawEdible.hunger_restore_by_quality || {}).map(([tier, value]: [string, any]) => (
                <div key={tier} className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                  <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-semibold ${QUALITY_META[tier]?.badge || ''}`}>{qualityLabel(tier)}</span>
                  <div className="mt-1 text-lg font-bold text-ink">+{String(value)}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">用于料理</div>
            <div className="mt-2 space-y-1.5">
              {dishes.length > 0 ? dishes.map((dish: any) => (
                <Link key={dish.dish_code} href={`/cook?dish=${encodeURIComponent(dish.dish_code)}`} onClick={onClose} className="flex items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-xs hover:border-brand/40">
                  <span className="min-w-0"><span className="block truncate font-medium text-ink">{dish.name}</span><span className="text-[10px] text-muted">T{dish.tier} · 需 {dish.crop_ingredients[code]} 份</span></span>
                  <Icon name="ChevronRight" className="h-3.5 w-3.5 shrink-0 text-muted" />
                </Link>
              )) : <span className="text-[11px] text-muted">暂未发现使用该作物的公开料理配方。</span>}
            </div>
          </div>
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">市场行情</div>
            {market ? (
              <div className="mt-2 space-y-1.5">
                {market.qualityOrder.map((tier) => (
                  <div key={tier} className="flex items-center justify-between rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                    <span className={`rounded border px-1.5 py-0.5 text-[10px] font-semibold ${QUALITY_META[tier]?.badge || ''}`}>{qualityLabel(tier)}</span>
                    <span className="text-xs font-semibold tabular-nums text-ink">{formatPrice(market.qualities[tier].last_price)}</span>
                  </div>
                ))}
                <div className="flex items-center justify-between pt-1 text-[11px]">
                  <span className="text-muted">24h 成交 {formatCompact(market.totalVolume24h)} 单位</span>
                  <Link href={`/items?item=${encodeURIComponent(code)}`} onClick={onClose} className="font-medium text-brand-strong hover:underline">查看行情与 K 线 →</Link>
                </div>
              </div>
            ) : <p className="mt-2 text-[11px] text-muted">该作物暂无可交易行情。</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
