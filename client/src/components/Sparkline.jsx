/** A tiny trend line for a World Bank series. Decorative: the number next to it is the real content. */
export default function Sparkline({ series, color, width = 120, height = 36 }) {
  if (!series || series.length < 2) return <span className="sparkline sparkline--empty" style={{ width }} aria-hidden="true" />;

  const pad = 4;
  const values = series.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const range = max - min || 1;
  const points = series.map((p, i) => {
    const x = pad + (i / (series.length - 1)) * (width - pad * 2);
    const y = pad + (1 - (p.value - min) / range) * (height - pad * 2);
    return [x, y];
  });
  const [lastX, lastY] = points.at(-1);

  return (
    <svg className="sparkline" width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <polyline
        points={points.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <circle cx={lastX} cy={lastY} r="3.5" fill={color} />
    </svg>
  );
}
