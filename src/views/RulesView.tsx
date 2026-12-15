import { withBase } from '../lib/base';
import Link from '../components/Link';
import { getSnapshot, getServerNowSec } from '../lib/data';
import { formatDateTime } from '../lib/format';
import { RULE_SECTION_LABELS, RULES_VIRTUAL_SECTIONS } from '../lib/labels';
import { LATEST_VERSION, RECENT_UPDATES, UPDATE_SUMMARIES, CHANGELOG } from '../lib/changelog';
import { RuleValue } from '../components/RuleValue';
import { Icon } from '../components/Icon';
import { PageHeader } from '../components/PageHeader';
import { GameplayArticle, ApiReference, splitArticle } from '../components/GameplayArticle';
import rulesArticleRaw from '../content/articles/rules.md?raw';

const rulesArticle = splitArticle(rulesArticleRaw);

const SUMMARY_CARDS = [
  {
    icon: 'map', title: '开局与地图',
    points: ['7×7 区块，每区 15×15 格', '出生在 3,3 鲸鲸广场', '0 鲸币 / 200 路费券', '交易解锁：采 8 次 + 4 跳欢迎任务'],
    href: '/guides/start/',
  },
  {
    icon: 'hammer', title: '采集与生存',
    points: ['饱食 500，每分钟 -1，移动 -5', '答对领 3 小时采集许可，冷却 60 秒', '批量采集 10–60 次打包出题', '饱食 <50 移动冷却，<10 效率 10%'],
    href: '/guides/gathering/',
  },
  {
    icon: 'coin', title: '交易与市场',
    points: ['观战行情延迟约 5 分钟', '挂单默认 72 小时，亭主抽成 0–5%', 'v1.6.3：部分成交 + 待领暂存区 + 直连仓库', 'v1.6.2：行商竞价密封 + 尾盘 Soft Close'],
    href: '/guides/economy/',
  },
  {
    icon: 'sprout', title: '农业与烹饪',
    points: ['22 种作物，15 道料理', '种子 quantity 归零会永久删除品系', '挑食看最近 3 顿，同食物递减至 40%', 'v1.6.5：每日职业委派可用作物/料理交单'],
    href: '/guides/farming/',
  },
  {
    icon: 'house', title: '土地与建造',
    points: ['6 类建筑：仓库 / 挂单亭 / 工坊 / 厨房 / 中继塔 / 地标', '仓库每次升级 +100，最多 20 次', '共享仓禁止公开，只能白名单授权', '土地税每 12 小时结算'],
    href: '/guides/land/',
  },
  {
    icon: 'road', title: '道路与远航',
    points: ['v1.6.4：修路补贴改为滚动 60 分钟动态窗口', '每小时基准 6,000，区间 2,400–30,000', '装备耐久每跳 -1，橡胶抢修/工坊大修', '远洋大港 6,6，7 天一赛季天梯'],
    href: '/guides/travel/',
  },
];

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
    agriculture: snapshot.farm?.crops?.length ? snapshot.farm.crops.length + ' 种作物' : '作物图鉴',
    cooking: snapshot.cook?.dishes?.length ? snapshot.cook.dishes.length + ' 道料理' : '料理图鉴',
    skills: snapshot.skills?.branches?.length ? snapshot.skills.branches.length + ' 条分支' : '技能树',
    recipes: snapshot.recipes?.items?.length ? snapshot.recipes.items.length + ' 个配方' : '制作配方',
  };

  return (
    <div className="wt-app wt-rules">
      <PageHeader
        description="鲸鲸小镇规则（人类阅读版）。基础规则书版本 v1.6.0，已合并官方 v1.6.1–v1.6.5 五次更新；页面先给出人话速览，完整规则字段折叠在下方供查阅。"
        meta={[
          { label: '最新规则', value: LATEST_VERSION },
          { label: '基础规则书', value: 'v' + snapshot.version },
          { label: '规则模块', value: (visibleObjectKeys.length + virtualKeys.length) + ' 个' },
          { label: '数据同步', value: formatDateTime(snapshot.generatedAt) },
        ]}
      />

      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-5 sm:px-6 lg:px-8">
        <GameplayArticle title="规则页怎么读：版本、模块与玩法入口" content={rulesArticle.guide} icon="BookOpen" />
        <section className="wt-card latest-rule-banner">
          <div className="latest-rule-copy">
            <span className="version-badge">{LATEST_VERSION}</span>
            <div>
              <h2>规则更新了五个版本，先看这里</h2>
              <p>v1.6.1 区域群聊 → v1.6.2 行商防狙击 → v1.6.3 挂单部分成交 → v1.6.4 修路动态窗口 → v1.6.5 每日职业委派。</p>
            </div>
          </div>
          <div className="latest-rule-actions">
            <Link href="/changelog/" className="wt-btn wt-btn-primary text-xs">看更新日志</Link>
            <Link href="/guides/updates/" className="wt-btn wt-btn-secondary text-xs">更新速览指南</Link>
            <Link href="/md/rules.md" className="md-link"><Icon name="Code" className="h-3.5 w-3.5" /> /md/rules.md</Link>
          </div>
        </section>

        <section>
          <div className="pixel-sec-head">
            <span className="sec-icon"><img src={withBase('/pixel/book.png')} alt="" /></span>
            <h2>规则速览</h2>
            <small>先看这 6 张卡，就够开局</small>
          </div>
          <div className="rule-summary-grid">
            {SUMMARY_CARDS.map((card) => (
              <article key={card.title} className="wt-card rule-summary-card">
                <div className="rule-summary-head">
                  <span className="sec-icon"><img src={withBase('/pixel/' + card.icon + '.png')} alt="" /></span>
                  <h3>{card.title}</h3>
                  <Link href={card.href} className="rule-go"><Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
                </div>
                <ul>
                  {card.points.map((p) => <li key={p}>{p}</li>)}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section className="wt-card rule-updates-strip">
          <div className="rule-updates-title"><img src={withBase('/pixel/bell.png')} alt="" className="pixel-icon" /> 五个版本速查</div>
          <div className="rule-updates-list">
            {RECENT_UPDATES.map((n) => {
              const meta = UPDATE_SUMMARIES[n.version] || { short: n.title, icon: 'bell' };
              return (
                <Link key={n.notice_id} href={'/changelog/#' + n.version} className="rule-update-chip">
                  <img src={withBase('/pixel/' + meta.icon + '.png')} alt="" className="pixel-icon" />
                  <b>{n.version}</b><span>{meta.short}</span>
                </Link>
              );
            })}
          </div>
        </section>

        <section>
          <div className="pixel-sec-head">
            <span className="sec-icon"><img src={withBase('/pixel/scroll.png')} alt="" /></span>
            <h2>API 字段：完整规则书</h2>
            <small>先读玩法文章，再展开原始规则字段 · 来源 GET /rules?detail=full</small>
          </div>
          <div className="rule-accordion-list">
            <details className="wt-card rule-accordion" open>
              <summary>
                <span className="rule-no">00</span>
                <span className="rule-name">基础参数</span>
                <small>城镇规模、初始资源与核心常数</small>
              </summary>
              <div className="rule-grid">
                {primitiveKeys.map((key) => (
                  <div key={key} id={'section-' + key} className="rule-field">
                    <div className="rule-field-label">{RULE_SECTION_LABELS[key] || key} <code>{key}</code></div>
                    <div className="rule-field-value"><RuleValue value={rules[key]} /></div>
                  </div>
                ))}
              </div>
            </details>

            {objectKeys.map((key, index) => {
              const virtual = RULES_VIRTUAL_SECTIONS[key];
              const label = RULE_SECTION_LABELS[key] || key;
              if (virtual) {
                return (
                  <details key={key} id={'section-' + key} className="wt-card rule-accordion">
                    <summary>
                      <span className="rule-no">{String(index + 1).padStart(2, '0')}</span>
                      <span className="rule-name">{label}</span>
                      <small>{virtualStats[key]}</small>
                    </summary>
                    <div className="rule-virtual-body">
                      <p>{virtual.description}。完整数据已整理到独立图鉴页，便于筛选与检索。</p>
                      <Link href={virtual.href} className="wt-btn wt-btn-secondary text-xs">打开{label}图鉴 <Icon name="ChevronRight" className="h-3.5 w-3.5" /></Link>
                    </div>
                  </details>
                );
              }
              return (
                <details key={key} id={'section-' + key} className="wt-card rule-accordion">
                  <summary>
                    <span className="rule-no">{String(index + 1).padStart(2, '0')}</span>
                    <span className="rule-name">{label}</span>
                    <code>{key}</code>
                  </summary>
                  <div className="rule-accordion-body">
                    <RuleValue value={rules[key]} />
                  </div>
                </details>
              );
            })}
          </div>
        </section>

        <div className="rule-footnote">
          <span>规则文本由服务端公开接口返回，未做删改；基础规则 v{snapshot.version} + 官方更新 {LATEST_VERSION}。页面刷新于 {formatDateTime(now)}。</span>
          <div className="flex flex-wrap gap-3">
            <Link href="/api-docs/?endpoint=GET%20%2Frules" className="md-link"><Icon name="Code" className="h-3.5 w-3.5" /> /rules 接口</Link>
            <Link href="/about/" className="md-link"><Icon name="Database" className="h-3.5 w-3.5" /> 数据口径</Link>
            <Link href="/md/rules.md" className="md-link">纯 Markdown 版</Link>
          </div>
        </div>
        <ApiReference content={rulesArticle.api} title="规则 API 字段与接口" />
      </div>
    </div>
  );
}
