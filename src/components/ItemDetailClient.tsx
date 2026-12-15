import { useState } from 'react';
import type { ItemGroup } from '@site/src/lib/types';
import { changeColorClass, formatAgo, formatCompact, formatDateTime, formatNumber, formatPct, formatPrice, qualityLabel } from '@site/src/lib/format';
import { QUALITY_META } from '@site/src/lib/labels';
import { Sparkline } from './Sparkline';
import { KlineChart } from './KlineChart';

export function ItemDetailClient({ group }: { group: ItemGroup }) {
  const [selected, setSelected] = useState<string>(() => (group.qualities.NORMAL ? 'NORMAL' : group.qualityOrder[0]));
  const item = group.qualities[selected] || group.qualities[group.qualityOrder[0]];
  if (!item) return null;
  const vwap = item.volume_24h > 0 ? item.turnover_24h / item.volume_24h : null;

  const stats: { label: string; value: string; hint?: string; className?: string }[] = [
    { label: '最新成交价', value: formatPrice(item.last_price), hint: formatAgo(item.last_traded_at) },
    { label: '24h 成交均价', value: vwap !== null ? formatPrice(vwap) : '—', hint: 'VWAP · 成交额 ÷ 成交量' },
    { label: '24h 涨跌', value: formatPct(item.change_24h_pct), hint: `24h 开盘 ${formatPrice(item.open_24h)}`, className: changeColorClass(item.change_24h_pct) },
    { label: '24h 区间', value: `${formatPrice(item.low_24h)} – ${formatPrice(item.high_24h)}`, hint: '最低 – 最高' },
    { label: '24h 成交量', value: formatCompact(item.volume_24h), hint: `${formatNumber(item.volume_24h)} 单位` },
    { label: '24h 成交额', value: formatCompact(item.turnover_24h), hint: `${formatNumber(item.turnover_24h)} 鲸币` },
    { label: '24h 成交笔数', value: formatNumber(item.trade_count_24h), hint: '笔' },
    { label: '累计成交笔数', value: formatNumber(item.total_trades), hint: '历史累计' },
  ];

  return (
    <div className="space-y-5">
      <div className="wt-card p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-ink">按品质查看</h2>
            <p className="mt-1 text-[11px] text-muted">不同品质档位独立成交、独立统计；点击切换。</p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {group.qualityOrder.map((tier) => {
              const tierItem = group.qualities[tier];
              const active = selected === tier;
              return (
                <button
                  key={tier}
                  onClick={() => setSelected(tier)}
                  className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${active ? 'border-brand bg-brand-soft text-brand-strong dark:text-brand' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}
                >
                  <span className={`rounded border px-1 py-px text-[9px] font-semibold ${QUALITY_META[tier]?.badge || ''}`}>{qualityLabel(tier)}</span>
                  <span className="tabular-nums">{formatPrice(tierItem.last_price)}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-xl border border-line bg-surface-2/45 px-3.5 py-3">
              <div className="text-[11px] text-muted">{stat.label}</div>
              <div className={`mt-1 text-lg font-bold tabular-nums ${stat.className || 'text-ink'}`}>{stat.value}</div>
              {stat.hint && <div className="mt-0.5 truncate text-[10px] text-muted">{stat.hint}</div>}
            </div>
          ))}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface-2/35 px-3.5 py-2.5">
          <div className="flex items-center gap-2 text-[11px] text-muted">
            <span>24 点迷你走势</span>
            <Sparkline values={item.sparkline} width={150} height={30} />
          </div>
          <div className="text-[10px] text-muted">最近成交 {formatDateTime(item.last_traded_at)} · 品质 {qualityLabel(selected)}</div>
        </div>
      </div>

      <KlineChart itemCode={group.code} qualityTier={selected} />

      <div className="rounded-2xl border border-line bg-surface-2/45 px-4 py-3 text-[11px] leading-relaxed text-muted">
        提示：K 线、最新价与 24h 成交均来自公开观战接口，延迟约 300 秒并按上游缓存策略更新；最新价可能为离群成交，请结合 VWAP、24h 区间与成交量综合判断。本站不提供交易建议。
      </div>
    </div>
  );
}
