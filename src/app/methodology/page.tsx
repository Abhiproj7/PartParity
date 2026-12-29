import { Eyebrow, PageHead } from "@/components/ui";

export default function MethodologyPage() {
  return (
    <>
      <PageHead eyebrow="Methodology" title="Simple formulas." highlight="Open to challenge."
        text="PartParity should show its working. Procurement, quality, plant, and finance teams can review every assumption before any finding becomes a negotiation or savings claim." />
      <section className="grid grid-3">
        <article className="card">
          <Eyebrow>001 Commodity Parity</Eyebrow>
          <h2>Fair price</h2>
          <div className="formula">Fair price = base price x [1 - material share + material share x current index / base index]</div>
          <p>Gap is actual price minus fair price. Opportunity is positive gap multiplied by annual volume.</p>
        </article>
        <article className="card">
          <Eyebrow>002 Plant Parity</Eyebrow>
          <h2>Benchmark price</h2>
          <div className="formula">Benchmark = median plant average price. Excess = sum of positive plant gap x plant quantity.</div>
          <p>Median is used so one very low or very high plant does not control the benchmark.</p>
        </article>
        <article className="card">
          <Eyebrow>003 Supplier Parity</Eyebrow>
          <h2>True cost</h2>
          <div className="formula">True cost = quoted price + [quality cost + freight cost - recovered chargebacks] / quantity</div>
          <p>Suppliers are ranked by quoted price and again by true cost. Rank reversal is the warning signal.</p>
        </article>
      </section>
      <section className="section grid grid-2">
        <article className="card">
          <Eyebrow>Confidence</Eyebrow>
          <h2>What makes a finding stronger</h2>
          <p>Known material share, clean part matching, enough volume, linked quality and freight records, and finance agreed cost rates. Weak data should lower confidence, not hide the finding.</p>
        </article>
        <article className="card dark">
          <Eyebrow>Guardrails</Eyebrow>
          <h2>No guaranteed savings</h2>
          <p>Synthetic findings prove the product story only. Client findings need data validation, supplier context, contract review, and finance sign off before they become savings.</p>
        </article>
      </section>
      <section className="section card">
        <Eyebrow>Architecture adjustment</Eyebrow>
        <h2>No Docker for the first POC</h2>
        <p>This version is one Next.js TypeScript app. It runs with npm install and npm run dev. Analytics logic sits in clean library modules, so FastAPI, DuckDB, PostgreSQL, upload services, and Docker can be added after POC approval without rewriting the dashboard story.</p>
      </section>
    </>
  );
}
