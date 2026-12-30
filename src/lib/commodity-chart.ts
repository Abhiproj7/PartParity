export type CommodityPoint = { date: string; value: number };

export type CommodityChartSeries = {
  label: string;
  color: string;
  points: CommodityPoint[];
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2024-08-01" becomes "Aug 2024". Parsed by parts to avoid timezone drift. */
export function monthLabel(date: string, shortYear = false): string {
  const [year, month] = date.split("-").map(Number);
  const name = MONTHS[(month || 1) - 1] || "";
  return shortYear ? `${name} ${String(year).slice(2)}` : `${name} ${year}`;
}

export function summarizeSeries(points: CommodityPoint[]) {
  const first = points[0];
  const latest = points[points.length - 1];
  const peak = points.reduce((best, point) => (point.value > best.value ? point : best), first);
  const changeFromPeakPercent = peak && peak.value ? ((latest.value - peak.value) / peak.value) * 100 : 0;
  const changeFromBasePercent = first && first.value ? ((latest.value - first.value) / first.value) * 100 : 0;
  return { first, latest, peak, changeFromPeakPercent, changeFromBasePercent };
}

/** Round axis bounds outward to a clean step so gridlines land on whole values. */
export function axisTicks(values: number[], step = 5): number[] {
  if (!values.length) return [100];
  const min = Math.floor(Math.min(...values) / step) * step;
  const max = Math.ceil(Math.max(...values) / step) * step;
  const ticks: number[] = [];
  for (let value = min; value <= max; value += step) ticks.push(value);
  return ticks;
}

/** Spread end labels apart so close latest values never overlap. */
export function spreadLabels(positions: number[], minGap = 20): number[] {
  const order = positions
    .map((y, index) => ({ y, index }))
    .sort((a, b) => a.y - b.y);
  for (let i = 1; i < order.length; i += 1) {
    if (order[i].y - order[i - 1].y < minGap) order[i].y = order[i - 1].y + minGap;
  }
  const result = new Array<number>(positions.length);
  order.forEach(({ y, index }) => {
    result[index] = y;
  });
  return result;
}
