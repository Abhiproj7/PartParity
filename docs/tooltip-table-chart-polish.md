# Tooltip, Table, and Chart Polish

Date: 2026-12-30

## What changed

- Header info tips now use one shared active state. Only one tooltip can show at a time on Plant, Commodity, and Supplier, even when one icon has keyboard focus and a neighbouring icon is hovered. Tips are fixed position, clamped inside the viewport, wrap fully, and close on Escape, blur, mouse leave, or outside tap.
- Plant, Commodity, and Supplier tables use a wide sticky item column, normal row height, amount and sub label on separate lines, and a clear horizontal scroll area so right hand headers are not clipped.
- Commodity chart now plots the actual synthetic monthly index rows: 24 points each for Steel, Aluminium, Resin, and Copper, Jan 2024 to Dec 2025, Jan 2024 = 100. It has fine lines, y axis values, a dashed base 100 line, quarterly month labels, peak markers, end labels, hover crosshair with exact values, a keyboard friendly month slider, legend toggles, and peak and latest summary cards. It is synthetic POC data, not live market data.
- Added commodity chart tests for point count, base value, latest values, peak values, month labels, axis ticks, and end label spacing.

## Demo note

Hover the Cheapest plant price and Costliest plant price info icons one after the other: only the latest tip should show. On Commodity, hover across the chart or move the Month slider to read exact monthly values, and click a legend item to hide or show that line.
