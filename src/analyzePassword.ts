export type Score = 0 | 1 | 2 | 3 | 4;
export type ColorToken = "critical" | "danger" | "warning" | "info" | "success";

export interface PasswordRule {
  id: "minLength" | "uppercase" | "lowercase" | "number" | "symbol";
  label: string;
  passed: boolean;
}

export interface PasswordWarning {
  id: "common" | "personal" | "keyboard" | "sequence" | "year" | "repeat";
  message: string;
}

export interface AnalyzeOptions {
  /** Length required by the `minLength` rule. Shorter passwords never score above 2. Default 8. */
  minLength?: number;
  /** Words tied to the user (name, email, company) that should not add strength. */
  userInputs?: string[];
}

export interface PasswordAnalysis {
  score: Score;
  label: string;
  /** Estimated bits left after predictable parts are discounted. */
  entropyBits: number;
  /** Rough offline cracking time at 10 billion guesses per second. */
  crackTime: string;
  rules: PasswordRule[];
  warnings: PasswordWarning[];
  colorToken: ColorToken;
}

const LABELS = ["Very weak", "Weak", "Fair", "Good", "Strong"] as const;
const COLORS: readonly ColorToken[] = ["critical", "danger", "warning", "info", "success"];
/** Minimum bits for scores 1 to 4. */
const THRESHOLDS = [28, 40, 55, 70];
/** Enough to reach the top score; keeps pasted novels from costing CPU. */
const MAX_ANALYZED = 128;

const MESSAGES: Record<PasswordWarning["id"], string> = {
  common: "Contains a very common password or word",
  personal: "Contains your own details",
  keyboard: "Contains a keyboard pattern like qwerty",
  sequence: "Contains a sequence like 1234 or abcd",
  year: "Contains a year",
  repeat: "Contains repeated characters",
};

const COMMON =
  "password passwort passw0rd letmein welcome monkey dragon master login admin administrator root guest test user default changeme secret superman batman iloveyou love princess sunshine shadow football baseball basketball soccer hockey michael jordan jennifer ashley daniel charlie freedom whatever trustno computer internet google facebook samsung apple summer winter spring autumn hello ninja access flower cheese starwars pokemon matrix killer hunter ranger buster tigger ginger pepper cookie banana orange purple silver golden company office"
    .split(" ")
    .sort((a, b) => b.length - a.length);

const KEYBOARD = ["qwertyuiop", "asdfghjkl", "zxcvbnm", "1234567890", "1qaz2wsx3edc4rfv5tgb6yhn7ujm"];
const KEYBOARD_RUNS = [...KEYBOARD, ...KEYBOARD.map((row) => [...row].reverse().join(""))];

const LEET: Record<string, string> = { "0": "o", "3": "e", "4": "a", "@": "a", "5": "s", $: "s", "7": "t", "1": "i", "!": "i" };

function crackTime(bits: number): string {
  const seconds = 2 ** (bits - 1) / 1e10;
  const tiers: [number, string][] = [
    [1, "less than a second"],
    [60, "seconds"],
    [3600, "minutes"],
    [86400, "hours"],
    [86400 * 60, "days"],
    [86400 * 730, "months"],
    [86400 * 36500, "years"],
  ];
  return tiers.find(([limit]) => seconds < limit)?.[1] ?? "centuries";
}

type WarningId = PasswordWarning["id"];

interface Estimate {
  bits: number;
  found: Set<WarningId>;
}

/**
 * Each character starts out worth `bitsPerChar`. Predictable stretches are
 * then claimed by a pattern and count only for what an attacker must guess to
 * reproduce that pattern. The first pattern to claim a character keeps it.
 */
function estimate(text: string, bitsPerChar: number, personal: string[], repeatsFirst: boolean): Estimate {
  const lower = text.replace(/[A-Z]/g, (c) => c.toLowerCase());
  const claimed: boolean[] = Array(text.length).fill(false);
  const found = new Set<WarningId>();
  let bits = 0;

  const claim = (start: number, length: number, cost: number, id?: WarningId) => {
    if (claimed.slice(start, start + length).includes(true)) return false;
    claimed.fill(true, start, start + length);
    // A pattern can never be worth more than the same characters at random.
    bits += Math.min(cost, length * bitsPerChar);
    if (id) found.add(id);
    return true;
  };

  const claimRepeats = () => {
    // "aaaa" costs one "a" plus a count; "xk4xk4" costs one "xk4".
    for (const m of lower.matchAll(/(.)\1{2,}|(..+?)\2+/gs)) {
      const length = m[0].length;
      if (m[2] && length < 6) continue; // "anan" in banana is not a pattern
      const unit = (m[1] ?? m[2])!.length;
      const inner = weakest(text.slice(m.index, m.index + unit), bitsPerChar, personal);
      if (claim(m.index, length, inner.bits + Math.log2(length / unit), "repeat")) inner.found.forEach((id) => found.add(id));
    }
  };

  const claimWord = (haystack: string, word: string, cost: number, id: WarningId) => {
    for (let at = haystack.indexOf(word); at !== -1; at = haystack.indexOf(word, at + word.length)) {
      // Capitals and l33t swaps add a couple of guesses, not real strength.
      claim(at, word.length, cost + (text.slice(at, at + word.length) === word ? 0 : 2), id);
    }
  };

  if (repeatsFirst) claimRepeats();

  const unleet = lower.replace(/[0134570@$!]/g, (c) => LEET[c] ?? c);
  const spellings = [lower, unleet, unleet.replace(/i/g, (c, at: number) => (/[1!]/.test(lower[at]!) ? "l" : c))];
  for (const spelling of spellings) {
    for (const word of personal) claimWord(spelling, word, 3, "personal");
    for (const word of COMMON) claimWord(spelling, word, 7, "common");
  }

  for (const m of lower.matchAll(/(?:19|20)\d\d/g)) claim(m.index, 4, 7, "year");

  // Keyboard walks (4+ keys) and alphabetical or numeric runs (3+ characters).
  for (let i = 0; i < lower.length; i++) {
    let run = 1;
    const step = lower.charCodeAt(i + 1) - lower.charCodeAt(i);
    if (Math.abs(step) === 1) {
      while (/[a-z0-9]/.test(lower[i + run] ?? "") && lower.charCodeAt(i + run) - lower.charCodeAt(i + run - 1) === step) run++;
    }
    let walk = 3;
    while (i + walk < lower.length && KEYBOARD_RUNS.some((row) => row.includes(lower.slice(i, i + walk + 1)))) walk++;

    if (run >= 3 && run >= walk && /[a-z0-9]/.test(lower[i]!)) {
      if (claim(i, run, 5 + Math.log2(run), "sequence")) i += run - 1;
    } else if (walk >= 4) {
      if (claim(i, walk, 6 + Math.log2(walk), "keyboard")) i += walk - 1;
    }
  }

  if (!repeatsFirst) claimRepeats();

  // Pronounceable letter runs are probably words, and English carries far
  // less information per letter than random text.
  const claimWordLike = (source: string, min: number) => {
    for (const m of source.matchAll(/[a-z]+/g)) {
      const original = text.slice(m.index, m.index + m[0].length);
      const plainCase = !/[A-Z]/.test(original.slice(1)) || !/[a-z]/.test(original);
      if (m[0].length >= min && plainCase && /[aeiouy]/.test(m[0]) && !/[^aeiouy]{5}/.test(m[0])) {
        claim(m.index, m[0].length, m[0].length * 2.5);
      }
    }
  };
  claimWordLike(lower, 4);
  claimWordLike(unleet, 6);

  return { bits: bits + claimed.filter((c) => !c).length * bitsPerChar, found };
}

/** Attackers take the cheapest reading, so try both orders and keep the lower. */
function weakest(text: string, bitsPerChar: number, personal: string[]): Estimate {
  const a = estimate(text, bitsPerChar, personal, false);
  const b = estimate(text, bitsPerChar, personal, true);
  return b.bits < a.bits ? b : a;
}

/**
 * Scores a password without any network call or dictionary download. The
 * result is an estimate: it cannot know that a password has leaked.
 */
export function analyzePassword(password: string, options: AnalyzeOptions = {}): PasswordAnalysis {
  const { minLength = 8, userInputs = [] } = options;
  const has = {
    upper: /\p{Lu}/u.test(password),
    lower: /\p{Ll}/u.test(password),
    digit: /\p{N}/u.test(password),
    symbol: /[^\p{L}\p{N}]/u.test(password),
  };
  const longEnough = [...password].length >= minLength;

  const text = password.slice(0, MAX_ANALYZED);
  const pool =
    (/[a-z]/.test(text) ? 26 : 0) +
    (/[A-Z]/.test(text) ? 26 : 0) +
    (/[0-9]/.test(text) ? 10 : 0) +
    (/[\x20-\x2f\x3a-\x40\x5b-\x60\x7b-\x7e]/.test(text) ? 33 : 0) +
    (/[^\x20-\x7e]/.test(text) ? 100 : 0);
  const bitsPerChar = Math.log2(Math.max(pool, 2));

  const personal = userInputs.flatMap((s) => s.toLowerCase().split(/[^\p{L}\p{N}]+/u)).filter((w) => w.length >= 3);
  const { bits, found } = weakest(text, bitsPerChar, personal);

  let score = THRESHOLDS.filter((t) => bits >= t).length;
  if (!longEnough) score = Math.min(score, 2);

  return {
    score: score as Score,
    label: LABELS[score]!,
    entropyBits: Math.round(bits * 10) / 10,
    crackTime: crackTime(bits),
    rules: [
      { id: "minLength", label: `At least ${minLength} characters`, passed: longEnough },
      { id: "uppercase", label: "An uppercase letter", passed: has.upper },
      { id: "lowercase", label: "A lowercase letter", passed: has.lower },
      { id: "number", label: "A number", passed: has.digit },
      { id: "symbol", label: "A symbol", passed: has.symbol },
    ],
    warnings: [...found].map((id) => ({ id, message: MESSAGES[id] })),
    colorToken: COLORS[score]!,
  };
}
