import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataset = JSON.parse(fs.readFileSync(path.join(root, "src/data/synthetic.json"), "utf8"));
const tables = dataset.tables;

const tablePurpose = {
  plants: "Synthetic manufacturing plant master.",
  suppliers: "Synthetic direct and MRO supplier master. Supplier names are fictional.",
  parts: "Direct automotive parts and MRO items.",
  part_materials: "Material share, material weight, and base price for direct parts.",
  commodity_indices: "Monthly synthetic commodity index values.",
  purchase_orders: "Purchase order lines. This is the main buying fact table for all three parity engines.",
  invoices: "Invoice lines linked to purchase orders. Included to show ERP style traceability.",
  quality_events: "Defect, rework, sorting, warranty, and line stoppage cost events.",
  freight_events: "Premium freight events linked to supplier, part, and plant.",
  chargebacks: "Supplier chargeback claims and recovered amounts.",
};

const columnNotes = {
  plant_id: "Primary key for plants. Foreign key in buying and event tables.",
  plant_name: "Display name of synthetic plant.",
  city: "Synthetic plant city.",
  country: "Country value. India for all POC rows.",
  supplier_id: "Primary key for suppliers. Foreign key in buying and event tables.",
  supplier_name: "Fictional supplier display name.",
  supplier_group: "Preferred, Strategic, or Tail grouping for demo segmentation.",
  part_id: "Primary key for parts. Foreign key in buying, material, and event tables.",
  part_number: "Human readable synthetic part or item number.",
  description: "Part or MRO item description.",
  category: "Business category used for filtering.",
  commodity_family: "Steel, Aluminium, Resin, Copper, or Indirect.",
  unit: "Buying unit such as piece, pair, litre, pack, spool, set, can, job.",
  part_type: "Direct or MRO.",
  annual_volume: "Planned annual volume used during generation. Analytics uses actual purchase order quantity for opportunity.",
  material_weight_kg: "Synthetic material weight per piece in kilograms.",
  material_share_percent: "Share of base part price linked to commodity movement.",
  base_price: "Base part price in INR at base date before supplier quote factor.",
  base_index_value: "Commodity index value at base date. 100 for all POC direct parts.",
  base_date: "Base date for price and index comparison.",
  index_date: "Month start date for commodity index.",
  index_value: "Synthetic commodity index value.",
  source: "Source label. Synthetic for POC.",
  po_id: "Primary key for purchase order line.",
  order_date: "Purchase order month start date.",
  quantity: "Ordered or invoiced quantity in the part unit.",
  unit_price: "Unit price in INR.",
  currency: "Currency code. INR for all POC rows.",
  invoice_id: "Primary key for invoice line.",
  invoice_date: "Invoice month start date.",
  event_id: "Primary key for quality or freight event.",
  event_date: "Event month start date.",
  defect_qty: "Defective quantity linked to the event.",
  rework_cost: "Rework cost in INR.",
  sorting_cost: "Sorting and inspection cost in INR.",
  warranty_cost: "Warranty cost in INR.",
  line_stop_cost: "Allocated line stoppage cost in INR. Zero when no line stop is recorded.",
  premium_freight_cost: "Extra freight cost in INR above normal freight.",
  reason: "Premium freight reason.",
  chargeback_id: "Primary key for chargeback claim.",
  claim_date: "Chargeback claim month start date.",
  amount_claimed: "Amount claimed from supplier in INR.",
  amount_recovered: "Amount recovered from supplier in INR.",
  status: "Recovered or Partly recovered in synthetic data.",
};

function datatype(value) {
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value)) return "date";
  if (typeof value === "number" && Number.isInteger(value)) return "integer";
  if (typeof value === "number") return "decimal";
  return "string";
}

let md = `# PartParity Data Dictionary

Last updated: 2026-12-29
Dataset: ${dataset.metadata.dataset_name}
Period: ${dataset.metadata.period_start} to ${dataset.metadata.period_end}
Currency: INR
Seed: ${dataset.metadata.seed}

All data is synthetic. Companies, plants, suppliers, prices, and events are fictional and created for POC demonstration. No client data is included.

## Summary

| Table | Rows | Purpose |
| --- | ---: | --- |
`;
for (const [name, rows] of Object.entries(tables)) {
  md += `| ${name} | ${rows.length} | ${tablePurpose[name]} |\n`;
}
md += `
Total source rows: ${Object.values(tables).reduce((sum, rows) => sum + rows.length, 0)}.

## Relationships

- plants.plant_id links to purchase_orders.plant_id, invoices.plant_id, quality_events.plant_id, freight_events.plant_id, and chargebacks.plant_id.
- suppliers.supplier_id links to purchase_orders.supplier_id, invoices.supplier_id, quality_events.supplier_id, freight_events.supplier_id, and chargebacks.supplier_id.
- parts.part_id links to part_materials.part_id, purchase_orders.part_id, invoices.part_id, quality_events.part_id, freight_events.part_id, and chargebacks.part_id.
- purchase_orders.po_id links to invoices.po_id.
- part_materials.commodity_family and parts.commodity_family link to commodity_indices.commodity_family.
- Findings are derived output, not a source table. The app creates findings from the three parity engines at runtime.

## Tables and columns
`;

for (const [name, rows] of Object.entries(tables)) {
  md += `\n### ${name}\n\n${tablePurpose[name]}\n\nRows: ${rows.length}. File: data/synthetic/${name}.csv.\n\n`;
  md += "| Column | Datatype | Example | Notes |\n| --- | --- | --- | --- |\n";
  for (const column of Object.keys(rows[0])) {
    const example = String(rows[0][column]).replaceAll("|", "\\|");
    md += `| ${column} | ${datatype(rows[0][column])} | ${example} | ${columnNotes[column] || "Synthetic POC field."} |\n`;
  }
}

md += `
## Generation logic

The generator is scripts/generate-synthetic-data.mjs. It uses a deterministic seed, so the same command creates the same dataset every time.

Command:

\`\`\`bash
npm run generate:data
\`\`\`

Planted patterns:

1. Commodity Parity pattern: commodity indices rise during 2024, then soften during 2025. Some fictional suppliers pass increases quickly and give back only a small part of falls. This creates parts priced above commodity fair price.
2. Plant Parity pattern: selected plant and MRO item combinations consistently pay 12 percent to 52 percent more than the base item price. This creates plant price dispersion and excess spend versus median benchmark.
3. Supplier Parity pattern: some low quote fictional suppliers create higher defect, rework, sorting, warranty, line stoppage, and premium freight cost, with weaker chargeback recovery. This creates rank reversal between quoted price and true cost.

## Analytics formulas

### Commodity Parity

Fair price = base price x [1 - material share + material share x current index / base index]

Gap percent = [actual price - fair price] / fair price x 100

Opportunity = max[0, actual price - fair price] x last 12 months purchase quantity

Actual price is quantity weighted average unit price for Oct to Dec 2025. Current index is Dec 2025 index.

### Plant Parity

Plant average price = quantity weighted average unit price by plant for last 12 months.

Benchmark price = median of plant average prices.

Dispersion percent = [highest plant average - lowest plant average] / lowest plant average x 100

Excess spend = sum of max[0, plant average - benchmark] x plant quantity.

### Supplier Parity

Added cost = rework cost + sorting cost + warranty cost + line stop cost + premium freight cost.

True cost per unit = quoted price + [added cost - recovered chargebacks] / quantity.

Opportunity for a supplier option = max[0, true cost - best true cost for same part] x quantity.

Dashboard supplier opportunity counts options ranked below best true cost to reduce double counting.

## Data quality rules

- Primary keys are unique in master and event tables.
- Foreign keys must exist in plant, supplier, part, and purchase order tables.
- Quantity and unit price must be positive in purchase orders.
- Invoice rows must link to a purchase order.
- Commodity indices cover four families for 24 months, giving 96 rows.
- Verification command: npm run verify:data.

## Future client data mapping

When real data is approved for a pilot, map ERP extracts into the same table shapes first. Keep client files outside GitHub. Add upload validation, column mapping, unit conversion, currency conversion, and audit logs before using client data in a shared environment.
`;

fs.mkdirSync(path.join(root, "docs"), { recursive: true });
fs.writeFileSync(path.join(root, "docs/data-dictionary.md"), md);
console.log("Wrote docs/data-dictionary.md");
