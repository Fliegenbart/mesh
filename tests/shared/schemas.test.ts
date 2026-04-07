import { describe, expect, it } from "vitest";

import { CareerGraphSchema, EvidenceSchema, GraphSignalSchema, MissionSchema } from "../../packages/shared/src/schemas";

describe("shared schemas", () => {
  it("parses evidence and graph signals", () => {
    const evidence = EvidenceSchema.parse({
      id: "e1",
      sourceType: "resume",
      label: "Resume",
      excerpt: "Built internal tools.",
      approved: true,
      confidence: 0.9,
    });

    const signal = GraphSignalSchema.parse({
      key: "systems_thinking",
      label: "Systems thinking",
      weight: 0.8,
      evidenceIds: ["e1"],
      confidence: 0.8,
    });

    expect(evidence.id).toBe("e1");
    expect(signal.key).toBe("systems_thinking");
  });

  it("parses a minimal mission", () => {
    const mission = MissionSchema.parse({
      id: "mission-1",
      title: "AI Operations Lead",
      problemStatement: "Improve internal execution quality.",
      desiredOutcomes: ["Reduce delivery risk"],
      teamContext: ["Small cross-functional team"],
      requiredSkills: [{ key: "ops", label: "Operations", importance: "must" }],
      aiMaturity: "high",
      language: ["en"],
      timezone: { primary: "Europe/Berlin", minOverlapHours: 4 },
      contractModel: ["full-time"],
    });

    expect(mission.title).toBe("AI Operations Lead");
  });

  it("parses a minimal career graph", () => {
    const graph = CareerGraphSchema.parse({
      version: "1",
      capability: [],
      workstyle: [],
      aiLeverage: [],
      motivation: [],
      evidence: [],
      confidence: {
        overall: 0,
        capability: 0,
        workstyle: 0,
        aiLeverage: 0,
        motivation: 0,
      },
    });

    expect(graph.version).toBe("1");
  });
});
