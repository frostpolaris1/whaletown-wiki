import { Markdown } from './Markdown';
import { Icon } from './Icon';

const API_MARKER = '<!-- api-fields -->';

export function splitArticle(raw: string): { guide: string; api: string } {
  const index = raw.indexOf(API_MARKER);
  if (index === -1) return { guide: raw.trim(), api: '' };
  return {
    guide: raw.slice(0, index).trim(),
    api: raw.slice(index + API_MARKER.length).trim(),
  };
}

export function GameplayArticle({
  content,
  title,
  kicker = '攻略文章',
  icon = 'BookOpen',
}: {
  content: string;
  title: string;
  kicker?: string;
  icon?: string;
}) {
  return (
    <section className="wt-card guide-article-card" aria-label={title}>
      <header className="guide-article-head">
        <div className="guide-article-kicker">
          <span className="guide-article-icon"><Icon name={icon} className="h-4 w-4" /></span>
          <span>{kicker}</span>
          <span className="guide-article-rule">先读文章 · 再看字段</span>
        </div>
        <h2 className="guide-article-title">{title}</h2>
      </header>
      <Markdown content={content} className="guide-article-prose" />
    </section>
  );
}

export function ApiReference({
  content,
  title = 'API 字段与接口速查',
}: {
  content: string;
  title?: string;
}) {
  if (!content) return null;
  return (
    <section className="wt-card api-reference-card" aria-label={title}>
      <header className="api-reference-head">
        <div className="guide-article-kicker">
          <span className="guide-article-icon"><Icon name="Code" className="h-4 w-4" /></span>
          <span>数据与接口</span>
        </div>
        <h2 className="guide-article-title">{title}</h2>
        <p className="api-reference-note">以下字段来自官方公开规则与 OpenAPI；接口参数可能随版本调整，执行前以游戏内回执与 <code>GET /rules</code> 为准。</p>
      </header>
      <Markdown content={content} className="api-reference-prose" />
    </section>
  );
}
