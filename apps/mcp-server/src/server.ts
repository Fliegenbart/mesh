import type { z } from "zod";

import type { AuthContext } from "./auth/auth-context";
import { handleBuildCareerGraph } from "./tools/build-career-graph";
import { buildCareerGraphInputSchema } from "./tools/build-career-graph";
import { handleExplainMatch } from "./tools/explain-match";
import { explainMatchInputSchema } from "./tools/explain-match";
import { handleRankMissions } from "./tools/rank-missions";
import { rankMissionsInputSchema } from "./tools/rank-missions";
import { handleRenderRankedMatches } from "./tools/render-ranked-matches";
import { renderRankedMatchesInputSchema } from "./tools/render-ranked-matches";
import { handleSaveInterest } from "./tools/save-interest";
import { saveInterestInputSchema } from "./tools/save-interest";
import { noAuthSecurity, saveInterestSecurity } from "./auth/security-schemes";

type JsonSchema = {
  additionalProperties?: boolean;
  anyOf?: JsonSchema[];
  const?: boolean | number | string | null;
  enum?: Array<boolean | number | string>;
  items?: JsonSchema;
  properties?: Record<string, JsonSchema>;
  required?: string[];
  type?: "array" | "boolean" | "integer" | "number" | "object" | "string";
};

type ToolName = keyof typeof toolRegistry;

function unwrapSchema(schema: z.ZodTypeAny): z.ZodTypeAny {
  const typeName = schema._def.typeName;

  if (typeName === "ZodOptional" || typeName === "ZodDefault") {
    return unwrapSchema(schema._def.innerType);
  }

  return schema;
}

function zodToJsonSchema(schema: z.ZodTypeAny): JsonSchema {
  const unwrapped = unwrapSchema(schema);

  switch (unwrapped._def.typeName) {
    case "ZodObject": {
      const shape = unwrapped._def.shape();
      const properties = Object.fromEntries(
        Object.entries(shape).map(([key, value]) => [key, zodToJsonSchema(value as z.ZodTypeAny)]),
      );
      const required = Object.entries(shape)
        .filter(([, value]) => !(value as z.ZodTypeAny).isOptional())
        .map(([key]) => key);

      return {
        type: "object",
        properties,
        required,
        additionalProperties: false,
      };
    }
    case "ZodArray":
      return {
        type: "array",
        items: zodToJsonSchema(unwrapped._def.type),
      };
    case "ZodString":
      return { type: "string" };
    case "ZodNumber":
      return {
        type: unwrapped._def.checks.some((check: { kind: string }) => check.kind === "int") ? "integer" : "number",
      };
    case "ZodBoolean":
      return { type: "boolean" };
    case "ZodEnum":
      return {
        type: "string",
        enum: [...unwrapped._def.values],
      };
    case "ZodLiteral":
      return {
        const: unwrapped._def.value,
        type: typeof unwrapped._def.value === "number" ? "number" : typeof unwrapped._def.value === "boolean" ? "boolean" : "string",
      };
    case "ZodUnion":
      return {
        anyOf: unwrapped._def.options.map((option: z.ZodTypeAny) => zodToJsonSchema(option)),
      };
    default:
      return {
        type: "object",
      };
  }
}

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
    inputSchema: buildCareerGraphInputSchema,
    securitySchemes: noAuthSecurity,
  },
  rank_missions: {
    name: "rank_missions",
    description: "Rank missions against a career graph.",
    inputSchema: rankMissionsInputSchema,
    securitySchemes: noAuthSecurity,
  },
  explain_match: {
    name: "explain_match",
    description: "Explain why a mission matches or fails.",
    inputSchema: explainMatchInputSchema,
    securitySchemes: noAuthSecurity,
  },
  render_ranked_matches: {
    name: "render_ranked_matches",
    description: "Render a compact ranked match comparison widget.",
    inputSchema: renderRankedMatchesInputSchema,
    securitySchemes: noAuthSecurity,
  },
  save_interest: {
    name: "save_interest",
    description: "Save a mission interest for the current user.",
    inputSchema: saveInterestInputSchema,
    securitySchemes: saveInterestSecurity,
  },
} as const;

export function getToolDescriptors() {
  return Object.entries(toolMetadata).map(([name, metadata]) => ({
    name,
    description: metadata.description,
    inputSchema: zodToJsonSchema(metadata.inputSchema),
    securitySchemes: metadata.securitySchemes,
  }));
}

export const toolSecuritySchemes = {
  build_career_graph: noAuthSecurity,
  rank_missions: noAuthSecurity,
  explain_match: noAuthSecurity,
  render_ranked_matches: noAuthSecurity,
  save_interest: saveInterestSecurity,
} as const;

export const toolRegistry = {
  build_career_graph: handleBuildCareerGraph,
  explain_match: handleExplainMatch,
  rank_missions: handleRankMissions,
  render_ranked_matches: handleRenderRankedMatches,
  save_interest: handleSaveInterest,
};

export async function invokeTool(name: ToolName, input: unknown, authContext: AuthContext) {
  return await toolRegistry[name](input, authContext);
}
