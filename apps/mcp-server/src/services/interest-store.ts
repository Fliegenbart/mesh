export type InterestDisposition = "interested" | "not_now" | "request_intro_draft";

export type InterestRecord = {
  interestId: string;
  userId: string;
  missionId: string;
  disposition: InterestDisposition;
  status: "active";
};

type SaveInterestInput = {
  userId: string;
  missionId: string;
  disposition: InterestDisposition;
};

type InterestStore = {
  save(input: SaveInterestInput): Promise<InterestRecord>;
};

export function createInterestStore(backingStore = new Map<string, InterestRecord>()): InterestStore {
  return {
    async save(input: SaveInterestInput) {
      const key = `${input.userId}:${input.missionId}`;
      const existing = backingStore.get(key);

      if (existing) {
        const updated: InterestRecord = {
          ...existing,
          disposition: input.disposition,
        };

        backingStore.set(key, updated);
        return updated;
      }

      const created: InterestRecord = {
        interestId: `interest-${backingStore.size + 1}`,
        userId: input.userId,
        missionId: input.missionId,
        disposition: input.disposition,
        status: "active",
      };

      backingStore.set(key, created);
      return created;
    },
  };
}
