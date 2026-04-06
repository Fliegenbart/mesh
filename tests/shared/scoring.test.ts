import { describe, expect, it } from "vitest";

import { computeMustSkillCoverage, matchWeights, normalizePercent } from "../../packages/shared/src/scoring";

describe("shared scoring", () => {
  it("keeps weights normalized to 100", () => {
    const total = Object.values(matchWeights).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(100);
  });

  it("computes must-skill coverage from overlapping keys", () => {
    const coverage = computeMustSkillCoverage(
      ["systems_thinking", "async_execution"],
      [
        { key: "systems_thinking", importance: "must", label: "Systems thinking" },
        { key: "ai_ops", importance: "must", label: "AI ops" },
        { key: "experimentation", importance: "should", label: "Experimentation" },
      ],
    );

    expect(coverage).toBe(50);
  });

  it("normalizes values into integer percentages", () => {
    expect(normalizePercent(0.376)).toBe(38);
    expect(normalizePercent(1.4)).toBe(100);
    expect(normalizePercent(-0.2)).toBe(0);
  });
});
