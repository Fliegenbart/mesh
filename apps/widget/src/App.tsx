import { MatchTable, type MatchRow } from "./components/MatchTable";
import { useOpenAi } from "./bridge/useOpenAi";

type WidgetOutput = {
  results?: MatchRow[];
};

export function App() {
  const { callTool, toolOutput } = useOpenAi<WidgetOutput>();
  const results = toolOutput?.results ?? [];

  async function handleSaveInterest(missionId: string) {
    await callTool?.("save_interest", { missionId });
  }

  if (results.length === 0) {
    return <p>No ranked matches yet.</p>;
  }

  return <MatchTable results={results} onSaveInterest={handleSaveInterest} />;
}
