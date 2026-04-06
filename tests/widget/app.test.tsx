// @vitest-environment jsdom

import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { App } from "../../apps/widget/src/App";

describe("App", () => {
  beforeEach(() => {
    window.openai = undefined;
  });

  afterEach(() => {
    window.openai = undefined;
  });

  it("renders ranked matches from the bridge metadata and saves interest with a valid payload", async () => {
    const callTool = vi.fn(async () => ({ saved: true }));

    window.openai = {
      callTool,
      toolOutput: {
        results: [
          {
            missionId: "m1",
            matchScore: 88,
            confidenceScore: 82,
            topReasons: ["Strong capability overlap"],
            watchouts: ["Needs timezone check"],
          },
        ],
      },
      toolResponseMetadata: {
        viewMode: "top3",
        careerGraphSummary: {
          strongestCapabilities: ["systems_thinking"],
          strongestMotivations: ["mission_impact"],
        },
        scoreBreakdowns: {
          m1: {
            capabilityFit: 40,
            workstyleFit: 15,
            aiLeverageFit: 10,
            motivationFit: 20,
            teamContextFit: 10,
            practicalFit: 5,
            penalties: 2,
          },
        },
      },
    };

    render(<App />);

    expect(screen.getByText("m1")).toBeDefined();
    expect(screen.getByText("88")).toBeDefined();
    expect(screen.getByText("Showing top 3 matches")).toBeDefined();
    expect(screen.getByText("Strongest capability: systems_thinking")).toBeDefined();
    expect(screen.getByText("Capability fit: 40")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "Save interest" }));

    expect(callTool).toHaveBeenCalledWith("save_interest", {
      disposition: "interested",
      missionId: "m1",
    });
  });
});
