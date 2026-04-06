import { describe, expect, it } from "vitest";

import { buildCareerGraph } from "../../apps/mcp-server/src/services/career-graph-builder";

describe("buildCareerGraph", () => {
  it("extracts structured signals from approved artifacts", () => {
    const result = buildCareerGraph({
      artifacts: [
        {
          artifactId: "resume-1",
          sourceType: "resume",
          label: "Resume",
          text: "Built async operating systems, wrote documentation, led stakeholders, and designed AI workflows.",
          approved: true,
        },
        {
          artifactId: "note-1",
          sourceType: "user_statement",
          label: "Personal note",
          text: "I enjoy messy zero-to-one work and mission-driven teams.",
          approved: true,
        },
      ],
      mode: "replace",
    });

    expect(result.careerGraph.capability.map((item) => item.key)).toContain("product_strategy");
    expect(result.careerGraph.workstyle.map((item) => item.key)).toContain("async_execution");
    expect(result.careerGraph.aiLeverage.map((item) => item.key)).toContain("ai_workflow_design");
    expect(result.careerGraph.motivation.map((item) => item.key)).toContain("mission_impact");
    expect(result.careerGraph.evidence).toHaveLength(2);
    expect(result.sourceAudit).toHaveLength(2);
    expect(result.missingSignals).toEqual([]);
    expect(result.confidence.overall).toBeGreaterThan(0);
  });
});
