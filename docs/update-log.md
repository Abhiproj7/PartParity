# PartParity Update Log

## 2026-12-29

- Manoj approved starting the PartParity POC build.
- Confirmed whole synthetic data for showcase.
- Confirmed professional dashboard for internal team and possible client use.
- Confirmed no Docker right now. Dashboard runs directly with Node and npm.
- Built single Next.js TypeScript POC app with Ascentt theme.
- Added deterministic synthetic data generator with fixed seed.
- Generated plants, suppliers, parts, part materials, commodity indices, purchase orders, invoices, quality events, freight events, and chargebacks.
- Added Commodity Parity, Plant Parity, and Supplier Parity analytics engines.
- Added dashboard, module pages, findings, data, and methodology pages.
- Added data dictionary with tables, columns, datatypes, row counts, examples, relationships, generation logic, and formulas.
- Added demo script, run guide, architecture doc, and share docs folder.
- Added data verification and analytics tests.

## 2026-12-29 v2 actionable workflow

- Manoj feedback: dashboard runs well, but Data and Methodology should not be POC dashboard pages, and the product felt informative rather than directly actionable.
- Removed Data and Methodology dashboard pages and navigation. Content kept in docs/data-dictionary.md and new docs/methodology.md.
- Replaced Findings page with Action Center at /actions.
- Researched actionability patterns (closed loop savings tracking, sourcing pipeline, structured workflows, SCAR and chargeback evidence). See docs/actionability-research.md.
- Every finding is now an action with stable ID, priority score, effort, feasibility, action type, owner role, due window, target outcome, next steps checklist, evidence pack contents, and savings stage.
- Interactive workflow with browser localStorage persistence: status stages, owner assignment, due date, notes, checklist, expected recovery, coverage, realised amount, filters, and search.
- Direct outputs: evidence pack download (text and JSON), supplier discussion brief copy and download, action plan CSV export. Drafts only, no supplier email or ERP write back.
- Module playbooks for Commodity price correction, Plant benchmark and RFQ, and Supplier SCAR, chargeback, and allocation review.
- Scenario simulator and savings ledger (identified, validated, agreed expected, realised recorded) with finance validation and double counting guardrails.
- Home dashboard shows action pipeline and top actions. Module pages link into Action Center with module preselected.
- Added action workflow tests.

## 2026-12-30 action output accuracy fix

- Manoj tested Action Center and found the supplier brief included all next steps even when some checklist steps were unticked.
- Clarified checklist semantics as Next steps to include. Only ticked steps now appear in supplier brief copy, download, and preview, evidence pack text and JSON, and action plan CSV.
- New and reset actions select all next steps by default. Existing saved partial selections are preserved.
- Supplier brief now uses selected steps renumbered, Indian number formatting, part number, action reference, owner, and requested response date when a due date is set. Internal notes, status, realised amount, and scenario assumptions stay out of the supplier brief.
- Evidence JSON explicitly separates selectedNextSteps and excludedNextSteps. CSV adds selected next steps count and list, with escaping for commas, quotes, and newlines.
- Added output accuracy tests for partial selection, no selection, evidence outputs, CSV filtering and escaping, defaults, and saved state preservation.

## 2026-12-30 UI motion polish

- Subtle Ascentt themed motion across the dashboard: staggered page entrance, card hover lift with orange top accent, button hover and press transitions, animated navigation underline with active page state, and visible keyboard focus rings.
- Hero has a slow diagonal line and warm gradient drift with an animated orange base line. Opportunity bars fill in sequence and the commodity chart line draws in.
- Action Center rows ease in, lift on hover, and show a clearer selected state. The detail panel fades and slides when a different action is selected. Status messages, brief preview, checklist rows, ledger tiles, and form fields have soft transitions.
- Sticky header is now fully solid white with a soft shadow and orange accent line, so page content no longer shows faintly behind it while scrolling.
- Added data-scroll-behavior smooth to the root html element to resolve the Next.js smooth scroll warning.
- All animation respects prefers-reduced-motion: entrance, drift, lift, and smooth scrolling are disabled for users who request reduced motion.
- Small responsive and density polish for tablet and phone widths, including two column ledger on tablet and a capped scrollable action list on smaller screens.
- No analytics, formulas, outputs, data, or dashboard pages changed. Data and Methodology remain docs only.

## 2026-12-30 plantwise filters and plain labels

- Added Plant filter with All plants and each synthetic plant, working together with category filter through URL parameters.
- Added plantwise distribution cards showing MRO spend, extra money spent above fair target, share of extra spend, items bought, items above fair target, and average extra percent.
- Single plant view shows selected plant price, fair target price, cheapest and costliest plant prices, gap versus fair target, quantity, extra money spent, and plain status.
- All plants view shows plant price chips for each item, with cheapest and costliest highlighted.
- Renamed jargon labels to plain language: cheapest plant price, fair target price, costliest plant price, price gap, quantity bought in a year, and extra money spent.
- Added hover and keyboard focus info tips plus a plain language glossary strip on Plant page. Commodity and Supplier table headers also use simpler labels with info tips.
- Added analytics tests for plant distribution totals, selected plant filtering, gap, extra spend, and status.
- Clean POC document is shared with a clear filename, PartParity-POC-Document-Share-Ready.pdf, with no reusable theme prompt appendix. Older 7 page downloads should be replaced.

## 2026-12-30 tooltip, table, and chart polish

- Fixed overlapping header tooltips: only one info tip can show at a time across Plant, Commodity, and Supplier, even when one icon has focus and another is hovered. Tips wrap inside a viewport clamped box, close on Escape, blur, mouse leave, or outside tap.
- Fixed Plant table layout: wide sticky item column, normal row height, price and plant name on separate lines, and no clipped Extra money spent header. Same table layout applied to Commodity and Supplier.
- Rebuilt Commodity chart from actual synthetic monthly index data, 24 points per family, Jan 2024 to Dec 2025: fine lines, y axis values, dashed base 100 line, quarterly month labels, peak markers, end labels, hover crosshair with exact values, month slider, legend toggles, and peak/latest summary cards.
- Added commodity chart mapping tests for 24 points, base 100, latest values, peak values, month labels, axis ticks, and end label spacing.

## 2026-12-30 tooltip scroll anchor fix

- Fixed info tips detaching from their icon while scrolling. Root cause: tips were fixed positioned inside page sections that keep an entrance animation transform, so viewport coordinates were applied relative to the section instead of the screen.
- Tips now render through a portal to the page body, recompute position on page scroll, table horizontal scroll, and resize, and close when the icon scrolls under the sticky header or out of view.
- Added position tests covering scroll follow, header close, off-screen close, clamping, and flip above.

## Next update candidates

- CSV and Excel upload with validation.
- Database backed action workflow with approvals and notifications (replacing localStorage).
- User roles and audit logs.
- PostgreSQL and file storage.
- Docker and deployment after POC approval.
