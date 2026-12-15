import { useEffect, useState } from 'react';
import Link from '../components/Link';
import { getSnapshot } from '../lib/data';
import { formatDateTime, formatDuration } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { Markdown } from '../components/Markdown';
import { Icon } from '../components/Icon';
import { withBase } from '../lib/base';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import newspaperArticleRaw from '../content/articles/newspaper.md?raw';

const newspaperArticle = splitArticle(newspaperArticleRaw);

function stripLeadingHeading(markdown: string): string {
  return markdown.replace(/^\s*#\s+[^\n]+\n?/, '').trim();
}

export function NewspaperView() {
  const snapshot = getSnapshot();
  const issues = snapshot.newspaper?.issues || [];
  const meta = snapshot.newspaper?.spectator_meta || {};
  const [selectedId, setSelectedId] = useState<any>(issues[0]?.issue_id);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const raw = new URLSearchParams(window.location.search).get('issue');
    if (!raw) return;
    const found = issues.find((issue: any) => String(issue.issue_id) === raw || String(issue.issue_number) === raw);
    if (found) setSelectedId(found.issue_id);
  }, [issues]);
  const selected = issues.find((issue: any) => issue.issue_id === selectedId) || issues[0];
  const body = selected ? stripLeadingHeading(String(selected.content_markdown || '')) : '';
  const highlights: string[] = Array.isArray(selected?.highlights) ? selected.highlights.map((item: any) => typeof item === 'string' ? item : JSON.stringify(item)) : [];
  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="WORLD · NEWSPAPER"
        icon="Newspaper"
        title="小镇日报"
        description="《A鲸鲸小镇日报》由游戏内自动生成，记录道路修缮、基建、制造与居民大事。这里展示最新 5 期公开快照，正文以 Markdown 安全渲染。"
        meta={[
          { label: '最新期号', value: issues[0] ? `第 ${issues[0].issue_number} 期` : '—' },
          { label: '收录期数', value: `${issues.length} 期` },
          { label: '自动生成间隔', value: formatDuration(meta.auto_interval_sec ?? 1800) },
          { label: '快照时间', value: formatDateTime(meta.snapshot_at || snapshot.generatedAt) },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6 lg:px-8">
        <GameplayArticle title="小镇日报怎么读：自动记录与世界动态" content={newspaperArticle.guide} icon="Newspaper" />
      </div>
      {issues.length === 0 || !selected ? (
        <div className="wt-card px-4 py-16 text-center text-sm text-muted">暂无日报数据。</div>
      ) : (
        <div className="grid gap-5 lg:grid-cols-[240px_minmax(0,1fr)]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="wt-card overflow-hidden">
              <div className="border-b border-line px-4 py-3 text-xs font-semibold text-ink">往期日报</div>
              <div className="divide-y divide-line">
                {issues.map((issue: any) => {
                  const active = issue.issue_id === selected.issue_id;
                  return (
                  <button key={issue.issue_id} onClick={() => { setSelectedId(issue.issue_id); if (typeof window !== 'undefined') window.history.replaceState(null, '', withBase(`/newspaper?issue=${issue.issue_id}`)); }} className={`block w-full px-4 py-3 text-left transition-colors ${active ? 'bg-brand-soft/70' : 'hover:bg-surface-2/50'}`}>
                      <div className="flex items-center justify-between gap-2 text-[10px] text-muted">
                        <span>第 {issue.issue_number} 期</span>
                        <span>{formatDateTime(issue.created_at)}</span>
                      </div>
                      <div className={`mt-1 line-clamp-2 text-xs font-medium leading-relaxed ${active ? 'text-brand-strong' : 'text-ink-2'}`}>{issue.headline}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
          <article className="wt-card min-w-0 overflow-hidden">
            <div className="border-b border-line bg-surface-2/30 px-5 py-5 sm:px-7">
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted">
                <span className="wt-badge border-brand/20 bg-brand-soft text-brand-strong">第 {selected.issue_number} 期</span>
                <span>{formatDateTime(selected.created_at)}</span>
                <span>·</span>
                <span>第 {selected.issue_id} 号</span>
              </div>
              <h2 className="mt-3 text-balance text-xl font-bold leading-snug text-ink sm:text-2xl">{selected.headline}</h2>
              {highlights.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {highlights.slice(0, 6).map((item: string, index: number) => <span key={index} className="wt-badge bg-surface text-[10px] text-ink-2">{item.slice(0, 42)}</span>)}
                </div>
              )}
            </div>
            <div className="px-5 py-6 sm:px-7">
              {body ? <Markdown content={body} /> : <p className="text-sm text-muted">本期暂无正文。</p>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-surface-2/25 px-5 py-3 text-[11px] text-muted sm:px-7">
              <span>内容由游戏服务端自动生成，仅作信息展示。</span>
              <Link href="/events" className="inline-flex items-center gap-1 font-medium text-brand-strong hover:underline">查看事件时间线 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
            </div>
          </article>
        </div>
      )}
      <div className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6 lg:px-8">
        <ApiReference content={newspaperArticle.api} title="日报 API 字段与接口" />
      </div>
    </div>
  );
}
