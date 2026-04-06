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
});
