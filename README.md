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

Recolor it with CSS variables: `--psm-track`, `--psm-critical`, `--psm-danger`, `--psm-warning`, `--psm-info`, `--psm-success`. It also takes `className`, `style`, `labels` (five strings, weakest first), `showLabel` and `aria-label`.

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
