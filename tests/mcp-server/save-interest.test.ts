import { describe, expect, it } from "vitest";

import { requireScope } from "../../apps/mcp-server/src/auth/auth-context";
import { createInterestStore } from "../../apps/mcp-server/src/services/interest-store";
import { handleSaveInterest } from "../../apps/mcp-server/src/tools/save-interest";
import { getToolDescriptors } from "../../apps/mcp-server/src/server";

describe("save interest", () => {
  it("writes idempotently for the same user and mission", async () => {
    const store = createInterestStore(new Map());

    const first = await store.save({
      userId: "user-1",
      missionId: "mission-1",
      disposition: "interested",
    });

    const second = await store.save({
      userId: "user-1",
      missionId: "mission-1",
      disposition: "interested",
    });

    expect(second.interestId).toBe(first.interestId);
    expect(second.status).toBe(first.status);
  });

  it("updates the stored disposition for the same user and mission", async () => {
    const store = createInterestStore(new Map());

    const first = await store.save({
      userId: "user-1",
      missionId: "mission-1",
      disposition: "interested",
    });

    const second = await store.save({
      userId: "user-1",
      missionId: "mission-1",
      disposition: "request_intro_draft",
    });

    expect(second.interestId).toBe(first.interestId);
    expect(second.disposition).toBe("request_intro_draft");
  });

  it("asks for OAuth when the scope is missing", async () => {
    const authError = requireScope({ scopes: [], userId: "user-1" }, "mesh.interest.write");

    expect(authError).toMatchObject({
      isError: true,
    });
    expect(authError?._meta?.["mcp/www_authenticate"]).toEqual([
      expect.stringContaining("insufficient_scope"),
    ]);
  });

  it("saves an interest when the required scope is present", async () => {
    const result = await handleSaveInterest(
      {
        missionId: "mission-2",
        disposition: "interested",
      },
      {
        userId: "user-2",
        scopes: ["mesh.interest.write"],
      },
    );

    expect(result).toMatchObject({
      saved: true,
      status: "active",
    });
    expect(result.interestId).toMatch(/^interest-/);
  });

  it("exposes oauth metadata through the runtime descriptor helper", () => {
    const descriptor = getToolDescriptors().find((item) => item.name === "save_interest");

    expect(descriptor?.securitySchemes).toEqual([
      { type: "oauth2", scopes: ["mesh.interest.write"] },
    ]);
  });
});
