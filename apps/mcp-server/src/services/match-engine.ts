import {
  aiLeverageTaxonomy,
  capabilityTaxonomy,
  motivationTaxonomy,
  workstyleTaxonomy,
} from "../../../../packages/shared/src/taxonomies.js";
import { computeMustSkillCoverage, matchWeights, normalizePercent } from "../../../../packages/shared/src/scoring.js";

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
  timezoneOverlapGraceHours?: number;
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
  hardFilterStatus: "pass" | "watch" | "fail";
  matchScore: number;
  confidenceScore: number;
  topReasons: string[];
  watchouts: string[];
  suggestedQuestions: string[];
  breakdown: MatchScoreBreakdown;
};

export type FilteredMission = {
  missionId: string;
  hardFilterStatus: "fail";
  reasons: string[];
};

export type RankMissionsResult = {
  results: RankedMission[];
  filteredOut: FilteredMission[];
  scoringVersion: string;
};

const scoringVersion = "v1";
const defaultMinimumMustSkillCoverage = 40;
const defaultTimezoneOverlapGraceHours = 4;

function normalizeText(parts: string[]) {
  return parts.join(" ").toLowerCase();
}

function normalizeLanguageTag(language: string) {
  return language.toLowerCase().replace("_", "-");
}

function languageBaseTag(language: string) {
  return normalizeLanguageTag(language).split("-")[0] ?? "";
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
  const totalWeight = relevantSkills.reduce((sum, skill) => sum + (skill.importance === "must" ? 1 : 0.6), 0);

  if (totalWeight === 0) {
    return 0;
  }

  const matchedWeight = relevantSkills.reduce((sum, skill) => {
    if (!graphCapabilityKeys.has(skill.key)) {
      return sum;
    }

    return sum + (skill.importance === "must" ? 1 : 0.6);
  }, 0);

  return scoreWeightedRatio(matchedWeight / totalWeight, matchWeights.capabilityFit);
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
  const ratio = overlapHours >= 6 ? 1 : overlapHours >= 5 ? 0.9 : overlapHours >= 4 ? 0.8 : overlapHours >= 3 ? 0.6 : 0.3;

  return scoreWeightedRatio(ratio, matchWeights.practicalFit);
}

function classifyTimezoneOverlap(overlapHours: number, timezoneOverlapGraceHours: number) {
  const watchLowerBound = timezoneOverlapGraceHours > 0 ? timezoneOverlapGraceHours - 1 : 0;

  if (overlapHours < watchLowerBound) {
    return "fail" as const;
  }

  if (overlapHours <= timezoneOverlapGraceHours) {
    return "watch" as const;
  }

  return "pass" as const;
}

function scorePenalty(mustSkillCoverage: number) {
  if (mustSkillCoverage >= 100) {
    return 0;
  }

  return Math.round((100 - mustSkillCoverage) * 0.15);
}

function hasLanguageMatch(mission: Mission, preferredLanguages: string[]) {
  const preferred = preferredLanguages.map(normalizeLanguageTag);

  if (preferred.length === 0) {
    return true;
  }

  return mission.language.some((language) => {
    const normalized = normalizeLanguageTag(language);
    const base = languageBaseTag(language);

    return preferred.some((required) => required === normalized || required === base || languageBaseTag(required) === base);
  });
}

function hasContractMatch(mission: Mission, acceptedContractModels: string[]) {
  const accepted = acceptedContractModels.map((model) => model.toLowerCase());

  if (accepted.length === 0) {
    return true;
  }

  return mission.contractModel.some((model) => accepted.includes(model.toLowerCase()));
}

function buildTopReasons(breakdown: MatchScoreBreakdown) {
  const contributions: Array<{ score: number; reason: string; order: number }> = [
    { score: breakdown.capabilityFit, reason: "Strong capability overlap", order: 1 },
    { score: breakdown.motivationFit, reason: "Mission motivation fit is strong", order: 2 },
    { score: breakdown.workstyleFit, reason: "Workstyle matches the mission", order: 3 },
    { score: breakdown.aiLeverageFit, reason: "AI operating style aligns", order: 4 },
    { score: breakdown.teamContextFit, reason: "Team context looks compatible", order: 5 },
    { score: breakdown.practicalFit, reason: "Practical constraints are acceptable", order: 6 },
  ];

  return contributions
    .filter((item) => item.score > 0)
    .sort((left, right) => right.score - left.score || left.order - right.order)
    .slice(0, 2)
    .map((item) => item.reason);
}

function buildWatchouts(breakdown: MatchScoreBreakdown, hardFilterStatus: RankedMission["hardFilterStatus"], timezoneOverlapGraceHours: number, overlapHours: number) {
  const watchouts: string[] = [];

  if (hardFilterStatus === "watch") {
    watchouts.push(`Timezone overlap is borderline at ${overlapHours}h (grace ${timezoneOverlapGraceHours}h)`);
  }

  if (breakdown.penalties > 0) {
    watchouts.push("Partial must-skill coverage leaves some risk");
  }

  if (breakdown.practicalFit > 0 && breakdown.practicalFit < matchWeights.practicalFit) {
    watchouts.push("Practical fit is not ideal");
  }

  return watchouts;
}

function buildSuggestedQuestions(hardFilterStatus: RankedMission["hardFilterStatus"], filteredReasons: string[]) {
  if (hardFilterStatus === "watch") {
    return ["Is the timezone overlap enough for the day-to-day cadence?"];
  }

  if (filteredReasons.length > 0) {
    return ["Which hard constraint is negotiable, if any?"];
  }

  return [];
}

export function rankMissions(input: RankMissionsInput): RankMissionsResult {
  const minimumMustSkillCoverage = input.rankingConfig?.minimumMustSkillCoverage ?? defaultMinimumMustSkillCoverage;
  const timezoneOverlapGraceHours = input.rankingConfig?.timezoneOverlapGraceHours ?? defaultTimezoneOverlapGraceHours;
  const preferredLanguages = input.rankingConfig?.preferredLanguages ?? [];
  const acceptedContractModels = input.rankingConfig?.acceptedContractModels ?? [];

  const graphCapabilityKeys = new Set(input.careerGraph.capability.map((signal) => signal.key));
  const graphWorkstyleKeys = new Set(input.careerGraph.workstyle.map((signal) => signal.key));
  const graphAiLeverageKeys = new Set(input.careerGraph.aiLeverage.map((signal) => signal.key));
  const graphMotivationKeys = new Set(input.careerGraph.motivation.map((signal) => signal.key));

  const results: RankedMission[] = [];
  const filteredOut: FilteredMission[] = [];

  for (const mission of input.missions) {
    const mustSkillCoverage = computeMustSkillCoverage([...graphCapabilityKeys], mission.requiredSkills);
    const overlapHours = mission.timezone.minOverlapHours ?? 0;
    const timezoneStatus = classifyTimezoneOverlap(overlapHours, timezoneOverlapGraceHours);
    const reasons: string[] = [];
    let hardFilterStatus: RankedMission["hardFilterStatus"] = "pass";

    if (!hasLanguageMatch(mission, preferredLanguages)) {
      reasons.push("language_mismatch");
    }

    if (!hasContractMatch(mission, acceptedContractModels)) {
      reasons.push("contract_mismatch");
    }

    if (mustSkillCoverage < minimumMustSkillCoverage) {
      reasons.push("must_skill_coverage_below_threshold");
    }

    if (timezoneStatus === "fail") {
      reasons.push("timezone_overlap_below_grace");
    }

    if (reasons.length > 0) {
      filteredOut.push({
        missionId: mission.id,
        hardFilterStatus: "fail",
        reasons,
      });
      continue;
    }

    hardFilterStatus = timezoneStatus;

    const capabilityFit = scoreCapabilityFit(mission, graphCapabilityKeys);
    const workstyleFit = scoreSignalOverlap(
      normalizeText([mission.problemStatement, mission.teamContext.join(" "), ...mission.desiredOutcomes]),
      input.careerGraph.workstyle,
      workstyleTaxonomy,
      matchWeights.workstyleFit,
    );
    const aiLeverageFit = scoreAiLeverage(mission, input.careerGraph.aiLeverage);
    const motivationFit = scoreSignalOverlap(
      normalizeText([mission.problemStatement, ...mission.desiredOutcomes, ...mission.teamContext]),
      input.careerGraph.motivation,
      motivationTaxonomy,
      matchWeights.motivationFit,
    );
    const teamContextFit = scoreTeamContextFit(mission, input.careerGraph.workstyle, input.careerGraph.capability);
    const practicalFit = scorePracticalFit(mission);
    const penalties = scorePenalty(mustSkillCoverage) + (hardFilterStatus === "watch" ? 3 : 0);
    const matchScore = Math.max(0, Math.min(100, capabilityFit + workstyleFit + aiLeverageFit + motivationFit + teamContextFit + practicalFit - penalties));
    const topReasons = buildTopReasons({
      capabilityFit,
      workstyleFit,
      aiLeverageFit,
      motivationFit,
      teamContextFit,
      practicalFit,
      penalties,
    });
    const watchouts = buildWatchouts(
      {
        capabilityFit,
        workstyleFit,
        aiLeverageFit,
        motivationFit,
        teamContextFit,
        practicalFit,
        penalties,
      },
      hardFilterStatus,
      timezoneOverlapGraceHours,
      overlapHours,
    );

    results.push({
      missionId: mission.id,
      hardFilterStatus,
      matchScore,
      confidenceScore: input.careerGraph.confidence.overall,
      topReasons,
      watchouts,
      suggestedQuestions: buildSuggestedQuestions(hardFilterStatus, reasons),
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
