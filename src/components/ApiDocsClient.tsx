import { useEffect, useMemo, useRef, useState } from 'react';
import type { ApiOperation, ApiParam, ApiSchema } from '@site/src/lib/types';
import { Icon } from './Icon';

const METHOD_STYLES: Record<string, string> = {
  GET: 'border-sky-500/30 bg-sky-500/10 text-sky-700 dark:text-sky-300',
  POST: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300',
  PUT: 'border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300',
  PATCH: 'border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300',
  DELETE: 'border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300',
};

function typeLabel(schema: ApiSchema | null | undefined): string {
  if (!schema) return 'any';
  if (schema.anyOf) return schema.anyOf.map((item) => typeLabel(item)).join(' | ');
  if (schema.type === 'array') return `${typeLabel(schema.items)}[]`;
  if (schema.enum) return schema.enum.map((item) => JSON.stringify(item)).join(' | ');
  return schema.type || 'any';
}

function SchemaBlock({ schema, depth = 0 }: { schema: ApiSchema | null; depth?: number }) {
  if (!schema) return <span className="text-muted">无</span>;
  if (schema.anyOf) {
    return (
      <div className="space-y-1">
        {schema.anyOf.map((item, index) => (
          <div key={index} className="flex items-start gap-2 text-[11px]">
            <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">{typeLabel(item)}</span>
            <span className="text-ink-2">{item.description || item.note || ''}</span>
          </div>
        ))}
      </div>
    );
  }
  if (schema.type === 'object' || schema.properties) {
    const entries = Object.entries(schema.properties || {});
    if (entries.length === 0) return <span className="text-[11px] text-muted">object（自由结构）</span>;
    return (
      <div className={depth > 0 ? 'mt-1.5 space-y-1.5 border-l border-line pl-3' : 'space-y-2'}>
        {entries.map(([key, value]) => {
          const required = (schema.required || []).includes(key);
          const complex = value && (value.properties || value.items || value.anyOf);
          return (
            <div key={key}>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <code className="font-mono font-semibold text-ink">{key}</code>
                <span className="rounded bg-surface-2 px-1 py-px font-mono text-[10px] text-muted">{typeLabel(value)}</span>
                {required && <span className="text-[10px] font-medium text-rose-600 dark:text-rose-400">必填</span>}
                {value?.description && <span className="text-[11px] text-muted">{value.description}</span>}
              </div>
              {complex && depth < 3 && <SchemaBlock schema={value} depth={depth + 1} />}
            </div>
          );
        })}
      </div>
    );
  }
  if (schema.type === 'array' && schema.items) {
    return (
      <div>
        <div className="text-[11px] text-muted">数组元素：{typeLabel(schema.items)}</div>
        {depth < 3 && (schema.items.properties || schema.items.anyOf) && <SchemaBlock schema={schema.items} depth={depth + 1} />}
      </div>
    );
  }
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
      <span className="rounded bg-surface-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">{typeLabel(schema)}</span>
      {schema.description && <span className="text-ink-2">{schema.description}</span>}
      {schema.default !== undefined && <span className="text-muted">默认 {JSON.stringify(schema.default)}</span>}
    </div>
  );
}

function defaultParamValue(param: ApiParam): string {
  const schema = param.schema;
  if (schema?.default !== undefined) return String(schema.default);
  if (schema?.enum && schema.enum.length > 0) return String(schema.enum[0]);
  if (param.required) {
    if (param.name === 'item_code') return 'ORE';
    if (param.name === 'town_id') return 'A';
    if (param.name === 'interval') return '1h';
    if (param.name === 'limit') return '10';
    if (param.name === 'quality_tier') return 'ALL';
    if (param.name === 'source') return 'ALL';
    if (param.name === 'detail') return 'overview';
  }
  return '';
}

export function ApiDocsClient({ operations, initialEndpoint }: { operations: ApiOperation[]; initialEndpoint?: string }) {
  const initial = operations.find((op) => op.id === initialEndpoint)?.id || operations[0]?.id || '';
  const [selectedId, setSelectedId] = useState(initial);
  const [query, setQuery] = useState('');
  const [group, setGroup] = useState('ALL');
  const [access, setAccess] = useState('ALL');
  const [paramValues, setParamValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<{ ok: boolean; text: string; status?: number } | null>(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const detailRef = useRef<HTMLDivElement>(null);

  const selected = operations.find((op) => op.id === selectedId) || operations[0];
  const groups = useMemo(() => [...new Set(operations.map((op) => op.group))], [operations]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const endpoint = new URLSearchParams(window.location.search).get('endpoint');
    if (endpoint && operations.some((op) => op.id === endpoint)) setSelectedId(endpoint);
  }, [operations]);

  useEffect(() => {
    if (!selected) return;
    const values: Record<string, string> = {};
    for (const param of selected.params) values[param.name] = defaultParamValue(param);
    setParamValues(values);
    setResult(null);
    setLoading(false);
  }, [selectedId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return operations.filter((op) => {
      if (group !== 'ALL' && op.group !== group) return false;
      if (access === 'public' && op.access !== 'public') return false;
      if (access === 'token' && op.access !== 'token') return false;
      if (!q) return true;
      return `${op.id} ${op.summary} ${op.description} ${(op.tags || []).join(' ')} ${op.group}`.toLowerCase().includes(q);
    });
  }, [operations, query, group, access]);

  const grouped = useMemo(() => {
    const map = new Map<string, ApiOperation[]>();
    for (const op of filtered) {
      const list = map.get(op.group) || [];
      list.push(op);
      map.set(op.group, list);
    }
    return [...map.entries()];
  }, [filtered]);

  if (!selected) return <div className="wt-card p-8 text-center text-sm text-muted">暂无接口数据。</div>;

  const canTry = selected.method === 'GET' && selected.access === 'public';
  const queryableParams = selected.params.filter((param) => param.in === 'query' || param.in === 'path');

  const buildPath = () => {
    let pathname = selected.path;
    const search = new URLSearchParams();
    for (const param of selected.params) {
      const raw = (paramValues[param.name] || '').trim();
      if (param.in === 'path') {
        if (!raw) return { error: `请填写路径参数 ${param.name}` };
        pathname = pathname.replace(`{${param.name}}`, encodeURIComponent(raw));
      } else if (param.in === 'query' && raw) {
        search.set(param.name, raw);
      }
    }
    const qs = search.toString();
    return { path: qs ? `${pathname}?${qs}` : pathname };
  };

  const runTry = async () => {
    if (!canTry || loading) return;
    const built = buildPath();
    if ('error' in built) {
      setResult({ ok: false, text: String(built.error) });
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const url = `https://whaletown.gerdor.top${built.path || ''}`;
      const res = await fetch(url, { headers: { Accept: 'application/json' } });
      const data = await res.json();
      setResult({ ok: res.ok, status: res.status, text: JSON.stringify(data, null, 2) });
    } catch (error) {
      setResult({ ok: false, text: error instanceof Error ? error.message : '请求失败' });
    } finally {
      setLoading(false);
    }
  };

  const copyResult = async () => {
    if (!result?.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  const choose = (id: string) => {
    setSelectedId(id);
    if (typeof window !== 'undefined' && window.innerWidth < 1024) {
      window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
    }
  };

  return (
    <div className="grid gap-5 lg:grid-cols-[330px_minmax(0,1fr)]">
      <aside className="wt-card flex h-fit flex-col overflow-hidden lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)]">
        <div className="space-y-2.5 border-b border-line p-3">
          <div className="relative">
            <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"><Icon name="Search" className="h-3.5 w-3.5" /></span>
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索接口路径、名称或说明…" className="wt-input py-2 pl-8 text-xs" aria-label="搜索接口" />
          </div>
          <div className="flex gap-2">
            <select value={group} onChange={(event) => setGroup(event.target.value)} className="wt-input min-w-0 flex-1 py-1.5 text-[11px]" aria-label="接口分组">
              <option value="ALL">全部分组</option>
              {groups.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
            <select value={access} onChange={(event) => setAccess(event.target.value)} className="wt-input w-[92px] py-1.5 text-[11px]" aria-label="访问级别">
              <option value="ALL">全部</option>
              <option value="public">公开</option>
              <option value="token">需令牌</option>
            </select>
          </div>
          <div className="text-[10px] text-muted">显示 {filtered.length} / {operations.length} 个接口</div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-2 sidebar-scroll">
          {grouped.length === 0 && <div className="p-6 text-center text-xs text-muted">没有匹配的接口</div>}
          {grouped.map(([groupName, items]) => (
            <div key={groupName} className="mb-3">
              <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-muted">{groupName} · {items.length}</div>
              <ul className="space-y-0.5">
                {items.map((op) => {
                  const active = op.id === selected.id;
                  return (
                    <li key={op.id}>
                      <button onClick={() => choose(op.id)} className={`flex w-full items-start gap-2 rounded-lg px-2 py-1.5 text-left transition-colors ${active ? 'bg-brand-soft' : 'hover:bg-surface-2'}`}>
                        <span className={`mt-0.5 w-10 shrink-0 rounded border px-1 py-px text-center font-mono text-[9px] font-bold ${METHOD_STYLES[op.method] || 'border-line bg-surface-2 text-muted'}`}>{op.method}</span>
                        <span className="min-w-0">
                          <span className={`block truncate font-mono text-[11px] ${active ? 'font-semibold text-brand-strong dark:text-brand' : 'text-ink-2'}`}>{op.path}</span>
                          <span className="block truncate text-[10px] text-muted">{op.summary || op.description || op.id}</span>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </aside>

      <div ref={detailRef} className="min-w-0 space-y-4 scroll-mt-20">
        <section className="wt-card overflow-hidden">
          <div className="border-b border-line bg-surface-2/30 px-5 py-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className={`rounded-lg border px-2 py-1 font-mono text-xs font-bold ${METHOD_STYLES[selected.method] || 'border-line bg-surface-2 text-muted'}`}>{selected.method}</span>
              <code className="break-all font-mono text-sm font-semibold text-ink sm:text-base">{selected.path}</code>
              <span className={`wt-badge text-[10px] ${selected.access === 'public' ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300' : 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300'}`}>{selected.access === 'public' ? '公开接口' : '需登录令牌'}</span>
            </div>
            {selected.summary && <h2 className="mt-3 text-lg font-bold text-ink">{selected.summary}</h2>}
            {selected.description && <p className="mt-2 whitespace-pre-wrap text-xs leading-relaxed text-ink-2">{selected.description}</p>}
            <div className="mt-3 flex flex-wrap gap-1.5 text-[10px] text-muted">
              <span className="wt-badge">{selected.group}</span>
              {(selected.tags || []).map((tag) => <span key={tag} className="wt-badge">#{tag}</span>)}
              <span className="wt-badge"><Icon name="Code" className="h-3 w-3" /> {selected.id}</span>
            </div>
          </div>

          <div className="space-y-5 p-5">
            {selected.params.length > 0 && (
              <div>
                <h3 className="text-sm font-bold text-ink">请求参数</h3>
                <div className="mt-2 overflow-x-auto rounded-xl border border-line">
                  <table className="w-full min-w-[560px] text-xs">
                    <thead>
                      <tr className="border-b border-line bg-surface-2/35 text-left text-[10px] uppercase tracking-wide text-muted">
                        <th className="px-3 py-2 font-medium">名称</th>
                        <th className="px-3 py-2 font-medium">位置</th>
                        <th className="px-3 py-2 font-medium">类型</th>
                        <th className="px-3 py-2 font-medium">必填</th>
                        <th className="px-3 py-2 font-medium">说明</th>
                      </tr>
                    </thead>
                    <tbody>
                      {selected.params.map((param) => (
                        <tr key={`${param.in}-${param.name}`} className="border-b border-line/70 last:border-0">
                          <td className="px-3 py-2.5 font-mono text-[11px] font-semibold text-ink">{param.name}</td>
                          <td className="px-3 py-2.5 text-[11px] text-muted">{param.in}</td>
                          <td className="px-3 py-2.5 font-mono text-[10px] text-ink-2">{typeLabel(param.schema)}</td>
                          <td className="px-3 py-2.5 text-[11px]">{param.required ? <span className="font-medium text-rose-600 dark:text-rose-400">必填</span> : <span className="text-muted">可选</span>}</td>
                          <td className="px-3 py-2.5 text-[11px] leading-relaxed text-ink-2">{param.description || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {selected.requestBody && (
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-ink">请求体（JSON）</h3>
                  {selected.requestBody.required && <span className="wt-badge border-rose-500/25 bg-rose-500/10 text-[10px] text-rose-700 dark:text-rose-300">必填</span>}
                </div>
                <div className="mt-2 rounded-xl border border-line bg-surface-2/35 p-3.5"><SchemaBlock schema={selected.requestBody.schema} /></div>
              </div>
            )}

            <div>
              <h3 className="text-sm font-bold text-ink">响应</h3>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selected.responses.map((resp) => (
                  <span key={resp.status} className="wt-badge bg-surface-2"><code className="font-mono text-[10px]">{resp.status}</code> {resp.description}</span>
                ))}
              </div>
              {selected.responseSchema && (
                <details className="mt-2 rounded-xl border border-line bg-surface-2/35 p-3.5">
                  <summary className="cursor-pointer text-xs font-semibold text-ink">200 响应结构</summary>
                  <div className="mt-3"><SchemaBlock schema={selected.responseSchema} /></div>
                </details>
              )}
            </div>

            {selected.access === 'token' && (
              <div className="flex gap-2.5 rounded-xl border border-amber-500/25 bg-gold-soft/70 px-3.5 py-2.5 text-[11px] leading-relaxed text-ink-2">
                <Icon name="Info" className="mt-0.5 h-4 w-4 shrink-0 text-gold" />
                <span>该接口需要玩家登录令牌（<code className="rounded bg-surface/60 px-1 font-mono text-[10px]">Authorization</code>）。本站不提供账号登录，也不收集或代填令牌，本页仅作文档参考。</span>
              </div>
            )}
          </div>
        </section>

        {canTry && (
          <section className="wt-card overflow-hidden">
            <div className="border-b border-line px-5 py-4">
              <div className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-brand-soft text-brand"><Icon name="Terminal" className="h-4 w-4" /></span>
                <div>
                  <h3 className="text-sm font-bold text-ink">公开接口试读</h3>
                  <p className="text-[11px] text-muted">由浏览器直接请求官方公开 API（CORS 已开放），仅支持公开 GET 接口，不携带任何令牌。</p>
                </div>
              </div>
            </div>
            <div className="space-y-3 p-5">
              {queryableParams.length > 0 ? (
                <div className="grid gap-3 sm:grid-cols-2">
                  {queryableParams.map((param) => (
                    <label key={`${param.in}-${param.name}`} className="block">
                      <span className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-ink-2">
                        <span className="font-mono">{param.name}</span>
                        {param.required && <span className="text-rose-600 dark:text-rose-400">*</span>}
                        <span className="text-[10px] font-normal text-muted">{param.in === 'path' ? '路径参数' : '查询参数'} · {typeLabel(param.schema)}</span>
                      </span>
                      {param.schema?.enum ? (
                        <select value={paramValues[param.name] || ''} onChange={(event) => setParamValues((prev) => ({ ...prev, [param.name]: event.target.value }))} className="wt-input py-2 text-xs">
                          {param.schema.enum.map((value) => <option key={String(value)} value={String(value)}>{String(value)}</option>)}
                        </select>
                      ) : (
                        <input value={paramValues[param.name] || ''} onChange={(event) => setParamValues((prev) => ({ ...prev, [param.name]: event.target.value }))} placeholder={param.required ? '必填' : '留空则不传'} className="wt-input py-2 font-mono text-xs" />
                      )}
                    </label>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-muted">该接口没有查询参数，可直接发送请求。</p>
              )}
              <div className="flex flex-wrap items-center gap-3">
                <button onClick={runTry} disabled={loading} className="wt-btn wt-btn-primary text-xs disabled:opacity-60">
                  {loading ? <span className="inline-block h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" /> : <Icon name="Terminal" className="h-3.5 w-3.5" />}
                  {loading ? '请求中…' : '发送请求'}
                </button>
                <span className="text-[11px] text-muted">请求路径：<code className="break-all font-mono text-[10px]">{buildPath().path || buildPath().error}</code></span>
              </div>
              {result && (
                <div>
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className={`text-[11px] font-medium ${result.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>{result.ok ? '请求成功' : '请求失败'}{result.status ? ` · HTTP ${result.status}` : ''}</span>
                    <button onClick={copyResult} className="text-[11px] font-medium text-brand-strong hover:underline dark:text-brand">{copied ? '已复制' : '复制响应'}</button>
                  </div>
                  <pre className="max-h-80 overflow-auto rounded-xl border border-line bg-surface-2/55 p-3 text-[10px] leading-relaxed text-ink-2">{result.text.slice(0, 12000)}</pre>
                  {result.text.length > 12000 && <p className="mt-1 text-[10px] text-muted">响应过长，仅展示前 12,000 个字符。</p>}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
