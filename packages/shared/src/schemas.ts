import { z } from "zod";

export const EvidenceSchema = z.object({
  id: z.string(),
  sourceType: z.enum(["resume", "portfolio", "user_statement", "chat_snippet", "uploaded_file"]),
  label: z.string(),
  excerpt: z.string(),
  artifactId: z.string().optional(),
  approved: z.boolean(),
  confidence: z.number().min(0).max(1),
});

export const GraphSignalSchema = z.object({
  key: z.string(),
  label: z.string(),
  weight: z.number().min(0).max(1),
  evidenceIds: z.array(z.string()),
  confidence: z.number().min(0).max(1),
});

export const CareerGraphSchema = z.object({
  version: z.literal("1"),
  capability: z.array(GraphSignalSchema),
  workstyle: z.array(GraphSignalSchema),
  aiLeverage: z.array(GraphSignalSchema),
  motivation: z.array(GraphSignalSchema),
  evidence: z.array(EvidenceSchema),
  confidence: z.object({
    overall: z.number().min(0).max(100),
    capability: z.number().min(0).max(100),
    workstyle: z.number().min(0).max(100),
    aiLeverage: z.number().min(0).max(100),
    motivation: z.number().min(0).max(100),
  }),
});

export const MissionSchema = z.object({
  id: z.string(),
  title: z.string(),
  problemStatement: z.string(),
  desiredOutcomes: z.array(z.string()),
  teamContext: z.array(z.string()),
  requiredSkills: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      importance: z.enum(["must", "should", "nice"]),
    }),
  ),
  aiMaturity: z.enum(["low", "medium", "high", "ai-native"]),
  language: z.array(z.string()).min(1),
  timezone: z.object({
    primary: z.string(),
    minOverlapHours: z.number().int().min(0).max(24).optional(),
  }),
  contractModel: z.array(z.enum(["full-time", "contract", "part-time", "advisory"])).min(1),
});
