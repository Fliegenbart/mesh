type InterestButtonProps = {
  missionId: string;
  onSave?: (missionId: string) => void | Promise<void>;
};

export function InterestButton({ missionId, onSave }: InterestButtonProps) {
  return (
    <button type="button" onClick={() => void onSave?.(missionId)}>
      Save interest
    </button>
  );
}
