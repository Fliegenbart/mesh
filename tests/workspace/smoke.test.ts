import { describe, expect, it } from "vitest";

import { createServerMetadata } from "../../apps/mcp-server/src/server";
import { matchWeights } from "../../packages/shared/src/scoring";

describe("workspace bootstrap", () => {
  it("exports server metadata and normalized match weights", () => {
    expect(createServerMetadata()).toEqual({
      name: "mesh",
      version: "0.1.0",
    });

    const total = Object.values(matchWeights).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(100);
  });
});
