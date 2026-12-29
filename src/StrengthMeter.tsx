import type { CSSProperties } from "react";
import type { AnalyzeOptions, ColorToken } from "./analyzePassword";
import { usePasswordStrength } from "./usePasswordStrength";

export interface StrengthMeterProps extends AnalyzeOptions {
  password: string;
  className?: string;
  style?: CSSProperties;
  /** Accessible name of the meter. Default "Password strength". */
  "aria-label"?: string;
  /** Five labels, weakest first, for translation. */
  labels?: readonly [string, string, string, string, string];
  /** Hide the visible label. It is still announced. Default true. */
  showLabel?: boolean;
}

const FALLBACK: Record<ColorToken, string> = {
  critical: "#c0261c",
  danger: "#d9480f",
  warning: "#b97700",
  info: "#2f7fd1",
  success: "#1b8a5a",
};

const HIDDEN: CSSProperties = {
  position: "absolute", width: 1, height: 1, margin: -1, padding: 0, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap", border: 0,
};

/**
 * Four-segment meter. Recolor it with the CSS variables `--psm-track`,
 * `--psm-critical`, `--psm-danger`, `--psm-warning`, `--psm-info`, `--psm-success`.
 */
export function StrengthMeter(props: StrengthMeterProps) {
  const { password, className, style, labels, showLabel = true, "aria-label": name = "Password strength", ...options } = props;
  const { score, label, colorToken } = usePasswordStrength(password, options);
  const empty = password === "";
  const text = empty ? "" : (labels?.[score] ?? label);
  // Even the weakest password lights one segment, so typing always responds.
  const filled = empty ? 0 : Math.max(1, score);

  return (
    <div className={className} style={style} data-score={empty ? undefined : score}>
      <div
        role="meter"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={empty ? 0 : score}
        aria-valuetext={text || undefined}
        style={{ display: "flex", gap: 4 }}
      >
        {[1, 2, 3, 4].map((n) => (
          <span
            key={n}
            data-filled={n <= filled ? "" : undefined}
            style={{
              flex: 1,
              height: 6,
              borderRadius: 3,
              background: n <= filled ? `var(--psm-${colorToken}, ${FALLBACK[colorToken]})` : "var(--psm-track, #8883)",
            }}
          />
        ))}
      </div>
      <div aria-live="polite" style={showLabel ? { minHeight: "1.5em" } : HIDDEN}>
        {text}
      </div>
    </div>
  );
}
