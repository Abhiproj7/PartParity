import { describe, expect, it } from "vitest";
import {
  commodityFindings,
  dashboardSummary,
  expectedCommodityPrice,
  median,
  plantFindings,
  supplierFindings,
  trueSupplierCost,
} from "@/lib/analytics";

describe("parity formulas", () => {
  it("calculates commodity fair price from material share", () => {
    expect(expectedCommodityPrice(1000, 60, 100, 90)).toBeCloseTo(940);
    expect(expectedCommodityPrice(1000, 60, 100, 120)).toBeCloseTo(1120);
  });

  it("calculates supplier true cost after recovery", () => {
    expect(trueSupplierCost(500, 30000, 10000, 1000)).toBeCloseTo(520);
  });

  it("calculates median benchmark", () => {
    expect(median([10, 30, 20])).toBe(20);
    expect(median([10, 20, 30, 40])).toBe(25);
  });
});

describe("synthetic findings", () => {
  it("derives positive opportunities in all three modules", () => {
    const summary = dashboardSummary();
    expect(summary.commodityOpportunity).toBeGreaterThan(0);
    expect(summary.plantOpportunity).toBeGreaterThan(0);
    expect(summary.supplierOpportunity).toBeGreaterThan(0);
    expect(summary.totalOpportunity).toBeGreaterThan(summary.commodityOpportunity);
  });

  it("flags commodity, plant, and supplier patterns", () => {
    expect(commodityFindings().some((x) => x.gapPercent > 3)).toBe(true);
    expect(plantFindings().some((x) => x.dispersionPercent > 12)).toBe(true);
    expect(supplierFindings().some((x) => x.rankReversal)).toBe(true);
  });
});
