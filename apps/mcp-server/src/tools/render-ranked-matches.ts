import { z } from "zod";

import { RANKED_MATCHES_TEMPLATE_URI } from "../ui/resources.js";

const breakdownSchema = z.object({
  capabilityFit: z.number().min(0).max(100),
  workstyleFit: z.number().min(0).max(100),
  aiLeverageFit: z.number().min(0).max(100),
  motivationFit: z.number().min(0).max(100),
  teamContextFit: z.number().min(0).max(100),
  practicalFit: z.number().min(0).max(100),
  penalties: z.number().min(0).max(100),
});

const rankedMissionSchema = z.object({
  missionId: z.string(),
  hardFilterStatus: z.enum(["pass", "watch", "fail"]),
  matchScore: z.number().min(0).max(100),
  confidenceScore: z.number().min(0).max(100),
  topReasons: z.array(z.string()),
  watchouts: z.array(z.string()),
  suggestedQuestions: z.array(z.string()),
  breakdown: breakdownSchema,
});

export const renderRankedMatchesInputSchema = z.object({
  results: z.array(rankedMissionSchema),
  careerGraphSummary: z.object({
    strongestCapabilities: z.array(z.string()),
    strongestMotivations: z.array(z.string()),
  }),
  viewMode: z.enum(["top3", "top10"]).optional(),
});

export function handleRenderRankedMatches(input: unknown) {
  const parsed = renderRankedMatchesInputSchema.parse(input);

  return {
    structuredContent: {
      results: parsed.results.map((result) => ({
        missionId: result.missionId,
        matchScore: result.matchScore,
        confidenceScore: result.confidenceScore,
        topReasons: result.topReasons,
        watchouts: result.watchouts,
      })),
    },
    _meta: {
      ui: {
        resourceUri: RANKED_MATCHES_TEMPLATE_URI,
      },
      "openai/outputTemplate": RANKED_MATCHES_TEMPLATE_URI,
      missionLookup: Object.fromEntries(parsed.results.map((result) => [result.missionId, result])),
      scoreBreakdowns: Object.fromEntries(parsed.results.map((result) => [result.missionId, result.breakdown])),
      careerGraphSummary: parsed.careerGraphSummary,
      viewMode: parsed.viewMode ?? "top3",
    },
  };
}
