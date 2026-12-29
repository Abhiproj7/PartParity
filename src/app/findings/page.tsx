import { allFindings } from "@/lib/analytics";
import { inr, numberIN } from "@/lib/format";
import { Eyebrow, PageHead, StatCard } from "@/components/ui";

const modules = ["All", "Commodity Parity", "Plant Parity", "Supplier Parity"];

export default async function FindingsPage({ searchParams }: { searchParams: Promise<{ module?: string }> }) {
  const params = await searchParams;
  const selected = modules.includes(params.module || "") ? params.module! : "All";
  const all = allFindings();
  const rows = selected === "All" ? all : all.filter((x) => x.module === selected);
  const total = rows.reduce((sum, x) => sum + x.opportunity, 0);

  return (
    <>
      <PageHead eyebrow="Findings" title="Ranked actions," highlight="with evidence."
        text="Findings are derived from the synthetic dataset by the three parity engines. Use this page as the closing discussion list in the demo." />
      <form className="filterbar" method="get">
        <label>Module
          <select name="module" defaultValue={selected}>
            {modules.map((module) => <option key={module}>{module}</option>)}
          </select>
        </label>
        <button type="submit">Apply filter</button>
      </form>
      <section className="grid grid-3">
        <StatCard label="Findings shown" value={numberIN(rows.length)} note="Top findings per module, ranked by opportunity." />
        <StatCard label="Opportunity shown" value={inr(total)} note="Gross synthetic opportunity for this filter." />
        <StatCard label="Status model" value="New" note="Product version can track review, agreement, and closure." />
      </section>
      <section className="section">
        <div className="section-head"><div><Eyebrow>Action list</Eyebrow><h2>What to discuss first</h2></div></div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>ID</th><th>Module</th><th>Finding and evidence</th><th>Recommended action</th><th>Confidence</th><th>Opportunity</th></tr></thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  <td><strong>{row.id}</strong></td>
                  <td><span className="pill">{row.module}</span></td>
                  <td><strong>{row.title}</strong><span>{row.evidence}</span></td>
                  <td>{row.action}</td>
                  <td>{row.confidence}</td>
                  <td><strong>{inr(row.opportunity)}</strong></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="note">Opportunity means a gap worth validating with procurement, quality, plant, and finance teams. It is not a savings guarantee.</p>
      </section>
    </>
  );
}
