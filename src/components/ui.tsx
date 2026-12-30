import Link from "next/link";
import type { ReactNode } from "react";

export function Eyebrow({ children }: { children: ReactNode }) {
  return <div className="eyebrow">[{children}]</div>;
}

export function PageHead({ eyebrow, title, highlight, text }: { eyebrow: string; title: string; highlight: string; text: string }) {
  return (
    <header className="page-head">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1>{title} <em>{highlight}</em></h1>
      <p>{text}</p>
      <span className="badge">Synthetic POC data</span>
    </header>
  );
}

export function StatCard({ label, value, note }: { label: string; value: string; note: string }) {
  return (
    <article className="card">
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-note">{note}</div>
    </article>
  );
}

export function BarList({ items }: { items: { label: string; sub?: string; value: number; display: string }[] }) {
  const max = Math.max(...items.map((x) => x.value), 1);
  return (
    <div>
      {items.map((item, index) => (
        <div className="bar-row" key={item.label}>
          <div>
            <div className="bar-label">{item.label}</div>
            {item.sub ? <div className="bar-sub">{item.sub}</div> : null}
          </div>
          <div className="bar-track"><div className="bar-fill" style={{ width: `${Math.max(3, (item.value / max) * 100)}%`, animationDelay: `${index * 110}ms` }} /></div>
          <strong>{item.display}</strong>
        </div>
      ))}
    </div>
  );
}

export function ModuleCard({ number, title, text, value, href }: { number: string; title: string; text: string; value: string; href: string }) {
  return (
    <article className="card">
      <Eyebrow>{number}</Eyebrow>
      <h3>{title}</h3>
      <p>{text}</p>
      <div className="stat-value orange">{value}</div>
      <div className="stat-note">Identified opportunity in synthetic data</div>
      <p><Link className="button" href={href}>Open module</Link></p>
    </article>
  );
}

export function LineChart({ series }: { series: { label: string; values: number[]; color: string }[] }) {
  const width = 900;
  const height = 320;
  const padding = 42;
  const all = series.flatMap((s) => s.values);
  const min = Math.min(...all) - 3;
  const max = Math.max(...all) + 3;
  const x = (i: number, length: number) => padding + (i / Math.max(1, length - 1)) * (width - padding * 2);
  const y = (value: number) => height - padding - ((value - min) / (max - min)) * (height - padding * 2);
  return (
    <svg className="chart" viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Commodity index chart">
      {[0, 1, 2, 3].map((i) => {
        const yy = padding + i * ((height - padding * 2) / 3);
        return <line key={i} x1={padding} x2={width - padding} y1={yy} y2={yy} stroke="#eadfce" strokeWidth="1" />;
      })}
      {series.map((s) => (
        <g key={s.label}>
          <polyline className="chart-line" pathLength={100} fill="none" stroke={s.color} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"
            points={s.values.map((value, i) => `${x(i, s.values.length)},${y(value)}`).join(" ")} />
          <circle className="chart-dot" cx={x(s.values.length - 1, s.values.length)} cy={y(s.values[s.values.length - 1])} r="6" fill={s.color} />
        </g>
      ))}
      <text x={padding} y={height - 10} fill="#68625c" fontSize="13">Jan 2024</text>
      <text x={width - padding - 62} y={height - 10} fill="#68625c" fontSize="13">Dec 2025</text>
    </svg>
  );
}
