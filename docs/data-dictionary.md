# PartParity Data Dictionary

Last updated: 2026-12-29
Dataset: PartParity synthetic POC data
Period: 2024-01-01 to 2025-12-01
Currency: INR
Seed: 20261229

All data is synthetic. Companies, plants, suppliers, prices, and events are fictional and created for POC demonstration. No client data is included.

## Summary

| Table | Rows | Purpose |
| --- | ---: | --- |
| plants | 5 | Synthetic manufacturing plant master. |
| suppliers | 18 | Synthetic direct and MRO supplier master. Supplier names are fictional. |
| parts | 84 | Direct automotive parts and MRO items. |
| part_materials | 48 | Material share, material weight, and base price for direct parts. |
| commodity_indices | 96 | Monthly synthetic commodity index values. |
| purchase_orders | 4896 | Purchase order lines. This is the main buying fact table for all three parity engines. |
| invoices | 4416 | Invoice lines linked to purchase orders. Included to show ERP style traceability. |
| quality_events | 505 | Defect, rework, sorting, warranty, and line stoppage cost events. |
| freight_events | 369 | Premium freight events linked to supplier, part, and plant. |
| chargebacks | 362 | Supplier chargeback claims and recovered amounts. |

Total source rows: 10799.

## Relationships

- plants.plant_id links to purchase_orders.plant_id, invoices.plant_id, quality_events.plant_id, freight_events.plant_id, and chargebacks.plant_id.
- suppliers.supplier_id links to purchase_orders.supplier_id, invoices.supplier_id, quality_events.supplier_id, freight_events.supplier_id, and chargebacks.supplier_id.
- parts.part_id links to part_materials.part_id, purchase_orders.part_id, invoices.part_id, quality_events.part_id, freight_events.part_id, and chargebacks.part_id.
- purchase_orders.po_id links to invoices.po_id.
- part_materials.commodity_family and parts.commodity_family link to commodity_indices.commodity_family.
- Findings are derived output, not a source table. The app creates findings from the three parity engines at runtime.

## Tables and columns

### plants

Synthetic manufacturing plant master.

Rows: 5. File: data/synthetic/plants.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| plant_id | string | PL01 | Primary key for plants. Foreign key in buying and event tables. |
| plant_name | string | Pune Plant | Display name of synthetic plant. |
| city | string | Pune | Synthetic plant city. |
| country | string | India | Country value. India for all POC rows. |

### suppliers

Synthetic direct and MRO supplier master. Supplier names are fictional.

Rows: 18. File: data/synthetic/suppliers.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| supplier_id | string | SUP001 | Primary key for suppliers. Foreign key in buying and event tables. |
| supplier_name | string | Apex Forgings | Fictional supplier display name. |
| supplier_group | string | Preferred | Preferred, Strategic, or Tail grouping for demo segmentation. |
| country | string | India | Country value. India for all POC rows. |

### parts

Direct automotive parts and MRO items.

Rows: 84. File: data/synthetic/parts.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| part_id | string | PART0001 | Primary key for parts. Foreign key in buying, material, and event tables. |
| part_number | string | PP-ST-1000 | Human readable synthetic part or item number. |
| description | string | Brake disc variant 1 | Part or MRO item description. |
| category | string | Braking | Business category used for filtering. |
| commodity_family | string | Steel | Steel, Aluminium, Resin, Copper, or Indirect. |
| unit | string | piece | Buying unit such as piece, pair, litre, pack, spool, set, can, job. |
| part_type | string | Direct | Direct or MRO. |
| annual_volume | integer | 233300 | Planned annual volume used during generation. Analytics uses actual purchase order quantity for opportunity. |

### part_materials

Material share, material weight, and base price for direct parts.

Rows: 48. File: data/synthetic/part_materials.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| part_id | string | PART0001 | Primary key for parts. Foreign key in buying, material, and event tables. |
| commodity_family | string | Steel | Steel, Aluminium, Resin, Copper, or Indirect. |
| material_weight_kg | decimal | 7.951 | Synthetic material weight per piece in kilograms. |
| material_share_percent | decimal | 55.1 | Share of base part price linked to commodity movement. |
| base_price | decimal | 1305.94 | Base part price in INR at base date before supplier quote factor. |
| base_index_value | integer | 100 | Commodity index value at base date. 100 for all POC direct parts. |
| base_date | date | 2024-01-01 | Base date for price and index comparison. |

### commodity_indices

Monthly synthetic commodity index values.

Rows: 96. File: data/synthetic/commodity_indices.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| commodity_family | string | Steel | Steel, Aluminium, Resin, Copper, or Indirect. |
| index_date | date | 2024-01-01 | Month start date for commodity index. |
| index_value | integer | 100 | Synthetic commodity index value. |
| source | string | Synthetic index for POC demonstration | Source label. Synthetic for POC. |

### purchase_orders

Purchase order lines. This is the main buying fact table for all three parity engines.

Rows: 4896. File: data/synthetic/purchase_orders.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| po_id | string | PO000001 | Primary key for purchase order line. |
| plant_id | string | PL02 | Primary key for plants. Foreign key in buying and event tables. |
| supplier_id | string | SUP001 | Primary key for suppliers. Foreign key in buying and event tables. |
| part_id | string | PART0001 | Primary key for parts. Foreign key in buying, material, and event tables. |
| order_date | date | 2024-01-01 | Purchase order month start date. |
| quantity | integer | 10124 | Ordered or invoiced quantity in the part unit. |
| unit_price | decimal | 1313.58 | Unit price in INR. |
| currency | string | INR | Currency code. INR for all POC rows. |

### invoices

Invoice lines linked to purchase orders. Included to show ERP style traceability.

Rows: 4416. File: data/synthetic/invoices.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| invoice_id | string | INV000001 | Primary key for invoice line. |
| po_id | string | PO000003 | Primary key for purchase order line. |
| plant_id | string | PL03 | Primary key for plants. Foreign key in buying and event tables. |
| supplier_id | string | SUP004 | Primary key for suppliers. Foreign key in buying and event tables. |
| part_id | string | PART0002 | Primary key for parts. Foreign key in buying, material, and event tables. |
| invoice_date | date | 2024-01-01 | Invoice month start date. |
| quantity | integer | 5519 | Ordered or invoiced quantity in the part unit. |
| unit_price | decimal | 900.11 | Unit price in INR. |
| currency | string | INR | Currency code. INR for all POC rows. |

### quality_events

Defect, rework, sorting, warranty, and line stoppage cost events.

Rows: 505. File: data/synthetic/quality_events.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| event_id | string | QE000001 | Primary key for quality or freight event. |
| supplier_id | string | SUP010 | Primary key for suppliers. Foreign key in buying and event tables. |
| part_id | string | PART0004 | Primary key for parts. Foreign key in buying, material, and event tables. |
| plant_id | string | PL02 | Primary key for plants. Foreign key in buying and event tables. |
| event_date | date | 2024-01-01 | Event month start date. |
| defect_qty | integer | 15 | Defective quantity linked to the event. |
| rework_cost | decimal | 7909.5 | Rework cost in INR. |
| sorting_cost | decimal | 7364.62 | Sorting and inspection cost in INR. |
| warranty_cost | decimal | 12854.04 | Warranty cost in INR. |
| line_stop_cost | integer | 0 | Allocated line stoppage cost in INR. Zero when no line stop is recorded. |

### freight_events

Premium freight events linked to supplier, part, and plant.

Rows: 369. File: data/synthetic/freight_events.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| event_id | string | FE000001 | Primary key for quality or freight event. |
| supplier_id | string | SUP007 | Primary key for suppliers. Foreign key in buying and event tables. |
| part_id | string | PART0003 | Primary key for parts. Foreign key in buying, material, and event tables. |
| plant_id | string | PL04 | Primary key for plants. Foreign key in buying and event tables. |
| event_date | date | 2024-01-01 | Event month start date. |
| premium_freight_cost | decimal | 210180.46 | Extra freight cost in INR above normal freight. |
| reason | string | Short shipment | Premium freight reason. |

### chargebacks

Supplier chargeback claims and recovered amounts.

Rows: 362. File: data/synthetic/chargebacks.csv.

| Column | Datatype | Example | Notes |
| --- | --- | --- | --- |
| chargeback_id | string | CB000001 | Primary key for chargeback claim. |
| supplier_id | string | SUP010 | Primary key for suppliers. Foreign key in buying and event tables. |
| part_id | string | PART0004 | Primary key for parts. Foreign key in buying, material, and event tables. |
| plant_id | string | PL02 | Primary key for plants. Foreign key in buying and event tables. |
| claim_date | date | 2024-01-01 | Chargeback claim month start date. |
| amount_claimed | decimal | 26647.85 | Amount claimed from supplier in INR. |
| amount_recovered | decimal | 18424.73 | Amount recovered from supplier in INR. |
| status | string | Recovered | Recovered or Partly recovered in synthetic data. |

## Generation logic

The generator is scripts/generate-synthetic-data.mjs. It uses a deterministic seed, so the same command creates the same dataset every time.

Command:

```bash
npm run generate:data
```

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
