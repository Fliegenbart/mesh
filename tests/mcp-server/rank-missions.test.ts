import { describe, expect, it } from "vitest";

import { rankMissions } from "../../apps/mcp-server/src/services/match-engine";

describe("rankMissions", () => {
  it("ranks the compatible mission first and filters the incompatible one", () => {
    const output = rankMissions({
      careerGraph: {
        version: "1",
        capability: [
          { key: "systems_thinking", label: "Systems thinking", weight: 1, evidenceIds: ["e1"], confidence: 0.9 },
        ],
        workstyle: [
          { key: "async_execution", label: "Async execution", weight: 1, evidenceIds: ["e1"], confidence: 0.9 },
        ],
        aiLeverage: [
          { key: "ai_workflow_design", label: "AI workflow design", weight: 1, evidenceIds: ["e1"], confidence: 0.9 },
        ],
        motivation: [
          { key: "mission_impact", label: "Mission impact", weight: 1, evidenceIds: ["e1"], confidence: 0.9 },
        ],
        evidence: [],
        confidence: {
          overall: 92,
          capability: 92,
          workstyle: 92,
          aiLeverage: 92,
          motivation: 92,
        },
      },
      missions: [
        {
          id: "mission-good",
          title: "Good mission",
          problemStatement: "Improve operating systems for a mission-driven product team.",
          desiredOutcomes: ["Better execution"],
          teamContext: ["Async-first team"],
          requiredSkills: [
            { key: "systems_thinking", label: "Systems thinking", importance: "must" },
            { key: "ai_workflow_design", label: "AI workflow design", importance: "should" },
          ],
          aiMaturity: "high",
          language: ["en"],
          timezone: { primary: "Europe/Berlin", minOverlapHours: 4 },
          contractModel: ["full-time"],
        },
        {
          id: "mission-bad",
          title: "Bad mission",
          problemStatement: "Operate only in Japanese on a contract basis.",
          desiredOutcomes: ["Localized work"],
          teamContext: ["On-site only"],
          requiredSkills: [{ key: "sales", label: "Sales", importance: "must" }],
          aiMaturity: "low",
          language: ["ja"],
          timezone: { primary: "Asia/Tokyo", minOverlapHours: 8 },
          contractModel: ["contract"],
        },
      ],
    });

    expect(output.results[0]?.missionId).toBe("mission-good");
    expect(output.results[0]?.matchScore).toBeGreaterThan(70);
    expect(output.filteredOut.map((item) => item.missionId)).toContain("mission-bad");
    expect(output.scoringVersion).toBe("v1");
  });
});
