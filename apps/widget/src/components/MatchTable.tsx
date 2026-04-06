import { InterestButton } from "./InterestButton";
import { ReasonDrawer } from "./ReasonDrawer";

export type MatchRow = {
  missionId: string;
  matchScore: number;
  confidenceScore: number;
  topReasons: string[];
  watchouts: string[];
};

type MatchTableProps = {
  results: MatchRow[];
  onSaveInterest?: (missionId: string) => void | Promise<void>;
};

export function MatchTable({ results, onSaveInterest }: MatchTableProps) {
  return (
    <table>
      <thead>
        <tr>
          <th>Mission</th>
          <th>Score</th>
          <th>Confidence</th>
          <th>Reason</th>
          <th>Actions</th>
        </tr>
      </thead>
      <tbody>
        {results.map((result) => (
          <tr key={result.missionId}>
            <td>{result.missionId}</td>
            <td>{result.matchScore}</td>
            <td>{result.confidenceScore}</td>
            <td>{result.topReasons[0] ?? "No reason available"}</td>
            <td>
              <InterestButton missionId={result.missionId} onSave={onSaveInterest} />
              <ReasonDrawer
                missionId={result.missionId}
                topReasons={result.topReasons}
                watchouts={result.watchouts}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
