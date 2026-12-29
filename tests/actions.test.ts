import { describe, expect, it } from "vitest";
import {
  actionsToCsv,
  buildActions,
  defaultActionState,
  evidencePackText,
  pipelineSummary,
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
