import { MatchTable, type MatchRow } from "./components/MatchTable";
import { useOpenAi } from "./bridge/useOpenAi";

type WidgetOutput = {
  results?: MatchRow[];
};

type ScoreBreakdown = {
  capabilityFit: number;
};

type WidgetMetadata = {
  viewMode?: "top3" | "top10";
  careerGraphSummary?: {
    strongestCapabilities?: string[];
    strongestMotivations?: string[];
  };
  scoreBreakdowns?: Record<string, ScoreBreakdown>;
};

export function App() {
  const { callTool, toolOutput, toolResponseMetadata } = useOpenAi<WidgetOutput>();
  const results = toolOutput?.results ?? [];
  const metadata = (toolResponseMetadata ?? {}) as WidgetMetadata;
  const viewModeLabel = metadata.viewMode === "top10" ? "Showing top 10 matches" : "Showing top 3 matches";
  const strongestCapability = metadata.careerGraphSummary?.strongestCapabilities?.[0];

  async function handleSaveInterest(missionId: string, disposition: "interested") {
    await callTool?.("save_interest", { missionId, disposition });
  }

  if (results.length === 0) {
    return <p>No ranked matches yet.</p>;
  }

  return (
    <div>
      <p>{viewModeLabel}</p>
      {strongestCapability ? <p>Strongest capability: {strongestCapability}</p> : null}
      <MatchTable
        results={results}
        scoreBreakdowns={metadata.scoreBreakdowns}
        onSaveInterest={handleSaveInterest}
      />
    </div>
  );
}
