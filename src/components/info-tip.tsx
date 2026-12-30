"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import styles from "./info-tip.module.css";

/**
 * Singleton tooltip manager.
 *
 * Only one info tip can be active anywhere on the page. Hovering or focusing
 * a second tip immediately replaces the first, even if the first button still
 * has keyboard focus. This fixes the overlapping double tooltip seen when a
 * focused header tip and a hovered neighbouring header tip were both shown
 * by pure CSS :hover and :focus-within rules.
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

type TipPosition = { left: number; top: number; placement: "below" | "above" };

export function InfoTip({ label, text }: { label: string; text: string }) {
  const rawId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const tipId = `info-tip-${rawId}`;
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState<TipPosition | null>(null);

  const place = useCallback(() => {
    const button = buttonRef.current;
    if (!button) return;
    const rect = button.getBoundingClientRect();
    const tipWidth = Math.min(264, window.innerWidth - 24);
    const half = tipWidth / 2;
    const center = rect.left + rect.width / 2;
    const left = Math.min(Math.max(center, half + 12), window.innerWidth - half - 12);
    const estimatedHeight = 92;
    const placement = rect.bottom + estimatedHeight + 16 > window.innerHeight ? "above" : "below";
    const top = placement === "below" ? rect.bottom + 10 : rect.top - 10;
    setPosition({ left, top, placement });
  }, []);

  const show = useCallback(() => {
    place();
    setActiveTip(tipId);
  }, [place, tipId]);

  const hide = useCallback(() => {
    if (activeTipId === tipId) setActiveTip(null);
  }, [tipId]);

  useEffect(() => subscribe((id) => setVisible(id === tipId)), [tipId]);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        hide();
        buttonRef.current?.blur();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!buttonRef.current?.contains(event.target as Node)) hide();
    };
    const onScrollOrResize = () => place();
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [visible, hide, place]);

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
      {visible && position ? (
        <span
          id={tipId}
          role="tooltip"
          className={`${styles.tip} ${position.placement === "above" ? styles.tipAbove : ""}`}
          style={{ left: position.left, top: position.top }}
        >
          <strong>{label}</strong>
          {text}
        </span>
      ) : null}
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
