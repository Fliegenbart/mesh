import { z } from "zod";

import { CareerGraphSchema } from "../../../../packages/shared/src/schemas";
import { buildCareerGraph } from "../services/career-graph-builder";

const artifactSchema = z.object({
  artifactId: z.string(),
  sourceType: z.enum(["resume", "portfolio", "user_statement", "chat_snippet", "uploaded_file"]),
  label: z.string(),
  text: z.string().optional(),
  approved: z.literal(true),
});

export const buildCareerGraphInputSchema = z.object({
  artifacts: z.array(artifactSchema),
}).and(
  z.union([
    z.object({
      mode: z.literal("replace"),
      existingCareerGraph: z.undefined().optional(),
    }),
    z.object({
      mode: z.literal("merge"),
      existingCareerGraph: CareerGraphSchema,
    }),
  ]),
);

export function handleBuildCareerGraph(input: unknown) {
  return buildCareerGraph(buildCareerGraphInputSchema.parse(input));
}
