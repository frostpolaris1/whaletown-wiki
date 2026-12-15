import Link from '@site/src/components/Link';
import { getSnapshot, getServerNowSec } from '@site/src/lib/data';
import { formatDateTime, formatNumber } from '@site/src/lib/format';
import { RULE_SECTION_LABELS, RULES_VIRTUAL_SECTIONS } from '@site/src/lib/labels';
import { PageHeader } from '@site/src/components/PageHeader';
import { RuleValue } from '@site/src/components/RuleValue';
import { Icon } from '@site/src/components/Icon';

export function RulesView() {
  const snapshot = getSnapshot();
  const rules = snapshot.rules || {};
  const keys = Object.keys(rules);
  const primitiveKeys = keys.filter((key) => {
    const value = rules[key];
    return value === null || typeof value !== 'object';
  });
  const objectKeys = keys.filter((key) => {
    const value = rules[key];
    return value !== null && typeof value === 'object';
  });
  const visibleObjectKeys = objectKeys.filter((key) => !RULES_VIRTUAL_SECTIONS[key]);
  const virtualKeys = objectKeys.filter((key) => RULES_VIRTUAL_SECTIONS[key]);
  const now = getServerNowSec();

  const virtualStats: Record<string, string> = {
    agriculture: `${snapshot.farm?.crops?.length ?? 0} 种作物 · 种子与扩繁机制`,
    cooking: `${snapshot.cook?.dishes?.length ?? 0} 道料理 · 品质倍率与 Buff`,
    skills: `${snapshot.skills?.branches?.length ?? 0} 条分支 · ${(snapshot.skills?.branches || []).reduce((sum: number, branch: any) => sum + (branch.nodes?.length || 0), 0)} 个技能节点`,
    recipes: `${snapshot.recipes?.items?.length ?? 0} 个制作配方`,
  };

  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="ENCYCLOPEDIA · RULES"
        icon="BookOpen"
        title="游戏规则"
        description="鲸鲸小镇服务端规则全文（v1.6.0），按模块整理。数据来自公开接口 GET /rules?detail=full，与游戏内版本保持一致；数值型行情、补贴余额等会随时间变化，以游戏内实时状态为准。"
        meta={[
          { label: '规则版本', value: `v${snapshot.version}` },
          { label: '模块数量', value: `${visibleObjectKeys.length + virtualKeys.length} 个` },
          { label: '数据同步', value: formatDateTime(snapshot.generatedAt) },
        ]}
      />

      <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[224px_minmax(0,1fr)] lg:px-8">
        {/* Desktop table of contents */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-line bg-surface/70 p-3 sidebar-scroll">
            <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-muted">本页目录</div>
            <a href="#basic-params" className="block rounded-lg px-2 py-1.5 text-xs font-medium text-ink-2 hover:bg-surface-2 hover:text-ink">基础参数</a>
            {objectKeys.map((key) => (
              <a key={key} href={`#section-${key}`} className="block rounded-lg px-2 py-1.5 text-xs text-ink-2 hover:bg-surface-2 hover:text-ink">
                {RULE_SECTION_LABELS[key] || key}
              </a>
            ))}
          </div>
        </aside>

        <div className="min-w-0 space-y-6">
          {/* Mobile TOC */}
          <details className="wt-card p-4 lg:hidden">
            <summary className="cursor-pointer text-sm font-semibold text-ink">规则目录（{objectKeys.length + 1} 项）</summary>
            <div className="mt-3 grid grid-cols-2 gap-1">
              <a href="#basic-params" className="rounded-lg px-2 py-1.5 text-xs text-ink-2 hover:bg-surface-2">基础参数</a>
              {objectKeys.map((key) => (
                <a key={key} href={`#section-${key}`} className="rounded-lg px-2 py-1.5 text-xs text-ink-2 hover:bg-surface-2">
                  {RULE_SECTION_LABELS[key] || key}
                </a>
              ))}
            </div>
          </details>

          {/* Basic params */}
          <section id="basic-params" className="wt-card overflow-hidden">
            <div className="flex items-center gap-3 border-b border-line px-5 py-4">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-brand/20 bg-brand-soft text-brand"><Icon name="Scale" className="h-4 w-4" /></span>
              <div>
                <h2 className="text-base font-bold text-ink">基础参数</h2>
                <p className="text-[11px] text-muted">城镇规模、初始资源与核心常数</p>
              </div>
            </div>
            <div className="grid gap-px bg-line sm:grid-cols-2 xl:grid-cols-3">
              {primitiveKeys.map((key) => (
                <div key={key} id={`section-${key}`} className="bg-surface px-5 py-4">
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
                    <span>{RULE_SECTION_LABELS[key] || key}</span>
                    {RULE_SECTION_LABELS[key] && <code className="rounded bg-surface-2 px-1 py-px font-mono text-[10px]">{key}</code>}
                  </div>
                  <div className="mt-1.5 text-sm font-semibold text-ink">
                    <RuleValue value={rules[key]} />
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Object rule sections */}
          {objectKeys.map((key, index) => {
            const virtual = RULES_VIRTUAL_SECTIONS[key];
            const label = RULE_SECTION_LABELS[key] || key;
            if (virtual) {
              return (
                <article key={key} id={`section-${key}`} className="wt-card overflow-hidden">
                  <div className="flex flex-wrap items-center justify-between gap-4 p-5">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft font-mono text-[11px] font-semibold text-brand">{String(index + 1).padStart(2, '0')}</span>
                        <h2 className="text-base font-bold text-ink">{label}</h2>
                        <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">{key}</code>
                      </div>
                      <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{virtual.description}。完整数据已整理到独立图鉴页，便于筛选与检索。</p>
                      <p className="mt-1 text-[11px] text-muted">{virtualStats[key]}</p>
                    </div>
                    <Link href={virtual.href} className="wt-btn wt-btn-primary shrink-0">
                      打开{label}图鉴 <Icon name="ChevronRight" className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            }
            return (
              <article key={key} id={`section-${key}`} className="wt-card overflow-hidden">
                <header className="flex items-center gap-3 border-b border-line bg-surface-2/35 px-5 py-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface font-mono text-[11px] font-semibold text-brand">{String(index + 1).padStart(2, '0')}</span>
                  <div className="min-w-0">
                    <h2 className="text-base font-bold text-ink">{label}</h2>
                    <code className="font-mono text-[10px] text-muted">{key}</code>
                  </div>
                </header>
                <div className="p-5">
                  <RuleValue value={rules[key]} />
                </div>
              </article>
            );
          })}

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2/50 px-4 py-3 text-xs text-muted">
            <span>规则文本由服务端公共接口返回，未做删改；页面刷新于 {formatDateTime(now)}。</span>
            <div className="flex flex-wrap gap-3">
              <Link href="/api-docs?endpoint=GET%20%2Frules" className="inline-flex items-center gap-1 font-medium text-brand-strong hover:underline dark:text-brand">
                查看 /rules 接口 <Icon name="Code" className="h-3.5 w-3.5" />
              </Link>
              <Link href="/about" className="inline-flex items-center gap-1 font-medium text-brand-strong hover:underline dark:text-brand">
                数据口径 <Icon name="Database" className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
