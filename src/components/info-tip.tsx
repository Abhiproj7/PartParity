"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import styles from "./info-tip.module.css";
import { computeTipPosition, type TipPosition } from "@/lib/info-tip-position";

/**
 * Singleton tooltip manager: only one info tip active anywhere on the page.
 *
 * Scroll bug fix: the tip is rendered through a portal to document.body.
 * Previously it was position:fixed inside the page section, but the page
 * entrance animation (.page > * { animation: page-in ... both }) leaves a
 * transform on the section, and a transformed ancestor becomes the
 * containing block for fixed descendants. Viewport coordinates were then
 * applied relative to the section, so on scroll the tip detached from its
 * icon and floated over the nav/table. Portalling to body removes that
 * ancestor, and position is recomputed on scroll/resize via rAF. When the
 * anchor scrolls under the sticky header or out of view, the tip closes.
 */
let activeTipId: string | null = null;
const listeners = new Set<(id: string | null) => void>();

function setActiveTip(id: string | null) {
  if (activeTipId === id) return;
  activeTipId = id;
  listeners.forEach((listener) => listener(id));
}

function subscribe(listener: (id: string | null) => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function InfoTip({ label, text }: { label: string; text: string }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const tipId = `info-tip-${rawId}`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const rafRef = useRef<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<TipPosition | null>(null);

  const hide = useCallback(() => {
    if (activeTipId === tipId) setActiveTip(null);
  }, [tipId]);

  const place = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const header = document.querySelector(".topbar");
    const headerBottom = header ? header.getBoundingClientRect().bottom : 0;
    // Hide if a scrollable table container has clipped the anchor away.
    const scroller = button.closest(".table-wrap");
    if (scroller) {
      const box = scroller.getBoundingClientRect();
      if (rect.right < box.left || rect.left > box.right || rect.bottom < box.top || rect.top > box.bottom) {
        hide();
        return;
      }
    }
    const next = computeTipPosition(rect, { width: window.innerWidth, height: window.innerHeight }, headerBottom);
    if (!next) {
      hide();
      return;
    }
    setPosition(next);
  }, [hide]);

  const schedulePlace = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      place();
    });
  }, [place]);

  const show = useCallback(() => {
    place();
    setActiveTip(tipId);
  }, [place, tipId]);

  useEffect(() => subscribe((id) => setVisible(id === tipId)), [tipId]);

  useEffect(() => {
    if (!visible) return;
    place();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        hide();
        buttonRef.current?.blur();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!buttonRef.current?.contains(event.target as Node)) hide();
    };
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    // Capture true catches nested table horizontal scroll as well as page scroll.
    window.addEventListener("scroll", schedulePlace, true);
    window.addEventListener("resize", schedulePlace);
    window.visualViewport?.addEventListener("scroll", schedulePlace);
    window.visualViewport?.addEventListener("resize", schedulePlace);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", schedulePlace, true);
      window.removeEventListener("resize", schedulePlace);
      window.visualViewport?.removeEventListener("scroll", schedulePlace);
      window.visualViewport?.removeEventListener("resize", schedulePlace);
      if (rafRef.current !== null) window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [visible, hide, place, schedulePlace]);

  useEffect(() => () => hide(), [hide]);

  return (
    <span className={styles.wrap}>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.button} ${visible ? styles.buttonActive : ""}`}
        aria-label={`What ${label} means`}
        aria-describedby={visible ? tipId : undefined}
        aria-expanded={visible}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        onClick={(event) => {
          event.preventDefault();
          show();
        }}
      >
        i
      </button>
      {visible && position
        ? createPortal(
            <span
              id={tipId}
              role="tooltip"
              className={`${styles.tip} ${position.placement === "above" ? styles.tipAbove : ""}`}
              style={{ left: position.left, top: position.top }}
            >
              <strong>{label}</strong>
              {text}
            </span>,
            document.body,
          )
        : null}
    </span>
  );
}

export function HeaderWithTip({ label, text }: { label: string; text: string }) {
  return (
    <span className={styles.header}>
      <span className={styles.headerLabel}>{label}</span>
      <InfoTip label={label} text={text} />
    </span>
  );
}
