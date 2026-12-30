# PartParity Demo Script

Last updated: 2026-12-30
Audience: internal team first, client showcase if needed.
Data note: say clearly at the start that the POC uses synthetic data.

## Opening line

PartParity checks one simple question: are we paying the right price for every part, in every plant, from every supplier?

## Flow

### 1. Dashboard

Show total identified opportunity, synthetic spend reviewed, the three module cards, and the action pipeline with top actions.

Say: This is not another spend cube. It focuses on three leaks that plant, procurement, quality, and finance teams can act on, and every leak already has an owner and a next step.

### 2. Commodity Parity

Open Commodity page. Show index chart first.

Say: Commodity prices rose and then softened. The question is whether supplier part prices moved fairly in both directions.

Pick the top part to review. Explain fair price, price paid now, extra versus fair price, quantity bought in a year, and money to review. Then click the next action panel to show the price correction action.

### 3. Plant Parity

Open Plant page with All plants selected. Show the plantwise distribution cards first, then pick one plant from the Plant filter.

Say: The same MRO item is bought across plants. Fair target price is the middle plant price, so the comparison is fair and not based on one lucky low price.

Explain cheapest plant price, fair target price, costliest plant price, price gap, and extra money spent. Hover or focus the small i icons if anyone asks what a term means. In single plant view, show that plant price, gap versus fair target, quantity, extra money spent, and status.

### 4. Supplier Parity

Open Supplier page in rank reversal view.

Say: The cheapest quote can become expensive after defects, rework, sorting, warranty, premium freight, and weak chargeback recovery.

Pick one rank reversal. Explain quoted price, added cost, recovered amount, true cost, and rank change.

### 5. Action Center

Open Action Center. This is the main closing act.

Say: Knowing the leak is step one. Here is what the team does directly on the platform.

Demo moves, in order:
1. Filter to one module and open the top action. Show evidence, priority, owner, due window, and target outcome.
2. Move status from New to Validating, assign an owner, set a due date. In Next steps to include, untick any step you do not want in the output. All steps are selected by default, and only ticked steps appear in the brief, evidence pack, and CSV.
3. Use the scenario simulator: change expected recovery and coverage, show potential value versus identified opportunity.
4. Preview, copy, or download the supplier discussion brief and confirm it contains only the ticked steps, renumbered. Download the evidence pack for the internal record with notes and workflow values. Say clearly these are drafts for review, nothing is emailed automatically, and internal notes do not appear in the supplier brief.
5. Export the filtered action plan CSV. It includes current status, owner, due date, selected next steps count, and selected next steps for each filtered action.
6. Show the savings ledger: identified, validated, agreed expected, realised recorded. Explain finance validation and double counting guardrail.

### 6. Data and methodology questions

Data and Methodology are not dashboard pages. If the team asks what data is needed, refer to the data dictionary doc. If finance asks how numbers are calculated, refer to the methodology doc.

Say: Formulas are open to challenge and documented. Client data would need validation and finance sign off before any amount is called savings.

## Closing ask

Approve the POC direction, then decide the next step: client data pilot, upload flow, or deeper module build.

## Presentation polish note

Pages, cards, bars, and the Action Center detail panel move with short, subtle transitions, and the top navigation underlines the current page. The header stays solid while scrolling. If the presenter machine has reduced motion enabled, these animations switch off automatically and the demo still works the same.

## Guardrails for presenter

- Do not call synthetic opportunity as guaranteed savings.
- Do not imply real client or supplier data is shown.
- Do not promise ERP integration or automatic supplier email in the current POC. Briefs and evidence packs are drafts.
- Workflow state saves in the browser only. Use Reset demo in the Action Center to start clean.
- Keep language simple. Use examples before formulas.

## Tooltip, table, and chart polish note

Only one header info tip shows at a time, and it stays anchored to its icon while scrolling or closes when the icon scrolls under the header. Hovering a neighbouring i icon replaces the previous tip, and Escape closes it. Plant, Commodity, and Supplier tables keep a wide sticky item column, with plant or category details on a separate muted line under the amount. On Commodity, hover the monthly index chart or use the Month slider to read exact Steel, Aluminium, Resin, and Copper values. Legend buttons show or hide a line. The chart uses synthetic monthly data, Jan 2024 = 100, not live market data.
