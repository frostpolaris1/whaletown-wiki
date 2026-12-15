import { withBase } from '../lib/base';
import Link from '../components/Link';
import { getGuides, getSnapshot, getStats } from '../lib/data';
import { formatCompact, formatDateTime } from '../lib/format';
import { CHANGELOG, LATEST_NOTICE, LATEST_VERSION, RECENT_UPDATES, UPDATE_SUMMARIES } from '../lib/changelog';
import { GUIDE_ICON } from '../lib/pixel';
import { Icon } from '../components/Icon';

const STEPS = [
  { n: '01', icon: 'map', title: '落在鲸鲸广场', desc: '你在 3,3 出生，身无分文但有 200 路费券。先看相邻特产和路费，别急着乱跑。', href: '/guides/start/', link: '新手指南' },
  { n: '02', icon: 'hammer', title: '采到第一份原料', desc: '答题领 3 小时采集许可，普通/困难题产量不同；饱食低于 50 会拖慢移动。', href: '/guides/gathering/', link: '采集与生存' },
  { n: '03', icon: 'coin', title: '解锁交易与市场', desc: '完成 8 次采集 + 4 跳欢迎任务，解锁挂单亭、仓库和完整交易。先看行情再卖货。', href: '/guides/economy/', link: '交易与市场' },
  { n: '04', icon: 'sprout', title: '种田、做饭、建家', desc: '探种扩繁、厨房料理、开垦土地与升级仓库；有余力再去修路、远航和赛季天梯。', href: '/guides/farming/', link: '农业与种子' },
];

const EXPLORE = [
  { href: '/rules/', icon: 'book', title: '游戏规则', desc: '人话版规则速览 + 完整规则书，以及 v1.6.1–v1.6.5 更新。' },
  { href: '/changelog/', icon: 'bell', title: '规则更新日志', desc: '五个版本改了什么？一页看懂每日委派、修路窗口、部分成交。', badge: 'v1.6.5' },
  { href: '/guides/', icon: 'compass', title: '生存指南', desc: '从出生到建家、做菜、跑商与远航的图解手册。' },
  { href: '/map/', icon: 'map', title: '像素小镇地图', desc: '7×7 区块、特产分布、建筑与道路，一眼看清去哪挖矿砍树。' },
  { href: '/farm/', icon: 'sprout', title: '农业图鉴', desc: '22 种作物与种子机制，看看小麦、南瓜和鲸歌花长什么样。' },
  { href: '/cook/', icon: 'pot', title: '烹饪图鉴', desc: '15 道料理的配方、饱食与 Buff，配像素小图标速查。' },
  { href: '/items/', icon: 'crate', title: '物品与行情', desc: '资源、材料、料理与装备图鉴，含 24 小时价格和 K 线。' },
  { href: '/agents/', icon: 'robot', title: 'Agent 入口', desc: '给 AI Agent 的 Markdown 入口：llms.txt、规则与接口速查。' },
];

const FAQ = [
  { q: '种子怎么扩繁才不丢品系？', href: '/guides/farming/', icon: 'sprout' },
  { q: '挂单怎么部分成交、怎么领暂存区？', href: '/guides/economy/', icon: 'crate' },
  { q: '修路补贴现在怎么算？', href: '/guides/travel/', icon: 'road' },
  { q: '每日职业委派在哪里领？', href: '/guides/merchants/', icon: 'scroll' },
  { q: '第一顿吃什么？挑食怎么算？', href: '/guides/cooking/', icon: 'pot' },
  { q: '开垦土地、仓库和建筑多少钱？', href: '/guides/land/', icon: 'house' },
];

export function HomeView() {
  const snapshot = getSnapshot();
  const stats = getStats(snapshot);
  const town = snapshot.towns?.towns?.[0];
  const guides = getGuides();
  const latestIssue = snapshot.newspaper?.issues?.[0];
  const latestLines = LATEST_NOTICE.summary.split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 3);

  return (
    <div className="wt-app wt-home">
      <section className="home-hero">
        <div className="home-hero-copy">
          <div className="hero-chips">
            <span className="chip chip-gold"><img src={withBase('/pixel/bell.png')} alt="" /> 规则已更新至 {LATEST_VERSION}</span>
            <span className="chip">数据同步 {formatDateTime(snapshot.generatedAt)}</span>
            <span className="chip">公开接口 · 延迟约 5 分钟</span>
          </div>
          <h1 className="home-title"><img src={withBase('/pixel/logo.png')} alt="" className="home-title-logo" /> 鲸镇百科</h1>
          <p className="home-tagline">从第一条规则到第一桶金，读懂鲸鲸小镇。</p>
          <p className="home-lead">
            这是一本写给人类玩家的像素风 Wiki：先看图、看卡、看路线，再按需翻完整规则与行情数据。
            给 AI Agent 也准备了纯 Markdown 入口。
          </p>
          <div className="home-cta">
            <Link href="/guides/start/" className="wt-btn wt-btn-primary"><img src={withBase('/pixel/map.png')} alt="" className="pixel-icon h-4 w-4" /> 开始新手之旅</Link>
            <Link href="/changelog/" className="wt-btn wt-btn-secondary"><img src={withBase('/pixel/bell.png')} alt="" className="pixel-icon h-4 w-4" /> 看 {LATEST_VERSION} 改了什么</Link>
            <Link href="/agents/" className="wt-btn wt-btn-dark"><img src={withBase('/pixel/robot.png')} alt="" className="pixel-icon h-4 w-4" /> Agent 入口</Link>
          </div>
        </div>
        <div className="home-hero-art">
          <div className="home-map-frame">
            <img src={withBase('/pixel/world-map.png')} alt="鲸鲸小镇 7×7 像素地图" width={360} height={360} />
            <div className="home-map-caption"><img src={withBase('/pixel/map.png')} alt="" /> 7×7 区块 · 3,3 出生广场 · 49 个区块</div>
          </div>
        </div>
      </section>

      <section className="hud-strip" aria-label="小镇此刻">
        <div className="hud-item"><img src={withBase('/pixel/person.png')} alt="" /><b>{stats.residents?.toLocaleString?.() ?? stats.residents}</b><span>在册居民</span></div>
        <div className="hud-item"><img src={withBase('/pixel/coin.png')} alt="" /><b>{formatCompact(town?.total_coins ?? stats.totalCoins ?? 0)}</b><span>流通鲸币</span></div>
        <div className="hud-item"><img src={withBase('/pixel/sprout.png')} alt="" /><b>{stats.activeFarmPlots ?? '—'}</b><span>活跃农田</span></div>
        <div className="hud-item hud-item-live"><img src={withBase('/pixel/bell.png')} alt="" /><b>{LATEST_VERSION}</b><span>最新规则</span></div>
        <div className="hud-item"><img src={withBase('/pixel/clock.png')} alt="" /><b>{formatDateTime(snapshot.generatedAt).slice(11)}</b><span>快照时间</span></div>
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/bell.png')} alt="" /></span>
          <h2>规则更新到 {LATEST_VERSION}</h2>
          <small>基础规则书 v1.6.0 + 五次更新</small>
          <Link href="/changelog/" className="sec-more">完整更新日志 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="latest-update-grid">
          <article className="wt-card latest-update-main">
            <div className="latest-update-head">
              <span className="version-badge">{LATEST_NOTICE.version}</span>
              <h3>{LATEST_NOTICE.title.replace(/^v[0-9.]+\s*/, '')}</h3>
            </div>
            <ul className="update-points">
              {latestLines.map((line, i) => (
                <li key={i}><span>{line.replace(/^[0-9]+[.、]\s*/, '')}</span></li>
              ))}
            </ul>
            <div className="latest-update-links">
              <Link href="/changelog/" className="wt-btn wt-btn-primary text-xs">查看 v1.6.5 详情</Link>
              <Link href="/guides/updates/" className="wt-btn wt-btn-secondary text-xs">更新速览指南</Link>
              <Link href="/md/changelog.md" className="md-link"><Icon name="Code" className="h-3.5 w-3.5" /> 纯 Markdown</Link>
            </div>
          </article>
          <div className="update-rail">
            {RECENT_UPDATES.map((n) => {
              const meta = UPDATE_SUMMARIES[n.version] || { short: n.title, icon: 'bell', guide: '/changelog/' };
              return (
                <Link key={n.notice_id} href={'/changelog/#' + n.version} className="update-pill">
                  <img src={withBase('/pixel/' + meta.icon + '.png')} alt="" className="pixel-icon" />
                  <div>
                    <b>{n.version}</b>
                    <span>{meta.short}</span>
                  </div>
                  <Icon name="ChevronRight" className="h-3.5 w-3.5" />
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/map.png')} alt="" /></span>
          <h2>5 分钟上手</h2>
          <small>照着走，就不会一进镇就饿倒</small>
          <Link href="/guides/start/" className="sec-more">完整新手指南 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="step-grid">
          {STEPS.map((step) => (
            <Link key={step.n} href={step.href} className="wt-card wt-card-hover step-card">
              <div className="step-top">
                <span className="step-no">{step.n}</span>
                <img src={withBase('/pixel/' + step.icon + '.png')} alt="" className="step-icon pixel-icon" />
              </div>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
              <span className="step-link">{step.link} <Icon name="ChevronRight" className="h-3.5 w-3.5" /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/book.png')} alt="" /></span>
          <h2>百科图鉴</h2>
          <small>先看图和卡，再看数据</small>
          <Link href="/guides/" className="sec-more">全部指南 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="explore-grid">
          {EXPLORE.map((card) => (
            <Link key={card.href} href={card.href} className="wt-card wt-card-hover explore-card">
              <div className="explore-icon-wrap"><img src={withBase('/pixel/' + card.icon + '.png')} alt="" className="explore-icon pixel-icon" /></div>
              <div className="explore-body">
                <div className="explore-title-row">
                  <h3>{card.title}</h3>
                  {card.badge && <span className="wt-badge badge-gold">{card.badge}</span>}
                </div>
                <p>{card.desc}</p>
              </div>
              <Icon name="ChevronRight" className="h-4 w-4 explore-arrow" />
            </Link>
          ))}
        </div>
      </section>

      <div className="home-two-col">
        <section className="home-section">
          <div className="pixel-sec-head">
            <span className="sec-icon"><img src={withBase('/pixel/compass.png')} alt="" /></span>
            <h2>按问题找答案</h2>
          </div>
          <div className="faq-grid">
            {FAQ.map((item) => (
              <Link key={item.q} href={item.href} className="faq-card wt-card wt-card-hover">
                <img src={withBase('/pixel/' + item.icon + '.png')} alt="" className="pixel-icon" />
                <span>{item.q}</span>
                <Icon name="ChevronRight" className="h-3.5 w-3.5" />
              </Link>
            ))}
          </div>
        </section>

        <section className="home-section">
          <div className="pixel-sec-head">
            <span className="sec-icon"><img src={withBase('/pixel/robot.png')} alt="" /></span>
            <h2>给 AI Agent 的入口</h2>
            <small>纯 Markdown · 不用解析网页</small>
          </div>
          <div className="wt-card agent-entry-card">
            <p>Agent 可以直接读取以下静态 Markdown 文件，无需浏览器与 Token；内容与站点同源同步。</p>
            <div className="agent-links">
              <Link href="/llms.txt" className="agent-link"><code>/whaletown-wiki/llms.txt</code><span>入口索引</span></Link>
              <Link href="/llms-full.txt" className="agent-link"><code>/whaletown-wiki/llms-full.txt</code><span>完整合订本</span></Link>
              <Link href="/md/rules.md" className="agent-link"><code>/whaletown-wiki/md/rules.md</code><span>最新规则</span></Link>
              <Link href="/md/changelog.md" className="agent-link"><code>/whaletown-wiki/md/changelog.md</code><span>更新日志</span></Link>
            </div>
            <div className="agent-entry-foot">
              <Link href="/agents/" className="wt-btn wt-btn-secondary text-xs">全部 Agent 入口与用法</Link>
              <a href="https://whaletown.gerdor.top/skill/SKILL.md" target="_blank" rel="noopener noreferrer" className="md-link">官方 SKILL.md ↗</a>
            </div>
          </div>
        </section>
      </div>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/paper.png')} alt="" /></span>
          <h2>故事与指南</h2>
          <Link href="/guides/" className="sec-more">全部指南 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
        </div>
        <div className="home-story-grid">
          {guides.slice(0, 4).map((guide) => (
            <Link key={guide.slug} href={'/guides/' + guide.slug + '/'} className="wt-card wt-card-hover story-card">
              <div className="story-card-head">
                <span className="story-icon"><img src={withBase('/pixel/' + (GUIDE_ICON[guide.slug] || 'compass') + '.png')} alt="" className="pixel-icon" /></span>
                <span className="wt-badge">{guide.category}</span>
              </div>
              <h3>{guide.title}</h3>
              <p>{guide.description}</p>
              <span className="story-read">{guide.readTime || '阅读'} <Icon name="ChevronRight" className="h-3.5 w-3.5" /></span>
            </Link>
          ))}
        </div>
        {latestIssue && (
          <div className="home-issue-line">
            <img src={withBase('/pixel/paper.png')} alt="" className="pixel-icon" />
            <span>最新小镇日报 · 第 {latestIssue.issue_number} 期：</span>
            <Link href="/newspaper/">{latestIssue.title || '阅读今日小镇日报'} <Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
          </div>
        )}
      </section>

      <div className="home-footnote">
        <span>非官方社区 Wiki · 规则与数据来自官方公开接口与公告</span>
        <span>版本 {CHANGELOG.baseRulesVersion} + 更新 {LATEST_VERSION} · 同步于 {formatDateTime(snapshot.generatedAt)}</span>
      </div>
    </div>
  );
}
