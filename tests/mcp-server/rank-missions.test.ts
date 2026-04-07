import { describe, expect, it } from "vitest";

import { rankMissions } from "../../apps/mcp-server/src/services/match-engine";

describe("rankMissions", () => {
  it("ranks the compatible mission first, filters impossible missions, and exposes the agreed result shape", () => {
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
          language: ["EN-US"],
          timezone: { primary: "Europe/Berlin", minOverlapHours: 5 },
          contractModel: ["full-time"],
        },
        {
          id: "mission-borderline",
          title: "Borderline mission",
          problemStatement: "Good work, but the timezone overlap is barely enough.",
          desiredOutcomes: ["Reasonable collaboration"],
          teamContext: ["Async-first team"],
          requiredSkills: [
            { key: "systems_thinking", label: "Systems thinking", importance: "must" },
          ],
          aiMaturity: "high",
          language: ["en"],
          timezone: { primary: "Europe/Berlin", minOverlapHours: 4 },
          contractModel: ["full-time"],
        },
        {
          id: "mission-watch",
          title: "Near-borderline mission",
          problemStatement: "Still close enough to keep in the ranked list.",
          desiredOutcomes: ["Reasonable collaboration"],
          teamContext: ["Async-first team"],
          requiredSkills: [
            { key: "systems_thinking", label: "Systems thinking", importance: "must" },
          ],
          aiMaturity: "high",
          language: ["en"],
          timezone: { primary: "Europe/Berlin", minOverlapHours: 3 },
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
          timezone: { primary: "Asia/Tokyo", minOverlapHours: 2 },
          contractModel: ["contract"],
        },
      ],
      rankingConfig: {
        minimumMustSkillCoverage: 40,
        timezoneOverlapGraceHours: 4,
      },
    });

    expect(output.results[0]).toMatchObject({
      missionId: "mission-good",
      hardFilterStatus: "pass",
      topReasons: expect.any(Array),
      watchouts: expect.any(Array),
      suggestedQuestions: expect.any(Array),
      breakdown: expect.any(Object),
    });
    expect(output.results[0]?.topReasons).toEqual([
      "Strong capability overlap",
      "Mission motivation fit is strong",
    ]);
    expect(output.results[0]?.matchScore).toBeGreaterThan(70);
    expect(output.results[1]?.missionId).toBe("mission-borderline");
    expect(output.results[1]?.hardFilterStatus).toBe("watch");
    expect(output.results).toHaveLength(3);
    expect(output.results.find((mission) => mission.missionId === "mission-watch")).toMatchObject({
      missionId: "mission-watch",
      hardFilterStatus: "watch",
    });
    expect(output.filteredOut).toHaveLength(1);
    expect(output.filteredOut[0]).toMatchObject({
      missionId: "mission-bad",
      hardFilterStatus: "fail",
      reasons: ["must_skill_coverage_below_threshold", "timezone_overlap_below_grace"],
    });
    expect(output.scoringVersion).toBe("v1");
  });

  it("keeps a mission at 3h overlap as watch and pushes a clearly incompatible one to filteredOut as fail", () => {
    const output = rankMissions({
      careerGraph: {
        version: "1",
        capability: [
          { key: "systems_thinking", label: "Systems thinking", weight: 1, evidenceIds: ["e1"], confidence: 0.9 },
        ],
        workstyle: [],
        aiLeverage: [],
        motivation: [],
        evidence: [],
        confidence: {
          overall: 90,
          capability: 90,
          workstyle: 90,
          aiLeverage: 90,
          motivation: 90,
        },
      },
      missions: [
        {
          id: "mission-watch",
          title: "Watch mission",
          problemStatement: "Close enough on timezone to stay in the list.",
          desiredOutcomes: ["Keep it visible"],
          teamContext: ["Async-first team"],
          requiredSkills: [
            { key: "systems_thinking", label: "Systems thinking", importance: "must" },
          ],
          aiMaturity: "high",
          language: ["en"],
          timezone: { primary: "Europe/Berlin", minOverlapHours: 3 },
          contractModel: ["full-time"],
        },
        {
          id: "mission-fail",
          title: "Fail mission",
          problemStatement: "Too little timezone overlap to work well.",
          desiredOutcomes: ["Skip it"],
          teamContext: ["Async-first team"],
          requiredSkills: [
            { key: "systems_thinking", label: "Systems thinking", importance: "must" },
          ],
          aiMaturity: "high",
          language: ["en"],
          timezone: { primary: "Europe/Berlin", minOverlapHours: 2 },
          contractModel: ["full-time"],
        },
      ],
      rankingConfig: {
        timezoneOverlapGraceHours: 4,
      },
    });

    expect(output.results).toHaveLength(1);
    expect(output.results[0]).toMatchObject({
      missionId: "mission-watch",
      hardFilterStatus: "watch",
    });
    expect(output.filteredOut).toEqual([
      {
        missionId: "mission-fail",
        hardFilterStatus: "fail",
        reasons: ["timezone_overlap_below_grace"],
      },
    ]);
  });

  it("does not hard-filter language or contract when no preferences are provided", () => {
    const output = rankMissions({
      careerGraph: {
        version: "1",
        capability: [
          { key: "systems_thinking", label: "Systems thinking", weight: 1, evidenceIds: ["e1"], confidence: 0.9 },
        ],
        workstyle: [],
        aiLeverage: [],
        motivation: [],
        evidence: [],
        confidence: {
          overall: 80,
          capability: 80,
          workstyle: 80,
          aiLeverage: 80,
          motivation: 80,
        },
      },
      missions: [
        {
          id: "mission-open",
          title: "Open mission",
          problemStatement: "Systems work for a multilingual team.",
          desiredOutcomes: ["Better execution"],
          teamContext: ["Async-first team"],
          requiredSkills: [
            { key: "systems_thinking", label: "Systems thinking", importance: "must" },
          ],
          aiMaturity: "high",
          language: ["ja"],
          timezone: { primary: "Europe/Berlin", minOverlapHours: 5 },
          contractModel: ["contract"],
        },
      ],
    });

    expect(output.results).toHaveLength(1);
    expect(output.filteredOut).toHaveLength(0);
    expect(output.results[0]?.missionId).toBe("mission-open");
  });
});
