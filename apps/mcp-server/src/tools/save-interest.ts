import { z } from "zod";

import { requireScope, type AuthContext } from "../auth/auth-context.js";
import { createInterestStore } from "../services/interest-store.js";

const interestStore = createInterestStore();

export const saveInterestInputSchema = z.object({
  missionId: z.string().min(1),
  disposition: z.enum(["interested", "not_now", "request_intro_draft"]),
  note: z.string().optional(),
});

export async function handleSaveInterest(input: unknown, auth: AuthContext) {
  const parsed = saveInterestInputSchema.parse(input);
  const authError = requireScope(auth, "mesh.interest.write");

  if (authError) {
    return authError;
  }

  const saved = await interestStore.save({
    userId: auth.userId!,
    missionId: parsed.missionId,
    disposition: parsed.disposition,
  });

  return {
    saved: true,
    interestId: saved.interestId,
    status: saved.status,
    nextStep: parsed.disposition === "request_intro_draft" ? "Prepare intro draft" : "Saved for later",
  };
}
