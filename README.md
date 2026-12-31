# @ambar-bidkar/react-password-strength-meter

[![npm version](https://img.shields.io/npm/v/@ambar-bidkar/react-password-strength-meter.svg)](https://www.npmjs.com/package/@ambar-bidkar/react-password-strength-meter)
[![license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/AmbarBidkar/react-password-strength-meter/blob/main/LICENSE)
[![zero dependencies](https://img.shields.io/badge/dependencies-0-brightgreen.svg)](https://www.npmjs.com/package/@ambar-bidkar/react-password-strength-meter)
[![live demo](https://img.shields.io/badge/demo-live-black.svg)](https://react-password-strength-meter-demo.vercel.app)

Password strength for React: a pure analyzer, a memoized hook and an accessible meter. Zero runtime dependencies, no network calls, under 3 KB gzipped.

**[Live Demo](https://react-password-strength-meter-demo.vercel.app)** · **[npm](https://www.npmjs.com/package/@ambar-bidkar/react-password-strength-meter)** · **[GitHub](https://github.com/AmbarBidkar/react-password-strength-meter)**

- Score from 0 (very weak) to 4 (strong), entropy in bits, and an offline crack-time tier
- Discounts common words, l33t spelling, keyboard walks, sequences, years and repeats
- Rule checklist: length, uppercase, lowercase, number, symbol
- `role="meter"` with a polite live region
- React 18 and 19, ESM and CJS, typed

## Install

```sh
npm i @ambar-bidkar/react-password-strength-meter
```

## Component

```tsx
import { StrengthMeter } from "@ambar-bidkar/react-password-strength-meter";

<StrengthMeter password={password} minLength={10} />;
```

Recolor or restyle it with CSS variables:

- **Colors:** `--psm-track`, `--psm-critical`, `--psm-danger`, `--psm-warning`, `--psm-info`, `--psm-success`
- **Layout & motion:** `--psm-gap`, `--psm-height`, `--psm-radius`, `--psm-transition`
- **Label:** `--psm-label-color`, `--psm-label-size`, `--psm-label-weight`, `--psm-label-gap`

It also accepts `className`, `style`, `classNames` (`root`, `bar`, `segment`, `filled`, `empty`, `label`), `styles`, `unstyled`, `colors` (JS theme object), `segments` (default `4`), `labels` (five strings, weakest first), `labelPosition` (`"top"` | `"bottom"`), `showLabel`, `aria-label`, `renderLabel`, and a `children` render prop.

### Theming examples

```tsx
// 1. Match your page theme with CSS variables
<StrengthMeter
  password={password}
  style={{
    "--psm-height": "8px",
    "--psm-radius": "999px",
    "--psm-gap": "6px",
    "--psm-track": "#e2e8f0",
    "--psm-success": "#10b981",
    "--psm-label-color": "#475569",
    "--psm-label-size": "12px",
    "--psm-label-gap": "6px",
  } as React.CSSProperties}
/>

// 2. Full Tailwind control (zero inline styles)
<StrengthMeter
  password={password}
  unstyled
  segments={5}
  labelPosition="top"
  classNames={{
    bar: "flex gap-1.5",
    segment: "h-2 flex-1 rounded-full transition-colors",
    filled: "bg-emerald-500",
    empty: "bg-zinc-200 dark:bg-zinc-800",
    label: "mb-1 text-xs font-medium text-zinc-600 dark:text-zinc-300",
  }}
/>

// 3. Render prop (complete custom UI)
<StrengthMeter password={password}>
  {({ score, label, crackTime, rules }) => (
    <div>
      {label} ({score}/4) — {crackTime}
    </div>
  )}
</StrengthMeter>
```

## Hook

```tsx
import { usePasswordStrength } from "@ambar-bidkar/react-password-strength-meter";

const { score, label, entropyBits, crackTime, rules, warnings, colorToken } =
  usePasswordStrength(password, { minLength: 10, userInputs: [user.email] });
```

## Without React

The `/analyze` entry has no React import, so it also runs on a server.

```ts
import { analyzePassword } from "@ambar-bidkar/react-password-strength-meter/analyze";

analyzePassword("Summer2026!").score; // 0
```

## Options

| Option | Type | Default | Notes |
| --- | --- | --- | --- |
| `minLength` | `number` | `8` | Shorter passwords never score above 2 |
| `userInputs` | `string[]` | `[]` | Names, emails or company words that should not add strength |

## Result

| Field | Type | Notes |
| --- | --- | --- |
| `score` | `0` to `4` | From 28, 40, 55 and 70 bits |
| `label` | `string` | Very weak, Weak, Fair, Good, Strong |
| `entropyBits` | `number` | After predictable parts are discounted |
| `crackTime` | `string` | At 10 billion guesses per second, from "less than a second" to "centuries" |
| `rules` | `{ id, label, passed }[]` | Five rules |
| `warnings` | `{ id, message }[]` | `common`, `personal`, `keyboard`, `sequence`, `year`, `repeat` |
| `colorToken` | `string` | `critical`, `danger`, `warning`, `info`, `success` |

## What it cannot tell you

This is an estimate, meant to guide people while they type. The word list is small and English, and the package cannot know whether a password has leaked. Enforce your policy on the server, and check new passwords against a breach list such as Have I Been Pwned.

## Links

- **Live Demo:** https://react-password-strength-meter-demo.vercel.app
- **npm Package:** https://www.npmjs.com/package/@ambar-bidkar/react-password-strength-meter
- **Source Code:** https://github.com/AmbarBidkar/react-password-strength-meter
- **Issues:** https://github.com/AmbarBidkar/react-password-strength-meter/issues
- **Portfolio:** https://ambar-bidkar.vercel.app

## License

MIT
