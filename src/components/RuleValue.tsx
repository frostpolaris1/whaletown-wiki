import { FIELD_LABELS, fieldLabel } from '@site/src/lib/labels';
import { formatNumber } from '@site/src/lib/format';

function isEndpointText(value: string): boolean {
  return /^(GET|POST|PUT|PATCH|DELETE)\s+\//.test(value) || /^\/[a-zA-Z][\w\-/{}\[\]]*$/.test(value);
}

function Scalar({ value }: { value: any }) {
  if (value === null || value === undefined) return <span className="text-muted">—</span>;
  if (typeof value === 'boolean') {
    return (
      <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${value ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'border-line bg-surface-2 text-muted'}`}>
        {value ? '是' : '否'}
      </span>
    );
  }
  if (typeof value === 'number') {
    return <span className="font-semibold tabular-nums text-ink">{Number.isInteger(value) ? formatNumber(value) : String(value)}</span>;
  }
  const text = String(value);
  if (isEndpointText(text)) {
    return <code className="rounded-md border border-line bg-surface-2 px-1.5 py-0.5 font-mono text-[12px] text-brand-strong dark:text-brand">{text}</code>;
  }
  if (text.length > 60) {
    return <span className="whitespace-pre-wrap">{text}</span>;
  }
  return <span>{text}</span>;
}

function RuleObject({ data, depth = 0 }: { data: Record<string, any>; depth?: number }) {
  const summaryKey = typeof data.summary === 'string' ? 'summary' : typeof data.description === 'string' ? 'description' : null;
  const entries = Object.entries(data).filter(([key, value]) => !(key === summaryKey) && value !== undefined);
  if (entries.length === 0 && !summaryKey) return <span className="text-muted">—</span>;

  return (
    <div className={depth > 0 ? 'space-y-2.5' : 'space-y-3.5'}>
      {summaryKey && (
        <p className="rounded-xl border border-brand/15 bg-brand-soft/55 px-3.5 py-2.5 text-[13px] leading-relaxed text-ink-2">
          {String(data[summaryKey])}
        </p>
      )}
      <dl className={depth === 0 ? 'grid gap-x-7 gap-y-3.5 md:grid-cols-2' : 'space-y-2.5'}>
        {entries.map(([key, value]) => {
          const isComplex = value !== null && typeof value === 'object';
          const label = fieldLabel(key);
          const hasMapping = Boolean(FIELD_LABELS[key]);
          return (
            <div key={key} className={isComplex ? 'md:col-span-2' : ''}>
              <dt className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold text-muted">
                <span>{label}</span>
                {hasMapping && <code className="rounded bg-surface-2 px-1 py-px font-mono text-[10px] font-normal text-muted/85">{key}</code>}
              </dt>
              <dd className={`mt-1 text-[13px] leading-relaxed text-ink-2 ${isComplex ? 'rounded-xl border border-line bg-surface-2/35 p-3.5' : ''}`}>
                <RuleValue value={value} depth={depth + 1} />
              </dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function RuleValue({ value, depth = 0 }: { value: any; depth?: number }) {
  if (value === null || value === undefined) return <span className="text-muted">—</span>;
  if (typeof value !== 'object') return <Scalar value={value} />;
  if (Array.isArray(value)) {
    if (value.length === 0) return <span className="text-muted">无</span>;
    const allPrimitive = value.every((item) => item === null || typeof item !== 'object');
    if (allPrimitive) {
      return (
        <div className="flex flex-wrap gap-1.5">
          {value.map((item, index) => (
            <span key={index} className={`inline-flex max-w-full items-center rounded-lg border px-2 py-1 text-[12px] leading-snug ${typeof item === 'boolean' ? 'border-line bg-surface-2' : 'border-line bg-surface'}`}>
              <Scalar value={item} />
            </span>
          ))}
        </div>
      );
    }
    return (
      <div className="space-y-2.5">
        {value.map((item, index) => (
          <div key={index} className="rounded-xl border border-line bg-surface px-3.5 py-3">
            {item && typeof item === 'object' && !Array.isArray(item) ? <RuleObject data={item} depth={depth + 1} /> : <RuleValue value={item} depth={depth + 1} />}
          </div>
        ))}
      </div>
    );
  }
  return <RuleObject data={value} depth={depth} />;
}
