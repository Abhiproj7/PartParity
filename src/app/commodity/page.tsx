import { commodityFindings, commoditySeries } from "@/lib/analytics";
import { inr, numberIN, pct } from "@/lib/format";
import Link from "next/link";
import { Eyebrow, PageHead, StatCard } from "@/components/ui";
import { HeaderWithTip } from "@/components/info-tip";
import { CommodityChart } from "@/components/commodity-chart";
import tableStyles from "@/components/data-table.module.css";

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
        <StatCard label="Parts to review" value={numberIN(flagged.length)} note="Actual price more than 3% above fair price." />
        <StatCard label="Money to review" value={inr(opportunity)} note="Annualised synthetic opportunity for flagged parts." />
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
        <p>Monthly synthetic index for Jan 2024 to Dec 2025, with Jan 2024 set to 100. Hover or use the month slider to read exact values. The key question is whether supplier prices gave back the fall.</p>
        <CommodityChart
          series={chartFamilies.map((family) => ({
            label: family,
            color: colors[family],
            points: commoditySeries(family).map((row) => ({ date: row.index_date, value: row.index_value })),
          }))}
        />
      </section>
      <section className="section">
        <div className="section-head"><div><Eyebrow>Parts to review</Eyebrow><h2>Price correction candidates</h2></div></div>
        <div className={tableStyles.wrap}>
          <table>
            <thead><tr><th>Part</th><th>Supplier</th><th><HeaderWithTip label="Raw material price change" text="How much the raw material index has moved from the base period." /></th><th><HeaderWithTip label="Fair price" text="Estimated fair part price after raw material movement and material share." /></th><th><HeaderWithTip label="Price paid now" text="Recent average price paid to the supplier." /></th><th><HeaderWithTip label="Extra versus fair price" text="How much higher the price paid now is than the fair price." /></th><th><HeaderWithTip label="Quantity bought in a year" text="Total quantity bought in the last 12 months." /></th><th><HeaderWithTip label="Money to review" text="Possible annual value if price moves to fair price. It is not guaranteed savings." /></th></tr></thead>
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
