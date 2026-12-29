# PartParity Methodology

Last updated: 2026-12-29
Note: methodology lives in docs only. It is not a dashboard page in the POC.

PartParity shows its working. Procurement, quality, plant, and finance teams can review every assumption before any finding becomes a negotiation or savings claim.

## 001 Commodity Parity: fair price

```text
Fair price = base price x [1 - material share + material share x current index / base index]
Gap = actual price - fair price
Opportunity = positive gap x annual volume
```

A part is flagged when the actual price is more than 3% above fair price. Confidence is higher when material share is known and large.

## 002 Plant Parity: benchmark price

```text
Benchmark = median plant average price
Excess = sum over plants of positive (plant price - benchmark) x plant quantity
```

Median is used so one very low or very high plant does not control the benchmark. An item is flagged when price dispersion across plants is above 12%.

## 003 Supplier Parity: true cost

```text
True cost = quoted price + [quality cost + premium freight cost - recovered chargebacks] / quantity
Opportunity = (true cost - best true cost for the part) x quantity
```

Suppliers are ranked by quoted price and again by true cost. Rank reversal is the warning signal.

## Action priority score

```text
Priority score = up to 70 points for opportunity size relative to the largest action
               + 20 points for high confidence (12 for medium)
               + 10 points for high feasibility (6 medium, 3 low)
High priority: score 62 or more. Medium: 38 or more. Low: below 38.
```

## Savings ledger stages

1. Identified: gap found by an engine. Not savings.
2. Validated: owner has checked data, contract, and context.
3. Agreed: supplier, plant, or sourcing decision is agreed. Expected value uses recovery and coverage assumptions.
4. Realised: amount seen in purchase orders, invoices, credits, or chargeback recovery, and accepted by finance.

Rejected actions are removed from identified value. Module opportunities can overlap on the same part, so check overlap before adding values together. This avoids double counting.

## Scenario simulator formula

```text
Potential value = identified opportunity x expected recovery % x volume or adoption covered %
```

For Supplier Parity, coverage means the share of volume shifted to a better supplier or corrected with the current supplier. This is a scenario for discussion, not a forecast.

## Confidence

Known material share, clean part matching, enough volume, linked quality and freight records, and finance agreed cost rates make a finding stronger. Weak data should lower confidence, not hide the finding.

## Guardrails

- Synthetic findings prove the product story only.
- Client findings need data validation, supplier context, contract review, and finance sign off before they become savings.
- Identified opportunity is not guaranteed savings.
- Draft supplier briefs must be reviewed before any supplier communication.
