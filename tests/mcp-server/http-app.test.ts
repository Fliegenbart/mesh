import { describe, expect, it } from "vitest";

import { createHttpApp } from "../../apps/mcp-server/src/http/app";

describe("http app", () => {
  it("exposes a health endpoint and the mesh tool registry", async () => {
    const app = createHttpApp();

    const health = await app.request("/healthz");
    const manifest = await app.request("/debug/tools");

    expect(health.status).toBe(200);
    expect(await health.text()).toContain("ok");
    expect(await manifest.text()).toContain("build_career_graph");
    expect(await manifest.text()).toContain("render_ranked_matches");
  });

  it("handles initialize, tool listing, and tool calls over /mcp", async () => {
    const app = createHttpApp();

    const initialize = await app.request("/mcp", {
      method: "POST",
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 1,
        method: "initialize",
        params: {
          clientInfo: {
            name: "mesh-test-client",
            version: "0.0.1",
          },
        },
      }),
      headers: {
        "content-type": "application/json",
      },
    });
    const initializeBody = (await initialize.json()) as {
      id: number;
      result: {
        protocolVersion: string;
        serverInfo: {
          name: string;
          version: string;
        };
      };
    };

    expect(initialize.status).toBe(200);
    expect(initializeBody.result.protocolVersion).toBe("2024-11-05");
    expect(initializeBody.result.serverInfo.name).toBe("mesh");

    const toolsList = await app.request("/mcp", {
      method: "POST",
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 2,
        method: "tools/list",
      }),
      headers: {
        "content-type": "application/json",
      },
    });
    const toolsListBody = (await toolsList.json()) as {
      result: {
        tools: Array<{ name: string }>;
      };
    };

    expect(toolsList.status).toBe(200);
    expect(toolsListBody.result.tools.map((tool) => tool.name)).toContain("build_career_graph");
    expect(toolsListBody.result.tools.map((tool) => tool.name)).toContain("render_ranked_matches");

    const toolCall = await app.request("/mcp", {
      method: "POST",
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 3,
        method: "tools/call",
        params: {
          name: "build_career_graph",
          arguments: {
            artifacts: [
              {
                artifactId: "resume-1",
                sourceType: "resume",
                label: "Resume",
                text: "Built async systems, designed AI workflows, and enjoy mission-driven work.",
                approved: true,
              },
            ],
            mode: "replace",
          },
        },
      }),
      headers: {
        "content-type": "application/json",
      },
    });
    const toolCallBody = (await toolCall.json()) as {
      result: {
        content: Array<{
          text: string;
          type: string;
        }>;
      };
    };

    expect(toolCall.status).toBe(200);
    expect(toolCallBody.result.content[0].type).toBe("json");
    expect(toolCallBody.result.content[0].text).toContain("\"version\": \"1\"");
  });
});
