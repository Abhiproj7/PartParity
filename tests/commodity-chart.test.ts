import { describe, expect, it } from "vitest";
import { commoditySeries } from "@/lib/analytics";
import { axisTicks, monthLabel, spreadLabels, summarizeSeries } from "@/lib/commodity-chart";

const families = ["Steel", "Aluminium", "Resin", "Copper"] as const;
const expectedLatest: Record<string, number> = {
  Steel: 97,
  Aluminium: 98,
  Resin: 99,
  Copper: 101,
};
const expectedPeak: Record<string, { value: number; date: string }> = {
  Steel: { value: 121, date: "2024-08-01" },
  Aluminium: { value: 113, date: "2024-07-01" },
  Resin: { value: 114, date: "2024-08-01" },
  Copper: { value: 125, date: "2024-08-01" },
};

describe("commodity chart series mapping", () => {
  it("uses 24 actual monthly points per family from Jan 2024 to Dec 2025", () => {
    for (const family of families) {
      const rows = commoditySeries(family);
      expect(rows).toHaveLength(24);
      expect(rows[0].index_date).toBe("2024-01-01");
      expect(rows[0].index_value).toBe(100);
      expect(rows[23].index_date).toBe("2025-12-01");
      expect(rows[23].index_value).toBe(expectedLatest[family]);
    }
  });

  it("summarises peak and latest values from the dataset", () => {
    for (const family of families) {
      const points = commoditySeries(family).map((row) => ({
        date: row.index_date,
        value: row.index_value,
      }));
      const summary = summarizeSeries(points);
      expect(summary.peak.value).toBe(expectedPeak[family].value);
      expect(summary.peak.date).toBe(expectedPeak[family].date);
      expect(summary.latest.value).toBe(expectedLatest[family]);
      expect(summary.changeFromPeakPercent).toBeLessThan(0);
    }
  });

  it("labels months without timezone drift", () => {
    expect(monthLabel("2024-01-01")).toBe("Jan 2024");
    expect(monthLabel("2024-08-01", true)).toBe("Aug 24");
    expect(monthLabel("2025-12-01")).toBe("Dec 2025");
  });

  it("builds clean axis ticks and non overlapping end labels", () => {
    expect(axisTicks([97, 125])).toEqual([95, 100, 105, 110, 115, 120, 125]);
    const spread = spreadLabels([300, 304, 308, 340], 21);
    const sorted = [...spread].sort((a, b) => a - b);
    for (let i = 1; i < sorted.length; i += 1) {
      expect(sorted[i] - sorted[i - 1]).toBeGreaterThanOrEqual(21);
    }
  });
});
