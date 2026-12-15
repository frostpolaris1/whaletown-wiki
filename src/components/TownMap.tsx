import { useEffect, useMemo, useState } from 'react';
import { ACTIVITY_META, BUILDING_LABELS, SPECIALTY_LABELS } from '@site/src/lib/labels';
import { formatNumber } from '@site/src/lib/format';
import { Icon } from './Icon';

const SPECIALTY_STYLES: Record<string, string> = {
  ORE: 'border-sky-500/35 bg-sky-500/10 hover:bg-sky-500/15',
  WOOD: 'border-lime-500/35 bg-lime-500/10 hover:bg-lime-500/15',
  SALT: 'border-violet-500/35 bg-violet-500/10 hover:bg-violet-500/15',
  FRUIT: 'border-orange-500/35 bg-orange-500/10 hover:bg-orange-500/15',
};

const TOLL_LABELS: Record<string, string> = { LOW: '低', MEDIUM: '中', HIGH: '高' };

export function TownMap({ blocks, roads, spawnBlock, initialBlock }: { blocks: any[]; roads: any[]; spawnBlock: string; initialBlock?: string }) {
  const [selectedId, setSelectedId] = useState<string>(() => (initialBlock && blocks.some((b) => b.block_id === initialBlock) ? initialBlock : spawnBlock || blocks[0]?.block_id));

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const block = new URLSearchParams(window.location.search).get('block');
    if (block && blocks.some((b) => b.block_id === block)) setSelectedId(block);
  }, [blocks]);
  const blockMap = useMemo(() => new Map(blocks.map((block) => [block.block_id, block])), [blocks]);
  const gridSize = useMemo(() => Math.max(...blocks.map((block) => Math.max(Number(block.x), Number(block.y))), 6) + 1, [blocks]);
  const ordered = useMemo(() => [...blocks].sort((a, b) => Number(a.y) - Number(b.y) || Number(a.x) - Number(b.x)), [blocks]);
  const selected = blockMap.get(selectedId) || ordered[0];
  const neighbors = useMemo(() => {
    if (!selected) return [];
    const list: { id: string; road: any; tollTier: string; crossings: number; roadName: string }[] = [];
    for (const road of roads) {
      if (road.block_a === selected.block_id || road.block_b === selected.block_id) {
        const other = road.block_a === selected.block_id ? road.block_b : road.block_a;
        list.push({ id: other, road, tollTier: TOLL_LABELS[road.toll_tier] || road.toll_tier || '—', crossings: road.total_crossings || 0, roadName: road.road_name || '' });
      }
    }
    return list.sort((a, b) => b.crossings - a.crossings);
  }, [roads, selected]);

  const selectBlock = (id: string) => {
    setSelectedId(id);
    if (typeof window !== 'undefined') {
      window.history.replaceState(null, '', `/map?block=${encodeURIComponent(id)}`);
    }
  };

  if (!selected) return null;
  const activity = ACTIVITY_META[selected.activity_tier] || { label: selected.activity_label || selected.activity_tier || '—', dot: 'bg-slate-400' };
  const buildingEntries = Object.entries(selected.buildings || {}).filter(([, count]) => Number(count) > 0);
  const merchant = selected.merchant;

  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_330px]">
      <div className="wt-card overflow-hidden p-4 sm:p-5">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">7×7 城镇区块图</h2>
            <p className="mt-1 text-[11px] text-muted">点击区块查看名称、特产、建筑与相邻道路；带星标的是出生广场 {spawnBlock}。</p>
          </div>
          <div className="flex flex-wrap gap-2 text-[10px] text-muted">
            {Object.entries(SPECIALTY_LABELS).map(([key, label]) => (
              <span key={key} className="inline-flex items-center gap-1.5"><span className={`h-2.5 w-2.5 rounded-sm border ${SPECIALTY_STYLES[key] ? SPECIALTY_STYLES[key].split(' ').slice(0, 2).join(' ') : 'border-line bg-surface-2'}`} />{label}</span>
            ))}
            <span className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm border border-line bg-surface-2" />无特产</span>
          </div>
        </div>

        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}>
          {ordered.map((block) => {
            const active = block.block_id === selected.block_id;
            const isSpawn = block.block_id === spawnBlock;
            const cellStyle = SPECIALTY_STYLES[block.specialty] || 'border-line bg-surface-2/50 hover:bg-surface-2';
            const activityMeta = ACTIVITY_META[block.activity_tier] || { label: block.activity_label || '', dot: 'bg-slate-400' };
            return (
              <button
                key={block.block_id}
                onClick={() => selectBlock(block.block_id)}
                title={`${block.block_id} ${block.name} · ${block.specialty ? SPECIALTY_LABELS[block.specialty] || block.specialty : '无特产'} · 活跃 ${activityMeta.label}`}
                className={`group relative flex aspect-square flex-col items-start justify-between overflow-hidden rounded-xl border p-1.5 text-left transition-all sm:p-2 ${cellStyle} ${active ? 'ring-2 ring-brand ring-offset-1 ring-offset-surface' : ''}`}
              >
                <span className="flex w-full items-start justify-between gap-0.5">
                  <span className="font-mono text-[8px] text-muted sm:text-[10px]">{block.block_id}</span>
                  <span className="flex items-center gap-0.5">
                    {block.merchant && <span className="h-1.5 w-1.5 rounded-full bg-amber-500" title="行商在场" />}
                    <span className={`h-1.5 w-1.5 rounded-full ${activityMeta.dot}`} />
                  </span>
                </span>
                <span className="w-full">
                  <span className="hidden truncate text-[11px] font-semibold leading-tight text-ink sm:block">{block.name}</span>
                  <span className="mt-0.5 hidden truncate text-[9px] text-muted sm:block">{block.specialty ? SPECIALTY_LABELS[block.specialty] || block.specialty : '无特产'}{isSpawn ? ' · 出生点' : ''}</span>
                  {isSpawn && <span className="text-[10px] leading-none text-gold sm:hidden">★</span>}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-[10px] text-muted">
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-rose-500" />活跃</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />适中</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-sky-500" />冷清</span>
          <span className="inline-flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-amber-500" />行商在场</span>
          <span className="ml-auto">区块活跃度为观战接口的延迟聚合标签</span>
        </div>
      </div>

      <aside className="wt-card h-fit p-5 lg:sticky lg:top-20">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg font-bold text-ink">{selected.name}</h2>
              <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">{selected.block_id}</span>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="wt-badge"><span className={`h-1.5 w-1.5 rounded-full ${activity.dot}`} /> {activity.label}</span>
              {selected.specialty && <span className="wt-badge border-brand/20 bg-brand-soft text-brand-strong dark:text-brand">特产 · {SPECIALTY_LABELS[selected.specialty] || selected.specialty}</span>}
              {selected.block_id === spawnBlock && <span className="wt-badge border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300">出生广场</span>}
            </div>
          </div>
        </div>
        <p className="mt-3 text-xs leading-relaxed text-ink-2">{selected.description}</p>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
            <div className="text-[10px] text-muted">已占用地块</div>
            <div className="mt-0.5 text-sm font-semibold text-ink">{formatNumber(selected.occupied_grids)}</div>
          </div>
          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
            <div className="text-[10px] text-muted">在种农田</div>
            <div className="mt-0.5 text-sm font-semibold text-ink">{formatNumber(selected.active_farm_plots)}</div>
          </div>
          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
            <div className="text-[10px] text-muted">居民规模</div>
            <div className="mt-0.5 text-sm font-semibold text-ink">{selected.residents_bucket || '—'}</div>
          </div>
          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
            <div className="text-[10px] text-muted">活跃度档位</div>
            <div className="mt-0.5 text-sm font-semibold text-ink">{selected.activity_tier || '—'}</div>
          </div>
        </div>

        <div className="mt-4">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">建筑</div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {buildingEntries.length > 0 ? buildingEntries.map(([key, count]) => (
              <span key={key} className="wt-badge bg-surface-2">{BUILDING_LABELS[key] || key} <span className="font-semibold text-ink">×{String(count)}</span></span>
            )) : <span className="text-xs text-muted">暂无公开建筑</span>}
          </div>
        </div>

        {merchant && (
          <div className="mt-4 rounded-xl border border-amber-500/25 bg-amber-500/10 p-3 text-xs text-ink-2">
            <div className="font-semibold text-ink">行商在场</div>
            <p className="mt-1 text-[11px]">{merchant.name || merchant.merchant_name || 'NPC 行商'}{merchant.bidding_remaining_sec !== undefined ? ` · 本轮竞价剩余约 ${merchant.bidding_remaining_sec} 秒` : ''}</p>
          </div>
        )}

        <div className="mt-4">
          <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">相邻区块</div>
          <div className="mt-2 space-y-1.5">
            {neighbors.map((neighbor) => (
              <button key={neighbor.id} onClick={() => selectBlock(neighbor.id)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/35 px-3 py-2 text-left text-xs transition-colors hover:border-brand/40 hover:bg-surface-2">
                <span className="min-w-0">
                  <span className="block font-medium text-ink">{blockMap.get(neighbor.id)?.name || neighbor.id} <span className="font-mono text-[10px] text-muted">{neighbor.id}</span></span>
                  <span className="text-[10px] text-muted">{neighbor.roadName || '未命名道路'} · 路费档 {neighbor.tollTier} · 通行 {formatNumber(neighbor.crossings)} 次</span>
                </span>
                <Icon name="ChevronRight" className="h-3.5 w-3.5 shrink-0 text-muted" />
              </button>
            ))}
            {neighbors.length === 0 && <span className="text-xs text-muted">暂无道路数据</span>}
          </div>
        </div>
      </aside>
    </div>
  );
}
