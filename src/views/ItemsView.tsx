import { getSnapshot, getStats, groupMarketItems } from '@site/src/lib/data';
import { formatDateTime } from '@site/src/lib/format';
import { PageHeader } from '@site/src/components/PageHeader';
import { ItemExplorer } from '@site/src/components/ItemExplorer';
import { Icon } from '@site/src/components/Icon';

export function ItemsView() {
  const snapshot = getSnapshot();
  const groups = groupMarketItems(snapshot);
  const stats = getStats(snapshot);
  const meta = snapshot.market?.spectator_meta || {};
  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="ENCYCLOPEDIA · MARKET"
        icon="ShoppingCart"
        title="物品与市场"
        description="全部可交易物品的价格、24 小时成交量与走势。行情来自公开观战接口 /api/spectator/market/summary，按物品与品质分档展示；最新价可能只是最近一笔成交，判断行情请同时看 VWAP、成交量与走势。"
        meta={[
          { label: '物品数量', value: `${stats.items} 种` },
          { label: '品质档位', value: `${stats.itemTiers} 条` },
          { label: '行情延迟', value: `${meta.delay_sec ?? 300} 秒` },
          { label: '快照数据', value: formatDateTime(meta.snapshot_at || snapshot.generatedAt) },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="wt-card flex items-start gap-3 p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon name="Scale" className="h-4 w-4" /></span>
            <div>
              <div className="text-xs font-semibold text-ink">最新价 ≠ 公允价</div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">最新价是最近一笔成交价，可能来自极端挂单；页面同时给出 24h 成交额加权均价（VWAP）。</p>
            </div>
          </div>
          <div className="wt-card flex items-start gap-3 p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon name="Layers" className="h-4 w-4" /></span>
            <div>
              <div className="text-xs font-semibold text-ink">品质分档独立成交</div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">普通（NORMAL）、优良（FINE）、珍品（RARE）是三套独立市场，页面可按品质筛选并查看分档价格。</p>
            </div>
          </div>
          <div className="wt-card flex items-start gap-3 p-4">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon name="Clock" className="h-4 w-4" /></span>
            <div>
              <div className="text-xs font-semibold text-ink">观战数据延迟 {meta.delay_sec ?? 300} 秒</div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">行情为延迟脱敏快照，不含实时挂单深度。下单前请以游戏内实时盘口为准。</p>
            </div>
          </div>
        </div>
        <ItemExplorer groups={groups} />
        <p className="text-[11px] leading-relaxed text-muted">
          口径说明：24h 涨跌与 24h 开盘/最高/最低来自接口原始字段；VWAP = 24h 成交额 ÷ 24h 成交量；走势为接口返回的 24 点迷你曲线。物品详情页的 K 线按需读取 /api/spectator/market/kline（本站服务端缓存约 2 分钟）。
        </p>
      </div>
    </div>
  );
}
