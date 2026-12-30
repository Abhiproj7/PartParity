import {
  dataset,
  plantDistribution,
  plantFindings,
  selectedPlantRows,
} from "@/lib/analytics";
import { inr, numberIN, pct } from "@/lib/format";
import Link from "next/link";
import { BarList, Eyebrow, PageHead, StatCard } from "@/components/ui";
import { HeaderWithTip } from "@/components/info-tip";
import styles from "./plant.module.css";

const tips = {
  cheapest: "The lowest average price paid for this same item by any plant in the last 12 months.",
  fair: "A fair comparison price. It is the middle plant price, so one very low or very high plant does not control the result.",
  costliest: "The highest average price paid for this same item by any plant in the last 12 months.",
  gap: "How much higher the costliest plant price is than the cheapest plant price, shown as a percentage.",
  quantity: "Total quantity bought in the last 12 months.",
  extra: "Money spent above the fair target price. It is an opportunity to review, not guaranteed savings.",
  selectedGap: "How much this plant price is above or below the fair target price.",
  status: "A simple label showing whether this plant is cheapest, costliest, above fair target, or at or below fair target.",
};

export default async function PlantPage({
  searchParams,
}: {
  searchParams: Promise<{ category?: string; plant?: string }>;
}) {
  const params = await searchParams;
  const all = plantFindings();
  const plants = dataset.tables.plants;
  const categories = ["All", ...new Set(all.map((x) => x.category))];
  const selectedCategory = categories.includes(params.category || "") ? params.category! : "All";
  const selectedPlantId = plants.some((plant) => plant.plant_id === params.plant) ? params.plant! : "All";
  const selectedPlant = plants.find((plant) => plant.plant_id === selectedPlantId);
  const categoryRows = selectedCategory === "All" ? all : all.filter((x) => x.category === selectedCategory);
  const distribution = plantDistribution(categoryRows);
  const selectedDistribution = distribution.find((row) => row.plantId === selectedPlantId);
  const plantRows = selectedPlantId === "All" ? [] : selectedPlantRows(categoryRows, selectedPlantId);
  const flagged = categoryRows.filter((x) => x.dispersionPercent > 12);
  const totalExtra = distribution.reduce((sum, row) => sum + row.excessSpend, 0);
  const maxExtra = Math.max(...distribution.map((row) => row.excessSpend), 1);
  const actionHref = "/actions?module=Plant%20Parity";

  return (
    <>
      <PageHead
        eyebrow="002 Plant Parity"
        title="Same item."
        highlight="Same fair price?"
        text="Compare the same MRO item across five synthetic plants. Pick one plant to see where it pays more than the fair target price, or keep All plants to see the full distribution."
      />
      <form className="filterbar" method="get">
        <label>Plant
          <select name="plant" defaultValue={selectedPlantId}>
            <option value="All">All plants</option>
            {plants.map((plant) => <option key={plant.plant_id} value={plant.plant_id}>{plant.plant_name}</option>)}
          </select>
        </label>
        <label>Category
          <select name="category" defaultValue={selectedCategory}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </label>
        <button type="submit">Apply filters</button>
        <Link className="button" href="/plant">Reset</Link>
      </form>

      <section className={styles.glossary} aria-label="Plain language guide">
        <article><strong>Fair target price</strong><p>The middle plant price for the same item. It gives every plant one fair price to aim for.</p></article>
        <article><strong>Price gap</strong><p>How much higher the costliest plant price is than the cheapest plant price.</p></article>
        <article><strong>Extra money spent</strong><p>Money paid above the fair target price in the last 12 months. Review it before calling it savings.</p></article>
      </section>

      <section className="grid grid-3" style={{ marginTop: 18 }}>
        {selectedPlant && selectedDistribution ? (
          <>
            <StatCard label={`${selectedPlant.plant_name} items`} value={numberIN(selectedDistribution.itemsBought)} note="MRO items this plant bought in the selected category." />
            <StatCard label="Items above fair target" value={numberIN(selectedDistribution.itemsAboveFairTarget)} note="Items where this plant paid more than the fair target price." />
            <StatCard label="Extra money spent" value={inr(selectedDistribution.excessSpend)} note={`${pct(selectedDistribution.excessSharePercent)} of all plant extra spend in this view.`} />
          </>
        ) : (
          <>
            <StatCard label="MRO items reviewed" value={numberIN(categoryRows.length)} note="Items bought across multiple synthetic plants." />
            <StatCard label="Items with a big price gap" value={numberIN(flagged.length)} note="Costliest plant price more than 12% above cheapest plant price." />
            <StatCard label="Extra money spent" value={inr(totalExtra)} note="Last 12 months synthetic spend above fair target prices." />
          </>
        )}
      </section>

      <section className="section card">
        <Eyebrow>Plantwise distribution</Eyebrow>
        <h2>Which plant is paying extra?</h2>
        <p>Each card shows one plant. The orange bar shows its share of extra money spent above fair target prices for the selected category.</p>
        <div className={styles.distribution}>
          {distribution.map((row) => (
            <article key={row.plantId} className={`${styles.plantCard} ${row.plantId === selectedPlantId ? styles.selected : ""}`}>
              <div>
                <div className={styles.plantName}>{row.plant}</div>
                <div className={styles.plantMeta}>{numberIN(row.itemsBought)} items bought · {numberIN(row.itemsAboveFairTarget)} above fair target</div>
              </div>
              <div>
                <div className={styles.barTrack} aria-hidden="true"><div className={styles.barFill} style={{ width: `${Math.max(3, (row.excessSpend / maxExtra) * 100)}%` }} /></div>
                <div className={styles.barLabel}>{pct(row.excessSharePercent)} of extra money spent</div>
              </div>
              <div className={styles.metric}><span>MRO spend</span><strong>{inr(row.spend)}</strong></div>
              <div className={styles.metric}><span>Extra spent</span><strong>{inr(row.excessSpend)}</strong></div>
              <div className={styles.metric}><span>Average extra</span><strong>{pct(row.averagePremiumPercent)}</strong></div>
              <div className={styles.metric}><span>View</span><strong><Link href={`/plant?plant=${row.plantId}&category=${encodeURIComponent(selectedCategory)}`}>See plant</Link></strong></div>
            </article>
          ))}
        </div>
      </section>

      <section className="section card next-action-panel">
        <div>
          <Eyebrow>Next action</Eyebrow>
          <h2>Turn price gaps into one fair rate</h2>
          <p>Open the Action Center to agree the fair target rate, combine plant volume, run an RFQ, and set approval for buying above the fair rate.</p>
        </div>
        <Link className="button orange-button" href={actionHref}>Act on plant findings</Link>
      </section>

      <section className="section card">
        <Eyebrow>Items to align first</Eyebrow>
        <h2>{selectedPlant ? `${selectedPlant.plant_name} extra spend by item` : "Biggest extra spend by item"}</h2>
        <BarList items={(selectedPlant
          ? plantRows.slice(0, 8).map((row) => ({ label: row.finding.description, sub: `${row.status} · ${pct(row.gapVersusFairPercent)} versus fair target`, value: row.excessSpend, display: inr(row.excessSpend) }))
          : categoryRows.slice(0, 8).map((row) => ({ label: row.description, sub: `${row.category} · ${row.plantsBuying} plants · ${pct(row.dispersionPercent)} price gap`, value: row.excessSpend, display: inr(row.excessSpend) })))} />
      </section>

      <section className="section">
        <div className="section-head"><div><Eyebrow>Plant comparison</Eyebrow><h2>{selectedPlant ? `${selectedPlant.plant_name} price check` : "Plant prices for each item"}</h2></div></div>
        <div className={styles.tableWrap}>
          {selectedPlant ? (
            <table>
              <thead><tr>
                <th>Item</th>
                <th><HeaderWithTip label={`${selectedPlant.plant_name} price`} text="Average price this plant paid for the item in the last 12 months." /></th>
                <th><HeaderWithTip label="Fair target price" text={tips.fair} /></th>
                <th><HeaderWithTip label="Cheapest plant price" text={tips.cheapest} /></th>
                <th><HeaderWithTip label="Costliest plant price" text={tips.costliest} /></th>
                <th><HeaderWithTip label="Gap versus fair target" text={tips.selectedGap} /></th>
                <th><HeaderWithTip label="Quantity bought in a year" text={tips.quantity} /></th>
                <th><HeaderWithTip label="Extra money spent" text={tips.extra} /></th>
                <th><HeaderWithTip label="Status" text={tips.status} /></th>
              </tr></thead>
              <tbody>
                {plantRows.slice(0, 30).map((row) => (
                  <tr key={row.finding.partId}>
                    <td><strong>{row.finding.description}</strong><span>{row.finding.partNumber} · {row.finding.category} · per {row.finding.unit}</span></td>
                    <td>{inr(row.selectedPrice, false)}</td>
                    <td>{inr(row.finding.benchmarkPrice, false)}</td>
                    <td>{inr(row.finding.lowestPrice, false)}<span>{row.finding.plantPrices[0]?.plant}</span></td>
                    <td>{inr(row.finding.highestPrice, false)}<span>{row.finding.plantPrices[row.finding.plantPrices.length - 1]?.plant}</span></td>
                    <td><span className={row.gapVersusFairPercent > 0 ? "pill" : "pill grey"}>{pct(row.gapVersusFairPercent)}</span></td>
                    <td>{numberIN(row.quantity)}</td>
                    <td><strong>{inr(row.excessSpend)}</strong></td>
                    <td>{row.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <table>
              <thead><tr>
                <th>Item</th><th>Plant prices</th>
                <th><HeaderWithTip label="Cheapest plant price" text={tips.cheapest} /></th>
                <th><HeaderWithTip label="Fair target price" text={tips.fair} /></th>
                <th><HeaderWithTip label="Costliest plant price" text={tips.costliest} /></th>
                <th><HeaderWithTip label="Price gap" text={tips.gap} /></th>
                <th><HeaderWithTip label="Quantity bought in a year" text={tips.quantity} /></th>
                <th><HeaderWithTip label="Extra money spent" text={tips.extra} /></th>
                <th>What to do</th>
              </tr></thead>
              <tbody>
                {categoryRows.slice(0, 24).map((row) => (
                  <tr key={row.partId}>
                    <td><strong>{row.description}</strong><span>{row.partNumber} · {row.category} · per {row.unit}</span></td>
                    <td><div className={styles.chips}>{row.plantPrices.map((price) => (
                      <span key={price.plantId} className={`${styles.chip} ${price.price === row.lowestPrice ? styles.cheapest : ""} ${price.price === row.highestPrice ? styles.costliest : ""}`}>
                        {price.plant.replace(" Plant", "")} <strong>{inr(price.price, false)}</strong>
                      </span>
                    ))}</div></td>
                    <td>{inr(row.lowestPrice, false)}<span>{row.plantPrices[0]?.plant}</span></td>
                    <td>{inr(row.benchmarkPrice, false)}</td>
                    <td>{inr(row.highestPrice, false)}<span>{row.plantPrices[row.plantPrices.length - 1]?.plant}</span></td>
                    <td><span className={row.dispersionPercent > 12 ? "pill" : "pill grey"}>{pct(row.dispersionPercent)}</span></td>
                    <td>{numberIN(row.annualQuantity)}</td>
                    <td><strong>{inr(row.excessSpend)}</strong></td>
                    <td>{row.action.replace("benchmark", "fair target")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <p className="note">Fair target price is the middle plant price. Extra money spent is a review opportunity in synthetic data, not guaranteed savings.</p>
      </section>
    </>
  );
}
