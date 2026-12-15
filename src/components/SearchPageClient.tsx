import { withBase } from '../lib/base';
import { useEffect, useMemo, useState } from 'react';
import Fuse from 'fuse.js';
import Link from './Link';
import { Icon } from './Icon';

interface SearchEntry {
  id: string;
  type: string;
  title: string;
  subtitle: string;
  description: string;
  keywords: string;
  url: string;
}

let moduleCache: SearchEntry[] | null = null;

const SUGGESTIONS = ['规则', '种子', '扩繁', '挑食', '挂单', '种植', '花园', '仓库', '驾照', '矿石', '麦饼', '园林学'];

export function SearchPageClient() {
  const [query, setQuery] = useState('');
  const [entries, setEntries] = useState<SearchEntry[]>(moduleCache || []);
  const [loading, setLoading] = useState(!moduleCache);
  const [error, setError] = useState('');
  const [type, setType] = useState('ALL');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const q = new URLSearchParams(window.location.search).get('q');
      if (q) setQuery(q);
    }
    if (moduleCache) return;
    let cancelled = false;
    setLoading(true);
    fetch(withBase('/search-index.json'))
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (cancelled) return;
        moduleCache = data.entries || [];
        setEntries(moduleCache || []);
      })
      .catch(() => {
        if (!cancelled) setError('搜索索引加载失败，请刷新页面重试。');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, []);

  const fuse = useMemo(
    () =>
      new Fuse(entries, {
        keys: [
          {name: 'title', weight: 0.4},
          {name: 'subtitle', weight: 0.2},
          {name: 'keywords', weight: 0.25},
          {name: 'description', weight: 0.15},
        ],
        threshold: 0.32,
        ignoreLocation: true,
        minMatchCharLength: 1,
      }),
    [entries],
  );

  const matched = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const exact = entries.filter((entry) => `${entry.title} ${entry.subtitle} ${entry.keywords} ${entry.description}`.toLowerCase().includes(q));
    const fuzzy = fuse.search(q, {limit: 200}).map((result) => result.item);
    const merged = new Map<string, SearchEntry>();
    for (const entry of [...exact, ...fuzzy]) merged.set(entry.id, entry);
    return [...merged.values()];
  }, [entries, fuse, query]);

  const typeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const entry of matched) counts.set(entry.type, (counts.get(entry.type) || 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [matched]);

  const visible = useMemo(() => (type === 'ALL' ? matched : matched.filter((entry) => entry.type === type)).slice(0, 80), [matched, type]);

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    if (typeof window !== 'undefined') window.history.replaceState(null, '', q ? `/search?q=${encodeURIComponent(q)}` : '/search');
  };

  return (
    <div className="wt-app space-y-5">
      <form onSubmit={submit} className="wt-card flex items-center gap-2 p-2">
        <span className="pl-2 text-brand"><Icon name="Search" className="h-5 w-5" /></span>
        <input value={query} onChange={(event) => { setQuery(event.target.value); setType('ALL'); }} placeholder="搜索规则、物品、作物、料理、技能、地块、接口、指南…" className="h-11 min-w-0 flex-1 bg-transparent px-2 text-sm text-ink outline-none placeholder:text-muted" aria-label="搜索关键词" autoFocus />
        {query && <button type="button" onClick={() => setQuery('')} className="wt-btn wt-btn-ghost px-2 py-1.5 text-xs">清空</button>}
        <button type="submit" className="wt-btn wt-btn-primary text-xs">搜索</button>
      </form>

      {loading && (
        <div className="wt-card flex items-center justify-center gap-2 py-16 text-sm text-muted">
          <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-line border-t-brand" /> 正在加载搜索索引…
        </div>
      )}
      {!loading && error && <div className="wt-card px-4 py-16 text-center text-sm text-rose-500">{error}</div>}

      {!loading && !error && !query.trim() && (
        <div className="wt-card p-6">
          <h2 className="text-sm font-bold text-ink">输入关键词开始搜索</h2>
          <p className="mt-1 text-xs text-muted">当前索引共 {entries.length} 条，覆盖规则模块、59 种物品、22 种作物、15 道料理、制作配方、技能节点、49 个区块、玩家接口参考、指南、日报与论坛帖子。</p>
          <div className="mt-4 flex flex-wrap gap-2">
            {SUGGESTIONS.map((word) => (
              <button key={word} onClick={() => setQuery(word)} className="wt-badge bg-surface-2 px-3 py-1.5 text-xs text-ink-2 transition-colors hover:border-brand/40 hover:text-brand-strong">{word}</button>
            ))}
          </div>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            {[
              {href: '/rules', icon: 'BookOpen', title: '游戏规则全文', desc: '按模块浏览 v1.6.0 全部规则'},
              {href: '/items', icon: 'ShoppingCart', title: '物品与市场', desc: '搜索物品代码与品质分档'},
              {href: '/guides/start', icon: 'Flag', title: '新手指南', desc: '从零开始的第一天行动路线'},
            ].map((item) => (
              <Link key={item.href} href={item.href} className="rounded-xl border border-line bg-surface-2/40 p-3.5 transition-colors hover:border-brand/40">
                <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name={item.icon} className="h-4 w-4 text-brand" /> {item.title}</div>
                <p className="mt-1.5 text-[11px] text-muted">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      )}

      {!loading && !error && query.trim() && (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-muted">找到 <b className="font-semibold text-ink">{matched.length}</b> 条与「{query.trim()}」相关的结果</span>
            {typeCounts.length > 0 && (
              <div className="ml-auto flex flex-wrap gap-1.5">
                <button onClick={() => setType('ALL')} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${type === 'ALL' ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>全部 {matched.length}</button>
                {typeCounts.map(([typeName, count]) => (
                  <button key={typeName} onClick={() => setType(typeName)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${type === typeName ? 'border-brand bg-brand-soft text-brand-strong' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>{typeName} {count}</button>
                ))}
              </div>
            )}
          </div>

          {visible.length === 0 ? (
            <div className="wt-card px-4 py-16 text-center">
              <div className="text-sm font-medium text-ink">没有找到相关条目</div>
              <p className="mt-1 text-xs text-muted">试试更短的关键词，或切换到「全部」类型；也可以使用代码/英文名搜索。</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visible.map((entry) => (
                <Link key={entry.id} href={entry.url} className="wt-card wt-card-hover group block p-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="wt-badge border-brand/20 bg-brand-soft text-[10px] text-brand-strong">{entry.type}</span>
                    <h2 className="text-sm font-bold text-ink group-hover:text-brand-strong">{entry.title}</h2>
                    {entry.subtitle && <span className="ml-auto max-w-full truncate text-[11px] text-muted">{entry.subtitle}</span>}
                  </div>
                  {entry.description && <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{entry.description}</p>}
                </Link>
              ))}
              {matched.length > visible.length && <p className="text-center text-[11px] text-muted">共 {matched.length} 条，当前显示前 {visible.length} 条；可加关键词或按类型筛选缩小范围。</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
