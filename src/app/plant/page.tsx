import { plantFindings } from "@/lib/analytics";
import { inr, numberIN, pct } from "@/lib/format";
import Link from "next/link";
import { BarList, Eyebrow, PageHead, StatCard } from "@/components/ui";

export default async function PlantPage({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const params = await searchParams;
  const all = plantFindings();
  const categories = ["All", ...new Set(all.map((x) => x.category))];
  const selected = categories.includes(params.category || "") ? params.category! : "All";
  const rows = selected === "All" ? all : all.filter((x) => x.category === selected);
  const flagged = rows.filter((x) => x.dispersionPercent > 12);
  const excess = rows.reduce((sum, x) => sum + x.excessSpend, 0);

  return (
    <>
      <PageHead eyebrow="002 Plant Parity" title="Same item." highlight="Same fair price?"
        text="This page compares MRO and indirect item prices across five synthetic plants. Benchmark price is the median plant average, so one unusually low price does not distort the result." />
      <form className="filterbar" method="get">
        <label>Category
          <select name="category" defaultValue={selected}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <button type="submit">Apply filter</button>
      </form>
      <section className="grid grid-3">
        <StatCard label="MRO items reviewed" value={numberIN(rows.length)} note="Items bought across multiple synthetic plants." />
        <StatCard label="High dispersion items" value={numberIN(flagged.length)} note="Highest plant price more than 12% above lowest." />
        <StatCard label="Excess versus benchmark" value={inr(excess)} note="Last 12 months synthetic excess spend." />
      </section>

      <section className="section card next-action-panel">
        <div>
          <Eyebrow>Next action</Eyebrow>
          <h2>Turn dispersion into one benchmark rate</h2>
          <p>Open the Action Center to approve the benchmark, consolidate volume, run an RFQ, and set an approval threshold for above benchmark buying.</p>
        </div>
        <Link className="button orange-button" href="/actions?module=Plant%20Parity">Act on plant findings</Link>
      </section>
      <section className="section card">
        <Eyebrow>Top dispersion</Eyebrow>
        <h2>Items to align first</h2>
        <BarList items={rows.slice(0, 8).map((row) => ({
          label: row.description,
          sub: `${row.category} · ${row.plantsBuying} plants · ${pct(row.dispersionPercent)} dispersion`,
          value: row.excessSpend,
          display: inr(row.excessSpend),
        }))} />
      </section>
      <section className="section">
        <div className="section-head"><div><Eyebrow>Plant comparison</Eyebrow><h2>Benchmark gap by item</h2></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Item</th><th>Lowest plant avg</th><th>Benchmark</th><th>Highest plant avg</th><th>Dispersion</th><th>Annual qty</th><th>Excess spend</th><th>Action</th></tr></thead>
            <tbody>
              {rows.slice(0, 24).map((row) => (
                <tr key={row.partId}>
                  <td><strong>{row.description}</strong><span>{row.partNumber} · {row.category} · per {row.unit}</span></td>
                  <td>{inr(row.lowestPrice, false)}<span>{row.plantPrices[0]?.plant}</span></td>
                  <td>{inr(row.benchmarkPrice, false)}</td>
                  <td>{inr(row.highestPrice, false)}<span>{row.plantPrices[row.plantPrices.length - 1]?.plant}</span></td>
                  <td><span className={row.dispersionPercent > 12 ? "pill" : "pill grey"}>{pct(row.dispersionPercent)}</span></td>
                  <td>{numberIN(row.annualQuantity)}</td>
                  <td><strong>{inr(row.excessSpend)}</strong></td>
                  <td>{row.action}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
