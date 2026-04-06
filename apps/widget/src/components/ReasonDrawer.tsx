type ReasonDrawerProps = {
  missionId: string;
  topReasons: string[];
  watchouts: string[];
};

export function ReasonDrawer({ missionId, topReasons, watchouts }: ReasonDrawerProps) {
  return (
    <details>
      <summary>Details for {missionId}</summary>
      <p>{topReasons[0] ?? "No reason available"}</p>
      {watchouts.length > 0 ? <p>{watchouts[0]}</p> : null}
    </details>
  );
}
