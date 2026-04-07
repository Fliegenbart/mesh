import { z } from "zod";

import { CareerGraphSchema } from "../../../../packages/shared/src/schemas.js";
import { buildCareerGraph } from "../services/career-graph-builder.js";

const artifactSchema = z.object({
  artifactId: z.string(),
  sourceType: z.enum(["resume", "portfolio", "user_statement", "chat_snippet", "uploaded_file"]),
  label: z.string(),
  text: z.string().optional(),
  approved: z.literal(true),
});

const buildCareerGraphBaseSchema = z.object({
  artifacts: z.array(artifactSchema),
});

export const buildCareerGraphInputSchema = z.union([
  buildCareerGraphBaseSchema.extend({
    mode: z.literal("replace"),
  }),
  buildCareerGraphBaseSchema.extend({
    mode: z.literal("merge"),
    existingCareerGraph: CareerGraphSchema,
  }),
]);

export function handleBuildCareerGraph(input: unknown) {
  return buildCareerGraph(buildCareerGraphInputSchema.parse(input));
}
