import type { ReactNode } from 'react';

export function PageHeader({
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
    <div className="mb-6 rounded-2xl border-2 border-ink bg-paper-2 p-4 shadow-hard-sm">
      {description && <p className="text-sm leading-relaxed text-ink-2">{description}</p>}
      {meta && meta.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {meta.map((item) => (
            <div key={item.label} className="rounded-xl border border-line bg-surface px-3 py-2 shadow-hard-xs">
              <div className="text-[10px] uppercase tracking-wide text-muted">{item.label}</div>
              <div className="mt-0.5 text-sm font-semibold text-ink">{item.value}</div>
            </div>
          ))}
        </div>
      )}
      {children && <div className="mt-4">{children}</div>}
    </div>
  );
}
