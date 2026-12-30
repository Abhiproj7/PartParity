"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ACTION_STATUSES,
  OWNER_OPTIONS,
  actionsToCsv,
  defaultActionState,
  evidencePackJson,
  evidencePackText,
  normalizeActionStates,
  pipelineSummary,
  selectedNextSteps,
  scenarioValue,
  supplierBrief,
  type ActionState,
  type ActionStatus,
  type ParityAction,
} from "@/lib/actions";
import { inr, numberIN } from "@/lib/format";

const STORAGE_KEY = "partparity-action-state-v1";
const MODULES = ["All", "Commodity Parity", "Plant Parity", "Supplier Parity"];
const PRIORITIES = ["All", "High", "Medium", "Low"];

function download(filename: string, content: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

export default function ActionCenter({
  actions,
  initialModule,
  initialActionId,
}: {
  actions: ParityAction[];
  initialModule?: string;
  initialActionId?: string;
}) {
  const [states, setStates] = useState<Record<string, ActionState>>({});
  const [loaded, setLoaded] = useState(false);
  const [moduleFilter, setModuleFilter] = useState(
    initialModule && MODULES.includes(initialModule) ? initialModule : "All",
  );
  const [statusFilter, setStatusFilter] = useState("All");
  const [priorityFilter, setPriorityFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(
    initialActionId && actions.some((a) => a.id === initialActionId)
      ? initialActionId
      : actions[0]?.id,
  );
  const [message, setMessage] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) setStates(normalizeActionStates(actions, JSON.parse(raw)));
    } catch {
      setStates({});
    }
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (loaded) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(states));
  }, [states, loaded]);

  const stateFor = (action: ParityAction): ActionState =>
    states[action.id] || defaultActionState(action);

  const update = (action: ParityAction, patch: Partial<ActionState>) => {
    setStates((prev) => ({
      ...prev,
      [action.id]: { ...(prev[action.id] || defaultActionState(action)), ...patch },
    }));
  };

  const filtered = useMemo(
    () =>
      actions.filter((action) => {
        const state = states[action.id] || defaultActionState(action);
        if (moduleFilter !== "All" && action.module !== moduleFilter) return false;
        if (statusFilter !== "All" && state.status !== statusFilter) return false;
        if (priorityFilter !== "All" && action.priority !== priorityFilter) return false;
        if (search) {
          const haystack =
            `${action.id} ${action.title} ${action.counterparty} ${action.partNumber}`.toLowerCase();
          if (!haystack.includes(search.toLowerCase())) return false;
        }
        return true;
      }),
    [actions, states, moduleFilter, statusFilter, priorityFilter, search],
  );

  const selected = actions.find((a) => a.id === selectedId) || filtered[0] || actions[0];
  const selectedState = selected ? stateFor(selected) : null;
  const pipeline = pipelineSummary(actions, states);
  const brief = selected && selectedState ? supplierBrief(selected, selectedState) : "";

  const copyBrief = async () => {
    try {
      await navigator.clipboard.writeText(brief);
      setMessage("Supplier discussion brief copied. It is a draft, review before sending.");
    } catch {
      setMessage("Copy was blocked by the browser. Use the download brief button instead.");
    }
  };

  const resetDemo = () => {
    setStates({});
    window.localStorage.removeItem(STORAGE_KEY);
    setMessage("Demo workflow reset. All actions are back to New, with all next steps selected.");
  };

  if (!selected || !selectedState) return <p>No actions available.</p>;

  const scenario = scenarioValue(
    selected.opportunity,
    selectedState.recoveryPercent,
    selectedState.coveragePercent,
  );

  return (
    <>
      <section className="grid grid-4" aria-label="Action pipeline summary">
        <article className="card">
          <div className="stat-label">Identified</div>
          <div className="stat-value">{inr(pipeline.identifiedValue)}</div>
          <div className="stat-note">{numberIN(pipeline.identifiedCount)} open actions. Gross synthetic opportunity.</div>
        </article>
        <article className="card">
          <div className="stat-label">In progress</div>
          <div className="stat-value">{inr(pipeline.inProgressValue)}</div>
          <div className="stat-note">{numberIN(pipeline.inProgressCount)} actions validating or in negotiation or RFQ.</div>
        </article>
        <article className="card">
          <div className="stat-label">Agreed expected value</div>
          <div className="stat-value">{inr(pipeline.agreedValue)}</div>
          <div className="stat-note">{numberIN(pipeline.agreedCount)} actions agreed or realised, at expected recovery.</div>
        </article>
        <article className="card">
          <div className="stat-label">Realised recorded</div>
          <div className="stat-value orange">{inr(pipeline.realisedValue)}</div>
          <div className="stat-note">
            {numberIN(pipeline.realisedCount)} realised, {numberIN(pipeline.rejectedCount)} rejected
            ({inr(pipeline.rejectedValue)} removed).
          </div>
        </article>
      </section>

      <section className="section card" aria-label="Savings ledger">
        <div className="eyebrow">[Savings ledger]</div>
        <h2>From identified to realised, without double counting</h2>
        <div className="ledger">
          <div><span>Identified</span><strong>{inr(pipeline.identifiedValue)}</strong></div>
          <div><span>Validated</span><strong>{inr(pipeline.validatedValue)}</strong></div>
          <div><span>Agreed expected</span><strong>{inr(pipeline.agreedValue)}</strong></div>
          <div><span>Realised recorded</span><strong>{inr(pipeline.realisedValue)}</strong></div>
        </div>
        <p className="note">
          Finance validation note: an amount moves to realised only when the price change, credit,
          or cost reduction is seen in purchase orders, invoices, or chargeback recovery. Module
          opportunities can overlap on the same part, so check overlap before adding values.
          Identified opportunity is not guaranteed savings.
        </p>
      </section>

      <section className="section">
        <div className="filterbar">
          <label>Module
            <select value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
              {MODULES.map((m) => <option key={m}>{m}</option>)}
            </select>
          </label>
          <label>Status
            <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option>All</option>
              {ACTION_STATUSES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </label>
          <label>Priority
            <select value={priorityFilter} onChange={(e) => setPriorityFilter(e.target.value)}>
              {PRIORITIES.map((p) => <option key={p}>{p}</option>)}
            </select>
          </label>
          <label>Search
            <input value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Part, supplier, action ID" />
          </label>
          <button type="button"
            onClick={() => download("partparity-action-plan.csv", actionsToCsv(filtered, states), "text/csv")}>
            Export filtered action plan CSV
          </button>
          <button type="button" className="ghost-button" onClick={resetDemo}>Reset demo</button>
        </div>
        {message ? <p className="note status-message" role="status">{message}</p> : null}
        <p className="stat-note">
          Showing {numberIN(filtered.length)} of {numberIN(actions.length)} actions, ranked by
          priority score. Workflow changes save in this browser only (demo persistence, no database yet).
        </p>

        <div className="action-layout">
          <div className="action-list" role="listbox" aria-label="Actions">
            {filtered.map((action, index) => {
              const state = stateFor(action);
              return (
                <button key={action.id} type="button" role="option"
                  aria-selected={action.id === selected.id}
                  className={action.id === selected.id ? "action-row selected" : "action-row"}
                  style={{ animationDelay: `${Math.min(index, 12) * 35}ms` }}
                  onClick={() => setSelectedId(action.id)}>
                  <span className="action-row-top">
                    <strong>{action.id}</strong>
                    <span className={action.priority === "High" ? "pill" : "pill grey"}>
                      {action.priority} priority
                    </span>
                    <span className="pill grey">{state.status}</span>
                  </span>
                  <span className="action-row-title">{action.title}</span>
                  <span className="action-row-meta">
                    {action.module} · {action.actionType} · Owner: {state.owner}
                  </span>
                  <span className="action-row-value">{inr(action.opportunity)} identified</span>
                </button>
              );
            })}
            {filtered.length === 0 ? <p className="note">No actions match these filters.</p> : null}
          </div>

          <article key={selected.id} className="card action-detail" aria-label="Selected action detail">
            <div className="eyebrow">[{selected.id} · {selected.module}]</div>
            <h2>{selected.title}</h2>
            <p>{selected.evidence}</p>
            <div className="detail-grid">
              <div><span>Identified opportunity</span><strong>{inr(selected.opportunity)}</strong></div>
              <div><span>Priority score</span><strong>{selected.priorityScore} of 100 ({selected.priority})</strong></div>
              <div><span>Confidence</span><strong>{selected.confidence}</strong></div>
              <div><span>Effort / feasibility</span><strong>{selected.effort} / {selected.feasibility}</strong></div>
              <div><span>Recommended action</span><strong>{selected.actionType}</strong></div>
              <div><span>Savings stage</span><strong>{selected.savingsStage} to {selectedState.status}</strong></div>
              <div><span>Counterparty</span><strong>{selected.counterparty}</strong></div>
              <div><span>Part number</span><strong>{selected.partNumber}</strong></div>
            </div>
            <p><strong>Target outcome:</strong> {selected.targetOutcome}</p>
            <p className="stat-note">Suggested timing: {selected.dueWindow}. Owner role: {selected.ownerRole}.</p>

            <h3>Work this action</h3>
            <div className="form-grid">
              <label>Status
                <select value={selectedState.status}
                  onChange={(e) => update(selected, { status: e.target.value as ActionStatus })}>
                  {ACTION_STATUSES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </label>
              <label>Owner
                <select value={selectedState.owner}
                  onChange={(e) => update(selected, { owner: e.target.value })}>
                  {OWNER_OPTIONS.map((o) => <option key={o}>{o}</option>)}
                </select>
              </label>
              <label>Due date
                <input type="date" value={selectedState.dueDate}
                  onChange={(e) => update(selected, { dueDate: e.target.value })} />
              </label>
              <label>Realised amount (Rs)
                <input type="number" min="0" value={selectedState.realisedAmount}
                  onChange={(e) => update(selected, { realisedAmount: Number(e.target.value) || 0 })} />
              </label>
            </div>
            <label className="notes-label">Notes
              <textarea rows={3} value={selectedState.notes}
                placeholder="Supplier response, finance comment, blocker, next meeting date"
                onChange={(e) => update(selected, { notes: e.target.value })} />
            </label>

            <h3>Next steps to include</h3>
            <p className="stat-note">
              Only ticked steps will appear in the downloaded supplier brief, evidence pack,
              and CSV. Untick steps you do not want included. {selectedNextSteps(selected, selectedState).length} of {selected.nextSteps.length} steps selected.
            </p>
            <div className="button-row">
              <button type="button" className="button"
                onClick={() => update(selected, { checkedSteps: selected.nextSteps.map((_, i) => i) })}>
                Select all steps
              </button>
              <button type="button" className="button ghost-button"
                onClick={() => update(selected, { checkedSteps: [] })}>
                Clear selected steps
              </button>
            </div>
            <ol className="checklist">
              {selected.nextSteps.map((step, i) => (
                <li key={step}>
                  <label>
                    <input type="checkbox" checked={selectedState.checkedSteps.includes(i)}
                      onChange={(e) => {
                        const checked = e.target.checked
                          ? [...selectedState.checkedSteps, i]
                          : selectedState.checkedSteps.filter((x) => x !== i);
                        update(selected, { checkedSteps: checked });
                      }} />
                    {step}
                  </label>
                </li>
              ))}
            </ol>

            <h3>Scenario simulator</h3>
            <p className="stat-note">
              Transparent formula: potential value = identified opportunity x expected recovery %
              x volume or adoption covered %. For Supplier Parity, coverage means share of volume
              shifted or corrected. This is a scenario, not a forecast.
            </p>
            <div className="form-grid">
              <label>Expected recovery {selectedState.recoveryPercent}%
                <input type="range" min="0" max="100" value={selectedState.recoveryPercent}
                  onChange={(e) => update(selected, { recoveryPercent: Number(e.target.value) })} />
              </label>
              <label>Volume or adoption covered {selectedState.coveragePercent}%
                <input type="range" min="0" max="100" value={selectedState.coveragePercent}
                  onChange={(e) => update(selected, { coveragePercent: Number(e.target.value) })} />
              </label>
            </div>
            <p className="scenario-result">
              Potential value {inr(scenario)} from {inr(selected.opportunity)} identified
              ({selectedState.recoveryPercent}% recovery, {selectedState.coveragePercent}% covered).
            </p>

            <h3>Evidence pack contents</h3>
            <ul>
              {selected.evidencePack.map((item) => <li key={item}>{item}</li>)}
            </ul>

            <h3>Direct outputs</h3>
            <p className="stat-note">
              Drafts for demo use. Downloads use the selected action, current owner and due date,
              and only the ticked next steps. PartParity does not email suppliers or write to any ERP in this POC.
            </p>
            <div className="button-row">
              <button type="button" className="button orange-button"
                onClick={() => download(`${selected.id}-evidence-pack.txt`, evidencePackText(selected, selectedState), "text/plain")}>
                Download evidence pack
              </button>
              <button type="button" className="button"
                onClick={() => download(`${selected.id}-evidence-pack.json`, evidencePackJson(selected, selectedState), "application/json")}>
                Evidence JSON
              </button>
              <button type="button" className="button" onClick={copyBrief}>Copy supplier brief</button>
              <button type="button" className="button"
                onClick={() => download(`${selected.id}-supplier-brief.txt`, brief, "text/plain")}>
                Download supplier brief
              </button>
            </div>
            <details className="brief-preview">
              <summary>Preview supplier discussion brief</summary>
              <pre>{brief}</pre>
            </details>
          </article>
        </div>
      </section>
    </>
  );
}
