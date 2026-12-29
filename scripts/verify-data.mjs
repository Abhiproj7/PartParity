import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataset = JSON.parse(fs.readFileSync(path.join(root, "src/data/synthetic.json"), "utf8"));
const t = dataset.tables;
const errors = [];
const check = (condition, message) => { if (!condition) errors.push(message); };

for (const [name, rows] of Object.entries(t)) {
  check(rows.length === dataset.metadata.row_counts[name], `${name} row count mismatch`);
  const csv = fs.readFileSync(path.join(root, "data/synthetic", `${name}.csv`), "utf8").trim().split("\n");
  check(csv.length - 1 === rows.length, `${name} CSV row count mismatch`);
}
const plantIds = new Set(t.plants.map((x) => x.plant_id));
const supplierIds = new Set(t.suppliers.map((x) => x.supplier_id));
const partIds = new Set(t.parts.map((x) => x.part_id));
const poIds = new Set(t.purchase_orders.map((x) => x.po_id));
for (const row of t.purchase_orders) {
  check(plantIds.has(row.plant_id), `Unknown plant in ${row.po_id}`);
  check(supplierIds.has(row.supplier_id), `Unknown supplier in ${row.po_id}`);
  check(partIds.has(row.part_id), `Unknown part in ${row.po_id}`);
  check(row.quantity > 0 && row.unit_price > 0, `Invalid quantity or price in ${row.po_id}`);
}
for (const row of t.invoices) check(poIds.has(row.po_id), `Unknown PO in ${row.invoice_id}`);
for (const row of [...t.quality_events, ...t.freight_events, ...t.chargebacks]) {
  check(supplierIds.has(row.supplier_id), "Unknown supplier in event table");
  check(partIds.has(row.part_id), "Unknown part in event table");
  check(plantIds.has(row.plant_id), "Unknown plant in event table");
}
check(t.commodity_indices.length === 96, "Expected 96 commodity index rows");
check(dataset.metadata.synthetic === true, "Dataset must be labelled synthetic");

if (errors.length) {
  console.error(errors.slice(0, 30).join("\n"));
  process.exit(1);
}
console.log("Data verification passed");
console.log(JSON.stringify(dataset.metadata.row_counts, null, 2));
