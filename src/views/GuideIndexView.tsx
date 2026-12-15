import { withBase } from '../lib/base';
import Link from '../components/Link';
import { getGuides } from '../lib/data';
import { LATEST_VERSION } from '../lib/changelog';
import { GUIDE_ICON, GUIDE_ART_ICONS } from '../lib/pixel';
import { PageHeader } from '../components/PageHeader';
import { Icon } from '../components/Icon';

export function GuideIndexView() {
  const guides = getGuides();
  return (
    <div className="wt-app space-y-5">
      <PageHeader
        icon="Compass"
        description="从入门到进阶的鲸镇生存与发展手册。每篇指南都有一张像素插图和最新规则提示，先看图再读字，遇到数值变化直接跳到规则更新日志。"
        meta={[
          {label: '指南数量', value: guides.length + ' 篇'},
          {label: '覆盖主题', value: '入门 / 生存 / 农业 / 烹饪 / 制作 / 技能 / 交易 / 行商 / 资产 / 移动 / 社交 / 创作 / 冒险'},
          {label: '规则版本', value: LATEST_VERSION + '（基础 v1.6.0 + 5 次更新）'},
        ]}
      />
      <div className="guide-card-grid">
        {guides.map((guide) => {
          const art = GUIDE_ART_ICONS[guide.slug] || [GUIDE_ICON[guide.slug] || 'compass', 'map', 'book'];
          return (
            <Link key={guide.slug} href={'/guides/' + guide.slug + '/'} className="wt-card wt-card-hover guide-card">
              <div className={'guide-card-art guide-card-art-' + guide.slug}>
                {art.map((name, i) => <img key={name + i} src={withBase('/pixel/' + name + '.png')} alt="" className="guide-card-sprite pixel-icon" />)}
              </div>
              <div className="guide-card-body">
                <div className="guide-card-top">
                  <span className="wt-badge">{guide.category}</span>
                  <span className="text-[10px] text-muted">{guide.readTime || '阅读'}</span>
                </div>
                <h2>{guide.title}</h2>
                <p>{guide.description}</p>
                <span className="guide-card-more">阅读指南 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></span>
              </div>
            </Link>
          );
        })}
      </div>
      <div className="wt-card guide-index-agent">
        <img src={withBase('/pixel/robot.png')} alt="" className="pixel-icon h-6 w-6" />
        <span>正在找给 AI Agent 的版本？全部指南同时提供纯 Markdown：<Link href="/agents/">Agent 入口</Link> · <code>/whaletown-wiki/md/guides/start.md</code> 等。</span>
      </div>
    </div>
  );
}
