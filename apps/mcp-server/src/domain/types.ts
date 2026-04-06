import type { z } from "zod";

import type { CareerGraphSchema, EvidenceSchema, GraphSignalSchema } from "../../../../packages/shared/src/schemas";

export type ArtifactSourceType = "resume" | "portfolio" | "user_statement" | "chat_snippet" | "uploaded_file";

export type CareerGraphArtifact = {
  artifactId: string;
  sourceType: ArtifactSourceType;
  label: string;
  text?: string;
  approved: true;
};

export type CareerGraphBuilderInput = {
  artifacts: CareerGraphArtifact[];
  existingCareerGraph?: unknown;
  mode: "replace" | "merge";
};

export type Evidence = z.infer<typeof EvidenceSchema>;
export type GraphSignal = z.infer<typeof GraphSignalSchema>;
export type CareerGraph = z.infer<typeof CareerGraphSchema>;

export type SourceAuditRecord = {
  artifactId: string;
  sourceType: ArtifactSourceType;
  label: string;
  excerpt: string;
  matchedSignals: string[];
  approved: true;
  confidence: number;
};

export type CareerGraphBuildResult = {
  careerGraph: CareerGraph;
  missingSignals: string[];
  sourceAudit: SourceAuditRecord[];
  confidence: {
    overall: number;
    capability: number;
    workstyle: number;
    aiLeverage: number;
    motivation: number;
  };
};
