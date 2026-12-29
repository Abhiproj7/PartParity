export type Plant = { plant_id: string; plant_name: string; city: string; country: string };
export type Supplier = { supplier_id: string; supplier_name: string; supplier_group: string; country: string };
export type Part = {
  part_id: string; part_number: string; description: string; category: string;
  commodity_family: string; unit: string; part_type: string; annual_volume: number;
};
export type PartMaterial = {
  part_id: string; commodity_family: string; material_weight_kg: number;
  material_share_percent: number; base_price: number; base_index_value: number; base_date: string;
};
export type CommodityIndex = { commodity_family: string; index_date: string; index_value: number; source: string };
export type PurchaseOrder = {
  po_id: string; plant_id: string; supplier_id: string; part_id: string;
  order_date: string; quantity: number; unit_price: number; currency: string;
};
export type Invoice = {
  invoice_id: string; po_id: string; plant_id: string; supplier_id: string; part_id: string;
  invoice_date: string; quantity: number; unit_price: number; currency: string;
};
export type QualityEvent = {
  event_id: string; supplier_id: string; part_id: string; plant_id: string; event_date: string;
  defect_qty: number; rework_cost: number; sorting_cost: number; warranty_cost: number; line_stop_cost: number;
};
export type FreightEvent = {
  event_id: string; supplier_id: string; part_id: string; plant_id: string;
  event_date: string; premium_freight_cost: number; reason: string;
};
export type Chargeback = {
  chargeback_id: string; supplier_id: string; part_id: string; plant_id: string; claim_date: string;
  amount_claimed: number; amount_recovered: number; status: string;
};

export type Dataset = {
  metadata: {
    dataset_name: string; generated_on: string; seed: number; period_start: string; period_end: string;
    currency: string; synthetic: boolean; note: string; row_counts: Record<string, number>;
  };
  tables: {
    plants: Plant[]; suppliers: Supplier[]; parts: Part[]; part_materials: PartMaterial[];
    commodity_indices: CommodityIndex[]; purchase_orders: PurchaseOrder[]; invoices: Invoice[];
    quality_events: QualityEvent[]; freight_events: FreightEvent[]; chargebacks: Chargeback[];
  };
};
