export type Evidence = {
  id: string;
  sourceType: "resume" | "portfolio" | "user_statement" | "chat_snippet" | "uploaded_file";
  label: string;
  excerpt: string;
  artifactId?: string;
  approved: boolean;
  confidence: number;
};

export type GraphSignal = {
  key: string;
  label: string;
  weight: number;
  evidenceIds: string[];
  confidence: number;
};
