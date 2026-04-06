import { describe, expect, it } from "vitest";

import { CareerGraphSchema } from "../../packages/shared/src/schemas";
import { buildCareerGraph } from "../../apps/mcp-server/src/services/career-graph-builder";
import { handleBuildCareerGraph } from "../../apps/mcp-server/src/tools/build-career-graph";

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

  it("keeps merge evidence ids unique and preserves existing data", () => {
    const existingGraph = CareerGraphSchema.parse({
      version: "1",
      capability: [],
      workstyle: [],
      aiLeverage: [],
      motivation: [],
      evidence: [
        {
          id: "evidence-1",
          sourceType: "resume",
          label: "Existing resume",
          excerpt: "Existing evidence",
          approved: true,
          confidence: 0.9,
          artifactId: "existing-1",
        },
      ],
      confidence: {
        overall: 25,
        capability: 0,
        workstyle: 0,
        aiLeverage: 0,
        motivation: 0,
      },
    });

    const result = buildCareerGraph({
      artifacts: [
        {
          artifactId: "resume-2",
          sourceType: "resume",
          label: "Resume",
          text: "Built async operating systems and designed AI workflows.",
          approved: true,
        },
      ],
      existingCareerGraph: existingGraph,
      mode: "merge",
    });

    const evidenceIds = result.careerGraph.evidence.map((item) => item.id);

    expect(evidenceIds).toContain("evidence-1");
    expect(evidenceIds).toContain("merge-evidence-2-resume-2");
    expect(new Set(evidenceIds).size).toBe(evidenceIds.length);
  });

  it("rejects merge mode without a valid existing career graph at the tool boundary", () => {
    expect(() =>
      handleBuildCareerGraph({
        artifacts: [
          {
            artifactId: "resume-3",
            sourceType: "resume",
            label: "Resume",
            text: "Built async operating systems and mission-focused workflows.",
            approved: true,
          },
        ],
        mode: "merge",
      }),
    ).toThrow();

    expect(() =>
      handleBuildCareerGraph({
        artifacts: [
          {
            artifactId: "resume-4",
            sourceType: "resume",
            label: "Resume",
            text: "Built async operating systems and mission-focused workflows.",
            approved: true,
          },
        ],
        existingCareerGraph: { version: "1" },
        mode: "merge",
      }),
    ).toThrow();
  });
});
