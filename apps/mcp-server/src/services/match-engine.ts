import {
  aiLeverageTaxonomy,
  capabilityTaxonomy,
  motivationTaxonomy,
  workstyleTaxonomy,
} from "../../../../packages/shared/src/taxonomies";
import { computeMustSkillCoverage, matchWeights, normalizePercent } from "../../../../packages/shared/src/scoring";

type CareerGraph = {
  version: "1";
  capability: Array<{ key: string; label: string; weight: number; evidenceIds: string[]; confidence: number }>;
  workstyle: Array<{ key: string; label: string; weight: number; evidenceIds: string[]; confidence: number }>;
  aiLeverage: Array<{ key: string; label: string; weight: number; evidenceIds: string[]; confidence: number }>;
  motivation: Array<{ key: string; label: string; weight: number; evidenceIds: string[]; confidence: number }>;
  evidence: Array<unknown>;
  confidence: {
    overall: number;
    capability: number;
    workstyle: number;
    aiLeverage: number;
    motivation: number;
  };
};

type Mission = {
  id: string;
  title: string;
  problemStatement: string;
  desiredOutcomes: string[];
  teamContext: string[];
  requiredSkills: Array<{ key: string; label: string; importance: "must" | "should" | "nice" }>;
  aiMaturity: "low" | "medium" | "high" | "ai-native";
  language: string[];
  timezone: { primary: string; minOverlapHours?: number };
  contractModel: string[];
};

type RankingConfig = {
  minimumMustSkillCoverage?: number;
  preferredLanguages?: string[];
  acceptedContractModels?: string[];
};

export type RankMissionsInput = {
  careerGraph: CareerGraph;
  missions: Mission[];
  rankingConfig?: RankingConfig;
};

export type MatchScoreBreakdown = {
  capabilityFit: number;
  workstyleFit: number;
  aiLeverageFit: number;
  motivationFit: number;
  teamContextFit: number;
  practicalFit: number;
  penalties: number;
};

export type RankedMission = {
  missionId: string;
  title: string;
  matchScore: number;
  confidenceScore: number;
  breakdown: MatchScoreBreakdown;
};

export type FilteredMission = {
  missionId: string;
  title: string;
  reasons: string[];
  mustSkillCoverage: number;
};

export type RankMissionsResult = {
  results: RankedMission[];
  filteredOut: FilteredMission[];
  scoringVersion: string;
};

const scoringVersion = "v1";
const defaultPreferredLanguages = ["en"];
const defaultAcceptedContractModels = ["full-time"];
const defaultMinimumMustSkillCoverage = 60;

function normalizeText(parts: string[]) {
  return parts.join(" ").toLowerCase();
}

function hasAnyTerm(text: string, terms: readonly string[]) {
  return terms.some((term) => text.includes(term));
}

function scoreWeightedRatio(ratio: number, weight: number) {
  return normalizePercent((Math.max(0, Math.min(1, ratio)) * weight) / 100);
}

function scoreSignalOverlap(
  missionText: string,
  graphSignals: Array<{ key: string }>,
  taxonomy: Record<string, readonly string[]>,
  weight: number,
) {
  if (graphSignals.length === 0) {
    return 0;
  }

  const matchedSignals = graphSignals.filter((signal) => hasAnyTerm(missionText, taxonomy[signal.key] ?? []));
  return scoreWeightedRatio(matchedSignals.length / graphSignals.length, weight);
}

function scoreAiLeverage(mission: Mission, graphSignals: Array<{ key: string }>) {
  if (graphSignals.length === 0) {
    return 0;
  }

  const missionText = normalizeText([mission.title, mission.problemStatement, ...mission.desiredOutcomes]);
  const aiMaturityBonus = mission.aiMaturity === "ai-native" ? 1 : mission.aiMaturity === "high" ? 0.85 : mission.aiMaturity === "medium" ? 0.5 : 0.2;
  const matchedSignals = graphSignals.filter(
    (signal) => hasAnyTerm(missionText, aiLeverageTaxonomy[signal.key as keyof typeof aiLeverageTaxonomy] ?? []),
  );
  const ratio = (matchedSignals.length / graphSignals.length + aiMaturityBonus) / 2;

  return scoreWeightedRatio(ratio, matchWeights.aiLeverageFit);
}

function scoreCapabilityFit(mission: Mission, graphCapabilityKeys: Set<string>) {
  const relevantSkills = mission.requiredSkills.filter((skill) => skill.importance !== "nice");
  if (relevantSkills.length === 0) {
    return 0;
  }

  const matchedSkills = relevantSkills.filter((skill) => graphCapabilityKeys.has(skill.key));
  return scoreWeightedRatio(matchedSkills.length / relevantSkills.length, matchWeights.capabilityFit);
}

function scoreTeamContextFit(mission: Mission, graphWorkstyleSignals: Array<{ key: string }>, graphCapabilitySignals: Array<{ key: string }>) {
  const teamText = normalizeText(mission.teamContext);
  const capabilityTerms = graphCapabilitySignals.flatMap(
    (signal) => capabilityTaxonomy[signal.key as keyof typeof capabilityTaxonomy] ?? [],
  );
  const workstyleTerms = graphWorkstyleSignals.flatMap(
    (signal) => workstyleTaxonomy[signal.key as keyof typeof workstyleTaxonomy] ?? [],
  );
  const matched = hasAnyTerm(teamText, [...capabilityTerms, ...workstyleTerms]);

  return scoreWeightedRatio(matched ? 1 : 0, matchWeights.teamContextFit);
}

function scorePracticalFit(mission: Mission) {
  const overlapHours = mission.timezone.minOverlapHours ?? 0;
  const ratio = overlapHours >= 4 ? 1 : overlapHours >= 3 ? 0.8 : overlapHours >= 2 ? 0.6 : 0.3;

  return scoreWeightedRatio(ratio, matchWeights.practicalFit);
}

function scorePenalty(mustSkillCoverage: number) {
  if (mustSkillCoverage >= 100) {
    return 0;
  }

  return Math.round((100 - mustSkillCoverage) * 0.15);
}

function hasLanguageMatch(mission: Mission, preferredLanguages: string[]) {
  return mission.language.some((language) => preferredLanguages.includes(language));
}

function hasContractMatch(mission: Mission, acceptedContractModels: string[]) {
  return mission.contractModel.some((model) => acceptedContractModels.includes(model));
}

export function rankMissions(input: RankMissionsInput): RankMissionsResult {
  const preferredLanguages = input.rankingConfig?.preferredLanguages ?? defaultPreferredLanguages;
  const acceptedContractModels = input.rankingConfig?.acceptedContractModels ?? defaultAcceptedContractModels;
  const minimumMustSkillCoverage = input.rankingConfig?.minimumMustSkillCoverage ?? defaultMinimumMustSkillCoverage;

  const graphCapabilityKeys = new Set(input.careerGraph.capability.map((signal) => signal.key));
  const graphWorkstyleKeys = new Set(input.careerGraph.workstyle.map((signal) => signal.key));
  const graphAiLeverageKeys = new Set(input.careerGraph.aiLeverage.map((signal) => signal.key));
  const graphMotivationKeys = new Set(input.careerGraph.motivation.map((signal) => signal.key));
  const graphKeys = [
    ...graphCapabilityKeys,
    ...graphWorkstyleKeys,
    ...graphAiLeverageKeys,
    ...graphMotivationKeys,
  ];

  const results: RankedMission[] = [];
  const filteredOut: FilteredMission[] = [];

  for (const mission of input.missions) {
    const mustSkillCoverage = computeMustSkillCoverage(graphKeys, mission.requiredSkills);
    const reasons: string[] = [];

    if (!hasLanguageMatch(mission, preferredLanguages)) {
      reasons.push("language_mismatch");
    }

    if (!hasContractMatch(mission, acceptedContractModels)) {
      reasons.push("contract_mismatch");
    }

    if (mustSkillCoverage < minimumMustSkillCoverage) {
      reasons.push("must_skill_coverage_below_threshold");
    }

    if (reasons.length > 0) {
      filteredOut.push({
        missionId: mission.id,
        title: mission.title,
        reasons,
        mustSkillCoverage,
      });
      continue;
    }

    const capabilityFit = scoreCapabilityFit(mission, graphCapabilityKeys);
    const workstyleFit = scoreSignalOverlap(
      normalizeText([mission.problemStatement, mission.teamContext.join(" "), ...mission.desiredOutcomes]),
      input.careerGraph.workstyle,
      workstyleTaxonomy,
      matchWeights.workstyleFit,
    );
    const aiLeverageFit = scoreAiLeverage(mission, input.careerGraph.aiLeverage);
    const motivationFit = scoreSignalOverlap(
      normalizeText([mission.title, mission.problemStatement, ...mission.desiredOutcomes, ...mission.teamContext]),
      input.careerGraph.motivation,
      motivationTaxonomy,
      matchWeights.motivationFit,
    );
    const teamContextFit = scoreTeamContextFit(mission, input.careerGraph.workstyle, input.careerGraph.capability);
    const practicalFit = scorePracticalFit(mission);
    const penalties = scorePenalty(mustSkillCoverage);
    const matchScore = Math.max(0, Math.min(100, capabilityFit + workstyleFit + aiLeverageFit + motivationFit + teamContextFit + practicalFit - penalties));

    results.push({
      missionId: mission.id,
      title: mission.title,
      matchScore,
      confidenceScore: input.careerGraph.confidence.overall,
      breakdown: {
        capabilityFit,
        workstyleFit,
        aiLeverageFit,
        motivationFit,
        teamContextFit,
        practicalFit,
        penalties,
      },
    });
  }

  results.sort((left, right) => right.matchScore - left.matchScore || left.missionId.localeCompare(right.missionId));

  return {
    results,
    filteredOut,
    scoringVersion,
  };
}
