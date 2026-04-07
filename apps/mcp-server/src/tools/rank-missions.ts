import { z } from "zod";

import { CareerGraphSchema, MissionSchema } from "../../../../packages/shared/src/schemas.js";
import { rankMissions } from "../services/match-engine.js";

const rankingConfigSchema = z.object({
  minimumMustSkillCoverage: z.number().int().min(0).max(100).optional(),
  timezoneOverlapGraceHours: z.number().int().min(0).max(24).optional(),
  preferredLanguages: z.array(z.string().min(1)).optional(),
  acceptedContractModels: z.array(z.enum(["full-time", "contract", "part-time", "advisory"])).optional(),
}).optional();

export const rankMissionsInputSchema = z.object({
  careerGraph: CareerGraphSchema,
  missions: z.array(MissionSchema),
  rankingConfig: rankingConfigSchema,
});

export function handleRankMissions(input: unknown) {
  const parsed = rankMissionsInputSchema.parse(input);
  return rankMissions(parsed);
}
