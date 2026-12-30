import { supplierFindings } from "@/lib/analytics";
import { inr, numberIN } from "@/lib/format";
import Link from "next/link";
import { BarList, Eyebrow, PageHead, StatCard } from "@/components/ui";
import { HeaderWithTip } from "@/components/info-tip";
import tableStyles from "@/components/data-table.module.css";

export default async function SupplierPage({ searchParams }: { searchParams: Promise<{ view?: string }> }) {
  const params = await searchParams;
  const view = params.view === "all" ? "all" : "reversals";
  const all = supplierFindings();
  const rows = view === "all" ? all : all.filter((x) => x.rankReversal);
  const opportunity = all.filter((x) => x.trueRank > 1).reduce((sum, x) => sum + x.opportunity, 0);
  const reversals = all.filter((x) => x.rankReversal && x.trueRank > x.quotedRank);

  return (
    <>
      <PageHead eyebrow="003 Supplier Parity" title="Cheapest quote is not always" highlight="cheapest."
        text="True supplier cost adds quality, rework, sorting, warranty, line stoppage, and premium freight cost, then subtracts recovered chargebacks." />
      <form className="filterbar" method="get">
        <label>View
          <select name="view" defaultValue={view}>
            <option value="reversals">Cheapest quote warnings only</option>
            <option value="all">All supplier options</option>
          </select>
        </label>
        <button type="submit">Apply filter</button>
      </form>
      <section className="grid grid-3">
        <StatCard label="Supplier options compared" value={numberIN(all.length)} note="Direct part and supplier combinations with enough volume." />
        <StatCard label="Cheapest quote warnings" value={numberIN(reversals.length)} note="Supplier looks cheap on quote but costly after quality and freight." />
        <StatCard label="True cost opportunity" value={inr(opportunity)} note="Gap to best true cost option in synthetic data." />
      </section>

      <section className="section card next-action-panel">
        <div>
          <Eyebrow>Next action</Eyebrow>
          <h2>Turn true cost gaps into SCAR and allocation decisions</h2>
          <p>Open the Action Center to raise a SCAR, prepare the chargeback claim, simulate a volume shift, and verify quality and freight improvement.</p>
        </div>
        <Link className="button orange-button" href="/actions?module=Supplier%20Parity">Act on supplier findings</Link>
      </section>
      <section className="section card">
        <Eyebrow>Main cost drivers</Eyebrow>
        <h2>Where true cost is hiding</h2>
        <BarList items={rows.slice(0, 8).map((row) => ({
          label: `${row.supplier} · ${row.description}`,
          sub: `${row.mainDriver} · added ${inr(row.addedCostPerUnit, false)} per piece before recovery`,
          value: row.opportunity,
          display: inr(row.opportunity),
        }))} />
      </section>
      <section className="section">
        <div className="section-head"><div><Eyebrow>Supplier comparison</Eyebrow><h2>Quote price versus true cost</h2></div></div>
        <div className={tableStyles.wrap}>
          <table>
            <thead><tr><th>Part and supplier</th><th><HeaderWithTip label="Quantity bought" text="Quantity bought from this supplier in the last 12 months." /></th><th><HeaderWithTip label="Quote price" text="Price quoted or paid per piece before extra quality and freight cost." /></th><th><HeaderWithTip label="Extra cost per piece" text="Quality, rework, sorting, warranty, line stop, and premium freight cost spread per piece." /></th><th><HeaderWithTip label="Money recovered" text="Chargeback money recovered from the supplier, spread per piece." /></th><th><HeaderWithTip label="Real total cost" text="Quote price plus extra cost, minus money recovered." /></th><th><HeaderWithTip label="Cheapest warning" text="Shows if supplier position changes when real total cost is used instead of quote price." /></th><th><HeaderWithTip label="Money to review" text="Possible value versus the best real total cost option. It is not guaranteed savings." /></th></tr></thead>
            <tbody>
              {rows.slice(0, 28).map((row) => (
                <tr key={`${row.partId}-${row.supplierId}`}>
                  <td><strong>{row.description}</strong><span>{row.supplier} · {row.partNumber}</span></td>
                  <td>{numberIN(row.quantity)}</td>
                  <td>{inr(row.quotedPrice, false)}</td>
                  <td>{inr(row.addedCostPerUnit, false)}<span>{row.mainDriver}</span></td>
                  <td>{inr(row.recoveredPerUnit, false)}</td>
                  <td><strong>{inr(row.trueCost, false)}</strong><span>Best {inr(row.bestTrueCost, false)}</span></td>
                  <td><span className={row.rankReversal ? "pill" : "pill grey"}>Quote place {row.quotedRank} to real cost place {row.trueRank}</span></td>
                  <td><strong>{inr(row.opportunity)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
