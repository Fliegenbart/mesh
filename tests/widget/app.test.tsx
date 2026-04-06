// @vitest-environment jsdom

import React from "react";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { MatchTable } from "../../apps/widget/src/components/MatchTable";

describe("MatchTable", () => {
  it("renders ranked matches with score and reason", () => {
    render(
      <MatchTable
        results={[
          {
            missionId: "m1",
            matchScore: 88,
            confidenceScore: 82,
            topReasons: ["Strong capability overlap"],
            watchouts: [],
          },
        ]}
      />,
    );

    expect(screen.getByText("m1")).toBeDefined();
    expect(screen.getByText("88")).toBeDefined();
    expect(screen.getAllByText("Strong capability overlap")).toHaveLength(2);
  });
});
