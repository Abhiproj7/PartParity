import styles from "./info-tip.module.css";

export function InfoTip({ label, text }: { label: string; text: string }) {
  return (
    <span className={styles.wrap}>
      <button
        type="button"
        className={styles.button}
        aria-label={`What ${label} means: ${text}`}
      >
        i
      </button>
      <span className={styles.tip} role="tooltip">
        {text}
      </span>
    </span>
  );
}

export function HeaderWithTip({ label, text }: { label: string; text: string }) {
  return (
    <span className={styles.header}>
      <span>{label}</span>
      <InfoTip label={label} text={text} />
    </span>
  );
}
