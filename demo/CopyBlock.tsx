import { useState } from "react";

export function CopyBlock({ title, code }: { title: string; code: string }) {
  const [state, setState] = useState("Copy");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setState("Copied");
    } catch {
      setState("Press Ctrl+C");
    }
    setTimeout(() => setState("Copy"), 1600);
  };
  return (
    <section className="panel">
      <div className="head">
        <h2>{title}</h2>
        <button onClick={copy} aria-live="polite">{state}</button>
      </div>
      <pre tabIndex={0} aria-label={title}><code>{code}</code></pre>
    </section>
  );
}
