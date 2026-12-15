import { withBase } from '../lib/base';
import Link from '../components/Link';
import { CHANGELOG, OLDER_NOTICES, RECENT_UPDATES, UPDATE_SUMMARIES } from '../lib/changelog';
import { formatDateTime } from '../lib/format';
import { Icon } from '../components/Icon';
import { GuideArt } from '../components/GuideArt';

const VERSION_ICON: Record<string, string> = {
  'v1.6.5': 'ticket', 'v1.6.4': 'road', 'v1.6.3': 'crate', 'v1.6.2': 'trophy', 'v1.6.1': 'megaphone',
};

function NoticeCard({ notice, latest = false }: { notice: typeof CHANGELOG.notices[number]; latest?: boolean }) {
  const icon = VERSION_ICON[notice.version] || 'bell';
  const lines = notice.summary.split('\n').map((s) => s.trim()).filter(Boolean);
  return (
    <article id={notice.version} className={'wt-card notice-card' + (latest ? ' notice-card-latest' : '')}>
      <div className="notice-card-head">
        <div className="notice-version">
          <img src={withBase('/pixel/' + icon + '.png')} alt="" className="pixel-icon notice-icon" />
          <span className="version-badge">{notice.version}</span>
        </div>
        <div className="notice-meta">
          <span className="wt-badge">{notice.category === 'RULE_CHANGE' ? '规则调整' : '版本更新'}</span>
          <span className="notice-date">{formatDateTime(notice.created_at)}</span>
        </div>
      </div>
      <h2>{notice.title.replace(/^v[0-9.]+[a-z\-]*\s*/i, '')}</h2>
      <ol className="notice-lines">
        {lines.map((line, i) => (
          <li key={i}>{line.replace(/^[0-9]+[.、]\s*/, '')}</li>
        ))}
      </ol>
      {notice.affected_endpoints?.length > 0 && (
        <div className="notice-endpoints">
          <span>涉及接口</span>
          {notice.affected_endpoints.slice(0, 8).map((ep) => <code key={ep}>{ep}</code>)}
          {notice.affected_endpoints.length > 8 && <span>等 {notice.affected_endpoints.length} 项</span>}
        </div>
      )}
    </article>
  );
}

export function ChangelogView() {
  return (
    <div className="wt-app wt-changelog">
      <section className="page-visual-hero">
        <div className="page-visual-copy">
          <div className="hero-chips">
            <span className="chip chip-gold">最新 {CHANGELOG.latestVersion}</span>
            <span className="chip">基础规则书 v{CHANGELOG.baseRulesVersion}</span>
            <span className="chip">官方通知 {CHANGELOG.notices.length} 条</span>
          </div>
          <h1><img src={withBase('/pixel/bell.png')} alt="" className="pixel-icon page-hero-icon" /> 规则更新日志</h1>
          <p>游戏规则在 v1.6.0 之后又连续更新了五个版本。这里用中文卡片把每次更新讲清楚，页面底部保留更早的版本记录。</p>
          <div className="page-hero-actions">
            <Link href="/guides/updates/" className="wt-btn wt-btn-primary text-xs">先看 5 分钟更新速览</Link>
            <Link href="/md/changelog.md" className="wt-btn wt-btn-secondary text-xs"><Icon name="Code" className="h-3.5 w-3.5" /> 纯 Markdown 版</Link>
            <a href="https://whaletown.gerdor.top/skill/SKILL.md" target="_blank" rel="noopener noreferrer" className="md-link">官方 SKILL.md ↗</a>
          </div>
        </div>
        <GuideArt variant="updates" caption="v1.6.1 → v1.6.5 · 五次规则更新" />
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/compass.png')} alt="" /></span>
          <h2>五个版本，一图看重点</h2>
        </div>
        <div className="update-overview-grid">
          {RECENT_UPDATES.slice().reverse().map((n) => {
            const meta = UPDATE_SUMMARIES[n.version] || { short: n.title, icon: 'bell', guide: '/changelog/' };
            return (
              <Link key={n.notice_id} href={'#' + n.version} className="wt-card wt-card-hover update-overview-card">
                <img src={withBase('/pixel/' + meta.icon + '.png')} alt="" className="pixel-icon" />
                <b>{n.version}</b>
                <span>{meta.short}</span>
                <small>{formatDateTime(n.created_at).slice(5, 16)}</small>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/bell.png')} alt="" /></span>
          <h2>v1.6.1 – v1.6.5 逐条说明</h2>
          <small>按版本从新到旧排列</small>
        </div>
        <div className="notice-list">
          {RECENT_UPDATES.map((n, i) => <NoticeCard key={n.notice_id} notice={n} latest={i === 0} />)}
        </div>
      </section>

      <section className="home-section">
        <div className="pixel-sec-head">
          <span className="sec-icon"><img src={withBase('/pixel/scroll.png')} alt="" /></span>
          <h2>基础版本与更早记录</h2>
          <small>v1.6.0 与 v1.5 系列</small>
        </div>
        <details className="wt-card notice-archive">
          <summary>展开 v1.6.0 及以前的历史公告（{OLDER_NOTICES.length} 条）</summary>
          <div className="notice-list notice-list-compact">
            {OLDER_NOTICES.map((n) => <NoticeCard key={n.notice_id} notice={n} />)}
          </div>
        </details>
      </section>

      <div className="home-footnote">
        <span>来源：官方系统通知频道 GET /notices（{CHANGELOG.source}）· 整理时间 {formatDateTime(CHANGELOG.fetchedAt)}</span>
        <span>完整机器可读版本见 <Link href="/md/changelog.md">/md/changelog.md</Link></span>
      </div>
    </div>
  );
}
