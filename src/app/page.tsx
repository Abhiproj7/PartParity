import Link from "next/link";
import { dashboardSummary } from "@/lib/analytics";
import { buildActions, defaultActionState, pipelineSummary } from "@/lib/actions";
import { inr, numberIN, pct } from "@/lib/format";
import { BarList, Eyebrow, ModuleCard, StatCard } from "@/components/ui";

export default function DashboardPage() {
  const s = dashboardSummary();
  const actions = buildActions();
  const pipeline = pipelineSummary(actions, {});
  const opportunityRate = s.spendLast12 ? (s.totalOpportunity / s.spendLast12) * 100 : 0;
  return (
    <>
      <section className="hero">
        <div>
          <span className="badge">Synthetic POC showcase</span>
          <h1>Right price. Every plant. <em>Every supplier.</em></h1>
          <p>
            PartParity checks whether automotive manufacturers are paying a fair price for every part.
            It compares commodity movement, plant buying prices, and true supplier cost, then turns every leak into an owned action with evidence and a next step.
          </p>
          <p><Link className="button orange-button" href="/actions">Open Action Center</Link></p>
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
          <Eyebrow>From insight to action</Eyebrow>
          <h2>Knowing the leak is step one</h2>
          <p>Each finding becomes an action with an owner, due window, evidence pack, supplier brief, and savings stage. Move it from identified to agreed to realised in the Action Center.</p>
          <p><Link className="button orange-button" href="/actions">Work the actions</Link></p>
        </article>
      </section>

      <section className="section">
        <div className="section-head">
          <div><Eyebrow>Action pipeline</Eyebrow><h2>Top actions to start now</h2></div>
          <Link className="button" href="/actions">All actions</Link>
        </div>
        <p className="note">
          Pipeline today: {inr(pipeline.identifiedValue)} identified across {numberIN(pipeline.identifiedCount)} actions,
          {" "}{inr(pipeline.inProgressValue)} in progress, {inr(pipeline.agreedValue)} agreed expected value,
          {" "}{inr(pipeline.realisedValue)} realised recorded. Open the Action Center to assign owners and move stages.
        </p>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Action</th><th>Owner and status</th><th>Next step</th><th>Opportunity</th><th></th></tr></thead>
            <tbody>
              {actions.slice(0, 6).map((action) => {
                const state = defaultActionState(action);
                return (
                  <tr key={action.id}>
                    <td><span className="pill">{action.module}</span><strong>{action.title}</strong><span>{action.id} · {action.priority} priority · {action.actionType}</span></td>
                    <td><strong>{state.owner}</strong><span>{state.status} · {action.dueWindow}</span></td>
                    <td>{action.nextSteps[0]}</td>
                    <td><strong>{inr(action.opportunity)}</strong><span>{action.confidence} confidence</span></td>
                    <td><Link className="button orange-button" href={`/actions?module=${encodeURIComponent(action.module)}&action=${action.id}`}>Act</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </>
  );
}
