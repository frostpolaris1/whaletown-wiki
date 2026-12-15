import type { ReactNode } from 'react';
import { withBase } from '../lib/base';

export default function Link({ href, to, children, ...props }: { href?: string; to?: string; children?: ReactNode; className?: string; onClick?: () => void; title?: string; 'aria-label'?: string; target?: string; rel?: string }) {
  const url = to || href || '/';
  const external = /^https?:\/\//.test(url);
  return (
    <a href={external ? url : withBase(url)} {...(external ? {target: '_blank', rel: 'noopener noreferrer'} : {})} {...props}>
      {children}
    </a>
  );
}
