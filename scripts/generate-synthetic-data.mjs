import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const csvDir = path.join(root, "data", "synthetic");
const jsonPath = path.join(root, "src", "data", "synthetic.json");
fs.mkdirSync(csvDir, { recursive: true });
fs.mkdirSync(path.dirname(jsonPath), { recursive: true });

// Deterministic PRNG so every run creates exactly the same showcase data.
let seed = 20261229;
function rand() {
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const between = (min, max) => min + rand() * (max - min);
const pick = (arr) => arr[Math.floor(rand() * arr.length)];
const round = (value, digits = 2) => Number(value.toFixed(digits));
const pad = (value, width) => String(value).padStart(width, "0");

const months = [];
for (let i = 0; i < 24; i++) {
  const year = 2024 + Math.floor(i / 12);
  const month = (i % 12) + 1;
  months.push(`${year}-${pad(month, 2)}-01`);
}

const plants = [
  ["PL01", "Pune Plant", "Pune", "India"],
  ["PL02", "Chennai Plant", "Chennai", "India"],
  ["PL03", "Gurugram Plant", "Gurugram", "India"],
  ["PL04", "Sanand Plant", "Sanand", "India"],
  ["PL05", "Hosur Plant", "Hosur", "India"],
].map(([plant_id, plant_name, city, country]) => ({ plant_id, plant_name, city, country }));

// behavior drives planted patterns: sticky prices, fair pass through,
// low quote with high failure cost, or premium quote with low failure cost.
const supplierSeed = [
  ["Apex Forgings", "sticky", 0.99, 0.012, 0.010, 0.42],
  ["Nova Castings", "fair", 1.01, 0.006, 0.005, 0.68],
  ["Precision Alloys", "premium", 1.05, 0.003, 0.003, 0.82],
  ["Value Components", "cheapRisky", 0.93, 0.032, 0.026, 0.28],
  ["Metro Stampings", "sticky", 0.98, 0.014, 0.012, 0.45],
  ["Shakti Polymers", "fair", 1.00, 0.007, 0.006, 0.64],
  ["Copperline Systems", "sticky", 1.00, 0.011, 0.014, 0.48],
  ["Orbit Braking", "premium", 1.04, 0.004, 0.004, 0.78],
  ["Rapid Auto Parts", "cheapRisky", 0.94, 0.028, 0.030, 0.31],
  ["Eastern Gears", "fair", 1.02, 0.005, 0.005, 0.71],
  ["Prime MRO Supplies", "fair", 1.00, 0.004, 0.004, 0.70],
  ["National Tools", "premium", 1.06, 0.003, 0.003, 0.80],
  ["Budget Industrial", "cheapRisky", 0.92, 0.018, 0.016, 0.35],
  ["SafeHands Consumables", "fair", 1.01, 0.005, 0.005, 0.66],
  ["TorqueWorks", "sticky", 0.99, 0.013, 0.011, 0.44],
  ["GreenResin Industries", "fair", 1.01, 0.006, 0.007, 0.62],
  ["AlloyEdge", "premium", 1.05, 0.003, 0.004, 0.84],
  ["Swift Sourcing", "cheapRisky", 0.93, 0.024, 0.022, 0.30],
];
const suppliers = supplierSeed.map(([supplier_name, behavior, quote_factor, quality_rate, freight_rate, recovery_rate], i) => ({
  supplier_id: `SUP${pad(i + 1, 3)}`,
  supplier_name,
  supplier_group: behavior === "premium" ? "Strategic" : behavior === "cheapRisky" ? "Tail" : "Preferred",
  country: "India",
  behavior,
  quote_factor,
  quality_rate,
  freight_rate,
  recovery_rate,
}));

const commodityPaths = {
  Steel: [100, 102, 105, 108, 112, 116, 119, 121, 120, 117, 114, 112, 110, 108, 106, 104, 103, 102, 101, 100, 99, 98, 98, 97],
  Aluminium: [100, 101, 103, 106, 109, 111, 113, 112, 110, 108, 107, 106, 105, 104, 103, 102, 101, 101, 100, 100, 99, 99, 98, 98],
  Resin: [100, 100, 102, 104, 107, 110, 112, 114, 113, 111, 109, 108, 107, 105, 104, 103, 102, 101, 101, 100, 100, 99, 99, 99],
  Copper: [100, 103, 106, 110, 114, 118, 122, 125, 123, 120, 117, 115, 113, 111, 109, 107, 106, 105, 104, 103, 102, 102, 101, 101],
};
const commodity_indices = [];
for (const [commodity_family, values] of Object.entries(commodityPaths)) {
  values.forEach((index_value, i) => commodity_indices.push({
    commodity_family,
    index_date: months[i],
    index_value,
    source: "Synthetic index for POC demonstration",
  }));
}
const indexAt = (family, monthIndex) => commodityPaths[family][monthIndex];

const directTemplates = [
  ["Brake disc", "Braking", "Steel", 1250, 0.58, 7.8],
  ["Gear blank", "Transmission", "Steel", 860, 0.62, 4.6],
  ["Suspension arm", "Chassis", "Steel", 1680, 0.55, 6.9],
  ["Wheel hub", "Chassis", "Steel", 1420, 0.57, 5.4],
  ["Exhaust flange", "Powertrain", "Steel", 420, 0.51, 1.8],
  ["Seat frame tube", "Interior", "Steel", 690, 0.49, 3.2],
  ["Aluminium housing", "Powertrain", "Aluminium", 2380, 0.52, 3.9],
  ["Heat shield", "Powertrain", "Aluminium", 540, 0.46, 0.8],
  ["Mirror bracket", "Exterior", "Aluminium", 380, 0.44, 0.6],
  ["Battery tray", "Electric vehicle", "Aluminium", 1960, 0.50, 4.8],
  ["Bumper bracket", "Exterior", "Resin", 460, 0.47, 1.1],
  ["Door trim carrier", "Interior", "Resin", 720, 0.45, 1.6],
  ["Air intake duct", "Powertrain", "Resin", 610, 0.48, 1.3],
  ["Fan shroud", "Cooling", "Resin", 890, 0.46, 2.0],
  ["Wiring terminal set", "Electrical", "Copper", 310, 0.63, 0.22],
  ["Motor winding kit", "Electric vehicle", "Copper", 2840, 0.59, 2.7],
];
const parts = [];
const part_materials = [];
const partSuppliers = new Map();
for (let i = 0; i < 48; i++) {
  const [name, category, commodity, base, share, weight] = directTemplates[i % directTemplates.length];
  const variant = Math.floor(i / directTemplates.length) + 1;
  const part_id = `PART${pad(i + 1, 4)}`;
  const base_price = round(base * between(0.88, 1.16));
  const annual_volume = Math.round(between(24000, 260000) / 100) * 100;
  parts.push({
    part_id,
    part_number: `PP-${commodity.slice(0, 2).toUpperCase()}-${1000 + i}`,
    description: `${name} variant ${variant}`,
    category,
    commodity_family: commodity,
    unit: "piece",
    part_type: "Direct",
    annual_volume,
  });
  part_materials.push({
    part_id,
    commodity_family: commodity,
    material_weight_kg: round(weight * between(0.9, 1.1), 3),
    material_share_percent: round((share + between(-0.04, 0.04)) * 100, 1),
    base_price,
    base_index_value: 100,
    base_date: months[0],
  });
  // Every direct part has a primary and an alternate supplier for fair comparison.
  const primary = suppliers[(i * 3) % 10];
  const alternatePool = suppliers.slice(0, 10).filter((s) => s.supplier_id !== primary.supplier_id);
  const alternate = alternatePool[(i * 7) % alternatePool.length];
  partSuppliers.set(part_id, [primary, alternate]);
}

const mroTemplates = [
  ["Deep groove bearing 6205", "Bearings", 420, "piece"],
  ["Nitrile safety gloves", "Safety", 180, "pair"],
  ["Hydraulic oil ISO 46", "Lubricants", 310, "litre"],
  ["Carbide insert pack", "Cutting tools", 1450, "pack"],
  ["Welding wire spool", "Welding", 2850, "spool"],
  ["Abrasive disc pack", "Consumables", 640, "pack"],
  ["Pneumatic fitting set", "Maintenance", 520, "set"],
  ["LED high bay lamp", "Electrical MRO", 4200, "piece"],
  ["Chain lubricant spray", "Lubricants", 390, "can"],
  ["Torque wrench calibration", "Services", 2600, "job"],
  ["Industrial cleaning solvent", "Chemicals", 760, "litre"],
  ["Forklift tyre", "Material handling", 9800, "piece"],
];
for (let i = 0; i < 36; i++) {
  const [name, category, base, unit] = mroTemplates[i % mroTemplates.length];
  const variant = Math.floor(i / mroTemplates.length) + 1;
  parts.push({
    part_id: `MRO${pad(i + 1, 4)}`,
    part_number: `MRO-${2000 + i}`,
    description: `${name} type ${variant}`,
    category,
    commodity_family: "Indirect",
    unit,
    part_type: "MRO",
    annual_volume: Math.round(between(1200, 42000)),
    base_price_hint: round(base * between(0.9, 1.12)),
  });
}

const purchase_orders = [];
const invoices = [];
const quality_events = [];
const freight_events = [];
const chargebacks = [];
let poSeq = 1;
let invSeq = 1;
let qualitySeq = 1;
let freightSeq = 1;
let chargebackSeq = 1;
const stickyPeak = new Map();

function addPoInvoice(row) {
  purchase_orders.push(row);
  if (rand() < 0.9) {
    invoices.push({
      invoice_id: `INV${pad(invSeq++, 6)}`,
      po_id: row.po_id,
      plant_id: row.plant_id,
      supplier_id: row.supplier_id,
      part_id: row.part_id,
      invoice_date: row.order_date,
      quantity: Math.max(1, Math.round(row.quantity * between(0.97, 1.0))),
      unit_price: round(row.unit_price * between(0.998, 1.004)),
      currency: "INR",
    });
  }
}

function supplierPriceFactor(supplier, part, material, monthIndex) {
  const share = material.material_share_percent / 100;
  const expected = 1 - share + share * (indexAt(material.commodity_family, monthIndex) / material.base_index_value);
  let factor = expected;
  if (supplier.behavior === "sticky") {
    const key = `${part.part_id}:${supplier.supplier_id}`;
    const peak = Math.max(stickyPeak.get(key) || expected, expected);
    stickyPeak.set(key, peak);
    // Price follows increases quickly and gives back only a small part of falls.
    factor = expected >= peak ? expected * 1.015 : peak - (peak - expected) * 0.22;
  } else if (supplier.behavior === "cheapRisky") {
    factor = expected * 0.995;
  } else if (supplier.behavior === "premium") {
    factor = expected * 1.01;
  }
  return factor * supplier.quote_factor;
}

for (let monthIndex = 0; monthIndex < months.length; monthIndex++) {
  const order_date = months[monthIndex];
  for (const part of parts.filter((p) => p.part_type === "Direct")) {
    const material = part_materials.find((m) => m.part_id === part.part_id);
    const [primary, alternate] = partSuppliers.get(part.part_id);
    for (let slot = 0; slot < 2; slot++) {
      const plant = plants[(monthIndex + slot * 2 + Number(part.part_id.slice(-2))) % plants.length];
      const supplier = slot === 0 || rand() < 0.72 ? primary : alternate;
      const quantity = Math.max(50, Math.round((part.annual_volume / 12 / 2) * between(0.82, 1.18)));
      const unit_price = round(material.base_price * supplierPriceFactor(supplier, part, material, monthIndex) * between(0.997, 1.003));
      addPoInvoice({
        po_id: `PO${pad(poSeq++, 6)}`,
        plant_id: plant.plant_id,
        supplier_id: supplier.supplier_id,
        part_id: part.part_id,
        order_date,
        quantity,
        unit_price,
        currency: "INR",
      });

      if (rand() < 0.16 + supplier.quality_rate * 5) {
        const defect_qty = Math.max(1, Math.round(quantity * supplier.quality_rate * between(0.5, 1.6)));
        const unitCost = unit_price;
        const event = {
          event_id: `QE${pad(qualitySeq++, 6)}`,
          supplier_id: supplier.supplier_id,
          part_id: part.part_id,
          plant_id: plant.plant_id,
          event_date: order_date,
          defect_qty,
          rework_cost: round(defect_qty * unitCost * between(0.18, 0.42)),
          sorting_cost: round(quantity * unitCost * supplier.quality_rate * between(0.10, 0.30)),
          warranty_cost: round(defect_qty * unitCost * between(0.05, 0.55)),
          line_stop_cost: rand() < supplier.quality_rate * 2 ? round(between(25000, 180000)) : 0,
        };
        quality_events.push(event);
        if (rand() < 0.72) {
          const claimed = round((event.rework_cost + event.sorting_cost + event.warranty_cost) * between(0.55, 0.95));
          chargebacks.push({
            chargeback_id: `CB${pad(chargebackSeq++, 6)}`,
            supplier_id: supplier.supplier_id,
            part_id: part.part_id,
            plant_id: plant.plant_id,
            claim_date: order_date,
            amount_claimed: claimed,
            amount_recovered: round(claimed * supplier.recovery_rate * between(0.75, 1.05)),
            status: supplier.recovery_rate > 0.6 ? "Recovered" : "Partly recovered",
          });
        }
      }
      if (rand() < 0.10 + supplier.freight_rate * 5) {
        freight_events.push({
          event_id: `FE${pad(freightSeq++, 6)}`,
          supplier_id: supplier.supplier_id,
          part_id: part.part_id,
          plant_id: plant.plant_id,
          event_date: order_date,
          premium_freight_cost: round(quantity * unit_price * supplier.freight_rate * between(0.5, 1.8)),
          reason: pick(["Late dispatch", "Short shipment", "Quality replacement", "Schedule change"]),
        });
      }
    }
  }

  for (const part of parts.filter((p) => p.part_type === "MRO")) {
    const itemIndex = Number(part.part_id.slice(-2));
    for (let slot = 0; slot < 3; slot++) {
      const plant = plants[(monthIndex + slot + itemIndex) % plants.length];
      const supplier = suppliers[10 + ((itemIndex + slot + monthIndex) % 8)];
      // Planted dispersion: some plant and item combinations consistently overpay.
      const planted = ((itemIndex * 7 + plants.indexOf(plant) * 11) % 13 === 0) ? between(1.28, 1.52)
        : ((itemIndex + plants.indexOf(plant)) % 7 === 0) ? between(1.12, 1.24)
        : between(0.97, 1.05);
      const inflation = 1 + monthIndex * 0.0016;
      const quantity = Math.max(5, Math.round((part.annual_volume / 12 / 3) * between(0.75, 1.25)));
      addPoInvoice({
        po_id: `PO${pad(poSeq++, 6)}`,
        plant_id: plant.plant_id,
        supplier_id: supplier.supplier_id,
        part_id: part.part_id,
        order_date,
        quantity,
        unit_price: round(part.base_price_hint * planted * inflation * supplier.quote_factor * between(0.99, 1.01)),
        currency: "INR",
      });
    }
  }
}

// Remove generator only helper fields from published supplier and part tables.
const publicSuppliers = suppliers.map(({ behavior, quote_factor, quality_rate, freight_rate, recovery_rate, ...rest }) => rest);
const publicParts = parts.map(({ base_price_hint, ...rest }) => rest);

const tables = {
  plants,
  suppliers: publicSuppliers,
  parts: publicParts,
  part_materials,
  commodity_indices,
  purchase_orders,
  invoices,
  quality_events,
  freight_events,
  chargebacks,
};

function csvEscape(value) {
  const text = String(value ?? "");
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text;
}
for (const [name, rows] of Object.entries(tables)) {
  const headers = Object.keys(rows[0]);
  const csv = [headers.join(","), ...rows.map((row) => headers.map((h) => csvEscape(row[h])).join(","))].join("\n") + "\n";
  fs.writeFileSync(path.join(csvDir, `${name}.csv`), csv);
}

const metadata = {
  dataset_name: "PartParity synthetic POC data",
  generated_on: "2026-12-29",
  seed: 20261229,
  period_start: months[0],
  period_end: months[months.length - 1],
  currency: "INR",
  synthetic: true,
  note: "All companies, plants, suppliers, prices, and events are synthetic and created for POC demonstration. No client data is included.",
  row_counts: Object.fromEntries(Object.entries(tables).map(([name, rows]) => [name, rows.length])),
};
fs.writeFileSync(jsonPath, JSON.stringify({ metadata, tables }));
fs.writeFileSync(path.join(csvDir, "metadata.json"), JSON.stringify(metadata, null, 2));
console.log(JSON.stringify(metadata, null, 2));
