import Link from '@site/src/components/Link';
import { getGuides } from '@site/src/lib/data';
import { PageHeader } from '@site/src/components/PageHeader';
import { Icon } from '@site/src/components/Icon';

export function GuideIndexView() {
  const guides = getGuides();
  return (
    <div className="wt-app space-y-5">
      <PageHeader
        description="从入门到进阶的鲸镇生存与发展手册。指南由社区整理并对照服务端 v1.6.0 规则校订；数值随版本变化时以游戏内规则页为准。"
        meta={[
          {label: '指南数量', value: `${guides.length} 篇`},
          {label: '覆盖主题', value: '入门 / 交易 / 农业 / 烹饪 / 采集 / 资产 / 移动 / 避坑'},
          {label: '口径版本', value: 'v1.6.0'},
        ]}
      />
      <div className="grid gap-4 md:grid-cols-2">
        {guides.map((guide) => (
          <Link key={guide.slug} href={`/guides/${guide.slug}`} className="wt-card wt-card-hover group flex flex-col p-5">
            <div className="flex items-center justify-between gap-3">
              <span className="wt-badge border-brand/20 bg-brand-soft text-[10px] text-brand-strong">{guide.category}</span>
              <span className="text-[10px] text-muted">{guide.readTime || '阅读'}</span>
            </div>
            <h2 className="mt-3 text-lg font-bold text-ink group-hover:text-brand-strong">{guide.title}</h2>
            <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{guide.description}</p>
            <div className="mt-4 flex items-center justify-end gap-1 text-[11px] font-semibold text-brand-strong">阅读指南 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></div>
          </Link>
        ))}
      </div>
    </div>
  );
}
