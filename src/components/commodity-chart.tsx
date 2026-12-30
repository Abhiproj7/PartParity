"use client";

import { useMemo, useRef, useState } from "react";
import {
  axisTicks,
  monthLabel,
  spreadLabels,
  summarizeSeries,
  type CommodityChartSeries,
} from "@/lib/commodity-chart";
import styles from "./commodity-chart.module.css";

const WIDTH = 980;
const HEIGHT = 392;
const MARGIN = { top: 22, right: 128, bottom: 44, left: 52 };
const PLOT_W = WIDTH - MARGIN.left - MARGIN.right;
const PLOT_H = HEIGHT - MARGIN.top - MARGIN.bottom;

export function CommodityChart({ series }: { series: CommodityChartSeries[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const monthCount = series[0]?.points.length || 0;
  const [hidden, setHidden] = useState<Set<string>>(new Set());
  const [activeIndex, setActiveIndex] = useState(monthCount - 1);
  const [hovering, setHovering] = useState(false);

  const visible = series.filter((s) => !hidden.has(s.label));
  const ticks = useMemo(
    () => axisTicks(visible.flatMap((s) => s.points.map((p) => p.value))),
    [visible],
  );
  const minTick = ticks[0];
  const maxTick = ticks[ticks.length - 1];

  const x = (index: number) => MARGIN.left + (monthCount <= 1 ? 0 : (index / (monthCount - 1)) * PLOT_W);
  const y = (value: number) =>
    MARGIN.top + PLOT_H - ((value - minTick) / Math.max(1, maxTick - minTick)) * PLOT_H;

  const endLabelY = spreadLabels(
    visible.map((s) => y(s.points[s.points.length - 1].value)),
    21,
  );

  const activeDate = series[0]?.points[activeIndex]?.date || "";
  const tooltipLeftPercent = monthCount <= 1 ? 50 : ((x(activeIndex) / WIDTH) * 100);

  function indexFromPointer(clientX: number) {
    const rect = wrapRef.current?.getBoundingClientRect();
    if (!rect || monthCount <= 1) return;
    const svgX = ((clientX - rect.left) / rect.width) * WIDTH;
    const ratio = (svgX - MARGIN.left) / PLOT_W;
    const index = Math.round(ratio * (monthCount - 1));
    setActiveIndex(Math.min(monthCount - 1, Math.max(0, index)));
  }

  function toggle(label: string) {
    setHidden((current) => {
      const next = new Set(current);
      if (next.has(label)) next.delete(label);
      else if (next.size < series.length - 1) next.add(label);
      return next;
    });
  }

  return (
    <div className={styles.chartBlock}>
      <div className={styles.legend} role="group" aria-label="Show or hide commodity lines">
        {series.map((s) => {
          const isHidden = hidden.has(s.label);
          const summary = summarizeSeries(s.points);
          return (
            <button
              key={s.label}
              type="button"
              className={`${styles.legendItem} ${isHidden ? styles.legendHidden : ""}`}
              aria-pressed={!isHidden}
              onClick={() => toggle(s.label)}
              title={isHidden ? `Show ${s.label}` : `Hide ${s.label}`}
            >
              <i style={{ background: s.color }} />
              {s.label}
              <strong>{summary.latest.value.toFixed(0)}</strong>
            </button>
          );
        })}
        <span className={styles.legendNote}>Synthetic monthly index, Jan 2024 = 100. Not live market data.</span>
      </div>

      <div
        ref={wrapRef}
        className={styles.chartWrap}
        onPointerMove={(event) => {
          setHovering(true);
          indexFromPointer(event.clientX);
        }}
        onPointerLeave={() => setHovering(false)}
      >
        <svg
          className={styles.chart}
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={`Commodity index chart, monthly synthetic data. ${visible
            .map((s) => {
              const summary = summarizeSeries(s.points);
              return `${s.label} peaked at ${summary.peak.value.toFixed(0)} in ${monthLabel(summary.peak.date)} and is ${summary.latest.value.toFixed(0)} in ${monthLabel(summary.latest.date)}`;
            })
            .join(". ")}.`}
        >
          {ticks.map((tick) => (
            <g key={tick}>
              <line
                x1={MARGIN.left}
                x2={MARGIN.left + PLOT_W}
                y1={y(tick)}
                y2={y(tick)}
                className={tick === 100 ? styles.baseline : styles.gridline}
              />
              <text x={MARGIN.left - 10} y={y(tick) + 4} textAnchor="end" className={styles.axisText}>
                {tick}
              </text>
            </g>
          ))}
          <text x={MARGIN.left + 4} y={y(100) - 6} className={styles.baselineLabel}>
            Base 100
          </text>

          {series[0]?.points.map((point, index) =>
            index % 3 === 0 || index === monthCount - 1 ? (
              <text
                key={point.date}
                x={x(index)}
                y={HEIGHT - 16}
                textAnchor={index === 0 ? "start" : index === monthCount - 1 ? "end" : "middle"}
                className={styles.axisText}
              >
                {monthLabel(point.date, true)}
              </text>
            ) : null,
          )}

          {visible.map((s, seriesIndex) => {
            const summary = summarizeSeries(s.points);
            const peakIndex = s.points.findIndex((p) => p.date === summary.peak.date);
            const latest = s.points[s.points.length - 1];
            return (
              <g key={s.label}>
                <polyline
                  className={styles.line}
                  fill="none"
                  stroke={s.color}
                  points={s.points.map((p, i) => `${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ")}
                />
                <circle cx={x(peakIndex)} cy={y(summary.peak.value)} r="3.5" fill="white" stroke={s.color} strokeWidth="2" />
                <circle cx={x(monthCount - 1)} cy={y(latest.value)} r="3.5" fill={s.color} />
                <line
                  x1={x(monthCount - 1) + 6}
                  x2={x(monthCount - 1) + 14}
                  y1={y(latest.value)}
                  y2={endLabelY[seriesIndex]}
                  stroke={s.color}
                  strokeWidth="1"
                  opacity="0.55"
                />
                <text x={x(monthCount - 1) + 18} y={endLabelY[seriesIndex] + 4} className={styles.endLabel}>
                  <tspan fill={s.color} fontWeight="800">{s.label}</tspan>
                  <tspan dx="6">{latest.value.toFixed(0)}</tspan>
                </text>
              </g>
            );
          })}

          <line
            x1={x(activeIndex)}
            x2={x(activeIndex)}
            y1={MARGIN.top}
            y2={MARGIN.top + PLOT_H}
            className={styles.crosshair}
          />
          {visible.map((s) => (
            <circle
              key={`${s.label}-active`}
              cx={x(activeIndex)}
              cy={y(s.points[activeIndex].value)}
              r="4.5"
              fill="white"
              stroke={s.color}
              strokeWidth="2.5"
            />
          ))}
        </svg>

        <div
          className={`${styles.tooltip} ${hovering ? styles.tooltipVisible : ""}`}
          style={{ left: `${Math.min(88, Math.max(12, tooltipLeftPercent))}%` }}
          aria-hidden="true"
        >
          <strong>{monthLabel(activeDate)}</strong>
          {visible.map((s) => (
            <span key={s.label}>
              <i style={{ background: s.color }} />
              {s.label}
              <b>{s.points[activeIndex].value.toFixed(0)}</b>
            </span>
          ))}
        </div>
      </div>

      <div className={styles.scrubber}>
        <label htmlFor="commodity-month">Month</label>
        <input
          id="commodity-month"
          type="range"
          min={0}
          max={Math.max(0, monthCount - 1)}
          step={1}
          value={activeIndex}
          aria-valuetext={monthLabel(activeDate)}
          onChange={(event) => setActiveIndex(Number(event.target.value))}
        />
        <output aria-live="polite">
          {monthLabel(activeDate)}:{" "}
          {visible.map((s) => `${s.label} ${s.points[activeIndex].value.toFixed(0)}`).join(" · ")}
        </output>
      </div>

      <div className={styles.summaryGrid}>
        {series.map((s) => {
          const summary = summarizeSeries(s.points);
          return (
            <article key={s.label} className={styles.summaryCard}>
              <span>
                <i style={{ background: s.color }} />
                {s.label}
              </span>
              <strong>
                {summary.latest.value.toFixed(0)} in {monthLabel(summary.latest.date, true)}
              </strong>
              <p>
                Peak {summary.peak.value.toFixed(0)} in {monthLabel(summary.peak.date)}.{" "}
                {summary.changeFromPeakPercent.toFixed(1)}% from peak,{" "}
                {summary.changeFromBasePercent >= 0 ? "+" : ""}
                {summary.changeFromBasePercent.toFixed(1)}% from Jan 2024.
              </p>
            </article>
          );
        })}
      </div>
    </div>
  );
}
