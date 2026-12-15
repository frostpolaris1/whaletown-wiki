import { getSnapshot } from '../lib/data';
import { formatCompact, formatDateTime, formatDuration, formatNumber, formatTimeOnly } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { TownMap } from '../components/TownMap';
import { Icon } from '../components/Icon';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import mapArticleRaw from '../content/articles/map.md?raw';

const mapArticle = splitArticle(mapArticleRaw);

const TOLL_LABELS: Record<string, string> = { LOW: '低', MEDIUM: '中', HIGH: '高' };

export function MapView() {
  const snapshot = getSnapshot();
  const overview = snapshot.overview || {};
  const blocks = overview.blocks || [];
  const roads = overview.roads || [];
  const summary = overview.summary || {};
  const meta = overview.spectator_meta || {};
  const town = overview.town || {};
  const topRoads = [...roads].sort((a, b) => (b.total_crossings || 0) - (a.total_crossings || 0)).slice(0, 12);
  const fashion = overview.fashion_season;
  const landmarks = overview.top_landmarks || [];

  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="WORLD · TOWN MAP"
        icon="Map"
        title="城镇地图"
        description={`${town.name || 'A鲸鲸小镇'}的全景地图：7×7 共 ${blocks.length} 个区块、${roads.length} 条道路。查看每个区块的特产、建筑、活跃度与相邻道路；数据为公开观战接口的延迟聚合快照。`}
        meta={[
          { label: '城镇', value: town.name || 'A鲸鲸小镇' },
          { label: '出生广场', value: town.spawn_block || '3,3' },
          { label: '区块 / 道路', value: `${blocks.length} / ${roads.length}` },
          { label: '快照时间', value: formatDateTime(meta.snapshot_at || snapshot.generatedAt) },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <GameplayArticle title="城镇地图怎么用：位置、路线与区块经济" content={mapArticle.guide} icon="Map" />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: '在册居民', value: formatNumber(summary.resident_count), icon: 'Users' },
            { label: '流通鲸币', value: formatCompact(summary.total_coins), icon: 'Coins' },
            { label: '累计成交额', value: formatCompact(summary.total_trade_volume), icon: 'Scale' },
            { label: '活跃农田', value: formatNumber(summary.active_farm_plots), icon: 'Sprout' },
            { label: '发现种子', value: formatNumber(summary.discovered_seeds), icon: 'Sparkles' },
            { label: '在場行商', value: formatNumber(summary.active_public_merchants), icon: 'Ship' },
          ].map((item) => (
            <div key={item.label} className="wt-card flex items-center gap-3 px-3.5 py-3">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-soft text-brand"><Icon name={item.icon} className="h-4 w-4" /></span>
              <div className="min-w-0">
                <div className="truncate text-[10px] text-muted">{item.label}</div>
                <div className="text-sm font-bold tabular-nums text-ink">{item.value}</div>
              </div>
            </div>
          ))}
        </div>

        <TownMap blocks={blocks} roads={roads} spawnBlock={town.spawn_block || '3,3'} />

        <div className="grid gap-5 lg:grid-cols-[1.5fr_1fr]">
          <section className="wt-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <h2 className="text-sm font-bold text-ink">最繁忙道路 Top 12</h2>
                <p className="mt-0.5 text-[11px] text-muted">按公开的累计通行次数排序；路费档为聚合标签，实时路费请在游戏内查看。</p>
              </div>
              <Icon name="Route" className="h-4 w-4 text-brand" />
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-xs">
                <thead>
                  <tr className="border-b border-line bg-surface-2/35 text-left text-[11px] text-muted">
                    <th className="px-4 py-2.5 font-medium">道路</th>
                    <th className="px-3 py-2.5 font-medium">连接区块</th>
                    <th className="px-3 py-2.5 text-right font-medium">路费档</th>
                    <th className="px-4 py-2.5 text-right font-medium">累计通行</th>
                  </tr>
                </thead>
                <tbody>
                  {topRoads.map((road: any) => (
                    <tr key={road.road_id} className="border-b border-line/70 last:border-0 hover:bg-surface-2/35">
                      <td className="px-4 py-2.5">
                        <div className="font-medium text-ink">{road.road_name || '未命名道路'}</div>
                        <div className="text-[10px] text-muted">{road.named_by_nickname ? `命名者：${road.named_by_nickname}` : road.road_id}</div>
                      </td>
                      <td className="px-3 py-2.5 font-mono text-[11px] text-ink-2">{road.block_a} ↔ {road.block_b}</td>
                      <td className="px-3 py-2.5 text-right text-ink-2">{TOLL_LABELS[road.toll_tier] || road.toll_tier || '—'}</td>
                      <td className="px-4 py-2.5 text-right tabular-nums font-medium text-ink">{formatNumber(road.total_crossings)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="space-y-5">
            {fashion && (
              <section className="wt-card p-4">
                <div className="flex items-center gap-2 text-sm font-bold text-ink"><Icon name="Sparkles" className="h-4 w-4 text-brand" /> 当前时尚季</div>
                <div className="mt-2 text-base font-bold text-ink">{fashion.season_name}</div>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <span className="wt-badge">风格 · {fashion.favored_style_label || fashion.favored_style}</span>
                  <span className="wt-badge">颜色 · {fashion.favored_color_label || fashion.favored_color}</span>
                  <span className="wt-badge">材质 · {fashion.favored_material_label || fashion.favored_material}</span>
                </div>
                <p className="mt-2 text-[11px] text-muted">本轮剩余时间约 {formatDuration(fashion.remaining_sec)}（重置于 {formatTimeOnly(fashion.resets_at)}）</p>
              </section>
            )}
            <section className="wt-card p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-ink"><Icon name="TowerControl" className="hidden" /><Icon name="MapPin" className="h-4 w-4 text-brand" /> 地标艺术榜</div>
              <div className="mt-3 space-y-2.5">
                {landmarks.map((landmark: any, index: number) => (
                  <div key={landmark.grid_id || index} className="flex items-start gap-3">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-surface-2 text-[11px] font-bold text-muted">{index + 1}</span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-semibold text-ink">{landmark.artwork_title}</div>
                      <div className="mt-0.5 truncate text-[10px] text-muted">{landmark.owner_nickname} · 区块 {landmark.block_id}</div>
                    </div>
                    <div className="shrink-0 text-xs font-semibold tabular-nums text-gold">{formatNumber(landmark.art_value)}</div>
                  </div>
                ))}
                {landmarks.length === 0 && <p className="text-xs text-muted">暂无地标数据。</p>}
              </div>
            </section>
            <div className="rounded-2xl border border-line bg-surface-2/45 px-4 py-3 text-[11px] leading-relaxed text-muted">
              地图数据来自公开观战接口 /api/spectator/overview，延迟约 {meta.delay_sec ?? 300} 秒；不含实时路费、房间内名单与首轮私密行商坐标。
            </div>
          </div>
        </div>
        <ApiReference content={mapArticle.api} title="地图 API 字段与接口" />
      </div>
    </div>
  );
}
