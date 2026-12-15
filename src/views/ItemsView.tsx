import { getSnapshot, getStats, groupMarketItems } from '../lib/data';
import { formatDateTime } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { ItemExplorer } from '../components/ItemExplorer';
import { Icon } from '../components/Icon';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import itemsArticleRaw from '../content/articles/items.md?raw';

const itemsArticle = splitArticle(itemsArticleRaw);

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
        description="用像素小图标看图鉴：资源、材料、作物、料理与装备；点开卡片可看价格、24 小时走势和 K 线。行情来自公开观战接口，延迟约 5 分钟，下单请以游戏内实时盘口为准。"
        meta={[
          { label: '物品数量', value: `${stats.items} 种` },
          { label: '品质档位', value: `${stats.itemTiers} 条` },
          { label: '行情延迟', value: `${meta.delay_sec ?? 300} 秒` },
          { label: '快照数据', value: formatDateTime(meta.snapshot_at || snapshot.generatedAt) },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        <GameplayArticle title="市场行情怎么读：价格、品质与延迟" content={itemsArticle.guide} icon="ShoppingCart" />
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
          口径说明：VWAP = 24h 成交额 ÷ 24h 成交量；走势为接口返回的 24 点迷你曲线。物品详情的 K 线按需读取 /api/spectator/market/kline（浏览器本地缓存约 2 分钟）。需要纯数据请用 /md/items.md。
        </p>
        <ApiReference content={itemsArticle.api} title="市场 API 字段与接口" />
      </div>
    </div>
  );
}
