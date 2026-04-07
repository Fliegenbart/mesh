import {
  aiLeverageTaxonomy,
  capabilityTaxonomy,
  motivationTaxonomy,
  workstyleTaxonomy,
} from "../../../../packages/shared/src/taxonomies.js";
import { CareerGraphSchema, EvidenceSchema, GraphSignalSchema } from "../../../../packages/shared/src/schemas.js";

import type {
  CareerGraph,
  CareerGraphArtifact,
  CareerGraphBuildResult,
  CareerGraphBuilderInput,
  Evidence,
  GraphSignal,
  SourceAuditRecord,
} from "../domain/types.js";

const taxonomyGroups: Array<Record<string, readonly string[]>> = [
  capabilityTaxonomy,
  workstyleTaxonomy,
  aiLeverageTaxonomy,
  motivationTaxonomy,
];

function normalizeText(text: string) {
  return text.toLowerCase();
}

function excerptText(text: string) {
  const compact = text.replace(/\s+/g, " ").trim();
  return compact.length > 180 ? `${compact.slice(0, 177)}...` : compact;
}

function toEvidenceId(mode: CareerGraphBuilderInput["mode"], artifactId: string, index: number, existingEvidenceCount: number) {
  if (mode === "merge") {
    return `merge-evidence-${existingEvidenceCount + index + 1}-${artifactId}`;
  }

  return `evidence-${index + 1}`;
}

function labelFromKey(key: string) {
  return key
    .split("_")
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function matchesTerm(text: string, term: string) {
  return text.includes(term);
}

function getMatchedSignalKeys(text: string, taxonomy: Record<string, readonly string[]>) {
  const lowerText = normalizeText(text);

  return Object.entries(taxonomy)
    .filter(([, terms]) => terms.some((term) => matchesTerm(lowerText, term)))
    .map(([key]) => key);
}

function buildEvidence(
  artifact: CareerGraphArtifact,
  index: number,
  mode: CareerGraphBuilderInput["mode"],
  existingEvidenceCount: number,
): Evidence {
  return EvidenceSchema.parse({
    id: toEvidenceId(mode, artifact.artifactId, index, existingEvidenceCount),
    sourceType: artifact.sourceType,
    label: artifact.label,
    excerpt: excerptText(artifact.text ?? artifact.label),
    artifactId: artifact.artifactId,
    approved: true,
    confidence: artifact.text ? 0.9 : 0.75,
  });
}

function buildSignals(
  taxonomy: Record<string, readonly string[]>,
  artifactMatches: Map<string, Set<string>>,
  evidenceByArtifactId: Map<string, Evidence>,
): GraphSignal[] {
  const matchedKeys = Object.entries(taxonomy)
    .filter(([key]) => {
      for (const signalKeys of artifactMatches.values()) {
        if (signalKeys.has(key)) {
          return true;
        }
      }

      return false;
    })
    .map(([key]) => key);

  const signalCount = matchedKeys.length;

  return matchedKeys.map((key) => {
    const evidenceIds = Array.from(artifactMatches.entries())
      .filter(([, keys]) => keys.has(key))
      .map(([artifactId]) => evidenceByArtifactId.get(artifactId)?.id ?? "")
      .filter(Boolean);

    return GraphSignalSchema.parse({
      key,
      label: labelFromKey(key),
      weight: signalCount > 0 ? Number((1 / signalCount).toFixed(3)) : 1,
      evidenceIds,
      confidence: evidenceIds.length > 1 ? 0.9 : 0.8,
    });
  });
}

function mergeSignals(existing: GraphSignal[], next: GraphSignal[]) {
  const byKey = new Map<string, GraphSignal>();

  for (const signal of existing) {
    byKey.set(signal.key, {
      ...signal,
      evidenceIds: [...signal.evidenceIds],
    });
  }

  for (const signal of next) {
    const current = byKey.get(signal.key);

    if (!current) {
      byKey.set(signal.key, {
        ...signal,
        evidenceIds: [...signal.evidenceIds],
      });
      continue;
    }

    current.evidenceIds = Array.from(new Set([...current.evidenceIds, ...signal.evidenceIds]));
    current.weight = Math.max(current.weight, signal.weight);
    current.confidence = Math.max(current.confidence, signal.confidence);
  }

  return Array.from(byKey.values());
}

function calculateCategoryConfidence(signals: GraphSignal[]): number {
  return signals.length > 0 ? 80 : 0;
}

function calculateOverallConfidence(careerGraph: CareerGraph) {
  const categories: GraphSignal[][] = [
    careerGraph.capability,
    careerGraph.workstyle,
    careerGraph.aiLeverage,
    careerGraph.motivation,
  ];

  const values: number[] = categories.map(calculateCategoryConfidence);
  return Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
}

function buildSourceAudit(
  artifact: CareerGraphArtifact,
  matchedSignals: string[],
): SourceAuditRecord {
  return {
    artifactId: artifact.artifactId,
    sourceType: artifact.sourceType,
    label: artifact.label,
    excerpt: excerptText(artifact.text ?? artifact.label),
    matchedSignals,
    approved: true,
    confidence: matchedSignals.length > 0 ? 0.9 : 0.6,
  };
}

function buildMissingSignals(careerGraph: CareerGraph) {
  const missing: string[] = [];

  if (careerGraph.capability.length === 0) {
    missing.push("capability");
  }

  if (careerGraph.workstyle.length === 0) {
    missing.push("workstyle");
  }

  if (careerGraph.aiLeverage.length === 0) {
    missing.push("aiLeverage");
  }

  if (careerGraph.motivation.length === 0) {
    missing.push("motivation");
  }

  return missing;
}

export function buildCareerGraph(input: CareerGraphBuilderInput): CareerGraphBuildResult {
  const approvedArtifacts = input.artifacts.filter((artifact) => artifact.approved);
  const existingGraphResult = input.mode === "merge" ? CareerGraphSchema.safeParse(input.existingCareerGraph) : null;

  if (input.mode === "merge" && !existingGraphResult?.success) {
    throw new Error("buildCareerGraph merge mode requires a valid existingCareerGraph");
  }

  const existingEvidenceCount = existingGraphResult?.success ? existingGraphResult.data.evidence.length : 0;
  const evidence = approvedArtifacts.map((artifact, index) => buildEvidence(artifact, index, input.mode, existingEvidenceCount));
  const evidenceByArtifactId = new Map(
    approvedArtifacts.map((artifact, index) => [artifact.artifactId, evidence[index]] as const),
  );

  const artifactMatches = new Map<string, Set<string>>();

  for (const artifact of approvedArtifacts) {
    const text = artifact.text ?? "";
    const matchedSignals = new Set<string>();

    for (const group of taxonomyGroups) {
      for (const key of getMatchedSignalKeys(text, group)) {
        matchedSignals.add(key);
      }
    }

    artifactMatches.set(artifact.artifactId, matchedSignals);
  }

  const capability = buildSignals(capabilityTaxonomy, artifactMatches, evidenceByArtifactId);
  const workstyle = buildSignals(workstyleTaxonomy, artifactMatches, evidenceByArtifactId);
  const aiLeverage = buildSignals(aiLeverageTaxonomy, artifactMatches, evidenceByArtifactId);
  const motivation = buildSignals(motivationTaxonomy, artifactMatches, evidenceByArtifactId);

  const careerGraph = CareerGraphSchema.parse({
    version: "1",
    capability: existingGraphResult?.success ? mergeSignals(existingGraphResult.data.capability, capability) : capability,
    workstyle: existingGraphResult?.success ? mergeSignals(existingGraphResult.data.workstyle, workstyle) : workstyle,
    aiLeverage: existingGraphResult?.success ? mergeSignals(existingGraphResult.data.aiLeverage, aiLeverage) : aiLeverage,
    motivation: existingGraphResult?.success ? mergeSignals(existingGraphResult.data.motivation, motivation) : motivation,
    evidence: existingGraphResult?.success
      ? [...existingGraphResult.data.evidence, ...evidence]
      : evidence,
    confidence: {
      overall: 0,
      capability: 0,
      workstyle: 0,
      aiLeverage: 0,
      motivation: 0,
    },
  });

  const enrichedGraph = CareerGraphSchema.parse({
    ...careerGraph,
    confidence: {
      capability: calculateCategoryConfidence(careerGraph.capability),
      workstyle: calculateCategoryConfidence(careerGraph.workstyle),
      aiLeverage: calculateCategoryConfidence(careerGraph.aiLeverage),
      motivation: calculateCategoryConfidence(careerGraph.motivation),
      overall: calculateOverallConfidence(careerGraph),
    },
  });

  const sourceAudit = approvedArtifacts.map((artifact) => {
    const matchedSignals = Array.from(artifactMatches.get(artifact.artifactId) ?? []);
    return buildSourceAudit(artifact, matchedSignals);
  });

  return {
    careerGraph: enrichedGraph,
    missingSignals: buildMissingSignals(enrichedGraph),
    sourceAudit,
    confidence: enrichedGraph.confidence,
  };
}
