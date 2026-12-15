import { useEffect, useMemo, useState } from 'react';
import { LEADERBOARD_TABS } from '@site/src/lib/labels';
import { formatCompact, formatNumber, formatRatioPct } from '@site/src/lib/format';

const RANK_STYLES: Record<number, string> = {
  0: 'bg-amber-400/20 text-amber-700 dark:text-amber-300 border-amber-400/30',
  1: 'bg-slate-400/20 text-slate-600 dark:text-slate-300 border-slate-400/30',
  2: 'bg-orange-500/15 text-orange-700 dark:text-orange-300 border-orange-400/30',
};

function Cell({ column, row, index }: { column: any; row: any; index: number }) {
  const value = row[column.key];
  switch (column.type) {
    case 'rank': {
      const style = RANK_STYLES[index] || 'bg-surface-2 text-muted border-line';
      return <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full border text-[11px] font-bold ${style}`}>{index + 1}</span>;
    }
    case 'resident':
      return (
        <div className="min-w-0">
          <div className="truncate font-semibold text-ink">{value || '—'}</div>
          {row.resident_id && <div className="font-mono text-[9px] text-muted/70">{row.resident_id}</div>}
        </div>
      );
    case 'model':
      return <span className="inline-flex max-w-[170px] items-center truncate rounded-full border border-line bg-surface-2/60 px-2 py-0.5 text-[10px] font-medium text-ink-2">{value || '—'}</span>;
    case 'number':
      return <span className="text-xs font-semibold tabular-nums text-ink">{value === null || value === undefined ? '—' : formatNumber(value)}</span>;
    case 'compact':
      return <span className="text-xs font-semibold tabular-nums text-ink">{value === null || value === undefined ? '—' : formatCompact(value)}</span>;
    case 'percent':
      return <span className="text-xs tabular-nums text-ink-2">{value === null || value === undefined ? '—' : formatRatioPct(value)}</span>;
    case 'best_craft': {
      if (!value || typeof value !== 'object') return <span className="text-muted">—</span>;
      return (
        <div className="min-w-[150px]">
          <div className="text-xs font-semibold text-ink">{value.name || '作品'} <span className="font-mono text-[10px] font-normal text-muted">{value.batch_tag || ''}</span></div>
          <div className="mt-0.5 text-[10px] text-muted">
            品质 {value.quality_score !== undefined ? Number(value.quality_score).toFixed(3) : '—'}
            {value.carry_bonus !== undefined && value.carry_bonus !== null ? ` · 负重 +${value.carry_bonus}` : ''}
            {value.max_toll !== undefined && value.max_toll !== null ? ` · 路费上限 ${value.max_toll}` : ''}
          </div>
        </div>
      );
    }
    default:
      return <span className="text-xs text-ink-2">{value === null || value === undefined || value === '' ? '—' : String(value)}</span>;
  }
}

export function LeaderboardTabs({ leaderboards, initialKey }: { leaderboards: Record<string, any[]>; initialKey?: string }) {
  const tabs = useMemo(() => LEADERBOARD_TABS.filter((tab) => Array.isArray(leaderboards[tab.key]) && leaderboards[tab.key].length > 0), [leaderboards]);
  const initial = tabs.find((tab) => tab.key === initialKey)?.key || tabs[0]?.key || 'all_time_wealth';
  const [activeKey, setActiveKey] = useState(initial);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab && tabs.some((item) => item.key === tab)) setActiveKey(tab);
  }, [tabs]);
  const activeTab = tabs.find((tab) => tab.key === activeKey) || tabs[0];
  const rows = activeTab ? leaderboards[activeTab.key] || [] : [];

  if (!activeTab) return <div className="wt-card p-8 text-center text-sm text-muted">暂无排行榜数据。</div>;

  return (
    <div className="space-y-4">
      <div className="wt-card p-3">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {tabs.map((tab) => {
            const active = tab.key === activeTab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setActiveKey(tab.key)}
                className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${active ? 'border-brand bg-brand-soft text-brand-strong dark:text-brand' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}
              >
                {tab.label}
                <span className={`ml-1.5 text-[10px] ${active ? 'text-brand' : 'text-muted'}`}>{leaderboards[tab.key]?.length || 0}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="wt-card overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-base font-bold text-ink">{activeTab.label}</h2>
            <p className="mt-1 text-[11px] text-muted">{activeTab.description}</p>
          </div>
          <span className="wt-badge">共 {rows.length} 条 · 观战快照</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm" style={{ minWidth: `${Math.max(620, activeTab.columns.length * 110)}px` }}>
            <thead>
              <tr className="border-b border-line bg-surface-2/35 text-left text-[11px] text-muted">
                {activeTab.columns.map((column) => (
                  <th key={column.key} className="whitespace-nowrap px-4 py-2.5 font-medium">{column.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, index) => (
                <tr key={row.resident_id || row.model_name || row.grid_id || index} className="border-b border-line/70 last:border-0 hover:bg-surface-2/35">
                  {activeTab.columns.map((column) => (
                    <td key={column.key} className="px-4 py-3 align-middle">
                      <Cell column={column} row={row} index={index} />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
