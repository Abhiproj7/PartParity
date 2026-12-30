import rawDataset from "@/data/synthetic.json";
import type { Dataset } from "./types";

export const dataset = rawDataset as unknown as Dataset;
const t = dataset.tables;

export const plantById = new Map(t.plants.map((x) => [x.plant_id, x]));
export const supplierById = new Map(t.suppliers.map((x) => [x.supplier_id, x]));
export const partById = new Map(t.parts.map((x) => [x.part_id, x]));

const LAST_12_START = "2025-01-01";
const LATEST_3_START = "2025-10-01";
const inLast12 = (date: string) => date >= LAST_12_START;

export function expectedCommodityPrice(basePrice: number, materialSharePercent: number, baseIndex: number, currentIndex: number): number {
  const share = materialSharePercent / 100;
  return basePrice * (1 - share + share * (currentIndex / baseIndex));
}

export function trueSupplierCost(quotedPrice: number, addedCost: number, recovered: number, quantity: number): number {
  if (quantity <= 0) return quotedPrice;
  return quotedPrice + (addedCost - recovered) / quantity;
}

export function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function weightedAverage(rows: { quantity: number; unit_price: number }[]): number {
  const qty = rows.reduce((sum, r) => sum + r.quantity, 0);
  return qty ? rows.reduce((sum, r) => sum + r.quantity * r.unit_price, 0) / qty : 0;
}

export type CommodityFinding = {
  partId: string; partNumber: string; description: string; category: string; commodity: string;
  supplier: string; basePrice: number; expectedPrice: number; actualPrice: number;
  indexChangePercent: number; gapPercent: number; annualVolume: number;
  opportunity: number; confidence: "High" | "Medium";
};

export function commodityFindings(): CommodityFinding[] {
  const latestIndex = new Map<string, number>();
  for (const row of t.commodity_indices) latestIndex.set(row.commodity_family, row.index_value);

  return t.part_materials.map((material) => {
    const part = partById.get(material.part_id)!;
    const latestRows = t.purchase_orders.filter((r) => r.part_id === part.part_id && r.order_date >= LATEST_3_START);
    const annualRows = t.purchase_orders.filter((r) => r.part_id === part.part_id && inLast12(r.order_date));
    const supplierQty = new Map<string, number>();
    for (const row of latestRows) supplierQty.set(row.supplier_id, (supplierQty.get(row.supplier_id) || 0) + row.quantity);
    const dominantSupplierId = [...supplierQty.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
    const currentIndex = latestIndex.get(material.commodity_family) || material.base_index_value;
    const expectedPrice = expectedCommodityPrice(material.base_price, material.material_share_percent, material.base_index_value, currentIndex);
    const actualPrice = weightedAverage(latestRows);
    const annualVolume = annualRows.reduce((sum, r) => sum + r.quantity, 0);
    const gapPercent = expectedPrice ? ((actualPrice - expectedPrice) / expectedPrice) * 100 : 0;
    return {
      partId: part.part_id,
      partNumber: part.part_number,
      description: part.description,
      category: part.category,
      commodity: material.commodity_family,
      supplier: supplierById.get(dominantSupplierId)?.supplier_name || "Multiple suppliers",
      basePrice: material.base_price,
      expectedPrice,
      actualPrice,
      indexChangePercent: ((currentIndex - material.base_index_value) / material.base_index_value) * 100,
      gapPercent,
      annualVolume,
      opportunity: Math.max(0, actualPrice - expectedPrice) * annualVolume,
      confidence: material.material_share_percent >= 52 ? "High" as const : "Medium" as const,
    };
  }).sort((a, b) => b.opportunity - a.opportunity);
}

export type PlantFinding = {
  partId: string; partNumber: string; description: string; category: string; unit: string;
  plantsBuying: number; lowestPrice: number; highestPrice: number; benchmarkPrice: number;
  dispersionPercent: number; annualQuantity: number; excessSpend: number;
  plantPrices: { plantId: string; plant: string; price: number; quantity: number }[];
  action: string;
};

export function plantFindings(): PlantFinding[] {
  const mroParts = t.parts.filter((p) => p.part_type === "MRO");
  return mroParts.map((part) => {
    const rows = t.purchase_orders.filter((r) => r.part_id === part.part_id && inLast12(r.order_date));
    const byPlant = new Map<string, typeof rows>();
    for (const row of rows) byPlant.set(row.plant_id, [...(byPlant.get(row.plant_id) || []), row]);
    const plantPrices = [...byPlant.entries()].map(([plantId, plantRows]) => ({
      plantId,
      plant: plantById.get(plantId)?.plant_name || plantId,
      price: weightedAverage(plantRows),
      quantity: plantRows.reduce((sum, r) => sum + r.quantity, 0),
    })).sort((a, b) => a.price - b.price);
    const benchmarkPrice = median(plantPrices.map((x) => x.price));
    const lowestPrice = plantPrices[0]?.price || 0;
    const highestPrice = plantPrices[plantPrices.length - 1]?.price || 0;
    const excessSpend = plantPrices.reduce((sum, x) => sum + Math.max(0, x.price - benchmarkPrice) * x.quantity, 0);
    const dispersionPercent = lowestPrice ? ((highestPrice - lowestPrice) / lowestPrice) * 100 : 0;
    return {
      partId: part.part_id, partNumber: part.part_number, description: part.description,
      category: part.category, unit: part.unit, plantsBuying: plantPrices.length,
      lowestPrice, highestPrice, benchmarkPrice, dispersionPercent,
      annualQuantity: rows.reduce((sum, r) => sum + r.quantity, 0),
      excessSpend, plantPrices,
      action: dispersionPercent > 25 ? "Consolidate buying and renegotiate" : dispersionPercent > 12 ? "Align plant price to benchmark" : "Monitor",
    };
  }).sort((a, b) => b.excessSpend - a.excessSpend);
}


export type PlantDistribution = {
  plantId: string;
  plant: string;
  spend: number;
  fairSpend: number;
  excessSpend: number;
  excessSharePercent: number;
  itemsBought: number;
  itemsAboveFairTarget: number;
  averagePremiumPercent: number;
};

export function plantDistribution(findings: PlantFinding[] = plantFindings()): PlantDistribution[] {
  const byPlant = new Map<string, Omit<PlantDistribution, "excessSharePercent" | "averagePremiumPercent">>();
  for (const plant of t.plants) {
    byPlant.set(plant.plant_id, {
      plantId: plant.plant_id,
      plant: plant.plant_name,
      spend: 0,
      fairSpend: 0,
      excessSpend: 0,
      itemsBought: 0,
      itemsAboveFairTarget: 0,
    });
  }
  for (const finding of findings) {
    for (const price of finding.plantPrices) {
      const row = byPlant.get(price.plantId) || {
        plantId: price.plantId,
        plant: price.plant,
        spend: 0,
        fairSpend: 0,
        excessSpend: 0,
        itemsBought: 0,
        itemsAboveFairTarget: 0,
      };
      row.spend += price.price * price.quantity;
      row.fairSpend += finding.benchmarkPrice * price.quantity;
      row.excessSpend += Math.max(0, price.price - finding.benchmarkPrice) * price.quantity;
      row.itemsBought += 1;
      if (price.price > finding.benchmarkPrice) row.itemsAboveFairTarget += 1;
      byPlant.set(price.plantId, row);
    }
  }
  const totalExcess = [...byPlant.values()].reduce((sum, row) => sum + row.excessSpend, 0);
  return [...byPlant.values()]
    .map((row) => ({
      ...row,
      excessSharePercent: totalExcess ? (row.excessSpend / totalExcess) * 100 : 0,
      averagePremiumPercent: row.fairSpend ? (row.excessSpend / row.fairSpend) * 100 : 0,
    }))
    .sort((a, b) => b.excessSpend - a.excessSpend);
}

export type SelectedPlantRow = {
  finding: PlantFinding;
  plantId: string;
  plant: string;
  selectedPrice: number;
  quantity: number;
  gapVersusFairPercent: number;
  excessSpend: number;
  status: string;
};

export function selectedPlantRows(
  findings: PlantFinding[],
  plantId: string,
): SelectedPlantRow[] {
  return findings
    .flatMap((finding) => {
      const selected = finding.plantPrices.find((price) => price.plantId === plantId);
      if (!selected) return [];
      const status =
        selected.price === finding.lowestPrice
          ? "Cheapest plant"
          : selected.price === finding.highestPrice
            ? "Costliest plant, above fair target"
            : selected.price > finding.benchmarkPrice
              ? "Above fair target"
              : "At or below fair target";
      return [{
        finding,
        plantId: selected.plantId,
        plant: selected.plant,
        selectedPrice: selected.price,
        quantity: selected.quantity,
        gapVersusFairPercent: finding.benchmarkPrice
          ? ((selected.price - finding.benchmarkPrice) / finding.benchmarkPrice) * 100
          : 0,
        excessSpend: Math.max(0, selected.price - finding.benchmarkPrice) * selected.quantity,
        status,
      }];
    })
    .sort((a, b) => b.excessSpend - a.excessSpend || b.gapVersusFairPercent - a.gapVersusFairPercent);
}

export type SupplierFinding = {
  partId: string; partNumber: string; description: string; supplierId: string; supplier: string;
  quantity: number; quotedPrice: number; addedCostPerUnit: number; recoveredPerUnit: number;
  trueCost: number; bestTrueCost: number; opportunity: number;
  quotedRank: number; trueRank: number; rankReversal: boolean; mainDriver: string;
};

export function supplierFindings(): SupplierFinding[] {
  const combos = new Map<string, { partId: string; supplierId: string; rows: typeof t.purchase_orders }>();
  for (const row of t.purchase_orders.filter((r) => inLast12(r.order_date) && partById.get(r.part_id)?.part_type === "Direct")) {
    const key = `${row.part_id}:${row.supplier_id}`;
    const combo = combos.get(key) || { partId: row.part_id, supplierId: row.supplier_id, rows: [] };
    combo.rows.push(row);
    combos.set(key, combo);
  }

  const preliminary = [...combos.values()].map((combo) => {
    const part = partById.get(combo.partId)!;
    const quantity = combo.rows.reduce((sum, r) => sum + r.quantity, 0);
    const quotedPrice = weightedAverage(combo.rows);
    const quality = t.quality_events.filter((e) => e.part_id === combo.partId && e.supplier_id === combo.supplierId && inLast12(e.event_date));
    const freight = t.freight_events.filter((e) => e.part_id === combo.partId && e.supplier_id === combo.supplierId && inLast12(e.event_date));
    const chargebacks = t.chargebacks.filter((e) => e.part_id === combo.partId && e.supplier_id === combo.supplierId && inLast12(e.claim_date));
    const qualityCost = quality.reduce((sum, e) => sum + e.rework_cost + e.sorting_cost + e.warranty_cost + e.line_stop_cost, 0);
    const freightCost = freight.reduce((sum, e) => sum + e.premium_freight_cost, 0);
    const recovered = chargebacks.reduce((sum, e) => sum + e.amount_recovered, 0);
    const addedCost = qualityCost + freightCost;
    const drivers = [
      ["Quality and warranty", qualityCost],
      ["Premium freight", freightCost],
    ].sort((a, b) => Number(b[1]) - Number(a[1]));
    return {
      partId: part.part_id, partNumber: part.part_number, description: part.description,
      supplierId: combo.supplierId,
      supplier: supplierById.get(combo.supplierId)?.supplier_name || combo.supplierId,
      quantity, quotedPrice,
      addedCostPerUnit: quantity ? addedCost / quantity : 0,
      recoveredPerUnit: quantity ? recovered / quantity : 0,
      trueCost: trueSupplierCost(quotedPrice, addedCost, recovered, quantity),
      mainDriver: addedCost > 0 ? String(drivers[0][0]) : "No added cost recorded",
    };
  }).filter((x) => x.quantity >= 1000);

  const byPart = new Map<string, typeof preliminary>();
  for (const row of preliminary) byPart.set(row.partId, [...(byPart.get(row.partId) || []), row]);

  const findings: SupplierFinding[] = [];
  for (const rows of byPart.values()) {
    if (rows.length < 2) continue;
    const quotedOrder = [...rows].sort((a, b) => a.quotedPrice - b.quotedPrice);
    const trueOrder = [...rows].sort((a, b) => a.trueCost - b.trueCost);
    const bestTrueCost = trueOrder[0].trueCost;
    for (const row of rows) {
      const quotedRank = quotedOrder.findIndex((x) => x.supplierId === row.supplierId) + 1;
      const trueRank = trueOrder.findIndex((x) => x.supplierId === row.supplierId) + 1;
      findings.push({
        ...row, bestTrueCost,
        opportunity: Math.max(0, row.trueCost - bestTrueCost) * row.quantity,
        quotedRank, trueRank, rankReversal: quotedRank !== trueRank,
      });
    }
  }
  return findings.sort((a, b) => b.opportunity - a.opportunity);
}

export type Finding = {
  id: string; module: "Commodity Parity" | "Plant Parity" | "Supplier Parity";
  title: string; evidence: string; action: string; opportunity: number; confidence: string;
};

export function allFindings(): Finding[] {
  const commodity = commodityFindings().filter((x) => x.gapPercent > 3).slice(0, 12).map((x, i) => ({
    id: `COM-${i + 1}`, module: "Commodity Parity" as const,
    title: `${x.description} price is above commodity fair price`,
    evidence: `Actual Rs ${x.actualPrice.toFixed(0)} versus expected Rs ${x.expectedPrice.toFixed(0)} per piece. Gap ${x.gapPercent.toFixed(1)}%. Main supplier: ${x.supplier}.`,
    action: "Ask supplier for index linked price correction with evidence pack.",
    opportunity: x.opportunity, confidence: x.confidence,
  }));
  const plant = plantFindings().filter((x) => x.dispersionPercent > 12).slice(0, 12).map((x, i) => ({
    id: `PLT-${i + 1}`, module: "Plant Parity" as const,
    title: `${x.description} has ${x.dispersionPercent.toFixed(0)}% plant price dispersion`,
    evidence: `Lowest plant average Rs ${x.lowestPrice.toFixed(0)} and highest Rs ${x.highestPrice.toFixed(0)} per ${x.unit}. Benchmark Rs ${x.benchmarkPrice.toFixed(0)}.`,
    action: x.action + " using one benchmark rate.",
    opportunity: x.excessSpend, confidence: "High",
  }));
  const supplier = supplierFindings().filter((x) => x.opportunity > 0).slice(0, 12).map((x, i) => ({
    id: `SUP-${i + 1}`, module: "Supplier Parity" as const,
    title: `${x.supplier} true cost is higher for ${x.description}`,
    evidence: `Quoted Rs ${x.quotedPrice.toFixed(0)} and true cost Rs ${x.trueCost.toFixed(0)} per piece. Main driver: ${x.mainDriver}.`,
    action: "Review supplier allocation, quality recovery, and freight discipline.",
    opportunity: x.opportunity, confidence: "Medium",
  }));
  return [...commodity, ...plant, ...supplier].sort((a, b) => b.opportunity - a.opportunity);
}

export function dashboardSummary() {
  const commodity = commodityFindings();
  const plant = plantFindings();
  const supplier = supplierFindings();
  const spendLast12 = t.purchase_orders.filter((r) => inLast12(r.order_date))
    .reduce((sum, r) => sum + r.quantity * r.unit_price, 0);
  const commodityOpportunity = commodity.filter((x) => x.gapPercent > 3).reduce((sum, x) => sum + x.opportunity, 0);
  const plantOpportunity = plant.reduce((sum, x) => sum + x.excessSpend, 0);
  // Count only the weaker supplier option for each part to reduce double counting.
  const supplierOpportunity = supplier.filter((x) => x.trueRank > 1).reduce((sum, x) => sum + x.opportunity, 0);
  return {
    spendLast12,
    commodityOpportunity,
    plantOpportunity,
    supplierOpportunity,
    totalOpportunity: commodityOpportunity + plantOpportunity + supplierOpportunity,
    commodityFlagged: commodity.filter((x) => x.gapPercent > 3).length,
    plantFlagged: plant.filter((x) => x.dispersionPercent > 12).length,
    supplierReversals: supplier.filter((x) => x.rankReversal && x.trueRank > x.quotedRank).length,
    commodity, plant, supplier, findings: allFindings(),
  };
}

export function commoditySeries(family: string) {
  return t.commodity_indices.filter((x) => x.commodity_family === family);
}
