import Link from '../components/Link';
import { getSnapshot } from '../lib/data';
import { formatNumber } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { RuleValue } from '../components/RuleValue';
import { Icon } from '../components/Icon';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import skillsArticleRaw from '../content/articles/skills.md?raw';

const skillsArticle = splitArticle(skillsArticleRaw);

const BRANCH_ICONS: Record<string, string> = { agriculture: 'Sprout', driving: 'Route', cooking: 'Utensils', art: 'Sparkles', tailor: 'Layers' };

function MaterialChips({ materials, names }: { materials?: Record<string, number>; names: Record<string, string> }) {
  if (!materials || Object.keys(materials).length === 0) return <span className="text-muted">无</span>;
  return (
    <div className="flex flex-wrap gap-1.5">
      {Object.entries(materials).map(([key, value]) => (
        <span key={key} className="wt-badge">{names[key] || key} <span className="font-semibold text-ink">×{String(value)}</span></span>
      ))}
    </div>
  );
}

export function SkillsView() {
  const snapshot = getSnapshot();
  const skills = snapshot.skills || {};
  const branches = skills.branches || [];
  const totalNodes = branches.reduce((sum: number, branch: any) => sum + (branch.nodes?.length || 0), 0);
  const names: Record<string, string> = { ORE: '矿石', WOOD: '木材', SALT: '晶盐', FRUIT: '水果', RUBBER: '橡胶' };
  for (const crop of snapshot.farm?.crops || []) names[crop.crop_code] = crop.name;
  const skillLabels: Record<string, string> = {};
  for (const branch of branches) {
    for (const node of branch.nodes || []) skillLabels[node.skill_id] = node.name;
  }
  const examRules = skills.exam_rules || {};
  const licenses = skills.driving_license_requirements || {};
  const horticulture = skills.horticulture_rules || {};
  const plotProgression: any[] = horticulture.public_plot_progression || [];

  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="ENCYCLOPEDIA · SKILLS"
        icon="GitBranch"
        title="技能树"
        description="农业与园林、驾驶、烹饪、艺术与裁缝五条分支，共 24 个技能节点。学习技能需要消耗材料并完成考核；园林学与驾照有独立进阶条件。"
        meta={[
          { label: '技能分支', value: `${branches.length} 条` },
          { label: '技能节点', value: `${totalNodes} 个` },
          { label: '考试时限', value: `${Math.round((examRules.exam_ttl_sec ?? 180) / 60)} 分钟` },
          { label: '园林最高等级', value: `Lv.${horticulture.max_level ?? 10}` },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <GameplayArticle title="技能与职业怎么练：五条分支的成长路线" content={skillsArticle.guide} icon="GitBranch" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="BookOpen" className="h-4 w-4 text-brand" /> 技能考核</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">{examRules.summary}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="wt-badge">考试有效 {examRules.exam_ttl_sec ?? 180}s</span>
              <span className="wt-badge">失败冷却 {examRules.fail_cooldown_sec ?? 60}s</span>
              <span className="wt-badge">困难失败 {examRules.hard_fail_cooldown_sec ?? 180}s</span>
            </div>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Route" className="h-4 w-4 text-brand" /> 驾驶执照</div>
            <div className="mt-2 space-y-1.5 text-[11px] leading-relaxed text-muted">
              {Object.entries(licenses).map(([key, value]) => (
                <div key={key} className="flex justify-between gap-2"><span className="shrink-0">{key}</span><span className="text-right text-ink-2">{String(value)}</span></div>
              ))}
            </div>
            <p className="mt-2 text-[10px] text-muted">免费载具：{(skills.driving_free_vehicles || []).join('、')}</p>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Sprout" className="h-4 w-4 text-brand" /> 园林进阶</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">每级需固定材料与提交 {horticulture.new_crops_per_level ?? 2} 种从未提交过的作物（各 {horticulture.qty_per_crop ?? 1} 份）。</p>
            <p className="mt-2 text-[10px] text-muted">可提交作物总数：{horticulture.total_submittable_crops ?? '—'} 种</p>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Layers" className="h-4 w-4 text-brand" /> 公地配额</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">农业主线解锁后默认 2 块公地，园林学每级 +1 块，满级累计 +{plotProgression[plotProgression.length - 1]?.bonus ?? 55} 块。</p>
            <Link href="/farm" className="mt-2 inline-flex text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">农业图鉴 →</Link>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11px] font-medium text-muted">分支跳转：</span>
          {branches.map((branch: any) => (
            <a key={branch.branch_id} href={`#branch-${branch.branch_id}`} className="wt-badge bg-surface transition-colors hover:border-brand/40 hover:text-brand-strong dark:hover:text-brand">
              {branch.name} · {branch.nodes?.length || 0}
            </a>
          ))}
        </div>

        {branches.map((branch: any) => (
          <section key={branch.branch_id} id={`branch-${branch.branch_id}`} className="scroll-mt-24 space-y-4">
            <div className="wt-card flex items-start gap-3 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Icon name={BRANCH_ICONS[branch.branch_id] || 'GitBranch'} className="h-5 w-5" /></span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-ink">{branch.name}</h2>
                  <code className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">{branch.branch_id}</code>
                  <span className="wt-badge">{branch.nodes?.length || 0} 个节点</span>
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed text-ink-2">{branch.description}</p>
              </div>
            </div>

            <div className="space-y-3">
              {(branch.nodes || []).map((node: any) => {
                const requirements: { label: string; value: string }[] = [];
                if (node.required_new_crops) requirements.push({ label: '新作物提交', value: `${node.required_new_crops} 种` });
                if (node.required_cook_count) requirements.push({ label: '烹饪次数', value: `${node.required_cook_count} 次` });
                if (node.required_t2_cook_count) requirements.push({ label: 'T2 烹饪次数', value: `${node.required_t2_cook_count} 次` });
                if (node.required_art_count) requirements.push({ label: '艺术品数量', value: `${node.required_art_count}` });
                if (node.required_outfit_count) requirements.push({ label: '服饰数量', value: `${node.required_outfit_count}` });
                if (node.required_vehicle_trips && Object.keys(node.required_vehicle_trips).length > 0) requirements.push({ label: '载具行程', value: Object.entries(node.required_vehicle_trips).map(([key, value]) => `${key} ×${value}`).join('、') });
                const hasEffects = node.effects && Object.keys(node.effects).length > 0;
                return (
                  <article key={node.skill_id} id={`skill-${node.skill_id}`} className="wt-card scroll-mt-24 overflow-hidden">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line bg-surface-2/30 px-5 py-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-soft font-mono text-[11px] font-semibold text-brand">{node.tier}</span>
                          <h3 className="text-[15px] font-bold text-ink">{node.name}</h3>
                          <code className="rounded bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">{node.skill_id}</code>
                          {node.exam_steps > 1 && <span className="wt-badge text-[10px]">{node.exam_steps} 步考核</span>}
                        </div>
                        <p className="mt-2 text-[13px] leading-relaxed text-ink-2">{node.description}</p>
                      </div>
                      <div className="text-right text-[10px] text-muted">
                        <div>阶位 T{node.tier}</div>
                        <div className="mt-0.5">考核难度：{(node.exam_difficulties || []).join(' / ') || '—'}</div>
                      </div>
                    </div>
                    <div className="grid gap-4 p-5 md:grid-cols-2">
                      <div className="space-y-3">
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">前置技能</div>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {(node.prerequisites || []).length === 0 ? <span className="text-xs text-muted">无（起手技能）</span> : (node.prerequisites || []).map((id: string) => (
                              <a key={id} href={`#skill-${id}`} className="wt-badge border-line bg-surface-2 text-[10px] text-ink-2 hover:border-brand/40 hover:text-brand-strong dark:hover:text-brand">
                                {skillLabels[id] || id}
                              </a>
                            ))}
                          </div>
                        </div>
                        <div>
                          <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">学习成本</div>
                          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                            <span className="wt-badge">鲸币 {formatNumber(node.cost_coins ?? 0)}</span>
                            <MaterialChips materials={node.cost_materials} names={names} />
                          </div>
                        </div>
                        {requirements.length > 0 && (
                          <div>
                            <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">附加条件</div>
                            <div className="mt-1.5 flex flex-wrap gap-1.5">
                              {requirements.map((req) => <span key={req.label} className="wt-badge border-amber-500/25 bg-amber-500/10 text-[10px] text-amber-700 dark:text-amber-300">{req.label}：{req.value}</span>)}
                            </div>
                          </div>
                        )}
                      </div>
                      <div>
                        <div className="text-[10px] font-semibold uppercase tracking-wide text-muted">效果</div>
                        <div className="mt-1.5 rounded-xl border border-line bg-surface-2/35 p-3 text-[12px] text-ink-2">
                          {hasEffects ? <RuleValue value={node.effects} depth={1} /> : <span className="text-muted">无额外效果字段</span>}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2/50 px-4 py-3 text-[11px] text-muted">
          <span>技能数据来自 GET /skills/tree?detail=full，规则版本 v{snapshot.version}。</span>
          <Link href="/rules#section-skills" className="font-medium text-brand-strong hover:underline dark:text-brand">查看技能规则全文 →</Link>
        </div>
        <ApiReference content={skillsArticle.api} title="技能 API 字段与接口" />
      </div>
    </div>
  );
}
