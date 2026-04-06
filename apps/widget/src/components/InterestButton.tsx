type InterestButtonProps = {
  missionId: string;
  onSave?: (missionId: string, disposition: "interested") => void | Promise<void>;
};

export function InterestButton({ missionId, onSave }: InterestButtonProps) {
  return (
    <button type="button" onClick={() => void onSave?.(missionId, "interested")}>
      Save interest
    </button>
  );
}
