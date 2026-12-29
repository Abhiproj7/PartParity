import { commodityFindings, commoditySeries } from "@/lib/analytics";
import { inr, numberIN, pct } from "@/lib/format";
import Link from "next/link";
import { Eyebrow, LineChart, PageHead, StatCard } from "@/components/ui";

const families = ["All", "Steel", "Aluminium", "Resin", "Copper"];
const colors: Record<string, string> = { Steel: "#f58321", Aluminium: "#262626", Resin: "#b45309", Copper: "#8a8177" };

export default async function CommodityPage({ searchParams }: { searchParams: Promise<{ commodity?: string }> }) {
  const params = await searchParams;
  const selected = families.includes(params.commodity || "") ? params.commodity! : "All";
  const all = commodityFindings();
  const rows = selected === "All" ? all : all.filter((x) => x.commodity === selected);
  const flagged = rows.filter((x) => x.gapPercent > 3);
  const opportunity = flagged.reduce((sum, x) => sum + x.opportunity, 0);
  const chartFamilies = selected === "All" ? families.slice(1) : [selected];

  return (
    <>
      <PageHead eyebrow="001 Commodity Parity" title="Did part prices move" highlight="fairly?"
        text="When raw material prices fall, supplier prices should also be reviewed. This page compares actual part price with a commodity fair price based on material share and index movement." />
      <form className="filterbar" method="get">
        <label>Commodity
          <select name="commodity" defaultValue={selected}>
            {families.map((family) => <option key={family}>{family}</option>)}
          </select>
        </label>
        <button type="submit">Apply filter</button>
      </form>
      <section className="grid grid-3">
        <StatCard label="Parts reviewed" value={numberIN(rows.length)} note="Direct parts with material share data." />
        <StatCard label="Flagged parts" value={numberIN(flagged.length)} note="Actual price more than 3% above fair price." />
        <StatCard label="Identified opportunity" value={inr(opportunity)} note="Annualised synthetic opportunity for flagged parts." />
      </section>

      <section className="section card next-action-panel">
        <div>
          <Eyebrow>Next action</Eyebrow>
          <h2>Turn flagged parts into price correction requests</h2>
          <p>Open the Action Center to validate material share, download the evidence pack, and copy a price correction brief for the supplier.</p>
        </div>
        <Link className="button orange-button" href="/actions?module=Commodity%20Parity">Act on commodity findings</Link>
      </section>
      <section className="section card">
        <Eyebrow>Commodity index movement</Eyebrow>
        <h2>Index rose, then softened</h2>
        <p>Base index is 100 in Jan 2024. The key question is whether supplier prices gave back the fall.</p>
        <LineChart series={chartFamilies.map((family) => ({ label: family, values: commoditySeries(family).map((x) => x.index_value), color: colors[family] }))} />
        <div className="legend">
          {chartFamilies.map((family) => <span key={family}><i style={{ background: colors[family] }} />{family}</span>)}
        </div>
      </section>
      <section className="section">
        <div className="section-head"><div><Eyebrow>Flagged parts</Eyebrow><h2>Price correction candidates</h2></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Part</th><th>Supplier</th><th>Index change</th><th>Fair price</th><th>Actual price</th><th>Gap</th><th>Annual volume</th><th>Opportunity</th></tr></thead>
            <tbody>
              {rows.slice(0, 24).map((row) => (
                <tr key={row.partId}>
                  <td><strong>{row.description}</strong><span>{row.partNumber} · {row.commodity}</span></td>
                  <td>{row.supplier}</td>
                  <td>{pct(row.indexChangePercent)}</td>
                  <td>{inr(row.expectedPrice, false)}</td>
                  <td>{inr(row.actualPrice, false)}</td>
                  <td><span className={row.gapPercent > 3 ? "pill" : "pill grey"}>{pct(row.gapPercent)}</span></td>
                  <td>{numberIN(row.annualVolume)}</td>
                  <td><strong>{inr(row.opportunity)}</strong><span>{row.confidence} confidence</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
