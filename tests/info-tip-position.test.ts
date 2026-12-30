import { describe, expect, it } from "vitest";
import { computeTipPosition } from "@/lib/info-tip-position";

const vp = { width: 1440, height: 900 };
const rect = (top: number, left = 900) => ({ left, right: left + 18, top, bottom: top + 18, width: 18, height: 18 });

describe("computeTipPosition scroll behaviour", () => {
  it("anchors below the icon and moves with it on scroll", () => {
    const before = computeTipPosition(rect(300), vp, 72);
    expect(before?.top).toBe(328);
    // Anchor 200px higher after scrolling down: tip follows by same amount.
    expect(computeTipPosition(rect(100), vp, 72)?.top).toBe(128);
  });
  it("closes when anchor scrolls under sticky header", () => {
    expect(computeTipPosition(rect(40), vp, 72)).toBeNull();
    expect(computeTipPosition(rect(-200), vp, 72)).toBeNull();
  });
  it("closes when anchor is below viewport or off sideways (table scroll)", () => {
    expect(computeTipPosition(rect(920), vp, 72)).toBeNull();
    expect(computeTipPosition(rect(300, 1500), vp, 72)).toBeNull();
    expect(computeTipPosition(rect(300, -40), vp, 72)).toBeNull();
  });
  it("clamps horizontally and flips above near bottom", () => {
    expect(computeTipPosition(rect(300, 1400), vp, 72)?.left).toBeLessThanOrEqual(1440 - 132 - 12);
    expect(computeTipPosition(rect(840), vp, 72)?.placement).toBe("above");
  });
});
