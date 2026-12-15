import { useMemo, useState } from 'react';
import { EVENT_META } from '@site/src/lib/labels';
import { formatAgo, formatDateTime } from '@site/src/lib/format';
import { summarizeEvent } from '@site/src/lib/events';
import { Icon } from './Icon';

interface EventItem {
  event_id: number;
  block_id?: string;
  event_type: string;
  payload?: Record<string, any>;
  created_at: number;
}

export function EventFeed({ events, now }: { events: EventItem[]; now: number }) {
  const [type, setType] = useState('ALL');
  const [query, setQuery] = useState('');
  const types = useMemo(() => {
    const counts = new Map<string, number>();
    for (const event of events) counts.set(event.event_type, (counts.get(event.event_type) || 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [events]);
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return events.filter((event) => {
      if (type !== 'ALL' && event.event_type !== type) return false;
      if (!q) return true;
      return `${summarizeEvent(event)} ${event.block_id || ''} ${event.event_type} ${JSON.stringify(event.payload || {})}`.toLowerCase().includes(q);
    });
  }, [events, type, query]);

  return (
    <div className="space-y-4">
      <div className="wt-card flex flex-col gap-3 p-4">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon name="Search" className="h-4 w-4" /></span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索事件内容、区块或居民…" className="wt-input pl-9" aria-label="搜索事件" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button onClick={() => setType('ALL')} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${type === 'ALL' ? 'border-brand bg-brand-soft text-brand-strong dark:text-brand' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>全部事件 {events.length}</button>
          {types.map(([eventType, count]) => (
            <button key={eventType} onClick={() => setType(eventType)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${type === eventType ? 'border-brand bg-brand-soft text-brand-strong dark:text-brand' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>
              {EVENT_META[eventType]?.label || eventType} {count}
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="wt-card px-4 py-16 text-center text-sm text-muted">没有符合条件的事件。</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((event) => {
            const meta = EVENT_META[event.event_type] || { label: event.event_type, badge: 'border-line bg-surface-2 text-muted' };
            return (
              <article key={event.event_id} className="wt-card overflow-hidden">
                <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                  <div className="flex shrink-0 flex-wrap items-center gap-2 sm:w-32 sm:flex-col sm:items-start">
                    <span className={`inline-flex items-center rounded-lg border px-2 py-1 text-[10px] font-semibold ${meta.badge}`}>{meta.label}</span>
                    <div className="text-[10px] text-muted">
                      <div>{formatAgo(event.created_at, now)}</div>
                      <div className="mt-0.5">{formatDateTime(event.created_at)}</div>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] leading-relaxed text-ink">{summarizeEvent(event)}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] text-muted">
                      <span>事件 #{event.event_id}</span>
                      {event.block_id && <span>区块 {event.block_id}</span>}
                      <span className="font-mono">{event.event_type}</span>
                    </div>
                    {event.payload && (
                      <details className="group mt-2">
                        <summary className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">
                          <Icon name="ChevronRight" className="h-3 w-3 transition-transform group-open:rotate-90" /> 查看原始载荷
                        </summary>
                        <pre className="mt-2 max-h-72 overflow-auto rounded-xl border border-line bg-surface-2/50 p-3 text-[10px] leading-relaxed text-ink-2">{JSON.stringify(event.payload, null, 2)}</pre>
                      </details>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
