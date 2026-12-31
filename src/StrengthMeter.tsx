import type { CSSProperties, ReactNode } from "react";
import type { AnalyzeOptions, ColorToken, PasswordAnalysis } from "./analyzePassword";
import { usePasswordStrength } from "./usePasswordStrength";

export interface StrengthMeterClassNames {
  /** Outer wrapper element. */
  root?: string;
  /** Bar container (`role="meter"`). */
  bar?: string;
  /** Every segment element. */
  segment?: string;
  /** Extra class applied only to filled segments. */
  filled?: string;
  /** Extra class applied only to unfilled segments. */
  empty?: string;
  /** Visible status label container. */
  label?: string;
}

export interface StrengthMeterStyles {
  /** Inline style for the outer wrapper. */
  root?: CSSProperties;
  /** Inline style for the bar container (`role="meter"`). */
  bar?: CSSProperties;
  /** Inline style for each segment element. */
  segment?: CSSProperties;
  /** Inline style for the status label container. */
  label?: CSSProperties;
}

export interface StrengthMeterProps extends AnalyzeOptions {
  password: string;
  className?: string;
  style?: CSSProperties;
  /** Class names for individual sub-elements (great for Tailwind or CSS Modules). */
  classNames?: StrengthMeterClassNames;
  /** Inline style overrides for individual sub-elements. */
  styles?: StrengthMeterStyles;
  /**
   * Remove all default inline visual styles so you can style everything via CSS/Tailwind
   * using `classNames` and `data-*` attributes with zero specificity conflicts.
   */
  unstyled?: boolean;
  /** Override any strength color directly from JS (e.g. from a theme object). */
  colors?: Partial<Record<ColorToken, string>>;
  /** Number of segments in the bar. Default 4. */
  segments?: number;
  /** Accessible name of the meter. Default "Password strength". */
  "aria-label"?: string;
  /** Five labels, weakest first, for translation. */
  labels?: readonly [string, string, string, string, string];
  /** Hide the visible label. It is still announced to screen readers. Default true. */
  showLabel?: boolean;
  /** Place the label above or below the bar. Default "bottom". */
  labelPosition?: "top" | "bottom";
  /** Custom renderer for the label region (receives analysis + resolved `text`). */
  renderLabel?: (analysis: PasswordAnalysis & { text: string }) => ReactNode;
  /**
   * Optional render prop. When provided, replaces the default bar/label markup
   * so you can render any UI while keeping the `<StrengthMeter>` API.
   */
  children?: (analysis: PasswordAnalysis) => ReactNode;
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

function cx(...parts: Array<string | undefined>): string | undefined {
  const joined = parts.filter(Boolean).join(" ");
  return joined || undefined;
}

/**
 * Accessible password strength meter.
 *
 * Customize via:
 * - CSS variables: `--psm-track`, `--psm-critical`, `--psm-danger`, `--psm-warning`,
 *   `--psm-info`, `--psm-success`, `--psm-gap`, `--psm-height`, `--psm-radius`,
 *   `--psm-transition`, `--psm-label-color`, `--psm-label-size`, `--psm-label-weight`,
 *   `--psm-label-gap`
 * - `colors` object, `classNames`, `styles`, `unstyled`, `segments`, `labelPosition`, `renderLabel`
 * - `children` render prop (or the `usePasswordStrength` hook) for completely custom markup
 */
export function StrengthMeter(props: StrengthMeterProps) {
  const {
    password,
    className,
    style,
    classNames,
    styles,
    unstyled = false,
    colors,
    segments = 4,
    labels,
    showLabel = true,
    labelPosition = "bottom",
    renderLabel,
    children,
    "aria-label": name = "Password strength",
    ...options
  } = props;

  const analysis = usePasswordStrength(password, options);
  const { score, label, colorToken } = analysis;
  const empty = password === "";
  const text = empty ? "" : (labels?.[score] ?? label);

  if (children) {
    return <>{children(analysis)}</>;
  }

  const count = Math.max(1, Math.floor(segments));
  // Scale score (0..4) across any segment count; weakest non-empty password still lights 1 segment.
  const filled = empty ? 0 : Math.max(1, Math.round((score / 4) * count));
  const activeColor = colors?.[colorToken] ?? `var(--psm-${colorToken}, ${FALLBACK[colorToken]})`;

  const barStyle: CSSProperties | undefined = unstyled
    ? styles?.bar
    : { display: "flex", gap: "var(--psm-gap, 4px)", ...styles?.bar };

  const labelStyle: CSSProperties | undefined = showLabel
    ? unstyled
      ? styles?.label
      : {
          minHeight: "1.5em",
          color: "var(--psm-label-color, inherit)",
          fontSize: "var(--psm-label-size, inherit)",
          fontWeight: "var(--psm-label-weight, inherit)",
          ...(labelPosition === "top"
            ? { marginBottom: "var(--psm-label-gap, 0px)" }
            : { marginTop: "var(--psm-label-gap, 0px)" }),
          ...styles?.label,
        }
    : HIDDEN;

  const labelNode = (
    <div aria-live="polite" className={classNames?.label} style={labelStyle}>
      {renderLabel ? renderLabel({ ...analysis, text }) : text}
    </div>
  );

  return (
    <div
      className={cx(className, classNames?.root)}
      style={styles?.root || style ? { ...style, ...styles?.root } : undefined}
      data-score={empty ? undefined : score}
      data-color={empty ? undefined : colorToken}
    >
      {labelPosition === "top" && labelNode}
      <div
        role="meter"
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={4}
        aria-valuenow={empty ? 0 : score}
        aria-valuetext={text || undefined}
        className={classNames?.bar}
        style={barStyle}
      >
        {Array.from({ length: count }, (_, idx) => {
          const isFilled = idx < filled;
          const segmentStyle: CSSProperties | undefined = unstyled
            ? styles?.segment
            : {
                flex: 1,
                height: "var(--psm-height, 6px)",
                borderRadius: "var(--psm-radius, 3px)",
                backgroundColor: isFilled ? activeColor : "var(--psm-track, #8883)",
                transition: "var(--psm-transition, background-color 160ms ease)",
                ...styles?.segment,
              };
          return (
            <span
              key={idx}
              data-index={idx}
              data-filled={isFilled ? "" : undefined}
              className={cx(classNames?.segment, isFilled ? classNames?.filled : classNames?.empty)}
              style={segmentStyle}
            />
          );
        })}
      </div>
      {labelPosition === "bottom" && labelNode}
    </div>
  );
}
