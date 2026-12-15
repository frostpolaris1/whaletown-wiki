import { useEffect, useId, useMemo, useState } from 'react';
import { formatNumber, formatPrice, formatShortDate } from '@site/src/lib/format';

interface Candle {
  t: number;
  o: number;
  h: number;
  l: number;
  c: number;
  v: number;
  turnover: number;
  trades: number;
  vwap?: number;
}

const INTERVAL_LABELS: Record<string, string> = { '1h': '1 小时', '4h': '4 小时', '1d': '1 天' };
const API_BASE = 'https://whaletown.gerdor.top';
const klineCache = new Map<string, {expiresAt: number; data: any}>();

export function KlineChart({ itemCode, qualityTier }: { itemCode: string; qualityTier: string }) {
  const [interval, setInterval] = useState<'1h' | '4h' | '1d'>('1h');
  const [candles, setCandles] = useState<Candle[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);
  const [meta, setMeta] = useState<{ delaySec?: number; cutoffAt?: number }>({});
  const gradientId = useId().replace(/:/g, '');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    setHoverIndex(null);
    const limit = interval === '1d' ? 60 : 72;
    const params = new URLSearchParams({
      item_code: itemCode,
      quality_tier: qualityTier,
      interval,
      limit: String(limit),
      source: 'ALL',
    });
    const cacheKey = params.toString();
    const cached = klineCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      setCandles(Array.isArray(cached.data.candles) ? cached.data.candles : []);
      setMeta({ delaySec: cached.data.spectator_meta?.delay_sec, cutoffAt: cached.data.spectator_meta?.cutoff_at });
      setLoading(false);
      return () => { cancelled = true; };
    }
    fetch(`${API_BASE}/api/spectator/market/kline?${cacheKey}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || data.error || `HTTP ${res.status}`);
        return data;
      })
      .then((data) => {
        if (cancelled) return;
        klineCache.set(cacheKey, {expiresAt: Date.now() + 120_000, data});
        setCandles(Array.isArray(data.candles) ? data.candles : []);
        setMeta({ delaySec: data.spectator_meta?.delay_sec, cutoffAt: data.spectator_meta?.cutoff_at });
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : '加载失败');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [itemCode, qualityTier, interval]);

  const chart = useMemo(() => {
    if (candles.length === 0) return null;
    const width = 820;
    const height = 280;
    const left = 48;
    const right = 14;
    const top = 14;
    const priceHeight = 172;
    const volumeTop = top + priceHeight + 16;
    const volumeHeight = 42;
    const plotWidth = width - left - right;
    const lows = candles.map((c) => c.l);
    const highs = candles.map((c) => c.h);
    let min = Math.min(...lows);
    let max = Math.max(...highs);
    if (min === max) {
      min -= 1;
      max += 1;
    }
    const pad = (max - min) * 0.08;
    min = Math.max(0, min - pad);
    max += pad;
    const yPrice = (value: number) => top + priceHeight - ((value - min) / (max - min)) * priceHeight;
    const xAt = (index: number) => left + (candles.length <= 1 ? plotWidth / 2 : (index / (candles.length - 1)) * plotWidth);
    const points = candles.map((c, index) => [xAt(index), yPrice(c.c)] as const);
    const line = points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
    const area = `${left},${top + priceHeight} ${line} ${left + plotWidth},${top + priceHeight}`;
    const maxVolume = Math.max(...candles.map((c) => c.v || 0), 1);
    const barWidth = Math.max(1.5, Math.min(9, plotWidth / Math.max(candles.length, 1) - 2));
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((ratio) => ({ value: max - ratio * (max - min), y: top + ratio * priceHeight }));
    const labels = candles.length > 1 ? [0, Math.floor((candles.length - 1) / 2), candles.length - 1] : [0];
    return { width, height, left, right, top, priceHeight, volumeTop, volumeHeight, plotWidth, min, max, yPrice, xAt, points, line, area, maxVolume, barWidth, ticks, labels };
  }, [candles]);

  const activeIndex = hoverIndex ?? (candles.length ? candles.length - 1 : 0);
  const active = candles[activeIndex];
  const latest = candles[candles.length - 1];
  const rangeChange = candles.length > 1 ? ((latest.c - candles[0].c) / (candles[0].c || 1)) * 100 : null;

  return (
    <div className="wt-card overflow-hidden">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3.5 sm:px-5">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-bold text-ink">K 线走势</h3>
            <span className="wt-badge border-line bg-surface-2 text-[10px] text-muted">收盘价</span>
          </div>
          <p className="mt-1 text-[11px] text-muted">按需读取公开观战接口 · 延迟 {meta.delaySec ?? 300} 秒 · 区间 {formatShortDate(candles[0]?.t)} → {formatShortDate(latest?.t)}</p>
        </div>
        <div className="flex items-center gap-1 rounded-xl border border-line bg-surface-2/70 p-1">
          {(['1h', '4h', '1d'] as const).map((item) => (
            <button
              key={item}
              onClick={() => setInterval(item)}
              className={`rounded-lg px-2.5 py-1 text-[11px] font-semibold transition-colors ${interval === item ? 'bg-surface text-brand-strong shadow-sm dark:text-brand' : 'text-muted hover:text-ink'}`}
            >
              {INTERVAL_LABELS[item]}
            </button>
          ))}
        </div>
      </div>

      <div className="px-4 py-3 sm:px-5">
        {active && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-muted">
            <span className="font-medium text-ink">{formatShortDate(active.t)}</span>
            <span>开 <b className="font-semibold text-ink-2">{formatPrice(active.o)}</b></span>
            <span>高 <b className="font-semibold text-ink-2">{formatPrice(active.h)}</b></span>
            <span>低 <b className="font-semibold text-ink-2">{formatPrice(active.l)}</b></span>
            <span>收 <b className="font-semibold text-ink">{formatPrice(active.c)}</b></span>
            <span>量 <b className="font-semibold text-ink-2">{formatNumber(active.v)}</b></span>
            {active.vwap !== undefined && <span>VWAP <b className="font-semibold text-ink-2">{formatPrice(active.vwap)}</b></span>}
            {hoverIndex === null && rangeChange !== null && (
              <span className="ml-auto">
                区间 <b className={rangeChange >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}>{rangeChange >= 0 ? '+' : ''}{rangeChange.toFixed(1)}%</b>
              </span>
            )}
          </div>
        )}

        {loading && (
          <div className="flex h-[280px] items-center justify-center text-sm text-muted">
            <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-line border-t-brand" /> 正在加载 K 线数据…
          </div>
        )}
        {!loading && error && (
          <div className="flex h-[220px] flex-col items-center justify-center gap-2 text-sm text-muted">
            <span className="text-rose-500">K 线加载失败：{error}</span>
            <span className="text-xs">上方统计与迷你走势仍来自已同步快照，可稍后重试。</span>
          </div>
        )}
        {!loading && !error && candles.length === 0 && (
          <div className="flex h-[220px] items-center justify-center text-sm text-muted">该品质暂无成交 K 线数据。</div>
        )}
        {!loading && !error && chart && (
          <div className="mt-2">
            <svg
              viewBox={`0 0 ${chart.width} ${chart.height}`}
              className="h-auto w-full select-none"
              role="img"
              aria-label={`${itemCode} ${qualityTier} ${interval} K 线图`}
              onMouseMove={(event) => {
                const rect = event.currentTarget.getBoundingClientRect();
                const x = ((event.clientX - rect.left) / rect.width) * chart.width;
                const ratio = Math.max(0, Math.min(1, (x - chart.left) / chart.plotWidth));
                const index = candles.length <= 1 ? 0 : Math.round(ratio * (candles.length - 1));
                setHoverIndex(index);
              }}
              onMouseLeave={() => setHoverIndex(null)}
            >
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#14b8a6" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="#14b8a6" stopOpacity="0.02" />
                </linearGradient>
              </defs>
              {chart.ticks.map((tick) => (
                <g key={tick.y}>
                  <line x1={chart.left} x2={chart.width - chart.right} y1={tick.y} y2={tick.y} stroke="var(--line)" strokeDasharray="3 4" strokeWidth="1" />
                  <text x={chart.left - 6} y={tick.y + 3.5} textAnchor="end" fontSize="10" fill="var(--muted)">{formatPrice(tick.value)}</text>
                </g>
              ))}
              {candles.map((c, index) => {
                const barHeight = ((c.v || 0) / chart.maxVolume) * chart.volumeHeight;
                const up = c.c >= c.o;
                return (
                  <rect
                    key={c.t}
                    x={chart.xAt(index) - chart.barWidth / 2}
                    y={chart.volumeTop + (chart.volumeHeight - barHeight)}
                    width={chart.barWidth}
                    height={Math.max(barHeight, 0.5)}
                    rx={1}
                    fill={up ? '#10b981' : '#f43f5e'}
                    opacity={index === activeIndex ? 0.7 : 0.28}
                  />
                );
              })}
              <line x1={chart.left} x2={chart.width - chart.right} y1={chart.volumeTop + chart.volumeHeight} y2={chart.volumeTop + chart.volumeHeight} stroke="var(--line)" strokeWidth="1" />
              <polygon points={chart.area} fill={`url(#${gradientId})`} />
              <polyline points={chart.line} fill="none" stroke="#0d9488" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              {active && chart.points[activeIndex] && (
                <g>
                  <line x1={chart.points[activeIndex][0]} x2={chart.points[activeIndex][0]} y1={chart.top} y2={chart.volumeTop + chart.volumeHeight} stroke="var(--line-strong)" strokeDasharray="3 3" strokeWidth="1" />
                  <circle cx={chart.points[activeIndex][0]} cy={chart.points[activeIndex][1]} r="4.5" fill="var(--surface)" stroke="#0d9488" strokeWidth="2.2" />
                </g>
              )}
              {chart.labels.map((index, i) => (
                <text
                  key={`${index}-${i}`}
                  x={chart.xAt(index)}
                  y={chart.height - 4}
                  textAnchor={chart.labels.length === 1 ? 'middle' : i === 0 ? 'start' : i === chart.labels.length - 1 ? 'end' : 'middle'}
                  fontSize="10"
                  fill="var(--muted)"
                >
                  {formatShortDate(candles[index]?.t)}
                </text>
              ))}
              <rect x={chart.left} y={chart.top} width={chart.plotWidth} height={chart.priceHeight + 16 + chart.volumeHeight} fill="transparent" />
            </svg>
          </div>
        )}
      </div>
    </div>
  );
}
