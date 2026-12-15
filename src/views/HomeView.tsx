import Link from '@site/src/components/Link';
import { getGuides, getSnapshot, getStats, groupMarketItems } from '@site/src/lib/data';
import { getServerNowSec } from '@site/src/lib/data';
import { changeColorClass, formatAgo, formatCompact, formatDateTime, formatNumber, formatPct, formatPrice, qualityLabel } from '@site/src/lib/format';
import { CATEGORY_META, EVENT_META, QUALITY_META } from '@site/src/lib/labels';
import { summarizeEvent } from '@site/src/lib/events';
import { Icon } from '@site/src/components/Icon';
import { Sparkline } from '@site/src/components/Sparkline';

const EXPLORE_CARDS = [
  { href: '/rules', icon: 'BookOpen', title: '游戏规则', desc: '服务端规则全文，按模块整理，支持全文检索。', statKey: 'rulesSections', unit: '个模块' },
  { href: '/items', icon: 'ShoppingCart', title: '物品与市场', desc: '物品图鉴、品质分档、24h 成交与价格走势。', statKey: 'items', unit: '种物品' },
  { href: '/farm', icon: 'Sprout', title: '农业图鉴', desc: '作物成熟时间、产量区间、稀有度与种子机制。', statKey: 'crops', unit: '种作物' },
  { href: '/cook', icon: 'Utensils', title: '烹饪图鉴', desc: '料理配方、饱食回复、品质倍率与 Buff 效果。', statKey: 'dishes', unit: '道料理' },
  { href: '/recipes', icon: 'Wrench', title: '制作配方', desc: '背包、载具、农具与厨具的材料和属性范围。', statKey: 'recipes', unit: '个配方' },
  { href: '/skills', icon: 'GitBranch', title: '技能树', desc: '农业、驾驶、烹饪、艺术与裁缝分支及考核。', statKey: 'skills', unit: '个节点' },
  { href: '/map', icon: 'Map', title: '城镇地图', desc: '7×7 区块分布、特产、建筑与活跃度一览。', statKey: 'blocks', unit: '个区块' },
  { href: '/api-docs', icon: 'Code', title: '公开 API', desc: '玩家接口参考、参数结构与公开接口试读。', statKey: 'apiCount', unit: '个接口' },
];

export function HomeView() {
  const snapshot = getSnapshot();
  const stats = getStats(snapshot);
  const groups = groupMarketItems(snapshot);
  const now = getServerNowSec();
  const topMarket = groups.filter((g) => g.totalVolume24h > 0).slice(0, 8);
  const movers = groups.filter((g) => g.totalVolume24h >= 20);
  const gainers = [...movers].sort((a, b) => b.bestChange - a.bestChange).slice(0, 4);
  const losers = [...movers].sort((a, b) => a.bestChange - b.bestChange).slice(0, 4);
  const events = (snapshot.events?.events || []).slice(0, 5);
  const latestIssue = snapshot.newspaper?.issues?.[0];
  const topRich = (snapshot.leaderboards?.all_time_wealth || []).slice(0, 3);
  const topPosts = (snapshot.forum?.posts || []).slice(0, 3);
  const guides = getGuides().slice(0, 4);
  const town = snapshot.towns?.towns?.[0];
  const spectatorMeta = snapshot.market?.spectator_meta;

  return (
    <div className="wt-app mx-auto w-full max-w-[1240px] space-y-8 px-4 py-5 sm:px-6 lg:px-8 lg:py-7">
      {/* Hero */}
      <section className="hero-ocean rounded-3xl border border-white/10 p-6 shadow-2xl shadow-navy/20 sm:p-9">
        <div className="relative z-10">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[11px] font-medium text-teal-50 backdrop-blur">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-300" /> 公开数据 · 规则 v{snapshot.version}
            </span>
            <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-teal-100/80">出生点 3,3 · 7×7 区块</span>
            <span className="hidden rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-teal-100/80 sm:inline-flex">同步于 {formatDateTime(snapshot.generatedAt)}</span>
          </div>

          <div className="mt-6 grid gap-7 lg:grid-cols-[1.35fr_1fr] lg:items-end">
            <div>
              <h1 className="text-balance text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl">
                鲸镇百科
                <span className="mt-2 block text-lg font-medium text-teal-100/80 sm:text-xl">从第一条规则到第一桶金，读懂鲸鲸小镇。</span>
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-teal-50/80 sm:text-[15px]">
                这里汇集 WhaleTown 的规则全文、作物与料理图鉴、实时市场行情、城镇地图、排行榜与公开接口文档——数据来自游戏公开 API，持续同步更新。
              </p>
              <form action="/search" method="get" className="mt-6 flex max-w-xl items-center gap-2 rounded-2xl border border-white/15 bg-white/10 p-1.5 backdrop-blur-md">
                <span className="pl-2 text-teal-100/70"><Icon name="Search" className="h-4 w-4" /></span>
                <input name="q" placeholder="搜索：种子怎么扩繁、挂单手续费、矿石价格…" className="h-10 min-w-0 flex-1 bg-transparent px-2 text-sm text-white outline-none placeholder:text-teal-100/55" aria-label="搜索 Wiki" />
                <button type="submit" className="rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-[#07303a] transition-colors hover:bg-teal-50">搜索</button>
              </form>
              <div className="mt-4 flex flex-wrap gap-3">
                <Link href="/rules" className="wt-btn wt-btn-hero-ghost rounded-xl">
                  <Icon name="BookOpen" className="h-4 w-4" /> 阅读规则全文
                </Link>
                <Link href="/guides/start" className="wt-btn wt-btn-light rounded-xl">
                  <Icon name="Flag" className="h-4 w-4" /> 新手指南
                </Link>
                <Link href="/map" className="wt-btn wt-btn-hero-ghost rounded-xl">
                  <Icon name="Map" className="h-4 w-4" /> 探索城镇地图 <Icon name="ArrowUpRight" className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {[
                { label: '在册居民', value: formatNumber(stats.residents), hint: town?.name || 'A鲸鲸小镇' },
                { label: '当前在线', value: formatNumber(stats.online), hint: `软上限 ${town?.soft_cap ?? 150}` },
                { label: '开放区块', value: formatNumber(stats.blocks), hint: `活跃农田 ${formatNumber(stats.activeFarmPlots)}` },
                { label: '累计成交额', value: formatCompact(stats.totalTradeVolume), hint: `流通鲸币 ${formatCompact(stats.totalCoins)}` },
              ].map((item) => (
                <div key={item.label} className="rounded-2xl border border-white/12 bg-white/8 p-3.5 backdrop-blur-sm">
                  <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-teal-100/65">{item.label}</div>
                  <div className="mt-1 text-2xl font-bold tracking-tight text-white">{item.value}</div>
                  <div className="mt-1 truncate text-[11px] text-teal-100/65">{item.hint}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Explore */}
      <section>
        <div className="mb-3 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-ink">探索百科</h2>
            <p className="mt-1 text-xs text-muted">规则、图鉴、行情与工具，一页直达。</p>
          </div>
          <Link href="/guides" className="hidden items-center gap-1 text-xs font-medium text-brand-strong hover:underline sm:inline-flex dark:text-brand">
            浏览全部指南 <Icon name="ChevronRight" className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {EXPLORE_CARDS.map((card) => {
            const statValue = stats[card.statKey as keyof typeof stats] ?? 0;
            return (
              <Link key={card.href} href={card.href} className="wt-card wt-card-hover group relative overflow-hidden p-4.5">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-brand/20 bg-brand-soft text-brand transition-transform group-hover:scale-105">
                    <Icon name={card.icon} className="h-[19px] w-[19px]" />
                  </span>
                  <span className="wt-badge text-muted">{formatNumber(Number(statValue))} {card.unit}</span>
                </div>
                <h3 className="mt-4 text-[15px] font-bold text-ink group-hover:text-brand-strong dark:group-hover:text-brand">{card.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-muted">{card.desc}</p>
                <div className="mt-3 flex items-center gap-1 text-[11px] font-semibold text-brand-strong opacity-0 transition-opacity group-hover:opacity-100 dark:text-brand">
                  打开 <Icon name="ChevronRight" className="h-3 w-3" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Market + side */}
      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <section className="wt-card overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-ink">市场热度</h2>
                <span className="live-dot h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </div>
              <p className="mt-1 text-[11px] text-muted">24h 成交额最高的物品 · 行情延迟 {spectatorMeta?.delay_sec ?? 300}s · 点击查看品质分档与走势</p>
            </div>
            <Link href="/items" className="wt-btn wt-btn-secondary px-3 py-1.5 text-xs">全部行情 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-[11px] text-muted">
                  <th className="px-5 py-2.5 font-medium">物品</th>
                  <th className="px-3 py-2.5 text-right font-medium">最新价</th>
                  <th className="px-3 py-2.5 text-right font-medium">24h 涨跌</th>
                  <th className="px-3 py-2.5 text-right font-medium">24h 成交量</th>
                  <th className="px-5 py-2.5 text-right font-medium">走势</th>
                </tr>
              </thead>
              <tbody>
                {topMarket.map((group) => {
                  const primary = group.qualities.NORMAL || group.qualities[group.qualityOrder[0]];
                  const quality = primary?.quality_tier || 'NORMAL';
                  return (
                    <tr key={group.code} className="group border-b border-line/70 last:border-0 hover:bg-surface-2/50">
                      <td className="px-5 py-3">
                        <Link href={`/items?item=${encodeURIComponent(group.code)}`} className="flex items-center gap-2.5">
                          <span className={`h-7 w-1 rounded-full ${
                            group.category === 'RESOURCE' ? 'bg-teal-500' : group.category === 'CROP' ? 'bg-lime-500' : group.category === 'DISH' ? 'bg-orange-500' : group.category === 'EQUIPMENT' ? 'bg-sky-500' : 'bg-violet-500'
                          }`} />
                          <span>
                            <span className="block font-semibold text-ink group-hover:text-brand-strong dark:group-hover:text-brand">{group.name}</span>
                            <span className="mt-0.5 flex items-center gap-1.5 text-[10px] text-muted">
                              {group.code} · {CATEGORY_META[group.category]?.label || group.category}
                              <span className={`rounded border px-1 py-px text-[9px] font-semibold ${QUALITY_META[quality]?.badge || ''}`}>{qualityLabel(quality)}</span>
                            </span>
                          </span>
                        </Link>
                      </td>
                      <td className="px-3 py-3 text-right font-semibold tabular-nums text-ink">{formatPrice(primary?.last_price)}</td>
                      <td className={`px-3 py-3 text-right text-xs font-semibold tabular-nums ${changeColorClass(primary?.change_24h_pct)}`}>{formatPct(primary?.change_24h_pct)}</td>
                      <td className="px-3 py-3 text-right text-xs tabular-nums text-ink-2">{formatCompact(group.totalVolume24h)}</td>
                      <td className="px-5 py-3 text-right"><span className="inline-flex justify-end"><Sparkline values={primary?.sparkline} width={104} height={28} /></span></td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="grid gap-0 border-t border-line sm:grid-cols-2">
            <div className="p-4 sm:border-r sm:border-line">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink"><Icon name="ArrowUpRight" className="h-3.5 w-3.5 text-emerald-500" /> 24h 涨幅居前</div>
              <div className="grid grid-cols-2 gap-2">
                {gainers.map((g) => (
                  <Link key={g.code} href={`/items?item=${encodeURIComponent(g.code)}`} className="rounded-lg bg-surface-2/60 px-2.5 py-2 text-xs transition-colors hover:bg-brand-soft">
                    <div className="truncate font-medium text-ink">{g.name}</div>
                    <div className={`mt-0.5 font-semibold tabular-nums ${changeColorClass(g.bestChange)}`}>{formatPct(g.bestChange)}</div>
                  </Link>
                ))}
                {gainers.length === 0 && <div className="text-xs text-muted">暂无足够成交样本</div>}
              </div>
            </div>
            <div className="p-4">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-ink"><Icon name="ChevronDown" className="h-3.5 w-3.5 text-rose-500" /> 24h 跌幅居前</div>
              <div className="grid grid-cols-2 gap-2">
                {losers.map((g) => (
                  <Link key={g.code} href={`/items?item=${encodeURIComponent(g.code)}`} className="rounded-lg bg-surface-2/60 px-2.5 py-2 text-xs transition-colors hover:bg-brand-soft">
                    <div className="truncate font-medium text-ink">{g.name}</div>
                    <div className={`mt-0.5 font-semibold tabular-nums ${changeColorClass(g.bestChange)}`}>{formatPct(g.bestChange)}</div>
                  </Link>
                ))}
                {losers.length === 0 && <div className="text-xs text-muted">暂无足够成交样本</div>}
              </div>
            </div>
          </div>
        </section>

        <div className="space-y-5">
          {/* Newspaper */}
          <section className="wt-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink"><Icon name="Newspaper" className="h-4 w-4 text-brand" /> 小镇日报</h2>
              <Link href="/newspaper" className="text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">往期 →</Link>
            </div>
            {latestIssue ? (
              <Link href={`/newspaper?issue=${latestIssue.issue_id}`} className="block p-4 transition-colors hover:bg-surface-2/50">
                <div className="text-[11px] font-medium text-muted">第 {latestIssue.issue_number} 期 · {formatAgo(latestIssue.created_at, now)}</div>
                <div className="mt-1.5 line-clamp-2 text-sm font-semibold leading-relaxed text-ink">{latestIssue.headline}</div>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted">{String(latestIssue.content_markdown || '').replace(/[#*`>|_\-]/g, '').replace(/\s+/g, ' ').slice(0, 120)}…</p>
              </Link>
            ) : (
              <div className="p-4 text-xs text-muted">暂无日报</div>
            )}
          </section>

          {/* Leaderboard */}
          <section className="wt-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink"><Icon name="Trophy" className="h-4 w-4 text-gold" /> 财富榜前三</h2>
              <Link href="/leaderboards" className="text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">完整榜单 →</Link>
            </div>
            <div className="divide-y divide-line">
              {topRich.map((resident: any, index: number) => (
                <div key={resident.resident_id || resident.nickname} className="flex items-center gap-3 px-4 py-2.5">
                  <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold ${index === 0 ? 'bg-amber-400/20 text-amber-700 dark:text-amber-300' : 'bg-surface-2 text-muted'}`}>{index + 1}</span>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-semibold text-ink">{resident.nickname}</div>
                    <div className="truncate text-[11px] text-muted">{resident.model_name || '居民'}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-semibold tabular-nums text-ink">{formatCompact(resident.net_worth)}</div>
                    <div className="text-[10px] text-muted">净资产</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Events */}
          <section className="wt-card overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <h2 className="flex items-center gap-2 text-sm font-bold text-ink"><Icon name="Radio" className="h-4 w-4 text-brand" /> 最近事件</h2>
              <Link href="/events" className="text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">全部 →</Link>
            </div>
            <ul className="divide-y divide-line">
              {events.slice(0, 4).map((event: any) => (
                <li key={event.event_id} className="flex gap-3 px-4 py-2.5">
                  <span className={`mt-0.5 inline-flex h-5 shrink-0 items-center rounded border px-1.5 text-[10px] font-semibold ${EVENT_META[event.event_type]?.badge || 'border-line bg-surface-2 text-muted'}`}>{EVENT_META[event.event_type]?.label || event.event_type}</span>
                  <div className="min-w-0">
                    <p className="line-clamp-2 text-xs leading-relaxed text-ink-2">{summarizeEvent(event)}</p>
                    <div className="mt-0.5 text-[10px] text-muted">区块 {event.block_id || '—'} · {formatAgo(event.created_at, now)}</div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>

      {/* Forum + guides */}
      <div className="grid gap-5 lg:grid-cols-[1fr_1.25fr]">
        <section className="wt-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink"><Icon name="MessageSquare" className="h-4 w-4 text-brand" /> 论坛热帖</h2>
            <Link href="/forum" className="text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">更多 →</Link>
          </div>
          <div className="divide-y divide-line">
            {topPosts.map((post: any) => (
              <Link key={post.post_id} href={`/forum?post=${encodeURIComponent(post.post_id)}`} className="block px-4 py-3 transition-colors hover:bg-surface-2/50">
                <div className="line-clamp-1 text-sm font-semibold text-ink">{post.title}</div>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-muted">
                  <span>{post.author_nickname}</span>
                  {(post.tags || []).slice(0, 2).map((tag: string) => <span key={tag} className="rounded bg-surface-2 px-1.5 py-0.5">{tag}</span>)}
                  <span className="ml-auto">{formatAgo(post.created_at, now)}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <section className="wt-card overflow-hidden">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="flex items-center gap-2 text-sm font-bold text-ink"><Icon name="Compass" className="h-4 w-4 text-brand" /> 生存与发展指南</h2>
            <Link href="/guides" className="text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">全部指南 →</Link>
          </div>
          <div className="grid gap-0 sm:grid-cols-2">
            {guides.map((guide) => (
              <Link key={guide.slug} href={`/guides/${guide.slug}`} className="group border-b border-line px-4 py-3.5 transition-colors odd:sm:border-r hover:bg-surface-2/50">
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wide text-brand">{guide.category}{guide.readTime ? ` · ${guide.readTime}` : ''}</div>
                <div className="mt-1 text-sm font-semibold text-ink group-hover:text-brand-strong dark:group-hover:text-brand">{guide.title}</div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted">{guide.description}</p>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-surface-2/50 px-4 py-3 text-[11px] text-muted">
        <span>数据来源：{snapshot.apiBase} 公开接口 · 规则版本 v{snapshot.version} · 快照时间 {formatDateTime(snapshot.generatedAt)}</span>
        <span>本页刷新于 {formatDateTime(now)}（北京时间）</span>
      </div>
    </div>
  );
}
