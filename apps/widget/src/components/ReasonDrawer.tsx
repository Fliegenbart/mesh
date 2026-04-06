type ReasonDrawerProps = {
  missionId: string;
  topReasons: string[];
  watchouts: string[];
  capabilityFit?: number;
};

export function ReasonDrawer({ missionId, topReasons, watchouts, capabilityFit }: ReasonDrawerProps) {
  return (
    <details>
      <summary>Details for {missionId}</summary>
      <p>{topReasons[0] ?? "No reason available"}</p>
      {typeof capabilityFit === "number" ? <p>Capability fit: {capabilityFit}</p> : null}
      {watchouts.length > 0 ? <p>{watchouts[0]}</p> : null}
    </details>
  );
}
