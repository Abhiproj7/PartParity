# PartParity

Procurement cost intelligence for manufacturers.

Tagline: Right price. Every plant. Every supplier.

PartParity is a POC dashboard for automotive and manufacturing clients. It checks three buying leaks:

1. Commodity Parity: Is the part price moving fairly with raw material prices?
2. Plant Parity: Are all plants paying a similar price for the same item?
3. Supplier Parity: Which supplier is truly cheaper after quality, freight, rework, warranty, and chargebacks?

## Current POC status

- Whole synthetic dataset, clearly labelled.
- Professional Ascentt themed dashboard for internal team and client showcase, with subtle motion polish: page entrance, card and button transitions, animated navigation state, hero line motion, bar fill and chart draw animation, and Action Center row and detail transitions. Motion respects prefers-reduced-motion, and the sticky header is solid so content does not show through while scrolling.
- Action Center turns findings into owned actions with playbooks, evidence packs, supplier briefs, scenario simulator, and a savings ledger. Only ticked next steps are included in brief, evidence, and CSV outputs.
- Data and Methodology are docs only, not dashboard pages.
- No Docker in this version. Run directly with Node and npm.
- No client data, secrets, or real supplier names.
- Identified opportunity is not guaranteed savings.

## Run locally

Requirements: Node 20 or newer and npm.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Production check:

```bash
npm run verify:data
npm test
npm run typecheck
npm run build
npm run start
```

## Regenerate synthetic data and data dictionary

```bash
npm run generate:data
npm run generate:docs
npm run verify:data
```

The generator uses a fixed seed, so the dataset is repeatable.

## Project structure

```text
src/app/              Dashboard and module pages
src/components/       Shared UI components
src/lib/              Types, formatting, analytics engines, action workflow logic
src/data/             Generated synthetic JSON used by the app
scripts/              Data generation, data dictionary, verification
data/synthetic/       Generated CSV files and metadata
docs/                 Architecture, data dictionary, methodology, actionability research, demo script, run guide, update log
tests/                Analytics formula, finding, and action workflow tests
```

## Documentation

- docs/architecture.md
- docs/data-dictionary.md
- docs/methodology.md
- docs/actionability-research.md
- docs/demo-script.md
- docs/run-guide.md
- docs/update-log.md

Shareable copies are maintained in the separate PartParity share docs folder provided with the POC handoff.

## Future path after POC approval

Add CSV and Excel upload, column mapping, validation, database backed action workflow with user roles and audit logs, PostgreSQL, FastAPI analytics service if needed, DuckDB for larger analytical workloads, Docker, and deployment automation. Keep client data outside GitHub.
