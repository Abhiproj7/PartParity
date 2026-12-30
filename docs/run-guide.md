# PartParity Run Guide

Last updated: 2026-12-30

## Requirements

- Node 20 or newer
- npm
- No Docker needed for this POC

## Install and run

From the project folder:

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Stop the server with Ctrl+C in the terminal.

## Production style check

```bash
npm run verify:data
npm test
npm run typecheck
npm run build
npm run start
```

Open http://localhost:3000.

## Regenerate data

```bash
npm run generate:data
npm run generate:docs
npm run verify:data
```

This recreates synthetic CSV files, app JSON data, metadata, and the data dictionary. The seed is fixed, so output should stay the same unless generator logic changes.

## Pages to check

- /
- /commodity
- /plant
- /supplier
- /actions

Data and Methodology are docs only (docs/data-dictionary.md and docs/methodology.md), not dashboard pages. Old /data, /methodology, and /findings routes return 404.

Action Center demo state (status, owner, due date, notes, selected next steps, scenario values, realised amount) saves in browser localStorage. New and reset actions have all next steps selected. Untick steps to exclude them from the supplier brief, evidence pack, and CSV. Existing saved partial selections are preserved. Use the Reset demo button in the Action Center to clear saved state and restore defaults.

## Troubleshooting

If port 3000 is busy, run:

```bash
PORT=3100 npm run dev
```

Then open http://localhost:3100.

If dependencies look stale, remove node_modules and run npm install again. Do not commit node_modules or .next.

## Sharing docs

Shareable documents are copied to a separate folder during handoff so Manoj can zip and share them without sending the full source code.

Plant page check: open /plant for All plants distribution, then use the Plant filter to open one plant. Confirm the table changes to that plant price, fair target price, gap versus fair target, extra money spent, and status. Hover or tab to the small i icons to check plain language explanations.
