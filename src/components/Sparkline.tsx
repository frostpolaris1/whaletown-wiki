export function Sparkline({ values, width = 112, height = 32, className = '' }: { values?: number[]; width?: number; height?: number; className?: string }) {
  const clean = (values || []).filter((value) => typeof value === 'number' && Number.isFinite(value));
  if (clean.length < 2) {
    return <span className={`inline-flex items-center text-[11px] text-muted ${className}`}>—</span>;
  }
  const min = Math.min(...clean);
  const max = Math.max(...clean);
  const span = max - min || 1;
  const padX = 2;
  const padY = 3;
  const points = clean.map((value, index) => {
    const x = padX + (index / (clean.length - 1)) * (width - padX * 2);
    const y = height - padY - ((value - min) / span) * (height - padY * 2);
    return [Number(x.toFixed(1)), Number(y.toFixed(1))] as const;
  });
  const polyline = points.map(([x, y]) => `${x},${y}`).join(' ');
  const area = `${padX},${height - padY} ${polyline} ${width - padX},${height - padY}`;
  const up = clean[clean.length - 1] >= clean[0];
  const color = up ? '#10b981' : '#f43f5e';
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} className={className} role="img" aria-label={up ? '走势向上' : '走势向下'} preserveAspectRatio="none">
      <polygon points={area} fill={color} opacity={0.12} />
      <polyline points={polyline} fill="none" stroke={color} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
