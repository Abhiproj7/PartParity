export type TipRect = { left: number; right: number; top: number; bottom: number; width: number; height: number };
export type TipPosition = { left: number; top: number; placement: "below" | "above" };

/**
 * Pure tooltip placement. Returns null when the anchor has scrolled under
 * the sticky site header or out of the viewport, so the tip closes instead
 * of floating detached over the nav or table rows.
 */
export function computeTipPosition(
  rect: TipRect,
  viewport: { width: number; height: number },
  headerBottom = 0,
  tipWidth = 264,
  estimatedHeight = 92,
): TipPosition | null {
  if (rect.bottom <= headerBottom + 4) return null;
  if (rect.top >= viewport.height - 4) return null;
  if (rect.right <= 0 || rect.left >= viewport.width) return null;
  const width = Math.min(tipWidth, Math.max(160, viewport.width - 24));
  const half = width / 2;
  const center = rect.left + rect.width / 2;
  const left = Math.min(Math.max(center, half + 12), Math.max(half + 12, viewport.width - half - 12));
  const placement = rect.bottom + estimatedHeight + 16 > viewport.height && rect.top - estimatedHeight - 16 > headerBottom
    ? "above"
    : "below";
  const top = placement === "below" ? rect.bottom + 10 : rect.top - 10;
  return { left, top, placement };
}
