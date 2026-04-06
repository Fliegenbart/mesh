import { z } from "zod";

import { buildCareerGraph } from "../services/career-graph-builder";

export const buildCareerGraphInputSchema = z.object({
  artifacts: z.array(
    z.object({
      artifactId: z.string(),
      sourceType: z.enum(["resume", "portfolio", "user_statement", "chat_snippet", "uploaded_file"]),
      label: z.string(),
      text: z.string().optional(),
      approved: z.literal(true),
    }),
  ),
  existingCareerGraph: z.unknown().optional(),
  mode: z.enum(["replace", "merge"]),
});

export function handleBuildCareerGraph(input: unknown) {
  return buildCareerGraph(buildCareerGraphInputSchema.parse(input));
}
