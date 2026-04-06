import { describe, expect, it } from "vitest";

import { explainMatch } from "../../apps/mcp-server/src/services/explanation-engine";
import { handleExplainMatch } from "../../apps/mcp-server/src/tools/explain-match";
import { getToolDescriptors } from "../../apps/mcp-server/src/server";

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

  it("describes failed matches as not a fit", () => {
    const output = explainMatch({
      mission: {
        id: "mission-3",
        title: "Failed mission",
      },
      matchResult: {
        missionId: "mission-3",
        hardFilterStatus: "fail",
        matchScore: 12,
        confidenceScore: 50,
        topReasons: [],
        watchouts: [],
        suggestedQuestions: [],
        breakdown: {
          capabilityFit: 5,
          workstyleFit: 0,
          aiLeverageFit: 0,
          motivationFit: 0,
          teamContextFit: 0,
          practicalFit: 0,
          penalties: 25,
        },
      },
      detailLevel: "full",
    });

    expect(output.explanation).toContain("does not look like a fit");
    expect(output.explanation).not.toContain("looks promising");
  });

  it("exposes noauth metadata through the runtime descriptor helper", () => {
    const descriptor = getToolDescriptors().find((item) => item.name === "explain_match");

    expect(descriptor?.securitySchemes).toEqual([
      { type: "noauth" },
    ]);
  });
});
