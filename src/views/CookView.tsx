import { useEffect, useState } from 'react';
import Link from '../components/Link';
import { getSnapshot, groupMarketItems } from '../lib/data';
import { formatNumber } from '../lib/format';
import { PageHeader } from '../components/PageHeader';
import { CookExplorer } from '../components/CookExplorer';
import { CookDetailModal } from '../components/CookDetailModal';
import { Icon } from '../components/Icon';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import cookArticleRaw from '../content/articles/cook.md?raw';

const cookArticle = splitArticle(cookArticleRaw);

const BASE_NAMES: Record<string, string> = { ORE: '矿石', WOOD: '木材', SALT: '晶盐', FRUIT: '水果', RUBBER: '橡胶' };

export function CookView() {
  const snapshot = getSnapshot();
  const [selectedDish, setSelectedDish] = useState<string | null>(null);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const dish = new URLSearchParams(window.location.search).get('dish');
    if (dish) setSelectedDish(dish);
  }, []);
  const cook = snapshot.cook || {};
  const dishes = cook.dishes || [];
  const ingredientNames: Record<string, string> = { ...BASE_NAMES };
  for (const crop of snapshot.farm?.crops || []) ingredientNames[crop.crop_code] = crop.name;
  for (const item of groupMarketItems(snapshot)) ingredientNames[item.code] = item.name;

  const campfire = cook.campfire_ration || {};
  const kitchen = cook.kitchen_building || {};
  const picky = cook.picky_eater_rules || {};
  const multipliers = cook.quality_multipliers || {};
  const rawEdible = cook.raw_edible_crops || [];

  return (
    <div className="wt-app">
      <PageHeader
        eyebrow="ENCYCLOPEDIA · COOKING"
        icon="Utensils"
        title="烹饪图鉴"
        description="15 道 T1–T3 料理的像素图鉴：从黄金玉米饼、田园浓汤到深海鲸歌珍馐。看看每道菜长什么样、要什么食材、能回多少饱食；挑食按最近 3 顿同食物递减，记得轮换。"
        meta={[
          { label: '料理数量', value: `${dishes.length} 道` },
          { label: '最高档位', value: 'T3' },
          { label: '挑食统计窗口', value: `最近 ${picky.window_size ?? 3} 顿` },
          { label: '最低恢复倍率', value: `${Math.round((picky.min_multiplier ?? 0.4) * 100)}%` },
        ]}
      />
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <GameplayArticle title="烹饪系统怎么玩：吃饱、增益与出品" content={cookArticle.guide} icon="Utensils" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Flame" className="h-4 w-4 text-brand" /> 篝火应急口粮</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">{campfire.description || '免厨房、免技能的野外应急口粮。'}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(campfire.base_ingredients || {}).map(([code, qty]) => (
                <span key={code} className="wt-badge">{ingredientNames[code] || code} ×{String(qty)}</span>
              ))}
              <span className="wt-badge">恢复 +{campfire.hunger_restore ?? 40}</span>
            </div>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Hammer" className="h-4 w-4 text-brand" /> 厨房建造</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">T2 / T3 料理通常需要厨房场地（部分需 T1/T2 厨具）。建造成本：{formatNumber(kitchen.cost_coins ?? 0)} 鲸币。</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {Object.entries(kitchen.materials || {}).map(([code, qty]) => (
                <span key={code} className="wt-badge">{ingredientNames[code] || code} ×{String(qty)}</span>
              ))}
            </div>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Sparkles" className="h-4 w-4 text-brand" /> 品质倍率</div>
            <div className="mt-2 space-y-1.5">
              {Object.entries(multipliers).map(([tier, value]: [string, any]) => (
                <div key={tier} className="flex items-center justify-between text-[11px]">
                  <span className="text-muted">{tier}</span>
                  <span className="font-medium text-ink-2">饱食 ×{value.hunger_multiplier ?? '—'} · 时长 ×{value.buff_duration_multiplier ?? '—'}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="wt-card p-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-ink"><Icon name="Scale" className="h-4 w-4 text-brand" /> 挑食递减</div>
            <p className="mt-2 text-[11px] leading-relaxed text-muted">{picky.summary || picky.decay_formula}</p>
            <p className="mt-2 text-[10px] text-muted">公式：{picky.decay_formula}</p>
          </div>
        </div>

        {rawEdible.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-line bg-surface-2/45 px-4 py-3 text-xs text-muted">
            <span className="font-semibold text-ink">可生食果蔬：</span>
            {rawEdible.map((item: any) => (
              <span key={item.food_code || item.code} className="wt-badge bg-surface">
                {item.name || item.food_code} · 普通 +{item.hunger_restore_by_quality?.NORMAL ?? '—'}
              </span>
            ))}
            <span className="ml-auto">生食同样计入挑食记录。</span>
          </div>
        )}

        <CookExplorer dishes={dishes} ingredientNames={ingredientNames} onSelect={(code) => setSelectedDish(code)} />

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-surface-2/50 px-4 py-3 text-[11px] text-muted">
          <span>数据来源：GET /cook/catalog?detail=full · 规则 v1.6.5（基础 v{snapshot.version} + 更新）</span>
          <div className="flex gap-3">
            <Link href="/rules#section-cooking" className="font-medium text-brand-strong hover:underline dark:text-brand">烹饪规则全文 →</Link>
            <Link href="/items" className="font-medium text-brand-strong hover:underline dark:text-brand">查看熟食行情 →</Link>
          </div>
        </div>
        <ApiReference content={cookArticle.api} title="烹饪 API 字段与接口" />
      </div>
      {selectedDish && <CookDetailModal code={selectedDish} onClose={() => setSelectedDish(null)} />}
    </div>
  );
}
