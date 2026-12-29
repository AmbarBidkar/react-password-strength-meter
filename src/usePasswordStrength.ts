import { useMemo } from "react";
import { analyzePassword } from "./analyzePassword";
import type { AnalyzeOptions, PasswordAnalysis } from "./analyzePassword";

/** Memoized `analyzePassword`. An inline `userInputs` array is fine. */
export function usePasswordStrength(password: string, options: AnalyzeOptions = {}): PasswordAnalysis {
  const { minLength } = options;
  const personal = options.userInputs?.join("\n") ?? "";
  return useMemo(
    () => analyzePassword(password, { minLength, userInputs: personal.split("\n") }),
    [password, minLength, personal],
  );
}
