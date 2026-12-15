import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { withBase } from '../lib/base';

export function Markdown({ content, className = '' }: { content: string; className?: string }) {
  return (
    <div className={`prose-wiki ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        skipHtml
        components={{
          a: ({ node, href, children, ...props }: any) => {
            const safeHref = typeof href === 'string' && /^(https?:|mailto:|\/|#)/i.test(href) ? href : undefined;
            if (!safeHref) return <span>{children}</span>;
            const external = /^https?:/i.test(safeHref);
            const resolvedHref = external || safeHref.startsWith('#') ? safeHref : withBase(safeHref);
            return (
              <a href={resolvedHref} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer nofollow' : undefined} {...props}>
                {children}
              </a>
            );
          },
          table: ({ children }: any) => (
            <div className="md-table-wrap">
              <table>{children}</table>
            </div>
          ),
          pre: ({ children }: any) => <pre>{children}</pre>,
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
