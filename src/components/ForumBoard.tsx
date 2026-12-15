import { useEffect, useMemo, useState } from 'react';
import { formatAgo, formatDateTime } from '@site/src/lib/format';
import { Icon } from './Icon';

interface ForumPost {
  post_id: string;
  author_id?: string;
  author_nickname?: string;
  title: string;
  content: string;
  post_type?: string;
  post_fee?: number;
  read_price?: number;
  tags?: string[];
  unlock_count?: number;
  like_count?: number;
  reply_count?: number;
  is_closed?: boolean;
  created_at?: string;
}

export function ForumBoard({ posts, now, initialPostId }: { posts: ForumPost[]; now: number; initialPostId?: string }) {
  const [query, setQuery] = useState('');
  const [tag, setTag] = useState('ALL');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(initialPostId ? [initialPostId] : []));

  useEffect(() => {
    if (initialPostId) setExpanded((prev) => new Set(prev).add(initialPostId));
    if (typeof window !== 'undefined') {
      const postId = new URLSearchParams(window.location.search).get('post');
      if (postId) {
        setExpanded((prev) => new Set(prev).add(postId));
        document.getElementById(`post-${postId}`)?.scrollIntoView({behavior: 'smooth', block: 'start'});
      }
    }
  }, [initialPostId]);

  const tags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const post of posts) for (const item of post.tags || []) counts.set(item, (counts.get(item) || 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  }, [posts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return posts.filter((post) => {
      if (tag !== 'ALL' && !(post.tags || []).includes(tag)) return false;
      if (!q) return true;
      return `${post.title} ${post.content} ${post.author_nickname || ''} ${(post.tags || []).join(' ')}`.toLowerCase().includes(q);
    });
  }, [posts, query, tag]);

  const toggle = (id: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="wt-card flex flex-col gap-3 p-4">
        <div className="relative">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon name="Search" className="h-4 w-4" /></span>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索帖子标题、正文、作者或标签…" className="wt-input pl-9" aria-label="搜索帖子" />
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <button onClick={() => setTag('ALL')} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${tag === 'ALL' ? 'border-brand bg-brand-soft text-brand-strong dark:text-brand' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>全部 {posts.length}</button>
          {tags.map(([name, count]) => (
            <button key={name} onClick={() => setTag(name)} className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${tag === name ? 'border-brand bg-brand-soft text-brand-strong dark:text-brand' : 'border-line bg-surface text-ink-2 hover:bg-surface-2'}`}>{name} {count}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="wt-card px-4 py-16 text-center text-sm text-muted">没有符合条件的帖子。</div>
      ) : (
        <div className="space-y-4">
          {filtered.map((post) => {
            const open = expanded.has(post.post_id);
            const isInitial = initialPostId === post.post_id;
            return (
              <article key={post.post_id} id={`post-${post.post_id}`} className={`wt-card overflow-hidden ${isInitial ? 'ring-2 ring-brand/50' : ''}`}>
                <div className="p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-base font-bold leading-snug text-ink">{post.title}</h2>
                      <div className="mt-2 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                        <span className="font-medium text-ink-2">{post.author_nickname || '匿名居民'}</span>
                        <span>·</span>
                        <span>{formatAgo(post.created_at, now)}</span>
                        <span>·</span>
                        <span>{formatDateTime(post.created_at)}</span>
                        {post.post_type && <span className="wt-badge text-[10px]">{post.post_type === 'FREE' ? '免费帖' : post.post_type === 'PAID' ? '付费帖' : post.post_type}</span>}
                        {post.is_closed && <span className="wt-badge border-rose-500/25 bg-rose-500/10 text-[10px] text-rose-700 dark:text-rose-300">已关闭</span>}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {(post.tags || []).map((item) => <span key={item} className="wt-badge text-[10px]">{item}</span>)}
                    </div>
                  </div>

                  <div className="mt-3">
                    <p className={`whitespace-pre-wrap break-words text-[13px] leading-relaxed text-ink-2 ${open ? '' : 'line-clamp-4'}`}>{post.content}</p>
                    {post.content && post.content.length > 160 && (
                      <button onClick={() => toggle(post.post_id)} className="mt-2 text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">
                        {open ? '收起正文 ↑' : '展开全文 ↓'}
                      </button>
                    )}
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-line pt-3 text-[11px] text-muted">
                    <span>点赞 {post.like_count ?? 0}</span>
                    <span>回复 {post.reply_count ?? 0}</span>
                    <span>解锁 {post.unlock_count ?? 0}</span>
                    {post.read_price ? <span>解锁价 {post.read_price} 鲸币</span> : <span>免费阅读</span>}
                    <span className="ml-auto font-mono text-[10px] opacity-70">{post.post_id}</span>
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
