import { handleBuildCareerGraph } from "./tools/build-career-graph";
import { handleRankMissions } from "./tools/rank-missions";

export function createServerMetadata() {
  return {
    name: "mesh",
    version: "0.1.0",
  };
}

export const toolRegistry = {
  build_career_graph: handleBuildCareerGraph,
  rank_missions: handleRankMissions,
};
