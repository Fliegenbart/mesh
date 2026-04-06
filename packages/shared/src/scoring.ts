import type { z } from "zod";

import { MissionSchema } from "./schemas.js";

export type RequiredSkill = z.infer<typeof MissionSchema>["requiredSkills"][number];

export const matchWeights = {
  capabilityFit: 40,
  motivationFit: 20,
  workstyleFit: 15,
  aiLeverageFit: 10,
  teamContextFit: 10,
  practicalFit: 5,
} as const;

export function normalizePercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value * 100)));
}

export function computeMustSkillCoverage(graphKeys: string[], requiredSkills: RequiredSkill[]) {
  const mustSkills = requiredSkills.filter((skill) => skill.importance === "must");

  if (mustSkills.length === 0) {
    return 100;
  }

  const graphKeySet = new Set(graphKeys);
  const coveredMustSkills = mustSkills.filter((skill) => graphKeySet.has(skill.key)).length;

  return Math.round((coveredMustSkills / mustSkills.length) * 100);
}
