import { describe, expect, it } from "vitest";

import { getToolDescriptors, toolRegistry } from "../../apps/mcp-server/src/server";
import { handleRenderRankedMatches } from "../../apps/mcp-server/src/tools/render-ranked-matches";
import { getRankedMatchesResource, RANKED_MATCHES_TEMPLATE_URI } from "../../apps/mcp-server/src/ui/resources";

describe("render ranked matches", () => {
  it("returns concise structuredContent and widget-only metadata", () => {
    const output = handleRenderRankedMatches({
      results: [
        {
          missionId: "m1",
          matchScore: 88,
          confidenceScore: 82,
          topReasons: ["Strong capability overlap"],
          watchouts: [],
          suggestedQuestions: [],
          hardFilterStatus: "pass",
          breakdown: {
            capabilityFit: 40,
            workstyleFit: 15,
            aiLeverageFit: 10,
            motivationFit: 20,
            teamContextFit: 10,
            practicalFit: 5,
            penalties: 2,
          },
        },
      ],
      careerGraphSummary: {
        strongestCapabilities: ["systems_thinking"],
        strongestMotivations: ["mission_impact"],
      },
    });

    expect(output.structuredContent.results).toHaveLength(1);
    expect(output.structuredContent.results[0]).toEqual({
      missionId: "m1",
      matchScore: 88,
      confidenceScore: 82,
      topReasons: ["Strong capability overlap"],
      watchouts: [],
    });
    expect(output._meta.ui.resourceUri).toBe(RANKED_MATCHES_TEMPLATE_URI);
    expect(output._meta["openai/outputTemplate"]).toBe(RANKED_MATCHES_TEMPLATE_URI);
    expect(output._meta.missionLookup.m1.hardFilterStatus).toBe("pass");
    expect(output._meta.scoreBreakdowns.m1.capabilityFit).toBe(40);
  });

  it("registers the render tool and exposes the widget resource template", () => {
    const descriptor = getToolDescriptors().find((item) => item.name === "render_ranked_matches");
    const resource = getRankedMatchesResource();

    expect(descriptor?.securitySchemes).toEqual([{ type: "noauth" }]);
    expect(typeof toolRegistry.render_ranked_matches).toBe("function");
    expect(handleRenderRankedMatches).toBeTypeOf("function");
    expect(resource.uri).toBe(RANKED_MATCHES_TEMPLATE_URI);
    expect(resource.mimeType).toBe("text/html;profile=mcp-app");
    expect(resource.text).toContain("<div id=\"root\"></div>");
    expect(resource.text).toContain("/widget/main.js");
  });
});
