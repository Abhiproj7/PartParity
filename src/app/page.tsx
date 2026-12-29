import Link from "next/link";
import { dashboardSummary } from "@/lib/analytics";
import { inr, numberIN, pct } from "@/lib/format";
import { BarList, Eyebrow, ModuleCard, StatCard } from "@/components/ui";

export default function DashboardPage() {
  const s = dashboardSummary();
  const opportunityRate = s.spendLast12 ? (s.totalOpportunity / s.spendLast12) * 100 : 0;
  return (
    <>
      <section className="hero">
        <div>
          <span className="badge">Synthetic POC showcase</span>
          <h1>Right price. Every plant. <em>Every supplier.</em></h1>
          <p>
            PartParity checks whether automotive manufacturers are paying a fair price for every part.
            It compares commodity movement, plant buying prices, and true supplier cost in one clear dashboard.
          </p>
          <p><Link className="button orange-button" href="/findings">View top findings</Link></p>
        </div>
        <div className="hero-panel">
          <span>Gross identified opportunity in synthetic data</span>
          <strong>{inr(s.totalOpportunity)}</strong>
          <span>{pct(opportunityRate)} of last 12 months synthetic buying value. This is an identified opportunity, not guaranteed savings.</span>
        </div>
      </section>

      <section className="grid grid-4">
        <StatCard label="Synthetic spend reviewed" value={inr(s.spendLast12)} note="Purchase order value for Jan to Dec 2025." />
        <StatCard label="Commodity flags" value={numberIN(s.commodityFlagged)} note="Direct parts priced more than 3% above commodity fair price." />
        <StatCard label="Plant price flags" value={numberIN(s.plantFlagged)} note="MRO items with more than 12% price dispersion across plants." />
        <StatCard label="Supplier rank reversals" value={numberIN(s.supplierReversals)} note="Supplier options that look cheaper on quote than on true cost." />
      </section>

      <section className="section">
        <div className="section-head">
          <div><Eyebrow>Three parity checks</Eyebrow><h2>Where the money may be leaking</h2></div>
        </div>
        <div className="grid grid-3">
          <ModuleCard number="001" title="Commodity Parity" href="/commodity" value={inr(s.commodityOpportunity)}
            text="Steel, aluminium, resin, and copper prices moved. Did supplier part prices move fairly in both directions?" />
          <ModuleCard number="002" title="Plant Parity" href="/plant" value={inr(s.plantOpportunity)}
            text="The same MRO item should not cost very different amounts in different plants without a clear reason." />
          <ModuleCard number="003" title="Supplier Parity" href="/supplier" value={inr(s.supplierOpportunity)}
            text="The cheapest quote can become expensive after defects, rework, premium freight, warranty, and weak recovery." />
        </div>
      </section>

      <section className="section grid grid-2">
        <article className="card">
          <Eyebrow>Opportunity mix</Eyebrow>
          <h2>Value by module</h2>
          <BarList items={[
            { label: "Commodity Parity", sub: "Fair raw material pass through", value: s.commodityOpportunity, display: inr(s.commodityOpportunity) },
            { label: "Plant Parity", sub: "Cross plant benchmark gap", value: s.plantOpportunity, display: inr(s.plantOpportunity) },
            { label: "Supplier Parity", sub: "True cost gap to best option", value: s.supplierOpportunity, display: inr(s.supplierOpportunity) },
          ]} />
          <p className="note">Module values are gross identified opportunities. Some overlap is possible, so finance validation is needed before calling any amount savings.</p>
        </article>
        <article className="card dark">
          <Eyebrow>Demo story</Eyebrow>
          <h2>Start with the answer, then show proof</h2>
          <p>Open with total opportunity. Then show one commodity example, one plant example, and one supplier rank reversal. Close with the findings list and next actions.</p>
          <p><Link className="button orange-button" href="/methodology">See methodology</Link></p>
        </article>
      </section>

      <section className="section">
        <div className="section-head">
          <div><Eyebrow>Top findings</Eyebrow><h2>First actions to discuss</h2></div>
          <Link className="button" href="/findings">All findings</Link>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Module</th><th>Finding</th><th>Evidence</th><th>Opportunity</th></tr></thead>
            <tbody>
              {s.findings.slice(0, 6).map((finding) => (
                <tr key={finding.id}>
                  <td><span className="pill">{finding.module}</span></td>
                  <td><strong>{finding.title}</strong><span>{finding.action}</span></td>
                  <td>{finding.evidence}</td>
                  <td><strong>{inr(finding.opportunity)}</strong><span>{finding.confidence} confidence</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
