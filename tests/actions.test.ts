import { describe, expect, it } from "vitest";
import {
  actionsToCsv,
  buildActions,
  defaultActionState,
  evidencePackJson,
  evidencePackText,
  normalizeActionStates,
  pipelineSummary,
  selectedNextSteps,
  priorityFor,
  priorityScore,
  scenarioValue,
  supplierBrief,
} from "@/lib/actions";

describe("action generation", () => {
  it("builds enriched actions for all three modules with stable IDs", () => {
    const actions = buildActions();
    expect(actions.length).toBeGreaterThan(10);
    for (const module of ["Commodity Parity", "Plant Parity", "Supplier Parity"]) {
      expect(actions.some((a) => a.module === module)).toBe(true);
    }
    const ids = actions.map((a) => a.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const action of actions) {
      expect(action.opportunity).toBeGreaterThan(0);
      expect(action.nextSteps.length).toBeGreaterThanOrEqual(5);
      expect(action.evidencePack.length).toBeGreaterThanOrEqual(4);
      expect(action.ownerRole.length).toBeGreaterThan(0);
      expect(action.targetOutcome.length).toBeGreaterThan(0);
      expect(action.savingsStage).toBe("Identified");
    }
  });

  it("ranks actions by priority score", () => {
    const actions = buildActions();
    for (let i = 1; i < actions.length; i++) {
      expect(actions[i - 1].priorityScore).toBeGreaterThanOrEqual(actions[i].priorityScore);
    }
  });
});

describe("priority and scenario logic", () => {
  it("scores bigger, higher confidence, feasible actions higher", () => {
    const strong = priorityScore(100, 100, "High", "High");
    const weak = priorityScore(5, 100, "Medium", "Low");
    expect(strong).toBeGreaterThan(weak);
    expect(priorityFor(strong)).toBe("High");
    expect(priorityFor(10)).toBe("Low");
  });

  it("calculates scenario value from recovery and coverage", () => {
    expect(scenarioValue(1000000, 60, 50)).toBeCloseTo(300000);
    expect(scenarioValue(1000000, 150, 100)).toBeCloseTo(1000000);
    expect(scenarioValue(1000000, 0, 100)).toBe(0);
  });
});

describe("pipeline and outputs", () => {
  it("summarises pipeline stages without counting rejected as identified", () => {
    const actions = buildActions().slice(0, 4);
    const states = {
      [actions[0].id]: { ...defaultActionState(actions[0]), status: "Validating" as const },
      [actions[1].id]: { ...defaultActionState(actions[1]), status: "Agreed" as const },
      [actions[2].id]: {
        ...defaultActionState(actions[2]),
        status: "Realised" as const,
        realisedAmount: 12345,
      },
      [actions[3].id]: { ...defaultActionState(actions[3]), status: "Rejected" as const },
    };
    const summary = pipelineSummary(actions, states);
    expect(summary.identifiedCount).toBe(3);
    expect(summary.inProgressCount).toBe(1);
    expect(summary.agreedCount).toBe(2);
    expect(summary.realisedValue).toBe(12345);
    expect(summary.rejectedCount).toBe(1);
    expect(summary.validatedValue).toBeGreaterThan(0);
  });

  it("generates CSV, evidence pack, and module aware supplier brief", () => {
    const actions = buildActions();
    const csv = actionsToCsv(actions.slice(0, 3), {});
    expect(csv.split("\n")[0]).toContain("Action ID");
    expect(csv).toContain(actions[0].id);

    for (const module of ["Commodity Parity", "Plant Parity", "Supplier Parity"] as const) {
      const action = actions.find((a) => a.module === module)!;
      const state = defaultActionState(action);
      const pack = evidencePackText(action, state);
      expect(pack).toContain(action.id);
      expect(pack).toContain("not guaranteed savings");
      const brief = supplierBrief(action, state);
      expect(brief).toContain(action.partNumber);
      expect(brief).toContain("draft");
    }
    const commodity = actions.find((a) => a.module === "Commodity Parity")!;
    expect(supplierBrief(commodity, defaultActionState(commodity))).toContain("index");
    const supplier = actions.find((a) => a.module === "Supplier Parity")!;
    expect(supplierBrief(supplier, defaultActionState(supplier))).toContain("SCAR");
  });
});

describe("selected next steps output accuracy", () => {
  it("defaults to all steps selected and preserves saved partial selections", () => {
    const actions = buildActions();
    const plant = actions.find((a) => a.id === "PLT-1")!;
    expect(defaultActionState(plant).checkedSteps).toEqual([0, 1, 2, 3, 4, 5]);
    expect(selectedNextSteps(plant, defaultActionState(plant))).toEqual(plant.nextSteps);

    const saved = normalizeActionStates(actions, {
      "PLT-1": {
        ...defaultActionState(plant),
        checkedSteps: [0, 2, 3, 5, 5, 99],
        notes: "Keep this selection",
      },
      "UNKNOWN-1": { checkedSteps: [0] },
    });
    expect(saved["PLT-1"].checkedSteps).toEqual([0, 2, 3, 5]);
    expect(saved["PLT-1"].notes).toBe("Keep this selection");
    expect(saved["UNKNOWN-1"]).toBeUndefined();
  });

  it("brief includes only ticked steps, renumbered, with due date and no internal fields", () => {
    const plant = buildActions().find((a) => a.id === "PLT-1")!;
    const state = {
      ...defaultActionState(plant),
      owner: "Asha Rao, Category Manager",
      dueDate: "2027-01-28",
      notes: "Internal note must not leak",
      status: "Validating" as const,
      realisedAmount: 49967,
      recoveryPercent: 57,
      checkedSteps: [0, 2, 3, 5],
    };
    const brief = supplierBrief(plant, state);
    expect(brief).toContain("1. Approve the benchmark rate");
    expect(brief).toContain("2. Run an RFQ");
    expect(brief).toContain("3. Set the preferred supplier");
    expect(brief).toContain("4. Verify plant compliance");
    expect(brief).not.toContain("Consolidate volume across plants");
    expect(brief).not.toContain("approval threshold for buying above benchmark");
    expect(brief).toContain("Requested response by: 28 Jan 2027");
    expect(brief).toContain("Part number: MRO-2011");
    expect(brief).toContain("Rs 8,867");
    expect(brief).toContain("Rs 13,751");
    expect(brief).toContain("Rs 9,840");
    expect(brief).not.toContain("Internal note must not leak");
    expect(brief).not.toContain("Validating");
    expect(brief).not.toContain("49,967");
    expect(brief).not.toContain("57%");
    expect(brief).not.toContain("Expected recovery");
  });

  it("brief, evidence text, and evidence JSON handle no selected steps explicitly", () => {
    const plant = buildActions().find((a) => a.id === "PLT-1")!;
    const state = {
      ...defaultActionState(plant),
      checkedSteps: [],
      notes: "Internal evidence note",
      realisedAmount: 1234,
    };
    const brief = supplierBrief(plant, state);
    expect(brief).toContain("No next steps selected yet");
    for (const step of plant.nextSteps) expect(brief).not.toContain(step);

    const pack = evidencePackText(plant, state);
    expect(pack).toContain("Selected next steps (0 of 6 selected)");
    expect(pack).toContain("No next steps selected yet.");
    expect(pack).toContain("Internal evidence note");
    for (const step of plant.nextSteps) expect(pack).not.toContain(step);

    const parsed = JSON.parse(evidencePackJson(plant, state));
    expect(parsed.selectedNextSteps).toEqual([]);
    expect(parsed.excludedNextSteps).toEqual(plant.nextSteps);
    expect(parsed.action.selectedNextSteps).toEqual([]);
    expect(parsed.workflow.checkedSteps).toEqual([]);
  });

  it("evidence outputs include selected steps and current workflow values only", () => {
    const plant = buildActions().find((a) => a.id === "PLT-1")!;
    const state = {
      ...defaultActionState(plant),
      owner: "Asha Rao, Category Manager",
      status: "Agreed" as const,
      dueDate: "2027-01-28",
      notes: "Finance reviewed, awaiting rate card",
      recoveryPercent: 55,
      coveragePercent: 80,
      realisedAmount: 49967,
      checkedSteps: [0, 2, 3, 5],
    };
    const pack = evidencePackText(plant, state);
    expect(pack).toContain("Selected next steps (4 of 6 selected)");
    expect(pack).toContain("Owner: Asha Rao, Category Manager");
    expect(pack).toContain("Status: Agreed");
    expect(pack).toContain("Due date: 28 Jan 2027");
    expect(pack).toContain("Finance reviewed, awaiting rate card");
    expect(pack).not.toContain("Consolidate volume across plants");

    const parsed = JSON.parse(evidencePackJson(plant, state));
    expect(parsed.selectedNextStepIndexes).toEqual([0, 2, 3, 5]);
    expect(parsed.selectedNextSteps).toHaveLength(4);
    expect(parsed.excludedNextSteps).toEqual([plant.nextSteps[1], plant.nextSteps[4]]);
    expect(parsed.workflow.notes).toBe(state.notes);
  });

  it("CSV exports only supplied filtered actions with state, selected steps, and escaping", () => {
    const actions = buildActions();
    const plant = actions.find((a) => a.id === "PLT-1")!;
    const other = actions.find((a) => a.id !== "PLT-1")!;
    const state = {
      ...defaultActionState(plant),
      owner: "Asha Rao, Category Manager",
      status: "Validating" as const,
      dueDate: "2027-01-28",
      notes: 'Supplier said "review, then confirm"\nSecond line',
      checkedSteps: [0, 2],
    };
    const csv = actionsToCsv([plant], { [plant.id]: state });
    expect(csv).toContain("Selected next steps count");
    expect(csv).toContain("Selected next steps");
    expect(csv).toContain("PLT-1");
    expect(csv).not.toContain(other.id);
    expect(csv).toContain("Validating");
    expect(csv).toContain("1. Approve the benchmark rate");
    expect(csv).toContain("2. Run an RFQ");
    expect(csv).not.toContain("Consolidate volume across plants");
    expect(csv).toContain('"Supplier said ""review, then confirm""\nSecond line"');
  });
});
