import { z } from "zod";

import { explainMatch } from "../services/explanation-engine.js";

const breakdownSchema = z.object({
  capabilityFit: z.number().min(0).max(100),
  workstyleFit: z.number().min(0).max(100),
  aiLeverageFit: z.number().min(0).max(100),
  motivationFit: z.number().min(0).max(100),
  teamContextFit: z.number().min(0).max(100),
  practicalFit: z.number().min(0).max(100),
  penalties: z.number().min(0).max(100),
});

const matchResultSchema = z.object({
  missionId: z.string(),
  hardFilterStatus: z.enum(["pass", "watch", "fail"]),
  matchScore: z.number().min(0).max(100),
  confidenceScore: z.number().min(0).max(100),
  topReasons: z.array(z.string()),
  watchouts: z.array(z.string()),
  suggestedQuestions: z.array(z.string()),
  breakdown: breakdownSchema,
});

export const explainMatchInputSchema = z.object({
  mission: z.object({
    id: z.string(),
    title: z.string(),
  }),
  matchResult: matchResultSchema,
  detailLevel: z.enum(["short", "full"]).default("full"),
});

export function handleExplainMatch(input: unknown) {
  const parsed = explainMatchInputSchema.parse(input);
  return explainMatch(parsed);
}
