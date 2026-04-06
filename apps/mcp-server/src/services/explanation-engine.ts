import type { MatchScoreBreakdown, RankedMission } from "./match-engine.js";

type MissionLike = {
  id: string;
  title: string;
};

type ExplainMatchInput = {
  mission: MissionLike;
  matchResult: RankedMission;
  detailLevel: "short" | "full";
};

type ExplainMatchResult = {
  missionId: string;
  explanation: string;
  topReasons: string[];
  watchouts: string[];
  suggestedQuestions: string[];
  breakdown: MatchScoreBreakdown;
};

type BreakdownItem = {
  key: keyof MatchScoreBreakdown;
  label: string;
  reason: string;
};

const breakdownItems: BreakdownItem[] = [
  { key: "capabilityFit", label: "capability fit", reason: "Strong capability overlap" },
  { key: "motivationFit", label: "motivation fit", reason: "Mission motivation fit is strong" },
  { key: "workstyleFit", label: "workstyle fit", reason: "Workstyle matches the mission" },
  { key: "aiLeverageFit", label: "AI leverage fit", reason: "AI operating style aligns" },
  { key: "teamContextFit", label: "team context fit", reason: "Team context looks compatible" },
  { key: "practicalFit", label: "practical fit", reason: "Practical constraints are acceptable" },
];

function sortReasons(breakdown: MatchScoreBreakdown) {
  return [...breakdownItems]
    .filter((item) => breakdown[item.key] > 0)
    .sort((left, right) => breakdown[right.key] - breakdown[left.key]);
}

function buildWatchouts(breakdown: MatchScoreBreakdown, hardFilterStatus: RankedMission["hardFilterStatus"]) {
  const watchouts: string[] = [];

  if (hardFilterStatus === "watch") {
    watchouts.push("Timezone overlap is borderline");
  }

  if (breakdown.penalties > 0) {
    watchouts.push("Partial must-skill coverage leaves some risk");
  }

  if (breakdown.practicalFit > 0 && breakdown.practicalFit < 5) {
    watchouts.push("Practical fit is not ideal");
  }

  if (watchouts.length === 0 && breakdown.capabilityFit < 20) {
    watchouts.push("Capability coverage is thin");
  }

  return watchouts;
}

function buildFailReason(breakdown: MatchScoreBreakdown) {
  if (breakdown.penalties > 0) {
    return "Partial must-skill coverage leaves some risk";
  }

  if (breakdown.capabilityFit < 20) {
    return "Capability coverage is thin";
  }

  if (breakdown.practicalFit <= 0) {
    return "Practical fit is too weak";
  }

  return "The hard constraints are not met";
}

function buildSuggestedQuestions(
  breakdown: MatchScoreBreakdown,
  hardFilterStatus: RankedMission["hardFilterStatus"],
  watchouts: string[],
) {
  const questions: string[] = [];

  if (breakdown.penalties > 0 || breakdown.capabilityFit < 30) {
    questions.push("What would close the capability gap most quickly?");
  }

  if (hardFilterStatus === "watch") {
    questions.push("Is the timezone overlap enough for the day-to-day cadence?");
  }

  if (questions.length === 0 && watchouts.length > 0) {
    questions.push("Which concern is most negotiable?");
  }

  return questions;
}

function buildExplanation(
  mission: MissionLike,
  reasons: string[],
  watchouts: string[],
  detailLevel: "short" | "full",
  hardFilterStatus: RankedMission["hardFilterStatus"],
  failReason: string,
) {
  const primaryReason = reasons[0] ?? "There is no clear leading strength";
  const primaryWatchout = watchouts[0] ?? "There are no major watchouts";

  if (detailLevel === "short") {
    if (hardFilterStatus === "fail") {
      return `${mission.title} does not look like a fit because ${failReason.toLowerCase()}.`;
    }

    if (hardFilterStatus === "watch") {
      return `${mission.title} is a borderline fit because ${primaryReason.toLowerCase()}.`;
    }

    return `${mission.title} looks promising because ${primaryReason.toLowerCase()}.`;
  }

  if (hardFilterStatus === "fail") {
    return `${mission.title} does not look like a fit because ${failReason.toLowerCase()}.`;
  }

  if (watchouts.length > 0) {
    return `${mission.title} is only a partial fit because ${primaryReason.toLowerCase()}, while ${primaryWatchout.toLowerCase()}.`;
  }

  return `${mission.title} looks promising because ${primaryReason.toLowerCase()}.`;
}

export function explainMatch(input: ExplainMatchInput): ExplainMatchResult {
  const sortedReasons = sortReasons(input.matchResult.breakdown);
  const topReasons = sortedReasons.slice(0, 2).map((item) => item.reason);
  const watchouts = buildWatchouts(input.matchResult.breakdown, input.matchResult.hardFilterStatus);
  const suggestedQuestions = buildSuggestedQuestions(input.matchResult.breakdown, input.matchResult.hardFilterStatus, watchouts);
  const failReason = buildFailReason(input.matchResult.breakdown);
  const explanation = buildExplanation(
    input.mission,
    topReasons,
    watchouts,
    input.detailLevel,
    input.matchResult.hardFilterStatus,
    failReason,
  );

  return {
    missionId: input.matchResult.missionId || input.mission.id,
    explanation,
    topReasons,
    watchouts,
    suggestedQuestions,
    breakdown: input.matchResult.breakdown,
  };
}
