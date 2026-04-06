import { describe, expect, it } from "vitest";

import { explainMatch } from "../../apps/mcp-server/src/services/explanation-engine";
import { handleExplainMatch } from "../../apps/mcp-server/src/tools/explain-match";

describe("explainMatch", () => {
  it("derives reasons, watchouts, and questions from the score breakdown", () => {
    const output = explainMatch({
      mission: {
        id: "mission-1",
        title: "Mission fit",
      },
      matchResult: {
        missionId: "mission-1",
        hardFilterStatus: "pass",
        matchScore: 78,
        confidenceScore: 91,
        topReasons: [],
        watchouts: [],
        suggestedQuestions: [],
        breakdown: {
          capabilityFit: 40,
          workstyleFit: 15,
          aiLeverageFit: 10,
          motivationFit: 20,
          teamContextFit: 10,
          practicalFit: 2,
          penalties: 5,
        },
      },
      detailLevel: "full",
    });

    expect(output.explanation).toContain("Mission fit");
    expect(output.topReasons).toEqual([
      "Strong capability overlap",
      "Mission motivation fit is strong",
    ]);
    expect(output.watchouts).toEqual([
      "Partial must-skill coverage leaves some risk",
      "Practical fit is not ideal",
    ]);
    expect(output.suggestedQuestions).toEqual([
      "What would close the capability gap most quickly?",
    ]);
  });

  it("returns the tool shape expected by the server", () => {
    const output = handleExplainMatch({
      mission: {
        id: "mission-2",
        title: "Server mission",
      },
      matchResult: {
        missionId: "mission-2",
        hardFilterStatus: "watch",
        matchScore: 66,
        confidenceScore: 80,
        topReasons: [],
        watchouts: [],
        suggestedQuestions: [],
        breakdown: {
          capabilityFit: 20,
          workstyleFit: 10,
          aiLeverageFit: 0,
          motivationFit: 10,
          teamContextFit: 5,
          practicalFit: 5,
          penalties: 10,
        },
      },
      detailLevel: "short",
    });

    expect(output).toMatchObject({
      missionId: "mission-2",
      explanation: expect.any(String),
      topReasons: expect.any(Array),
      watchouts: expect.any(Array),
      suggestedQuestions: expect.any(Array),
    });
  });
});
