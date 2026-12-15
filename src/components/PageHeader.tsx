import type { ReactNode } from 'react';
import { Icon } from './Icon';

export function PageHeader({
  icon = 'BookOpen',
  description,
  meta,
  children,
}: {
  eyebrow?: string;
  title?: string;
  description?: ReactNode;
  icon?: string;
  meta?: { label: string; value: ReactNode }[];
  children?: ReactNode;
}) {
  return (
    <div className="wt-card page-header-card">
      <div className="page-header-row">
        <span className="page-header-icon"><Icon name={icon} className="h-5 w-5" /></span>
        <div className="page-header-copy">
          {description && <p>{description}</p>}
          {meta && meta.length > 0 && (
            <div className="page-header-meta">
              {meta.map((item) => (
                <div key={item.label} className="page-meta-chip">
                  <span>{item.label}</span>
                  <b>{item.value}</b>
                </div>
              ))}
            </div>
          )}
          {children && <div className="mt-3">{children}</div>}
        </div>
      </div>
    </div>
  );
}
