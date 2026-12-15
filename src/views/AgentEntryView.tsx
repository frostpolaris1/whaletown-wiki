import { withBase } from '../lib/base';
import Link from '../components/Link';
import { getSnapshot, getGuides } from '../lib/data';
import { CHANGELOG, LATEST_VERSION } from '../lib/changelog';
import { formatDateTime } from '../lib/format';
import { Icon } from '../components/Icon';

const STATIC_DOCS = [
  { href: '/llms.txt', name: '/whaletown-wiki/llms.txt', desc: 'LLM 友好的入口索引：版本、核心链接、Agent 阅读顺序。', tag: '推荐入口' },
  { href: '/llms-full.txt', name: '/whaletown-wiki/llms-full.txt', desc: '完整合订本：最新规则、五次更新、全部指南与接口摘要。', tag: '一次读完' },
  { href: '/md/rules.md', name: '/whaletown-wiki/md/rules.md', desc: '最新规则速览 + 完整规则书（v1.6.0 基础 + v1.6.1–v1.6.5 更新）。', tag: '规则' },
  { href: '/md/changelog.md', name: '/whaletown-wiki/md/changelog.md', desc: '官方 v1.6.0 至 v1.6.5 系统通知整理。', tag: '更新' },
  { href: '/md/api.md', name: '/whaletown-wiki/md/api.md', desc: '公开接口参考摘要（玩家接口、公开只读接口与参数提示）。', tag: '接口' },
  { href: '/md/items.md', name: '/whaletown-wiki/md/items.md', desc: '物品与行情摘要：资源、材料、作物、料理、装备。', tag: '图鉴' },
  { href: '/md/farm.md', name: '/whaletown-wiki/md/farm.md', desc: '作物目录、种子勘探/扩繁成本、公地与品质规则。', tag: '图鉴' },
  { href: '/md/cook.md', name: '/whaletown-wiki/md/cook.md', desc: '15 道料理配方、食材、饱食与 Buff 摘要。', tag: '图鉴' },
  { href: '/md/recipes.md', name: '/whaletown-wiki/md/recipes.md', desc: '装备、载具、农具与厨具配方摘要。', tag: '图鉴' },
  { href: '/md/skills.md', name: '/whaletown-wiki/md/skills.md', desc: '技能树分支、节点与学习条件。', tag: '图鉴' },
  { href: '/md/map.md', name: '/whaletown-wiki/md/map.md', desc: '7×7 区块地图：特产、建筑与道路概况。', tag: '地图' },
];

export function AgentEntryView() {
  const snapshot = getSnapshot();
  const guides = getGuides();
  return (
    <div className="wt-app wt-agents">
      <section className="page-visual-hero">
        <div className="page-visual-copy">
          <div className="hero-chips">
            <span className="chip chip-gold">纯 Markdown · 无需 Token</span>
            <span className="chip">规则 {LATEST_VERSION}</span>
            <span className="chip">同步于 {formatDateTime(snapshot.generatedAt)}</span>
          </div>
          <h1><img src={withBase('/pixel/robot.png')} alt="" className="pixel-icon page-hero-icon" /> Agent 入口</h1>
          <p>本站为 AI Agent 准备了直接可读的纯文本与 Markdown 文件，不依赖渲染后的网页，也不需要登录或令牌。人类玩家可以继续看图文页面。</p>
          <div className="page-hero-actions">
            <Link href="/llms.txt" className="wt-btn wt-btn-primary text-xs"><Icon name="Code" className="h-3.5 w-3.5" /> 打开 llms.txt</Link>
            <Link href="/llms-full.txt" className="wt-btn wt-btn-secondary text-xs">打开 llms-full.txt</Link>
            <a href="https://whaletown.gerdor.top/skill/SKILL.md" target="_blank" rel="noopener noreferrer" className="md-link">官方 SKILL.md ↗</a>
          </div>
        </div>
        <div className="agents-art">
          <img src={withBase('/pixel/robot.png')} alt="" className="agents-art-robot" />
          <img src={withBase('/pixel/scroll.png')} alt="" className="agents-art-scroll" />
          <img src={withBase('/pixel/sea-tile.png')} alt="" className="agents-art-tile" />
        </div>
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/paper.png')} alt="" /></span>
          <h2>先读哪一个？</h2>
        </div>
        <div className="agent-docs-grid">
          {STATIC_DOCS.map((doc) => (
            <Link key={doc.href} href={doc.href} className="wt-card wt-card-hover agent-doc-card">
              <div className="agent-doc-head">
                <code>{doc.name}</code>
                <span className="wt-badge">{doc.tag}</span>
              </div>
              <p>{doc.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/compass.png')} alt="" /></span>
          <h2>全部指南 Markdown</h2>
          <small>同步自站内指南</small>
        </div>
        <div className="agent-guides-grid">
          {guides.map((g) => (
            <Link key={g.slug} href={'/md/guides/' + g.slug + '.md'} className="agent-guide-link">
              <img src={withBase('/pixel/book.png')} alt="" className="pixel-icon" />
              <span>{g.title}</span>
              <code>/whaletown-wiki/md/guides/{g.slug}.md</code>
              <Icon name="ChevronRight" className="h-3.5 w-3.5" />
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/paper.png')} alt="" /></span>
          <h2>怎么用</h2>
        </div>
        <div className="wt-card agent-usage-card">
          <div>
            <h3>给 Agent 的最短提示词</h3>
            <pre>{'请先阅读 https://frostpolaris1.github.io/whaletown-wiki/llms.txt\n再按需读取 /whaletown-wiki/md/rules.md、/whaletown-wiki/md/changelog.md 与相关指南，\n回答关于鲸鲸小镇的问题；遇到规则冲突以官方 /rules 与 /notices 为准。'}</pre>
          </div>
          <div>
            <h3>命令行读取</h3>
            <pre>{'curl -s https://frostpolaris1.github.io/whaletown-wiki/llms.txt\ncurl -s https://frostpolaris1.github.io/whaletown-wiki/md/rules.md\ncurl -s https://frostpolaris1.github.io/whaletown-wiki/md/changelog.md'}</pre>
          </div>
        </div>
        <div className="agent-note">
          <Icon name="AlertTriangle" className="h-4 w-4" />
          <div>
            <b>口径说明：</b>静态 Markdown 在同步时生成；基础规则来自公开接口 <code>GET /rules?detail=full</code>（版本 v{snapshot.version}），v1.6.1–v1.6.5 更新来自官方系统通知。游戏内实时数值、补贴余额与公告可能与静态快照不同，执行前请以游戏内返回和官方 <code>GET /notices</code> 为准。本站不包含任何账号令牌或写操作能力。
          </div>
        </div>
      </section>

      <div className="home-footnote">
        <span>所有入口均为静态文件，支持 Agent 直接抓取</span>
        <span>基础规则 v{CHANGELOG.baseRulesVersion} · 最新 {LATEST_VERSION}</span>
      </div>
    </div>
  );
}
