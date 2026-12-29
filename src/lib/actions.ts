import { commodityFindings, plantFindings, supplierFindings } from "./analytics";
import { inr, numberIN } from "./format";

export type ModuleName = "Commodity Parity" | "Plant Parity" | "Supplier Parity";
export type Priority = "High" | "Medium" | "Low";
export type ActionStatus =
  | "New"
  | "Validating"
  | "In negotiation or RFQ"
  | "Agreed"
  | "Realised"
  | "Rejected";

export const ACTION_STATUSES: ActionStatus[] = [
  "New",
  "Validating",
  "In negotiation or RFQ",
  "Agreed",
  "Realised",
  "Rejected",
];

export const OWNER_OPTIONS = [
  "Asha Rao, Category Manager",
  "Vikram Mehta, Plant Procurement Lead",
  "Priya Nair, Supplier Quality Manager",
  "Rahul Verma, Finance Business Partner",
  "Sneha Kulkarni, MRO Buyer",
  "Arjun Patel, Commodity Buyer",
] as const;

export type ParityAction = {
  id: string;
  module: ModuleName;
  title: string;
  evidence: string;
  opportunity: number;
  confidence: "High" | "Medium";
  priority: Priority;
  priorityScore: number;
  effort: "Low" | "Medium" | "High";
  feasibility: "High" | "Medium" | "Low";
  actionType: string;
  ownerRole: string;
  defaultOwner: string;
  dueWindow: string;
  targetOutcome: string;
  nextSteps: string[];
  evidencePack: string[];
  savingsStage: "Identified";
  counterparty: string;
  partNumber: string;
  defaultRecoveryPercent: number;
};

export type ActionState = {
  status: ActionStatus;
  owner: string;
  dueDate: string;
  notes: string;
  recoveryPercent: number;
  coveragePercent: number;
  realisedAmount: number;
  checkedSteps: number[];
};

export function defaultActionState(action: ParityAction): ActionState {
  return {
    status: "New",
    owner: action.defaultOwner,
    dueDate: "",
    notes: "",
    recoveryPercent: action.defaultRecoveryPercent,
    coveragePercent: 100,
    realisedAmount: 0,
    checkedSteps: action.nextSteps.map((_, index) => index),
  };
}

export function selectedStepIndexes(action: ParityAction, state: ActionState): number[] {
  const valid = new Set(action.nextSteps.map((_, index) => index));
  return [...new Set(state.checkedSteps)]
    .filter((index) => Number.isInteger(index) && valid.has(index))
    .sort((a, b) => a - b);
}

export function selectedNextSteps(action: ParityAction, state: ActionState): string[] {
  return selectedStepIndexes(action, state).map((index) => action.nextSteps[index]);
}

export function excludedNextSteps(action: ParityAction, state: ActionState): string[] {
  const selected = new Set(selectedStepIndexes(action, state));
  return action.nextSteps.filter((_, index) => !selected.has(index));
}

export function normalizeActionStates(
  actions: ParityAction[],
  raw: unknown,
): Record<string, ActionState> {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return {};
  const saved = raw as Record<string, Partial<ActionState>>;
  const normalized: Record<string, ActionState> = {};
  for (const action of actions) {
    const entry = saved[action.id];
    if (!entry || typeof entry !== "object") continue;
    const fallback = defaultActionState(action);
    const state: ActionState = {
      status: ACTION_STATUSES.includes(entry.status as ActionStatus)
        ? (entry.status as ActionStatus)
        : fallback.status,
      owner: OWNER_OPTIONS.includes(entry.owner as (typeof OWNER_OPTIONS)[number])
        ? String(entry.owner)
        : fallback.owner,
      dueDate:
        typeof entry.dueDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(entry.dueDate)
          ? entry.dueDate
          : "",
      notes: typeof entry.notes === "string" ? entry.notes : "",
      recoveryPercent: Number.isFinite(entry.recoveryPercent)
        ? Math.min(100, Math.max(0, Number(entry.recoveryPercent)))
        : fallback.recoveryPercent,
      coveragePercent: Number.isFinite(entry.coveragePercent)
        ? Math.min(100, Math.max(0, Number(entry.coveragePercent)))
        : fallback.coveragePercent,
      realisedAmount: Number.isFinite(entry.realisedAmount)
        ? Math.max(0, Number(entry.realisedAmount))
        : 0,
      // Existing saved selections are preserved exactly, including a partial
      // selection made before selected-step semantics were clarified. Actions
      // with no saved entry use defaultActionState, where all steps are selected.
      checkedSteps: Array.isArray(entry.checkedSteps)
        ? entry.checkedSteps.filter((index) => Number.isInteger(index))
        : fallback.checkedSteps,
    };
    state.checkedSteps = selectedStepIndexes(action, state);
    normalized[action.id] = state;
  }
  return normalized;
}

function formatDueDate(dueDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dueDate);
  if (!match) return dueDate;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function priorityFor(score: number): Priority {
  if (score >= 62) return "High";
  if (score >= 38) return "Medium";
  return "Low";
}

export function priorityScore(
  opportunity: number,
  maxOpportunity: number,
  confidence: "High" | "Medium",
  feasibility: "High" | "Medium" | "Low",
): number {
  const valuePart = maxOpportunity > 0 ? (opportunity / maxOpportunity) * 70 : 0;
  const confidencePart = confidence === "High" ? 20 : 12;
  const feasibilityPart = feasibility === "High" ? 10 : feasibility === "Medium" ? 6 : 3;
  return Math.round(valuePart + confidencePart + feasibilityPart);
}

const PLAYBOOKS: Record<
  ModuleName,
  {
    actionType: string;
    ownerRole: string;
    defaultOwner: string;
    dueWindow: string;
    effort: ParityAction["effort"];
    feasibility: ParityAction["feasibility"];
    defaultRecoveryPercent: number;
    nextSteps: string[];
    evidencePack: string[];
  }
> = {
  "Commodity Parity": {
    actionType: "Price correction request",
    ownerRole: "Commodity Buyer",
    defaultOwner: "Arjun Patel, Commodity Buyer",
    dueWindow: "Start within 1 week",
    effort: "Low",
    feasibility: "High",
    defaultRecoveryPercent: 60,
    nextSteps: [
      "Validate material share and the index clause in the current agreement",
      "Generate the price correction brief from this action",
      "Request a revised price or a credit note from the supplier",
      "Amend the agreement to an index linked price formula",
      "Verify the correction on the next PO and invoice",
    ],
    evidencePack: [
      "Commodity index movement chart for the material family",
      "Material share and fair price calculation for the part",
      "Recent PO and invoice prices versus fair price",
      "Annual volume and opportunity calculation",
    ],
  },
  "Plant Parity": {
    actionType: "Benchmark rate and RFQ",
    ownerRole: "Plant Procurement Lead",
    defaultOwner: "Vikram Mehta, Plant Procurement Lead",
    dueWindow: "Start within 2 weeks",
    effort: "Medium",
    feasibility: "High",
    defaultRecoveryPercent: 70,
    nextSteps: [
      "Approve the benchmark rate with plant procurement heads",
      "Consolidate volume across plants into one negotiation",
      "Run an RFQ or agree one rate card for all plants",
      "Set the preferred supplier and catalogue entry",
      "Set an approval threshold for buying above benchmark",
      "Verify plant compliance on new purchase orders",
    ],
    evidencePack: [
      "Plant wise average price comparison for the item",
      "Median benchmark price calculation",
      "Annual quantity by plant and excess spend",
      "Current supplier and rate details by plant",
    ],
  },
  "Supplier Parity": {
    actionType: "SCAR, chargeback and allocation review",
    ownerRole: "Supplier Quality Manager",
    defaultOwner: "Priya Nair, Supplier Quality Manager",
    dueWindow: "Start within 2 weeks",
    effort: "High",
    feasibility: "Medium",
    defaultRecoveryPercent: 50,
    nextSteps: [
      "Raise a SCAR or 8D with the supplier quality team",
      "Prepare the chargeback claim with cost evidence",
      "Agree corrective action, owner, and completion date",
      "Simulate shifting volume to the best true cost supplier",
      "Decide re-source or volume shift with sourcing and quality",
      "Verify quality and freight improvement after the change",
    ],
    evidencePack: [
      "Quoted price versus true cost comparison by supplier",
      "Quality event costs: rework, sorting, warranty, line stoppage",
      "Premium freight events linked to the supplier",
      "Chargebacks claimed versus recovered",
    ],
  },
};

export function buildActions(): ParityAction[] {
  const commodity = commodityFindings().filter((x) => x.gapPercent > 3).slice(0, 12);
  const plant = plantFindings().filter((x) => x.dispersionPercent > 12).slice(0, 12);
  const supplier = supplierFindings().filter((x) => x.opportunity > 0).slice(0, 12);
  const maxOpportunity = Math.max(
    1,
    ...commodity.map((x) => x.opportunity),
    ...plant.map((x) => x.excessSpend),
    ...supplier.map((x) => x.opportunity),
  );

  const make = (
    partial: Omit<
      ParityAction,
      | "priority"
      | "priorityScore"
      | "effort"
      | "feasibility"
      | "actionType"
      | "ownerRole"
      | "defaultOwner"
      | "dueWindow"
      | "nextSteps"
      | "evidencePack"
      | "savingsStage"
      | "defaultRecoveryPercent"
    >,
  ): ParityAction => {
    const playbook = PLAYBOOKS[partial.module];
    const score = priorityScore(
      partial.opportunity,
      maxOpportunity,
      partial.confidence,
      playbook.feasibility,
    );
    return {
      ...partial,
      priority: priorityFor(score),
      priorityScore: score,
      effort: playbook.effort,
      feasibility: playbook.feasibility,
      actionType: playbook.actionType,
      ownerRole: playbook.ownerRole,
      defaultOwner: playbook.defaultOwner,
      dueWindow: playbook.dueWindow,
      nextSteps: playbook.nextSteps,
      evidencePack: playbook.evidencePack,
      savingsStage: "Identified",
      defaultRecoveryPercent: playbook.defaultRecoveryPercent,
    };
  };

  const actions: ParityAction[] = [
    ...commodity.map((x, i) =>
      make({
        id: `COM-${i + 1}`,
        module: "Commodity Parity",
        title: `${x.description} price is above commodity fair price`,
        evidence: `Actual Rs ${numberIN(Math.round(x.actualPrice))} versus expected Rs ${numberIN(Math.round(x.expectedPrice))} per piece. Gap ${x.gapPercent.toFixed(1)}%. Main supplier: ${x.supplier}.`,
        opportunity: x.opportunity,
        confidence: x.confidence,
        targetOutcome: `Revised price close to Rs ${numberIN(Math.round(x.expectedPrice))} per piece, or an equivalent credit, with an index linked formula for future movement.`,
        counterparty: x.supplier,
        partNumber: x.partNumber,
      }),
    ),
    ...plant.map((x, i) =>
      make({
        id: `PLT-${i + 1}`,
        module: "Plant Parity",
        title: `${x.description} has ${x.dispersionPercent.toFixed(0)}% plant price dispersion`,
        evidence: `Lowest plant average Rs ${numberIN(Math.round(x.lowestPrice))} and highest Rs ${numberIN(Math.round(x.highestPrice))} per ${x.unit}. Benchmark Rs ${numberIN(Math.round(x.benchmarkPrice))}.`,
        opportunity: x.excessSpend,
        confidence: "High",
        targetOutcome: `One benchmark rate near Rs ${numberIN(Math.round(x.benchmarkPrice))} per ${x.unit} across all ${x.plantsBuying} plants, with approval needed above benchmark.`,
        counterparty: "Plant procurement teams and current MRO suppliers",
        partNumber: x.partNumber,
      }),
    ),
    ...supplier.map((x, i) =>
      make({
        id: `SUP-${i + 1}`,
        module: "Supplier Parity",
        title: `${x.supplier} true cost is higher for ${x.description}`,
        evidence: `Quoted Rs ${numberIN(Math.round(x.quotedPrice))} and true cost Rs ${numberIN(Math.round(x.trueCost))} per piece. Main driver: ${x.mainDriver}.`,
        opportunity: x.opportunity,
        confidence: "Medium",
        targetOutcome: `Corrective action agreed, unrecovered cost claimed, and volume allocation reviewed against the best true cost of Rs ${numberIN(Math.round(x.bestTrueCost))} per piece.`,
        counterparty: x.supplier,
        partNumber: x.partNumber,
      }),
    ),
  ];

  return actions.sort((a, b) => b.priorityScore - a.priorityScore || b.opportunity - a.opportunity);
}

export type PipelineSummary = {
  identifiedValue: number;
  identifiedCount: number;
  inProgressValue: number;
  inProgressCount: number;
  agreedValue: number;
  agreedCount: number;
  realisedValue: number;
  realisedCount: number;
  rejectedValue: number;
  rejectedCount: number;
  validatedValue: number;
  expectedValue: number;
};

export function pipelineSummary(
  actions: ParityAction[],
  states: Record<string, ActionState>,
): PipelineSummary {
  const summary: PipelineSummary = {
    identifiedValue: 0,
    identifiedCount: 0,
    inProgressValue: 0,
    inProgressCount: 0,
    agreedValue: 0,
    agreedCount: 0,
    realisedValue: 0,
    realisedCount: 0,
    rejectedValue: 0,
    rejectedCount: 0,
    validatedValue: 0,
    expectedValue: 0,
  };
  for (const action of actions) {
    const state = states[action.id] || defaultActionState(action);
    if (state.status === "Rejected") {
      summary.rejectedValue += action.opportunity;
      summary.rejectedCount += 1;
      continue;
    }
    summary.identifiedValue += action.opportunity;
    summary.identifiedCount += 1;
    summary.expectedValue += scenarioValue(action.opportunity, state.recoveryPercent, state.coveragePercent);
    if (state.status !== "New") summary.validatedValue += action.opportunity;
    if (state.status === "Validating" || state.status === "In negotiation or RFQ") {
      summary.inProgressValue += action.opportunity;
      summary.inProgressCount += 1;
    }
    if (state.status === "Agreed" || state.status === "Realised") {
      summary.agreedValue += scenarioValue(action.opportunity, state.recoveryPercent, state.coveragePercent);
      summary.agreedCount += 1;
    }
    if (state.status === "Realised") {
      summary.realisedValue += state.realisedAmount;
      summary.realisedCount += 1;
    }
  }
  return summary;
}

export function scenarioValue(
  opportunity: number,
  recoveryPercent: number,
  coveragePercent: number,
): number {
  const recovery = Math.min(100, Math.max(0, recoveryPercent)) / 100;
  const coverage = Math.min(100, Math.max(0, coveragePercent)) / 100;
  return opportunity * recovery * coverage;
}

function csvCell(value: string | number): string {
  const text = String(value);
  return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function actionsToCsv(
  actions: ParityAction[],
  states: Record<string, ActionState>,
): string {
  const header = [
    "Action ID", "Module", "Title", "Part number", "Counterparty", "Priority",
    "Confidence", "Effort", "Feasibility", "Action type", "Owner", "Due date",
    "Status", "Identified opportunity (INR)", "Expected recovery %",
    "Coverage %", "Expected value (INR)", "Realised amount (INR)",
    "Selected next steps count", "Selected next steps", "Target outcome", "Notes",
  ];
  const rows = actions.map((action) => {
    const state = states[action.id] || defaultActionState(action);
    const selectedSteps = selectedNextSteps(action, state);
    return [
      action.id, action.module, action.title, action.partNumber, action.counterparty,
      action.priority, action.confidence, action.effort, action.feasibility,
      action.actionType, state.owner, state.dueDate, state.status,
      Math.round(action.opportunity), state.recoveryPercent, state.coveragePercent,
      Math.round(scenarioValue(action.opportunity, state.recoveryPercent, state.coveragePercent)),
      Math.round(state.realisedAmount), selectedSteps.length,
      selectedSteps.map((step, index) => `${index + 1}. ${step}`).join("; "),
      action.targetOutcome, state.notes,
    ].map(csvCell).join(",");
  });
  return [header.map(csvCell).join(","), ...rows].join("\n") + "\n";
}

export function evidencePackText(action: ParityAction, state: ActionState): string {
  const selectedSteps = selectedNextSteps(action, state);
  return [
    `PartParity evidence pack (demo draft, synthetic data)`,
    ``,
    `Action ID: ${action.id}`,
    `Module: ${action.module}`,
    `Title: ${action.title}`,
    `Part number: ${action.partNumber}`,
    `Counterparty: ${action.counterparty}`,
    `Priority: ${action.priority} (score ${action.priorityScore} of 100)`,
    `Confidence: ${action.confidence}`,
    `Effort: ${action.effort}. Feasibility: ${action.feasibility}`,
    `Recommended action: ${action.actionType}`,
    `Owner: ${state.owner} (${action.ownerRole})`,
    `Status: ${state.status}`,
    `Due date: ${state.dueDate ? formatDueDate(state.dueDate) : action.dueWindow}`,
    ``,
    `Evidence`,
    action.evidence,
    ``,
    `Identified opportunity: ${inr(action.opportunity)}`,
    `Expected recovery: ${state.recoveryPercent}% of identified opportunity`,
    `Coverage: ${state.coveragePercent}% of volume or adoption`,
    `Expected value: ${inr(scenarioValue(action.opportunity, state.recoveryPercent, state.coveragePercent))}`,
    `Realised amount recorded: ${inr(state.realisedAmount)}`,
    ``,
    `Target outcome`,
    action.targetOutcome,
    ``,
    `Evidence pack contents`,
    ...action.evidencePack.map((item, i) => `${i + 1}. ${item}`),
    ``,
    `Selected next steps (${selectedSteps.length} of ${action.nextSteps.length} selected)`,
    ...(selectedSteps.length
      ? selectedSteps.map((step, i) => `${i + 1}. ${step}`)
      : ["No next steps selected yet."]),
    ``,
    `Internal notes`,
    state.notes || "No notes recorded yet.",
    ``,
    `Guardrail: synthetic POC data. Identified opportunity is not guaranteed savings. Finance validation is required before any amount is reported as savings. Check for overlap with other actions before adding values together.`,
  ].join("\n");
}

export function evidencePackJson(action: ParityAction, state: ActionState): string {
  const selectedIndexes = selectedStepIndexes(action, state);
  const selectedSteps = selectedNextSteps(action, state);
  const excludedSteps = excludedNextSteps(action, state);
  const workflow = { ...state, checkedSteps: selectedIndexes, selectedNextSteps: selectedSteps };
  return JSON.stringify(
    {
      note: "PartParity demo evidence pack. Synthetic data only. Identified opportunity is not guaranteed savings.",
      action: {
        ...action,
        selectedNextStepIndexes: selectedIndexes,
        selectedNextSteps: selectedSteps,
        excludedNextSteps: excludedSteps,
      },
      selectedNextStepIndexes: selectedIndexes,
      selectedNextSteps: selectedSteps,
      excludedNextSteps: excludedSteps,
      workflow,
      expectedValueInr: Math.round(
        scenarioValue(action.opportunity, state.recoveryPercent, state.coveragePercent),
      ),
    },
    null,
    2,
  );
}

export function supplierBrief(action: ParityAction, state: ActionState): string {
  const selectedSteps = selectedNextSteps(action, state);
  const opening =
    action.module === "Commodity Parity"
      ? `We would like to review the current price of ${action.partNumber} against raw material index movement. Our analysis suggests the current price has not fully reflected the recent index softening.`
      : action.module === "Plant Parity"
        ? `We would like to align the rate for ${action.partNumber} across our plants. Our review shows a wide price difference for the same item between plants, and we plan to move to one benchmark rate.`
        : `We would like to review the total cost performance of ${action.partNumber}. Beyond piece price, quality and delivery related costs are affecting the true cost, and we would like to agree corrective action and cost recovery.`;
  const ask =
    action.module === "Commodity Parity"
      ? `Please review the evidence and propose a revised price or credit, and agree an index linked formula so future movement is fair in both directions.`
      : action.module === "Plant Parity"
        ? `Please quote one rate for consolidated volume across plants, close to our benchmark, with a clear rate card validity period.`
        : `Please respond to the SCAR with root cause and corrective action, and review the chargeback claim shared with this brief.`;
  const dueLines = state.dueDate
    ? [``, `Requested response by: ${formatDueDate(state.dueDate)}`]
    : [];
  const closing = state.dueDate
    ? `Please share your response by ${formatDueDate(state.dueDate)} and propose a date for a joint review.`
    : `Please share your response and a proposed date for a joint review.`;
  return [
    `Draft discussion brief (demo only, do not send without review)`,
    ``,
    `To: ${action.counterparty}`,
    `Subject: ${action.title} (${action.id})`,
    `Part number: ${action.partNumber}`,
    `Action reference: ${action.id}`,
    `Prepared by: ${state.owner}`,
    ...dueLines,
    ``,
    `Dear team,`,
    ``,
    opening,
    ``,
    `What our data shows`,
    action.evidence,
    `Identified opportunity under review: ${inr(action.opportunity)} on synthetic POC data.`,
    ``,
    `Our ask`,
    ask,
    ``,
    `Target outcome`,
    action.targetOutcome,
    ``,
    `Next steps we propose`,
    ...(selectedSteps.length
      ? selectedSteps.map((step, i) => `${i + 1}. ${step}`)
      : [
          "No next steps selected yet. Select at least one next step in PartParity before sending this brief.",
        ]),
    ``,
    closing,
    ``,
    `Regards,`,
    state.owner,
    ``,
    `Note: draft generated by PartParity POC from synthetic data. Review numbers and contract terms before any supplier communication.`,
  ].join("\n");
}
