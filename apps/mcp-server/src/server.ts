import { handleBuildCareerGraph } from "./tools/build-career-graph";
import { handleExplainMatch } from "./tools/explain-match";
import { handleRankMissions } from "./tools/rank-missions";
import { handleSaveInterest } from "./tools/save-interest";
import { noAuthSecurity, saveInterestSecurity } from "./auth/security-schemes";

export function createServerMetadata() {
  return {
    name: "mesh",
    version: "0.1.0",
  };
}

export const toolSecuritySchemes = {
  build_career_graph: noAuthSecurity,
  rank_missions: noAuthSecurity,
  explain_match: noAuthSecurity,
  save_interest: saveInterestSecurity,
} as const;

export const toolRegistry = {
  build_career_graph: handleBuildCareerGraph,
  explain_match: handleExplainMatch,
  rank_missions: handleRankMissions,
  save_interest: handleSaveInterest,
};
