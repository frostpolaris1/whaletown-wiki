import Link from '@site/src/components/Link';
import { getSnapshot, findItemGroup } from '@site/src/lib/data';
import { formatDuration, formatPrice, qualityLabel } from '@site/src/lib/format';
import { QUALITY_META } from '@site/src/lib/labels';
import { Icon } from './Icon';

const BASE_NAMES: Record<string, string> = { ORE: '矿石', WOOD: '木材', SALT: '晶盐', FRUIT: '水果', RUBBER: '橡胶' };

export function CookDetailModal({ code, onClose }: { code: string; onClose: () => void }) {
  const snapshot = getSnapshot();
  const dish = (snapshot.cook?.dishes || []).find((item: any) => item.dish_code === code);
  if (!dish) return null;
  const cropNames: Record<string, string> = {};
  for (const crop of snapshot.farm?.crops || []) cropNames[crop.crop_code] = crop.name;
  const ingredientName = (key: string) => cropNames[key] || BASE_NAMES[key] || key;
  const ingredients = [
    ...Object.entries(dish.base_ingredients || {}).map(([key, qty]) => ({key, qty, kind: 'base' as const})),
    ...Object.entries(dish.crop_ingredients || {}).map(([key, qty]) => ({key, qty, kind: 'crop' as const})),
  ];
  const market = findItemGroup(code);
  return (
    <div className="fixed inset-0 z-[300] flex items-start justify-center overflow-y-auto bg-black/55 p-3 pt-8 backdrop-blur-sm" onClick={onClose} role="dialog" aria-modal="true" aria-label={`${dish.name} 详情`}>
      <div className="wt-card relative w-full max-w-3xl p-4 sm:p-6" onClick={(event) => event.stopPropagation()}>
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3 border-b-2 border-dashed border-line pb-4">
          <div className="flex items-start gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/15 text-orange-700"><Icon name="Utensils" className="h-5 w-5" /></span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-bold text-ink">{dish.name}</h2>
                <code className="font-mono text-[11px] text-muted">{dish.dish_code}</code>
                <span className="wt-badge text-[11px]">T{dish.tier}</span>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-muted">{dish.description}</p>
            </div>
          </div>
          <button onClick={onClose} className="wt-btn wt-btn-secondary px-3 py-1.5 text-xs" aria-label="关闭详情">关闭</button>
        </div>

        <div className="grid gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2.5"><div className="text-[10px] text-muted">每锅产出</div><div className="mt-0.5 text-sm font-semibold text-ink">{dish.output_qty ?? 2} 份</div></div>
          <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2.5"><div className="text-[10px] text-muted">所需技能</div><div className="mt-0.5 truncate text-sm font-semibold text-ink">{dish.required_skill_id || '无'}</div></div>
          <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2.5"><div className="text-[10px] text-muted">厨房 / 厨具</div><div className="mt-0.5 text-sm font-semibold text-ink">{dish.requires_kitchen ? '需厨房' : '免厨房'}{dish.required_cookware_tier ? ` · T${dish.required_cookware_tier} 厨具` : ''}</div></div>
          <div className="rounded-xl border border-line bg-surface-2/50 px-3 py-2.5"><div className="text-[10px] text-muted">解锁要求</div><div className="mt-0.5 text-sm font-semibold text-ink">{dish.requires_unlock ? '需食谱卷轴' : '无需解锁'}</div></div>
        </div>

        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">食材清单</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {ingredients.map(({key, qty, kind}) => (
                <Link key={`${kind}-${key}`} href={kind === 'crop' && cropNames[key] ? `/farm?crop=${encodeURIComponent(key)}` : `/items?item=${encodeURIComponent(key)}`} onClick={onClose} className="inline-flex items-center gap-2 rounded-xl border border-line bg-surface-2/50 px-3 py-2 text-xs text-ink-2 transition-colors hover:border-brand/40 hover:text-ink">
                  <span>{ingredientName(key)}</span><span className="font-semibold text-ink">×{String(qty)}</span><span className="text-[10px] text-muted">{kind === 'crop' ? '作物' : '基础'}</span>
                </Link>
              ))}
              {ingredients.length === 0 && <span className="text-xs text-muted">无</span>}
            </div>

            <div className="mt-5 text-[10px] font-semibold uppercase tracking-wide text-muted">饱食回复</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {['NORMAL', 'FINE', 'RARE'].map((tier) => (
                <div key={tier} className="rounded-xl border border-line bg-surface-2/50 px-3 py-2">
                  <span className={`inline-flex rounded border px-1.5 py-0.5 text-[10px] font-semibold ${QUALITY_META[tier]?.badge || ''}`}>{qualityLabel(tier)}</span>
                  <div className="mt-1 text-lg font-bold text-ink">+{dish.hunger_restore_by_quality?.[tier] ?? '—'}</div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">Buff 与用途</div>
            {(dish.buffs || []).length > 0 ? (
              <div className="mt-2 space-y-2">
                {(dish.buffs || []).map((buff: any, index: number) => (
                  <div key={index} className="rounded-xl border border-brand/25 bg-brand-soft/40 p-3">
                    <div className="text-xs font-semibold text-ink">{buff.buff_label || buff.buff_type}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-2">{buff.description}</p>
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {Object.entries(buff.duration_sec_by_quality || {}).map(([tier, seconds]: [string, any]) => (
                        <span key={tier} className="wt-badge bg-surface text-[10px]">{qualityLabel(tier)} {formatDuration(Number(seconds))}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ) : <p className="mt-2 rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-xs text-muted">该料理不附带 Buff，仅提供饱食恢复。</p>}
            {market && (
              <div className="mt-4 rounded-xl border border-line bg-surface-2/40 px-3 py-2.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-ink">成品行情</span>
                  <Link href={`/items?item=${encodeURIComponent(code)}`} onClick={onClose} className="font-medium text-brand-strong hover:underline">查看详情 →</Link>
                </div>
                <div className="mt-1.5 flex flex-wrap gap-2 text-[11px] text-ink-2">
                  {market.qualityOrder.map((tier) => <span key={tier}>{qualityLabel(tier)} {formatPrice(market.qualities[tier].last_price)}</span>)}
                </div>
              </div>
            )}
            {dish.clears_picky_eater && <p className="mt-2 text-[11px] text-muted">该料理会清空最近挑食记录。</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
