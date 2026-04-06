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

export const toolMetadata = {
  build_career_graph: {
    name: "build_career_graph",
    description: "Build a career graph from approved artifacts.",
    securitySchemes: noAuthSecurity,
  },
  rank_missions: {
    name: "rank_missions",
    description: "Rank missions against a career graph.",
    securitySchemes: noAuthSecurity,
  },
  explain_match: {
    name: "explain_match",
    description: "Explain why a mission matches or fails.",
    securitySchemes: noAuthSecurity,
  },
  save_interest: {
    name: "save_interest",
    description: "Save a mission interest for the current user.",
    securitySchemes: saveInterestSecurity,
  },
} as const;

export function getToolDescriptors() {
  return Object.entries(toolMetadata).map(([name, metadata]) => ({
    name,
    description: metadata.description,
    securitySchemes: metadata.securitySchemes,
  }));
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
