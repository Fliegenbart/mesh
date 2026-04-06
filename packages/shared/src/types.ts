import type { z } from "zod";

import type { EvidenceSchema, GraphSignalSchema } from "./schemas.js";

export type Evidence = z.infer<typeof EvidenceSchema>;
export type GraphSignal = z.infer<typeof GraphSignalSchema>;
