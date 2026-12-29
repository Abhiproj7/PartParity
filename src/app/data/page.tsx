import { dataset } from "@/lib/analytics";
import { numberIN } from "@/lib/format";
import { Eyebrow, PageHead, StatCard } from "@/components/ui";

const descriptions: Record<string, string> = {
  plants: "Synthetic manufacturing plants",
  suppliers: "Synthetic direct and MRO suppliers",
  parts: "Direct parts and MRO items",
  part_materials: "Material share and base price for direct parts",
  commodity_indices: "Monthly synthetic commodity indices",
  purchase_orders: "Purchase order lines used by all engines",
  invoices: "Invoice lines linked to purchase orders",
  quality_events: "Defect, rework, sorting, warranty, and line stop cost",
  freight_events: "Premium freight events",
  chargebacks: "Claimed and recovered supplier chargebacks",
};

export default function DataPage() {
  const counts = dataset.metadata.row_counts;
  const totalRows = Object.values(counts).reduce((sum, x) => sum + x, 0);
  return (
    <>
      <PageHead eyebrow="Data" title="Whole synthetic dataset," highlight="clearly labelled."
        text="The POC uses deterministic synthetic data for a fictional automotive Tier 1 scenario. No client data, secrets, or real supplier names are included." />
      <section className="grid grid-4">
        <StatCard label="Total rows" value={numberIN(totalRows)} note="Across all synthetic source tables." />
        <StatCard label="Period" value="24 months" note="Jan 2024 to Dec 2025." />
        <StatCard label="Currency" value="INR" note="All prices and costs are in Indian rupees." />
        <StatCard label="Seed" value={String(dataset.metadata.seed)} note="Same seed creates the same dataset every run." />
      </section>
      <section className="section">
        <div className="section-head"><div><Eyebrow>Source tables</Eyebrow><h2>What is inside the POC data</h2></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Table</th><th>Purpose</th><th>Rows</th><th>File</th></tr></thead>
            <tbody>
              {Object.entries(counts).map(([name, count]) => (
                <tr key={name}>
                  <td><strong>{name}</strong></td>
                  <td>{descriptions[name]}</td>
                  <td>{numberIN(count)}</td>
                  <td><code>data/synthetic/{name}.csv</code></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <section className="section grid grid-2">
        <article className="card">
          <Eyebrow>Planted patterns</Eyebrow>
          <h2>Designed to be found</h2>
          <p>Some suppliers keep prices high after commodity indices soften. Some plant and item combinations consistently overpay. Some low quote suppliers create high quality and freight cost with weak chargeback recovery.</p>
        </article>
        <article className="card dark">
          <Eyebrow>Next data step</Eyebrow>
          <h2>CSV and Excel intake later</h2>
          <p>The current POC proves the dashboard and formulas. After approval, add upload, column mapping, validation, and ERP extract templates without changing the core engines.</p>
        </article>
      </section>
    </>
  );
}
