import Link from '../components/Link';
import { getSnapshot, groupMarketItems } from '../lib/data';
import { formatNumber, slotLabel } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icon';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import recipesArticleRaw from '../content/articles/recipes.md?raw';

const recipesArticle = splitArticle(recipesArticleRaw);

const BASE_NAMES: Record<string, string> = { ORE: '矿石', WOOD: '木材', SALT: '晶盐', FRUIT: '水果', RUBBER: '橡胶' };
const SLOT_ORDER = ['backpack', 'vehicle', 'farm_tool', 'cookware', 'gear'];
const SLOT_ICONS: Record<string, string> = { backpack: 'Package', vehicle: 'Ship', farm_tool: 'Pickaxe', cookware: 'Utensils', gear: 'Wrench' };

function Range({ min, max }: { min?: number | null; max?: number | null }) {
  if (min === null || min === undefined) return <span className="text-muted">—</span>;
  if (max === null || max === undefined || min === max) return <span>{formatNumber(min)}</span>;
  return <span>{formatNumber(min)}–{formatNumber(max)}</span>;
}

export function RecipesView() {
  const snapshot = getSnapshot();
  const items = snapshot.recipes?.items || [];
  const names: Record<string, string> = { ...BASE_NAMES };
  for (const group of groupMarketItems(snapshot)) names[group.code] = group.name;
  const slots = [...new Set(items.map((item: any) => item.slot))].sort((a: any, b: any) => {
    const ia = SLOT_ORDER.indexOf(a);
    const ib = SLOT_ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });

  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="ENCYCLOPEDIA · CRAFTING"
        icon="Wrench"
        title="制作配方"
        description="背包、载具、农具与厨具的制作配方。带「需工坊」的配方需要可用制造工坊（WORKSHOP）场地；成品的载重、耐久等属性由制作时的随机种子决定，页面中的范围来自公开配方目录。"
        meta={[
          { label: '配方数量', value: `${items.length} 个` },
          { label: '装备类别', value: `${slots.length} 类` },
          { label: '数据来源', value: 'GET /recipes' },
          { label: '规则版本', value: `v${snapshot.version}` },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <GameplayArticle title="制作系统怎么玩：容器、工具与耐久" content={recipesArticle.guide} icon="Wrench" />
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted">快速跳转：</span>
          {slots.map((slot: any) => (
            <a key={slot} href={`#slot-${slot}`} className="wt-badge bg-surface transition-colors hover:border-brand/40 hover:text-brand-strong dark:hover:text-brand">
              {slotLabel(slot)} · {items.filter((item: any) => item.slot === slot).length}
            </a>
          ))}
          <Link href="/rules#section-gear_maintenance" className="ml-auto text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">耐久与维修规则 →</Link>
        </div>

        {slots.map((slot: any) => {
          const slotItems = items.filter((item: any) => item.slot === slot);
          return (
            <section key={slot} id={`slot-${slot}`} className="space-y-3">
              <div className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl border border-brand/20 bg-brand-soft text-brand"><Icon name={SLOT_ICONS[slot] || 'Box'} className="h-4 w-4" /></span>
                <h2 className="text-base font-bold text-ink">{slotLabel(slot)}</h2>
                <span className="wt-badge">{slotItems.length} 个配方</span>
              </div>
              <div className="grid gap-4 lg:grid-cols-2">
                {slotItems.map((recipe: any) => (
                  <article key={recipe.recipe_id} id={`recipe-${recipe.recipe_id}`} className="wt-card scroll-mt-24 overflow-hidden">
                    <div className="flex items-start justify-between gap-3 border-b border-line bg-surface-2/30 px-5 py-4">
                      <div className="flex items-start gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500/20 to-teal-500/15 text-sky-700 dark:text-sky-300"><Icon name={SLOT_ICONS[slot] || 'Box'} className="h-5 w-5" /></span>
                        <div>
                          <h3 className="font-bold text-ink">{recipe.name}</h3>
                          <code className="mt-0.5 block font-mono text-[10px] text-muted">{recipe.recipe_id}</code>
                        </div>
                      </div>
                      <div className="flex flex-wrap justify-end gap-1.5">
                        {recipe.requires_workshop && <span className="wt-badge border-amber-500/25 bg-amber-500/10 text-[10px] text-amber-700 dark:text-amber-300">需工坊</span>}
                        {recipe.equip_required_skill_id && <span className="wt-badge border-violet-500/25 bg-violet-500/10 text-[10px] text-violet-700 dark:text-violet-300">需技能</span>}
                      </div>
                    </div>
                    <div className="p-5">
                      <div>
                        <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-muted">材料</div>
                        <div className="flex flex-wrap gap-1.5">
                          {Object.entries(recipe.materials || {}).map(([code, qty]) => (
                            <Link key={code} href={`/items?item=${encodeURIComponent(code)}`} className="wt-badge border-line bg-surface-2 text-[11px] text-ink-2 hover:border-brand/40 hover:text-brand-strong dark:hover:text-brand">
                              {names[code] || code} <span className="font-semibold text-ink">×{String(qty)}</span>
                            </Link>
                          ))}
                        </div>
                      </div>

                      {recipe.equip_required_skill_id && (
                        <div className="mt-3 rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-[11px] text-ink-2">
                          装备要求：<span className="font-medium text-ink">{recipe.equip_required_skill_name || recipe.equip_required_skill_id}</span>
                          <code className="ml-1.5 font-mono text-[10px] text-muted">{recipe.equip_required_skill_id}</code>
                        </div>
                      )}

                      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {recipe.carry_range && (
                          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                            <div className="text-[10px] text-muted">负重加成</div>
                            <div className="mt-0.5 text-sm font-semibold text-ink"><Range min={recipe.carry_range[0]} max={recipe.carry_range[1]} /></div>
                          </div>
                        )}
                        {recipe.max_toll_range && (
                          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                            <div className="text-[10px] text-muted">最高路费</div>
                            <div className="mt-0.5 text-sm font-semibold text-ink"><Range min={recipe.max_toll_range[0]} max={recipe.max_toll_range[1]} /></div>
                          </div>
                        )}
                        {recipe.seed_uses_range && (
                          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                            <div className="text-[10px] text-muted">种子使用次数</div>
                            <div className="mt-0.5 text-sm font-semibold text-ink"><Range min={recipe.seed_uses_range[0]} max={recipe.seed_uses_range[1]} /></div>
                          </div>
                        )}
                        {recipe.durability !== undefined && recipe.durability !== null && (
                          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                            <div className="text-[10px] text-muted">基础耐久</div>
                            <div className="mt-0.5 text-sm font-semibold text-ink">{formatNumber(recipe.durability)}</div>
                          </div>
                        )}
                        {recipe.max_repairs !== undefined && recipe.max_repairs !== null && (
                          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                            <div className="text-[10px] text-muted">最大维修次数</div>
                            <div className="mt-0.5 text-sm font-semibold text-ink">{formatNumber(recipe.max_repairs)}</div>
                          </div>
                        )}
                        {(recipe.repair_rubber_patch !== undefined || recipe.repair_rubber_overhaul !== undefined) && (
                          <div className="rounded-xl border border-line bg-surface-2/40 px-3 py-2">
                            <div className="text-[10px] text-muted">橡胶修补 / 大修</div>
                            <div className="mt-0.5 text-sm font-semibold text-ink">{recipe.repair_rubber_patch ?? '—'} / {recipe.repair_rubber_overhaul ?? '—'}</div>
                          </div>
                        )}
                      </div>

                      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-line pt-3 text-[11px] text-muted">
                        <span>{recipe.requires_workshop ? '需要可用制造工坊场地' : '无需工坊，可手搓制作'}</span>
                        <Link href={`/items?item=${encodeURIComponent(recipe.recipe_id)}`} className="inline-flex items-center gap-1 font-medium text-brand-strong hover:underline dark:text-brand">
                          查看成品行情 <Icon name="ChevronRight" className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          );
        })}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2/50 px-4 py-3 text-[11px] text-muted">
          <span>配方数据来自 GET /recipes；具体属性范围会随制作随机种子浮动，装备中的工具才提供加成。</span>
          <div className="flex flex-wrap gap-3">
            <Link href="/rules#section-recipes" className="font-medium text-brand-strong hover:underline dark:text-brand">相关规则 →</Link>
            <Link href="/skills" className="font-medium text-brand-strong hover:underline dark:text-brand">技能树 →</Link>
            <Link href="/items" className="font-medium text-brand-strong hover:underline dark:text-brand">装备行情 →</Link>
          </div>
        </div>
        <ApiReference content={recipesArticle.api} title="制作 API 字段与接口" />
      </div>
    </div>
  );
}
