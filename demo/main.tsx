import { StrengthMeter, usePasswordStrength } from "@ambar-bidkar/react-password-strength-meter";
import { useState } from "react";
import { createRoot } from "react-dom/client";
import { CopyBlock } from "./CopyBlock";
import "./base.css";
import "./demo.css";

const SAMPLES = ["password123", "Summer2026!", "Tr0ub4dor&3", "x7#Kp2!mQ9v", "correct horse battery staple"];
const MIN_LENGTH = 10;

const USAGE = `import { StrengthMeter, usePasswordStrength } from "@ambar-bidkar/react-password-strength-meter";

function PasswordField() {
  const [password, setPassword] = useState("");
  const { rules, warnings } = usePasswordStrength(password, { minLength: 10 });

  return (
    <div className="space-y-2">
      <input
        type="password"
        autoComplete="new-password"
        className="w-full rounded-lg border px-3 py-2"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <StrengthMeter password={password} minLength={10} className="text-sm" />
      <ul className="text-sm">
        {rules.map((r) => (
          <li key={r.id} className={r.passed ? "text-green-700" : "text-slate-500"}>
            {r.label}
          </li>
        ))}
      </ul>
      {warnings.map((w) => <p key={w.id} className="text-sm text-amber-700">{w.message}</p>)}
    </div>
  );
}`;

function App() {
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(true);
  const { score, entropyBits, crackTime, rules, warnings } = usePasswordStrength(password, { minLength: MIN_LENGTH });

  return (
    <main>
      <header>
        <h1>react-password-strength-meter</h1>
        <p className="muted">
          Scores a password as you type and says what makes it weak. An analyzer, a hook and an accessible meter, with no dependencies. Nothing you type leaves this page.
        </p>
      </header>

      <section className="panel stage" aria-label="Password tester">
        <div className="field">
          <label htmlFor="pw">Password</label>
          <div>
            <input
              id="pw"
              type={visible ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Type or pick a sample"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
            />
            <button onClick={() => setVisible((v) => !v)}>{visible ? "Hide" : "Show"}</button>
          </div>
        </div>
        <StrengthMeter password={password} minLength={MIN_LENGTH} />
        <dl className="stats">
          <div><dt>Score</dt><dd>{score} of 4</dd></div>
          <div><dt>Estimated entropy</dt><dd>{entropyBits} bits</dd></div>
          <div><dt>Offline crack time</dt><dd>{password ? crackTime : "–"}</dd></div>
        </dl>
        <div className="lists">
          <div>
            <h2>Rules</h2>
            <ul>
              {rules.map((r) => (
                <li key={r.id} className={r.passed ? "pass" : "fail"}>
                  <span aria-label={r.passed ? "Met:" : "Not met:"} role="img">{r.passed ? "✓" : "○"}</span>
                  <span>{r.label}</span>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2>Warnings</h2>
            {warnings.length ? (
              <ul>
                {warnings.map((w) => (
                  <li key={w.id} className="warn"><span aria-hidden="true">!</span><span>{w.message}</span></li>
                ))}
              </ul>
            ) : (
              <p className="muted">{password ? "No predictable patterns found." : "Patterns show up here."}</p>
            )}
          </div>
        </div>
      </section>

      <section className="panel samples">
        <h2>Try a sample</h2>
        <div className="row">
          {SAMPLES.map((s) => <button key={s} onClick={() => setPassword(s)}><code>{s}</code></button>)}
        </div>
      </section>

      <CopyBlock title="Install" code="npm i @ambar-bidkar/react-password-strength-meter" />
      <CopyBlock title="Usage with Tailwind" code={USAGE} />
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<App />);
