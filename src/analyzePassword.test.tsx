import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { StrengthMeter, analyzePassword, usePasswordStrength } from "./index";

afterEach(cleanup);

const ids = (pw: string, userInputs?: string[]) => analyzePassword(pw, { userInputs }).warnings.map((w) => w.id);
const score = (pw: string) => analyzePassword(pw).score;

describe("scoring", () => {
  it("handles an empty string", () => {
    const r = analyzePassword("");
    expect(r).toMatchObject({ score: 0, entropyBits: 0, warnings: [], label: "Very weak", colorToken: "critical" });
    expect(r.rules.every((rule) => !rule.passed)).toBe(true);
  });

  it.each(["password123", "P@ssw0rd", "qwerty", "Summer2026!", "aaaaaaaaaaaaaaaaaaaa", "12345678901234567890", "abcabcabcabcabc", "iloveyou", "Welcome1!", "qwertyuiopasdfghjkl", "1qaz2wsx"])(
    "rates %s very weak",
    (pw) => expect(score(pw)).toBe(0),
  );

  it.each(["correct horse battery staple", "x7#Kp2!mQ9vT", "vN8$wq&Zr4^Lt6"])("rates %s strong", (pw) => {
    expect(analyzePassword(pw)).toMatchObject({ score: 4, warnings: [], colorToken: "success" });
  });

  it("puts Tr0ub4dor&3 well below a random password of the same length", () => {
    expect(score("Tr0ub4dor&3")).toBeLessThanOrEqual(2);
    expect(score("x7#Kp2!mQ9v")).toBeGreaterThanOrEqual(3);
  });

  it("matches log2(pool^length) when nothing is predictable", () => {
    expect(analyzePassword("x7#Kp2!mQ9vT").entropyBits).toBeCloseTo(12 * Math.log2(95), 1);
  });

  it("never drops when a random character is appended", () => {
    let previous = 0;
    for (let i = 1; i <= 14; i++) {
      const { entropyBits } = analyzePassword("vN8$wq&Zr4^Lt6".slice(0, i));
      expect(entropyBits).toBeGreaterThanOrEqual(previous);
      previous = entropyBits;
    }
  });

  it("caps passwords under minLength at 2", () => {
    expect(analyzePassword("x7#Kp2!mQ9vT", { minLength: 16 }).score).toBe(2);
  });

  it("gives a crack time that grows with strength", () => {
    expect(analyzePassword("qwerty").crackTime).toBe("less than a second");
    expect(analyzePassword("vN8$wq&Zr4^Lt6").crackTime).toBe("centuries");
  });
});

describe("rules", () => {
  it("reports each one", () => {
    const passed = (pw: string) => analyzePassword(pw, { minLength: 10 }).rules.filter((r) => r.passed).map((r) => r.id);
    expect(passed("Ab1!")).toEqual(["uppercase", "lowercase", "number", "symbol"]);
    expect(passed("abcdefghij")).toEqual(["minLength", "lowercase"]);
    expect(passed("ÉCOLE été")).toEqual(["uppercase", "lowercase", "symbol"]);
    expect(analyzePassword("x", { minLength: 10 }).rules[0]!.label).toBe("At least 10 characters");
  });

  it("counts an emoji as one character", () => {
    expect(analyzePassword("😀😎🎉🔥", { minLength: 5 }).rules[0]!.passed).toBe(false);
  });
});

describe("warnings", () => {
  it("names the pattern", () => {
    expect(ids("xkaaaaz")).toEqual(["repeat"]);
    expect(ids("zk1234w")).toEqual(["sequence"]);
    expect(ids("zk9876w")).toEqual(["sequence"]);
    expect(ids("7ABCD7")).toEqual(["sequence"]);
    expect(ids("7asdfgh7")).toEqual(["keyboard"]);
    expect(ids("7poiuy7")).toEqual(["keyboard"]);
    expect(ids("kz1987vw")).toEqual(["year"]);
    expect(ids("x9$k4x9$k4")).toEqual(["repeat"]);
  });

  it("charges a repeated block once, whatever the block is", () => {
    expect(ids("abcabcabcabc")).toEqual(["repeat", "sequence"]);
    expect(ids("banana")).toEqual(["common"]);
    const once = analyzePassword("x9$k4").entropyBits;
    expect(analyzePassword("x9$k4x9$k4x9$k4x9$k4").entropyBits).toBeCloseTo(once + 2, 1);
  });

  it("sees through capitals and l33t", () => {
    for (const pw of ["PassWord", "p@$$w0rd", "adm1n", "we1c0me"]) expect(ids(pw)).toEqual(["common"]);
  });

  it("flags the user's own details", () => {
    expect(ids("priya!7Kq", ["priya@example.com"])).toEqual(["personal"]);
    expect(ids("priya!7Kq")).toEqual([]);
  });
});

it("stays fast on a huge paste", () => {
  const start = performance.now();
  expect(analyzePassword("ab1$Zk".repeat(50_000)).score).toBeLessThan(4);
  expect(performance.now() - start).toBeLessThan(500);
});

describe("React", () => {
  it("memoizes across renders with an inline options object", () => {
    const { result, rerender } = renderHook(({ pw }) => usePasswordStrength(pw, { minLength: 10, userInputs: ["Priya"] }), {
      initialProps: { pw: "priya!7Kq" },
    });
    const first = result.current;
    expect(first.warnings[0]!.id).toBe("personal");
    rerender({ pw: "priya!7Kq" });
    expect(result.current).toBe(first);
    rerender({ pw: "other" });
    expect(result.current).not.toBe(first);
  });

  it("exposes a named meter and announces the label", () => {
    const { rerender, container } = render(<StrengthMeter password="" />);
    const meter = screen.getByRole("meter", { name: "Password strength" });
    const live = container.querySelector("[aria-live=polite]")!;
    expect(meter.getAttribute("aria-valuenow")).toBe("0");
    expect(live.textContent).toBe("");
    expect(container.querySelectorAll("[data-filled]")).toHaveLength(0);

    rerender(<StrengthMeter password="qwerty" />);
    expect(live.textContent).toBe("Very weak");
    expect(container.querySelectorAll("[data-filled]")).toHaveLength(1);

    rerender(<StrengthMeter password="x7#Kp2!mQ9vT" labels={["1", "2", "3", "4", "Stark"]} />);
    expect(meter.getAttribute("aria-valuenow")).toBe("4");
    expect(meter.getAttribute("aria-valuetext")).toBe("Stark");
    expect(container.querySelectorAll("[data-filled]")).toHaveLength(4);
  });

  it("supports classNames, unstyled mode, colors, segments, labelPosition, renderLabel and children", () => {
    const { container, rerender } = render(
      <StrengthMeter
        password="x7#Kp2!mQ9vT"
        segments={5}
        labelPosition="top"
        colors={{ success: "#10b981" }}
        classNames={{ root: "r", bar: "b", segment: "s", filled: "f", empty: "e", label: "l" }}
        renderLabel={({ text, score }) => `${text} (${score}/4)`}
      />,
    );
    const root = container.firstElementChild!;
    expect(root.className).toBe("r");
    expect(root.getAttribute("data-color")).toBe("success");
    expect(root.firstElementChild!.className).toBe("l");
    expect(root.firstElementChild!.textContent).toBe("Strong (4/4)");
    expect(container.querySelectorAll(".s")).toHaveLength(5);
    expect(container.querySelectorAll(".f")).toHaveLength(5);
    expect((container.querySelector(".s") as HTMLElement).style.backgroundColor).toBe("rgb(16, 185, 129)");

    const unstyled = render(
      <StrengthMeter password="qwerty" unstyled segments={4} classNames={{ bar: "ub", segment: "us", filled: "uf", empty: "ue" }} />,
    );
    expect((unstyled.container.querySelector(".ub") as HTMLElement).getAttribute("style")).toBeNull();
    expect((unstyled.container.querySelector(".us") as HTMLElement).getAttribute("style")).toBeNull();
    expect(unstyled.container.querySelectorAll(".uf")).toHaveLength(1);
    expect(unstyled.container.querySelectorAll(".ue")).toHaveLength(3);

    rerender(
      <StrengthMeter password="x7#Kp2!mQ9vT">
        {({ score, label }) => <p data-testid="custom">{`${label}:${score}`}</p>}
      </StrengthMeter>,
    );
    expect(screen.getByTestId("custom").textContent).toBe("Strong:4");
  });
});
