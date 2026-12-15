import type { ComponentProps } from 'react';
import DocusaurusLink from '@docusaurus/Link';

export default function Link({ href, to, ...props }: Omit<ComponentProps<typeof DocusaurusLink>, 'to'> & { href?: string; to?: string }) {
  return <DocusaurusLink to={(to || href || '/') as string} {...props} />;
}
