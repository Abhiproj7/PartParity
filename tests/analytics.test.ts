import { describe, expect, it } from "vitest";
import {
  commodityFindings,
  dashboardSummary,
  expectedCommodityPrice,
  median,
  plantDistribution,
  plantFindings,
  selectedPlantRows,
  type PlantFinding,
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


describe("plantwise distribution", () => {
  const finding: PlantFinding = {
    partId: "PART-TEST",
    partNumber: "TEST-1",
    description: "Test item",
    category: "Test",
    unit: "piece",
    plantsBuying: 3,
    lowestPrice: 80,
    highestPrice: 120,
    benchmarkPrice: 100,
    dispersionPercent: 50,
    annualQuantity: 60,
    excessSpend: 400,
    plantPrices: [
      { plantId: "PL01", plant: "Pune Plant", price: 80, quantity: 10 },
      { plantId: "PL02", plant: "Chennai Plant", price: 100, quantity: 20 },
      { plantId: "PL03", plant: "Gurugram Plant", price: 120, quantity: 30 },
    ],
    action: "Align plant price to benchmark",
  };

  it("calculates plant spend, extra spend, share, and premium", () => {
    const rows = plantDistribution([finding]);
    const gurugram = rows.find((row) => row.plantId === "PL03")!;
    expect(rows).toHaveLength(5);
    expect(gurugram.spend).toBe(3600);
    expect(gurugram.fairSpend).toBe(3000);
    expect(gurugram.excessSpend).toBe(600);
    expect(gurugram.excessSharePercent).toBe(100);
    expect(gurugram.averagePremiumPercent).toBe(20);
    expect(gurugram.itemsBought).toBe(1);
    expect(gurugram.itemsAboveFairTarget).toBe(1);
  });

  it("filters selected plant rows with gap, extra spend, and status", () => {
    const rows = selectedPlantRows([finding], "PL03");
    expect(rows).toHaveLength(1);
    expect(rows[0].selectedPrice).toBe(120);
    expect(rows[0].gapVersusFairPercent).toBe(20);
    expect(rows[0].excessSpend).toBe(600);
    expect(rows[0].status).toContain("Costliest");
    expect(selectedPlantRows([finding], "PL05")).toEqual([]);
  });

  it("distribution totals match plant findings extra spend", () => {
    const findings = plantFindings();
    const distribution = plantDistribution(findings);
    const findingTotal = findings.reduce((sum, row) => sum + row.excessSpend, 0);
    const distributionTotal = distribution.reduce((sum, row) => sum + row.excessSpend, 0);
    expect(distribution).toHaveLength(5);
    expect(distributionTotal).toBeCloseTo(findingTotal, 2);
    expect(distribution.reduce((sum, row) => sum + row.excessSharePercent, 0)).toBeCloseTo(100, 6);
  });
});
