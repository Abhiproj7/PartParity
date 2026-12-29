# PartParity Actionability Research

Last updated: 2026-12-29
Question from Manoj: the dashboard shows where money is leaking, but what can the user do directly on the platform?

## Conclusion

Spend analytics tools that only report leakage do not create savings. The pattern in mature products is a closed loop:

```text
Finding -> owner -> evidence pack -> supplier or plant action -> agreement -> realised value tracking
```

PartParity v2 therefore turns every finding into an action in an Action Center, with a playbook per module, direct outputs (evidence pack, supplier brief, action plan CSV), a scenario simulator, and a savings ledger from identified to realised.

## What the research says

### 1. Closed loop and savings tracking

Zycus describes procurement analytics with a closed loop feedback model and savings and value analytics that compare projected savings with realised savings, so teams can see whether identified value actually landed.

Source: https://www.zycus.com/glossary/what-is-procurement-analytics

Implication for PartParity: a finding without a status, owner, and realised tracking is unfinished. The Action Center tracks New, Validating, In negotiation or RFQ, Agreed, Realised, and Rejected, and the savings ledger separates identified, validated, agreed, and realised amounts.

### 2. Opportunity pipeline with owner, stage, and baseline

Simfoni describes manufacturing sourcing as a pipeline: opportunity identification, market check, RFx, contract, and savings tracking across baseline, projected, negotiated, and realised values, with an owner and stage per initiative.

Source: https://simfoni.com/sourcing-software-for-manufacturing/sourcing-software-for-manufacturing-in-india/

Implication for PartParity: every action carries a baseline (identified opportunity), an owner role and named owner, a due window, a priority score, and an expected recovery assumption, so the pipeline can be managed like a sourcing funnel.

### 3. From passive dashboards to structured workflows

Simfoni also argues that cost reduction needs a move from passive dashboards to structured workflows: prioritise by savings and feasibility, execute through RFQ, renegotiation, or policy change, then track realised versus identified value.

Source: https://simfoni.com/spend-analysis-insights/how-to-use-spend-analytics-for-cost-reduction/?hss_channel=lcp-7575752&llm_view=1

Implication for PartParity: priority combines opportunity size, confidence, and feasibility. Each module has a fixed playbook so the next step is never blank: price correction for Commodity, benchmark rate and RFQ for Plant, SCAR and allocation review for Supplier.

### 4. Supplier chargebacks and corrective action need evidence

Supplier chargeback practice ties recovery to documented nonconformance costs such as sorting, rework, scrap, premium freight, and line stoppage, with a corrective action owner and effectiveness verification. Supplier quality agreements formalise this through SCAR or 8D style processes.

Sources:
- https://theoperationsjournal.com/articles/supplier-chargebacks-quality-claim-costs/
- https://www.TTM.com/sites/default/files/documents/TTM_Supplier_Quality_Agreement.pdf

Implication for PartParity: Supplier Parity actions generate an evidence pack (true cost comparison, quality costs, freight events, chargebacks claimed versus recovered) and a draft supplier brief that asks for root cause, corrective action, and chargeback review. Verification of quality and freight improvement is an explicit checklist step.

## Caution on vendor claims

The sources above are vendor and practitioner material. Any savings percentages in vendor marketing are not validated benchmarks and are not quoted in PartParity material. PartParity numbers in the POC are synthetic identified opportunities, not guaranteed savings.

## How v2 implements this

- Action Center replaces the old Findings page. Data and Methodology are docs only, not dashboard pages.
- Every action has a stable ID, module, evidence, opportunity, confidence, priority score, effort, feasibility, action type, owner role, due window, target outcome, next steps to include, evidence pack contents, and savings stage.
- Users can change status, assign owner, set due date, add notes, select which next steps to include in outputs, set expected recovery and coverage, and record realised amount. State persists in browser localStorage for the demo.
- Direct outputs: evidence pack download (text and JSON), supplier discussion brief (copy or download), and action plan CSV export. These are drafts. The POC does not email suppliers or write to any ERP.
- Scenario simulator: potential value = identified opportunity x expected recovery % x volume or adoption covered %.
- Savings ledger: identified, validated, agreed expected, and realised recorded, with a finance validation note and double counting guardrail.
- Home dashboard shows the action pipeline and top actions with owner, status, and next step. Module pages link into the Action Center with the module preselected.

## Limits of the POC workflow

- Persistence is browser localStorage only. No database, login, roles, or audit log yet.
- No real supplier email, e-signature, RFQ portal, or ERP write back.
- Realised amounts are typed in by the user in the demo. A product version should verify them from PO, invoice, credit note, and chargeback data.
- Next product step after approval: database backed workflow, approvals, notifications, and finance sign off flow.
