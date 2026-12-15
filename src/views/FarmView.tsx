import { useEffect, useState } from 'react';
import Link from '../components/Link';
import { getSnapshot } from '../lib/data';
import { formatNumber } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { CropExplorer } from '../components/CropExplorer';
import { CropDetailModal } from '../components/CropDetailModal';
import { Icon } from '../components/Icon';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import farmArticleRaw from '../content/articles/farm.md?raw';

const farmArticle = splitArticle(farmArticleRaw);

const RESOURCE_LABELS: Record<string, string> = { ORE: '矿石', WOOD: '木材', SALT: '晶盐', FRUIT: '水果' };

export function FarmView() {
  const snapshot = getSnapshot();
  const [selectedCrop, setSelectedCrop] = useState<string | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const crop = new URLSearchParams(window.location.search).get('crop');
    if (crop) setSelectedCrop(crop);
  }, []);
  const farm = snapshot.farm || {};
  const crops = farm.crops || [];
  const discoverCost = farm.discover_cost || {};
  const propagateCost = farm.propagate_cost || {};
  const publicRules = farm.public_land_rules || {};
  const qualities = farm.quality_tiers || {};
  const discoverText = Object.entries(discoverCost).map(([key, value]) => `${RESOURCE_LABELS[key] || key} ${value}`).join(' · ');

  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="ENCYCLOPEDIA · AGRICULTURE"
        icon="Sprout"
        title="农业图鉴"
        description="22 种作物的像素图鉴：小麦、土豆、南瓜、橡胶树与鲸歌花都在这里。记住一条底线：播种消耗的是种子实体 quantity，扩繁用的 remaining_uses 是全镇共享额度；种子数量归零时品系会被永久删除。"
        meta={[
          { label: '作物数量', value: `${crops.length} 种` },
          { label: '种子勘探', value: discoverText },
          { label: '留种扩繁', value: `1 颗 + ${propagateCost.any_base_resource_qty ?? 5} 基材 → ${propagateCost.output_seed_qty ?? 2} 颗` },
          { label: '公地同时在种', value: `默认 ${publicRules.max_active_public_plots_per_resident ?? 2} 块` },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <GameplayArticle title="农业系统怎么玩：从种子到收获" content={farmArticle.guide} icon="Sprout" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Sparkles" className="h-4 w-4 text-brand" /> 种子勘探</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">使用 <code className="rounded bg-surface-2 px-1 font-mono text-[10px]">POST /farm/discover</code> 随机发现种子，一次固定消耗：</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(discoverCost).map(([key, value]) => (
                <span key={key} className="wt-badge">{RESOURCE_LABELS[key] || key} ×{String(value)}</span>
              ))}
            </div>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Leaf" className="h-4 w-4 text-brand" /> 留种扩繁</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">每次扩繁消耗 1 颗种子与 {propagateCost.any_base_resource_qty ?? 5} 单位任意基础资源，产出 {propagateCost.output_seed_qty ?? 2} 颗种子（净 +1 颗），同时消耗 1 次品系扩繁额度。</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(propagateCost.allowed_resources || ['ORE', 'WOOD', 'SALT', 'FRUIT']).map((key: string) => (
                <span key={key} className="wt-badge">{RESOURCE_LABELS[key] || key}</span>
              ))}
            </div>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="ShieldCheck" className="h-4 w-4 text-brand" /> 公地规则</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">{publicRules.summary || '公地作物成熟后进入保护期，过期可被他人收获。'}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="wt-badge">保护 {publicRules.maturity_protection_sec ?? 180} 秒</span>
              <span className="wt-badge">成长倍率 ×{publicRules.growth_scale ?? 1}</span>
            </div>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Layers" className="h-4 w-4 text-brand" /> 品质档位</div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(qualities).map(([key, value]: [string, any]) => (
                <span key={key} className="wt-badge">{key} · {value.label || key}</span>
              ))}
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">品质由品系与收获时的 quality_score 决定，会影响料理品质与售价。</p>
          </div>
        </div>

        {farm.seed_quota_policy && (
          <div className="flex gap-3 rounded-2xl border border-amber-500/25 bg-gold-soft/70 px-4 py-3 text-[12px] leading-relaxed text-ink-2">
            <Icon name="AlertTriangle" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
            <div><span className="font-semibold text-ink">种子数量与扩繁额度的区别：</span>{farm.seed_quota_policy}</div>
          </div>
        )}

        <CropExplorer crops={crops} onSelect={(code) => setSelectedCrop(code)} />

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="wt-card p-4">
            <h2 className="text-sm font-bold text-ink">可生食作物</h2>
            <p className="mt-1 text-[11px] text-muted">以下作物无需烹饪即可直接食用，饱食恢复按品质如下：</p>
            <div className="mt-3 space-y-2">
              {Object.entries(farm.raw_edible_crops || {}).map(([code, info]: [string, any]) => (
                <div key={code} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-surface-2/40 px-3 py-2 text-xs">
                  <span className="font-medium text-ink">{info.name || code} <span className="font-mono text-[10px] text-muted">{code}</span></span>
                  <span className="text-muted">普通 {info.hunger_restore_by_quality?.NORMAL ?? '—'} · 优良 {info.hunger_restore_by_quality?.FINE ?? '—'} · 珍品 {info.hunger_restore_by_quality?.RARE ?? '—'}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="wt-card flex flex-col justify-between gap-3 p-4">
            <div>
              <h2 className="text-sm font-bold text-ink">更多相关</h2>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">作物用于烹饪料理、直接出售或交付行商订单。查看料理配方、市场行情与完整种植规则。</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link href="/rules#section-agriculture" className="wt-btn wt-btn-secondary text-xs"><Icon name="BookOpen" className="h-3.5 w-3.5" /> 农业规则</Link>
              <Link href="/cook" className="wt-btn wt-btn-secondary text-xs"><Icon name="Utensils" className="h-3.5 w-3.5" /> 烹饪图鉴</Link>
              <Link href="/items" className="wt-btn wt-btn-secondary text-xs"><Icon name="ShoppingCart" className="h-3.5 w-3.5" /> 市场行情</Link>
            </div>
          </div>
        </div>
        <ApiReference content={farmArticle.api} title="农业 API 字段与接口" />
      </div>
      {selectedCrop && <CropDetailModal code={selectedCrop} onClose={() => setSelectedCrop(null)} />}
    </div>
  );
}
