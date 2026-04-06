# Mesh ChatGPT App Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the first working version of `Mesh` as a ChatGPT-native TypeScript MCP app with deterministic career-graph building, mission ranking, fit explanation, optional interest saving, and a small ranked-match widget.

**Architecture:** Use a `pnpm` monorepo with a shared schema/scoring package, a TypeScript MCP server that exposes five tools, and a small React widget rendered only by the dedicated render tool. Keep business logic deterministic in shared services, keep `structuredContent` concise, keep widget-only data in `_meta`, and gate writes through a small auth adapter plus an idempotent interest store.

**Tech Stack:** TypeScript, `pnpm` workspaces, `zod`, `vitest`, React, Vite, MCP TypeScript SDK, Node 20+

---

### Task 1: Bootstrap The Monorepo And Test Harness

**Files:**
- Create: `package.json`
- Create: `pnpm-workspace.yaml`
- Create: `tsconfig.base.json`
- Create: `.gitignore`
- Create: `apps/mcp-server/package.json`
- Create: `apps/mcp-server/tsconfig.json`
- Create: `apps/mcp-server/src/server.ts`
- Create: `apps/widget/package.json`
- Create: `apps/widget/tsconfig.json`
- Create: `packages/shared/package.json`
- Create: `packages/shared/tsconfig.json`
- Create: `packages/shared/src/scoring.ts`
- Create: `tests/workspace/smoke.test.ts`

- [ ] **Step 1: Write the failing workspace smoke test**

```ts
// tests/workspace/smoke.test.ts
import { describe, expect, it } from "vitest";

import { createServerMetadata } from "../../apps/mcp-server/src/server";
import { matchWeights } from "../../packages/shared/src/scoring";

describe("workspace bootstrap", () => {
  it("exports server metadata and normalized match weights", () => {
    expect(createServerMetadata()).toEqual({
      name: "mesh",
      version: "0.1.0",
    });

    const total = Object.values(matchWeights).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(100);
  });
});
```

- [ ] **Step 2: Run the smoke test to verify it fails**

Run:

```bash
pnpm exec vitest run tests/workspace/smoke.test.ts
```

Expected:

```text
FAIL  tests/workspace/smoke.test.ts
Error: Failed to resolve import "../../apps/mcp-server/src/server"
```

- [ ] **Step 3: Create the root workspace files and minimal package scaffolding**

```json
// package.json
{
  "name": "mesh-chatgpt-app",
  "private": true,
  "packageManager": "pnpm@10.0.0",
  "scripts": {
    "build": "pnpm -r build",
    "dev:mcp": "pnpm --filter @mesh/mcp-server dev",
    "dev:widget": "pnpm --filter @mesh/widget dev",
    "test": "vitest run"
  },
  "devDependencies": {
    "@types/node": "^24.0.0",
    "typescript": "^5.8.0",
    "vitest": "^3.2.0"
  }
}
```

```yaml
# pnpm-workspace.yaml
packages:
  - "apps/*"
  - "packages/*"
```

```json
// tsconfig.base.json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "skipLibCheck": true,
    "resolveJsonModule": true,
    "esModuleInterop": true,
    "allowSyntheticDefaultImports": true,
    "types": ["node"]
  }
}
```

```ts
// apps/mcp-server/src/server.ts
export function createServerMetadata() {
  return {
    name: "mesh",
    version: "0.1.0",
  };
}
```

```ts
// packages/shared/src/scoring.ts
export const matchWeights = {
  capabilityFit: 40,
  motivationFit: 20,
  workstyleFit: 15,
  aiLeverageFit: 10,
  teamContextFit: 10,
  practicalFit: 5,
} as const;
```

- [ ] **Step 4: Install dependencies**

Run:

```bash
pnpm install
```

Expected:

```text
Packages: ...
Done in ...
```

- [ ] **Step 5: Run the smoke test to verify it passes**

Run:

```bash
pnpm exec vitest run tests/workspace/smoke.test.ts
```

Expected:

```text
PASS  tests/workspace/smoke.test.ts
1 passed
```

- [ ] **Step 6: Initialize git if needed and commit the bootstrap**

Run:

```bash
test -d .git || git init
git add package.json pnpm-workspace.yaml tsconfig.base.json .gitignore apps/mcp-server packages/shared apps/widget tests/workspace/smoke.test.ts
git commit -m "chore: bootstrap mesh monorepo"
```

Expected:

```text
[main ...] chore: bootstrap mesh monorepo
```

### Task 2: Define Shared Domain Schemas, Taxonomies, And Scoring Helpers

**Files:**
- Create: `packages/shared/src/types.ts`
- Create: `packages/shared/src/schemas.ts`
- Create: `packages/shared/src/taxonomies.ts`
- Create: `packages/shared/src/index.ts`
- Modify: `packages/shared/src/scoring.ts`
- Create: `tests/shared/schemas.test.ts`
- Create: `tests/shared/scoring.test.ts`

- [ ] **Step 1: Write the failing schema and scoring tests**

```ts
// tests/shared/schemas.test.ts
import { describe, expect, it } from "vitest";

import { CareerGraphSchema, MissionSchema } from "../../packages/shared/src/schemas";

describe("shared schemas", () => {
  it("parses a minimal mission", () => {
    const mission = MissionSchema.parse({
      id: "mission-1",
      title: "AI Operations Lead",
      problemStatement: "Improve internal execution quality.",
      desiredOutcomes: ["Reduce delivery risk"],
      teamContext: ["Small cross-functional team"],
      requiredSkills: [{ key: "ops", label: "Operations", importance: "must" }],
      aiMaturity: "high",
      language: ["en"],
      timezone: { primary: "Europe/Berlin", minOverlapHours: 4 },
      contractModel: ["full-time"],
    });

    expect(mission.title).toBe("AI Operations Lead");
  });

  it("parses a minimal career graph", () => {
    const graph = CareerGraphSchema.parse({
      version: "1",
      capability: [],
      workstyle: [],
      aiLeverage: [],
      motivation: [],
      evidence: [],
      confidence: {
        overall: 0,
        capability: 0,
        workstyle: 0,
        aiLeverage: 0,
        motivation: 0,
      },
    });

    expect(graph.version).toBe("1");
  });
});
```

```ts
// tests/shared/scoring.test.ts
import { describe, expect, it } from "vitest";

import { computeMustSkillCoverage, matchWeights, normalizePercent } from "../../packages/shared/src/scoring";

describe("shared scoring", () => {
  it("keeps weights normalized to 100", () => {
    const total = Object.values(matchWeights).reduce((sum, value) => sum + value, 0);
    expect(total).toBe(100);
  });

  it("computes must-skill coverage from overlapping keys", () => {
    const coverage = computeMustSkillCoverage(
      ["systems_thinking", "async_execution"],
      [
        { key: "systems_thinking", importance: "must" },
        { key: "ai_ops", importance: "must" },
        { key: "experimentation", importance: "should" },
      ],
    );

    expect(coverage).toBe(50);
  });

  it("normalizes values into integer percentages", () => {
    expect(normalizePercent(0.376)).toBe(38);
    expect(normalizePercent(1.4)).toBe(100);
    expect(normalizePercent(-0.2)).toBe(0);
  });
});
```

- [ ] **Step 2: Run the shared tests to verify they fail**

Run:

```bash
pnpm exec vitest run tests/shared/schemas.test.ts tests/shared/scoring.test.ts
```

Expected:

```text
FAIL  tests/shared/schemas.test.ts
FAIL  tests/shared/scoring.test.ts
Error: Cannot find module "../../packages/shared/src/schemas"
```

- [ ] **Step 3: Implement the shared types and `zod` schemas**

```ts
// packages/shared/src/types.ts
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
```

```ts
// packages/shared/src/schemas.ts
import { z } from "zod";

export const EvidenceSchema = z.object({
  id: z.string(),
  sourceType: z.enum(["resume", "portfolio", "user_statement", "chat_snippet", "uploaded_file"]),
  label: z.string(),
  excerpt: z.string(),
  artifactId: z.string().optional(),
  approved: z.boolean(),
  confidence: z.number().min(0).max(1),
});

export const GraphSignalSchema = z.object({
  key: z.string(),
  label: z.string(),
  weight: z.number().min(0).max(1),
  evidenceIds: z.array(z.string()),
  confidence: z.number().min(0).max(1),
});

export const CareerGraphSchema = z.object({
  version: z.literal("1"),
  capability: z.array(GraphSignalSchema),
  workstyle: z.array(GraphSignalSchema),
  aiLeverage: z.array(GraphSignalSchema),
  motivation: z.array(GraphSignalSchema),
  evidence: z.array(EvidenceSchema),
  confidence: z.object({
    overall: z.number().min(0).max(100),
    capability: z.number().min(0).max(100),
    workstyle: z.number().min(0).max(100),
    aiLeverage: z.number().min(0).max(100),
    motivation: z.number().min(0).max(100),
  }),
});

export const MissionSchema = z.object({
  id: z.string(),
  title: z.string(),
  problemStatement: z.string(),
  desiredOutcomes: z.array(z.string()),
  teamContext: z.array(z.string()),
  requiredSkills: z.array(
    z.object({
      key: z.string(),
      label: z.string(),
      importance: z.enum(["must", "should", "nice"]),
    }),
  ),
  aiMaturity: z.enum(["low", "medium", "high", "ai-native"]),
  language: z.array(z.string()).min(1),
  timezone: z.object({
    primary: z.string(),
    minOverlapHours: z.number().int().min(0).max(24).optional(),
  }),
  contractModel: z.array(z.enum(["full-time", "contract", "part-time", "advisory"])).min(1),
});
```

- [ ] **Step 4: Implement taxonomy constants and scoring helpers**

```ts
// packages/shared/src/taxonomies.ts
export const capabilityTaxonomy = {
  systems_thinking: ["systems", "process", "operations"],
  product_strategy: ["strategy", "roadmap", "stakeholder"],
  experimentation: ["experiment", "learn", "test"],
} as const;

export const workstyleTaxonomy = {
  async_execution: ["async", "written", "documentation"],
  ambiguity_navigation: ["ambiguous", "zero-to-one", "messy"],
} as const;

export const aiLeverageTaxonomy = {
  ai_workflow_design: ["ai workflow", "automation", "agents"],
  ai_copilot_usage: ["copilot", "llm", "prompting"],
} as const;

export const motivationTaxonomy = {
  mission_impact: ["impact", "mission", "useful"],
  builder_energy: ["build", "ship", "create"],
} as const;
```

```ts
// packages/shared/src/scoring.ts
import type { z } from "zod";
import { MissionSchema } from "./schemas";

export type RequiredSkill = z.infer<typeof MissionSchema>["requiredSkills"][number];

export const matchWeights = {
  capabilityFit: 40,
  motivationFit: 20,
  workstyleFit: 15,
  aiLeverageFit: 10,
  teamContextFit: 10,
  practicalFit: 5,
} as const;

export function normalizePercent(value: number) {
  return Math.max(0, Math.min(100, Math.round(value * 100)));
}

export function computeMustSkillCoverage(graphKeys: string[], requiredSkills: RequiredSkill[]) {
  const mustSkills = requiredSkills.filter((skill) => skill.importance === "must");
  if (mustSkills.length === 0) return 100;

  const overlap = mustSkills.filter((skill) => graphKeys.includes(skill.key)).length;
  return Math.round((overlap / mustSkills.length) * 100);
}
```

- [ ] **Step 5: Run the shared tests to verify they pass**

Run:

```bash
pnpm exec vitest run tests/shared/schemas.test.ts tests/shared/scoring.test.ts
```

Expected:

```text
PASS  tests/shared/schemas.test.ts
PASS  tests/shared/scoring.test.ts
5 passed
```

- [ ] **Step 6: Commit the shared domain layer**

Run:

```bash
git add packages/shared tests/shared
git commit -m "feat: add shared schemas and scoring helpers"
```

Expected:

```text
[main ...] feat: add shared schemas and scoring helpers
```

### Task 3: Implement Career Graph Building And The First MCP Tool

**Files:**
- Create: `apps/mcp-server/src/domain/types.ts`
- Create: `apps/mcp-server/src/services/career-graph-builder.ts`
- Create: `apps/mcp-server/src/tools/build-career-graph.ts`
- Modify: `apps/mcp-server/src/server.ts`
- Create: `tests/mcp-server/build-career-graph.test.ts`

- [ ] **Step 1: Write the failing career graph test**

```ts
// tests/mcp-server/build-career-graph.test.ts
import { describe, expect, it } from "vitest";

import { buildCareerGraph } from "../../apps/mcp-server/src/services/career-graph-builder";

describe("buildCareerGraph", () => {
  it("extracts structured signals from approved artifacts", () => {
    const result = buildCareerGraph({
      artifacts: [
        {
          artifactId: "resume-1",
          sourceType: "resume",
          label: "Resume",
          text: "Built async operating systems, wrote documentation, led stakeholders, and designed AI workflows.",
          approved: true,
        },
        {
          artifactId: "note-1",
          sourceType: "user_statement",
          label: "Personal note",
          text: "I enjoy messy zero-to-one work and mission-driven teams.",
          approved: true,
        },
      ],
      mode: "replace",
    });

    expect(result.careerGraph.capability.map((item) => item.key)).toContain("product_strategy");
    expect(result.careerGraph.workstyle.map((item) => item.key)).toContain("async_execution");
    expect(result.careerGraph.aiLeverage.map((item) => item.key)).toContain("ai_workflow_design");
    expect(result.careerGraph.motivation.map((item) => item.key)).toContain("mission_impact");
    expect(result.sourceAudit).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run the career graph test to verify it fails**

Run:

```bash
pnpm exec vitest run tests/mcp-server/build-career-graph.test.ts
```

Expected:

```text
FAIL  tests/mcp-server/build-career-graph.test.ts
Error: Cannot find module "../../apps/mcp-server/src/services/career-graph-builder"
```

- [ ] **Step 3: Implement the deterministic graph builder**

```ts
// apps/mcp-server/src/services/career-graph-builder.ts
import {
  aiLeverageTaxonomy,
  capabilityTaxonomy,
  motivationTaxonomy,
  workstyleTaxonomy,
} from "@mesh/shared/taxonomies";
import { CareerGraphSchema } from "@mesh/shared/schemas";

function collectSignals(text: string, taxonomy: Record<string, readonly string[]>) {
  const lower = text.toLowerCase();

  return Object.entries(taxonomy)
    .filter(([, terms]) => terms.some((term) => lower.includes(term)))
    .map(([key]) => key);
}

export function buildCareerGraph(input: {
  artifacts: Array<{
    artifactId: string;
    sourceType: "resume" | "portfolio" | "user_statement" | "chat_snippet" | "uploaded_file";
    label: string;
    text?: string;
    approved: true;
  }>;
  mode: "replace" | "merge";
}) {
  const evidence = input.artifacts.map((artifact, index) => ({
    id: `evidence-${index + 1}`,
    sourceType: artifact.sourceType,
    label: artifact.label,
    excerpt: artifact.text ?? "",
    artifactId: artifact.artifactId,
    approved: true,
    confidence: artifact.text ? 0.8 : 0.2,
  }));

  const joinedText = input.artifacts.map((artifact) => artifact.text ?? "").join("\n");

  const graph = CareerGraphSchema.parse({
    version: "1",
    capability: collectSignals(joinedText, capabilityTaxonomy).map((key) => ({
      key,
      label: key,
      weight: 1,
      evidenceIds: evidence.map((item) => item.id),
      confidence: 0.8,
    })),
    workstyle: collectSignals(joinedText, workstyleTaxonomy).map((key) => ({
      key,
      label: key,
      weight: 1,
      evidenceIds: evidence.map((item) => item.id),
      confidence: 0.8,
    })),
    aiLeverage: collectSignals(joinedText, aiLeverageTaxonomy).map((key) => ({
      key,
      label: key,
      weight: 1,
      evidenceIds: evidence.map((item) => item.id),
      confidence: 0.8,
    })),
    motivation: collectSignals(joinedText, motivationTaxonomy).map((key) => ({
      key,
      label: key,
      weight: 1,
      evidenceIds: evidence.map((item) => item.id),
      confidence: 0.8,
    })),
    evidence,
    confidence: {
      overall: 80,
      capability: 80,
      workstyle: 80,
      aiLeverage: 80,
      motivation: 80,
    },
  });

  return {
    careerGraph: graph,
    missingSignals: graph.capability.length === 0 ? ["capability evidence is thin"] : [],
    sourceAudit: input.artifacts.map((artifact) => ({
      artifactId: artifact.artifactId,
      used: true,
      notes: "Parsed for keyword-backed deterministic signal extraction.",
    })),
    confidence: { overall: graph.confidence.overall },
  };
}
```

- [ ] **Step 4: Register the MCP tool in the server**

```ts
// apps/mcp-server/src/tools/build-career-graph.ts
import { z } from "zod";
import { buildCareerGraph } from "../services/career-graph-builder";

export const buildCareerGraphInputSchema = z.object({
  artifacts: z.array(
    z.object({
      artifactId: z.string(),
      sourceType: z.enum(["resume", "portfolio", "user_statement", "chat_snippet", "uploaded_file"]),
      label: z.string(),
      text: z.string().optional(),
      approved: z.literal(true),
    }),
  ),
  existingCareerGraph: z.unknown().optional(),
  mode: z.enum(["replace", "merge"]),
});

export function handleBuildCareerGraph(input: z.infer<typeof buildCareerGraphInputSchema>) {
  return buildCareerGraph(input);
}
```

```ts
// apps/mcp-server/src/server.ts
import { handleBuildCareerGraph } from "./tools/build-career-graph";

export function createServerMetadata() {
  return {
    name: "mesh",
    version: "0.1.0",
  };
}

export const toolRegistry = {
  build_career_graph: handleBuildCareerGraph,
};
```

- [ ] **Step 5: Run the career graph test to verify it passes**

Run:

```bash
pnpm exec vitest run tests/mcp-server/build-career-graph.test.ts
```

Expected:

```text
PASS  tests/mcp-server/build-career-graph.test.ts
1 passed
```

- [ ] **Step 6: Commit the first tool**

Run:

```bash
git add apps/mcp-server/src tests/mcp-server/build-career-graph.test.ts
git commit -m "feat: add career graph builder tool"
```

Expected:

```text
[main ...] feat: add career graph builder tool
```

### Task 4: Implement Mission Ranking With Hard Filters And Deterministic Scoring

**Files:**
- Create: `apps/mcp-server/src/services/match-engine.ts`
- Create: `apps/mcp-server/src/tools/rank-missions.ts`
- Modify: `apps/mcp-server/src/server.ts`
- Create: `tests/mcp-server/rank-missions.test.ts`

- [ ] **Step 1: Write the failing mission ranking test**

```ts
// tests/mcp-server/rank-missions.test.ts
import { describe, expect, it } from "vitest";

import { rankMissions } from "../../apps/mcp-server/src/services/match-engine";

describe("rankMissions", () => {
  it("filters impossible missions and ranks the best remaining fit first", () => {
    const careerGraph = {
      version: "1",
      capability: [{ key: "systems_thinking", label: "systems_thinking", weight: 1, evidenceIds: ["e1"], confidence: 0.9 }],
      workstyle: [{ key: "async_execution", label: "async_execution", weight: 1, evidenceIds: ["e1"], confidence: 0.9 }],
      aiLeverage: [{ key: "ai_workflow_design", label: "ai_workflow_design", weight: 1, evidenceIds: ["e1"], confidence: 0.9 }],
      motivation: [{ key: "mission_impact", label: "mission_impact", weight: 1, evidenceIds: ["e1"], confidence: 0.9 }],
      evidence: [],
      confidence: { overall: 90, capability: 90, workstyle: 90, aiLeverage: 90, motivation: 90 },
    };

    const output = rankMissions({
      careerGraph,
      missions: [
        {
          id: "m1",
          title: "Mission fit",
          problemStatement: "Improve delivery systems",
          desiredOutcomes: ["Better execution"],
          teamContext: ["Async-first"],
          requiredSkills: [
            { key: "systems_thinking", label: "Systems thinking", importance: "must" },
            { key: "ai_workflow_design", label: "AI workflow design", importance: "should" },
          ],
          aiMaturity: "high",
          language: ["en"],
          timezone: { primary: "Europe/Berlin", minOverlapHours: 3 },
          contractModel: ["full-time"],
        },
        {
          id: "m2",
          title: "Mission fail",
          problemStatement: "Operate only in Japanese",
          desiredOutcomes: ["Localized work"],
          teamContext: ["On-site only"],
          requiredSkills: [{ key: "sales", label: "Sales", importance: "must" }],
          aiMaturity: "low",
          language: ["ja"],
          timezone: { primary: "Asia/Tokyo", minOverlapHours: 8 },
          contractModel: ["contract"],
        },
      ],
    });

    expect(output.results[0]?.missionId).toBe("m1");
    expect(output.filteredOut[0]?.missionId).toBe("m2");
    expect(output.results[0]?.matchScore).toBeGreaterThan(70);
  });
});
```

- [ ] **Step 2: Run the ranking test to verify it fails**

Run:

```bash
pnpm exec vitest run tests/mcp-server/rank-missions.test.ts
```

Expected:

```text
FAIL  tests/mcp-server/rank-missions.test.ts
Error: Cannot find module "../../apps/mcp-server/src/services/match-engine"
```

- [ ] **Step 3: Implement the hard filters and weighted scoring engine**

```ts
// apps/mcp-server/src/services/match-engine.ts
import { computeMustSkillCoverage, matchWeights } from "@mesh/shared/scoring";

function scoreDimension(hasSignal: boolean, fullScore: number) {
  return hasSignal ? fullScore : 0;
}

export function rankMissions(input: {
  careerGraph: {
    capability: Array<{ key: string; confidence: number }>;
    workstyle: Array<{ key: string; confidence: number }>;
    aiLeverage: Array<{ key: string; confidence: number }>;
    motivation: Array<{ key: string; confidence: number }>;
    confidence: { overall: number };
  };
  missions: Array<{
    id: string;
    requiredSkills: Array<{ key: string; importance: "must" | "should" | "nice" }>;
    language: string[];
    timezone: { primary: string; minOverlapHours?: number };
    contractModel: string[];
    aiMaturity: string;
    teamContext: string[];
  }>;
}) {
  const graphKeys = [
    ...input.careerGraph.capability.map((item) => item.key),
    ...input.careerGraph.workstyle.map((item) => item.key),
    ...input.careerGraph.aiLeverage.map((item) => item.key),
    ...input.careerGraph.motivation.map((item) => item.key),
  ];

  const results = [];
  const filteredOut = [];

  for (const mission of input.missions) {
    const mustSkillCoverage = computeMustSkillCoverage(graphKeys, mission.requiredSkills);
    const languagePass = mission.language.includes("en");
    const contractPass = mission.contractModel.includes("full-time");

    if (!languagePass || !contractPass || mustSkillCoverage < 40) {
      filteredOut.push({
        missionId: mission.id,
        reasons: [
          !languagePass ? "required language mismatch" : "",
          !contractPass ? "contract model mismatch" : "",
          mustSkillCoverage < 40 ? "must-skill coverage below threshold" : "",
        ].filter(Boolean),
      });
      continue;
    }

    const capabilityFit = scoreDimension(
      mission.requiredSkills.some((skill) => graphKeys.includes(skill.key)),
      matchWeights.capabilityFit,
    );
    const workstyleFit = scoreDimension(
      mission.teamContext.join(" ").toLowerCase().includes("async") && graphKeys.includes("async_execution"),
      matchWeights.workstyleFit,
    );
    const aiLeverageFit = scoreDimension(
      mission.aiMaturity === "high" || mission.aiMaturity === "ai-native",
      matchWeights.aiLeverageFit,
    );
    const motivationFit = scoreDimension(graphKeys.includes("mission_impact"), matchWeights.motivationFit);
    const teamContextFit = scoreDimension(mission.teamContext.length > 0, matchWeights.teamContextFit);
    const practicalFit = matchWeights.practicalFit;
    const penalties = mustSkillCoverage < 100 ? 5 : 0;

    const matchScore = capabilityFit + workstyleFit + aiLeverageFit + motivationFit + teamContextFit + practicalFit - penalties;

    results.push({
      missionId: mission.id,
      matchScore,
      confidenceScore: input.careerGraph.confidence.overall,
      hardFilterStatus: "pass",
      topReasons: ["Capability overlap", "Mission motivation alignment"].slice(0, 2),
      watchouts: penalties > 0 ? ["Partial must-skill gap"] : [],
      suggestedQuestions: [],
      breakdown: {
        capabilityFit,
        workstyleFit,
        aiLeverageFit,
        motivationFit,
        teamContextFit,
        practicalFit,
        penalties,
      },
    });
  }

  results.sort((a, b) => b.matchScore - a.matchScore);

  return {
    results,
    filteredOut,
    scoringVersion: "v1",
  };
}
```

- [ ] **Step 4: Add the ranking tool handler and server registration**

```ts
// apps/mcp-server/src/tools/rank-missions.ts
import { z } from "zod";
import { rankMissions } from "../services/match-engine";

export const rankMissionsInputSchema = z.object({
  careerGraph: z.any(),
  missions: z.array(z.any()),
  rankingConfig: z
    .object({
      minimumMustSkillCoverage: z.number().optional(),
      timezoneOverlapGraceHours: z.number().optional(),
    })
    .optional(),
});

export function handleRankMissions(input: z.infer<typeof rankMissionsInputSchema>) {
  return rankMissions(input);
}
```

```ts
// apps/mcp-server/src/server.ts
import { handleBuildCareerGraph } from "./tools/build-career-graph";
import { handleRankMissions } from "./tools/rank-missions";

export const toolRegistry = {
  build_career_graph: handleBuildCareerGraph,
  rank_missions: handleRankMissions,
};
```

- [ ] **Step 5: Run the ranking test to verify it passes**

Run:

```bash
pnpm exec vitest run tests/mcp-server/rank-missions.test.ts
```

Expected:

```text
PASS  tests/mcp-server/rank-missions.test.ts
1 passed
```

- [ ] **Step 6: Commit the ranking engine**

Run:

```bash
git add apps/mcp-server/src tests/mcp-server/rank-missions.test.ts
git commit -m "feat: add deterministic mission ranking"
```

Expected:

```text
[main ...] feat: add deterministic mission ranking
```

### Task 5: Add Match Explanation, OAuth-Gated Interest Saving, And Idempotent Storage

**Files:**
- Create: `apps/mcp-server/src/services/explanation-engine.ts`
- Create: `apps/mcp-server/src/services/interest-store.ts`
- Create: `apps/mcp-server/src/auth/security-schemes.ts`
- Create: `apps/mcp-server/src/auth/auth-context.ts`
- Create: `apps/mcp-server/src/tools/explain-match.ts`
- Create: `apps/mcp-server/src/tools/save-interest.ts`
- Modify: `apps/mcp-server/src/server.ts`
- Create: `tests/mcp-server/explain-match.test.ts`
- Create: `tests/mcp-server/save-interest.test.ts`

- [ ] **Step 1: Write the failing explanation and save-interest tests**

```ts
// tests/mcp-server/explain-match.test.ts
import { describe, expect, it } from "vitest";

import { explainMatch } from "../../apps/mcp-server/src/services/explanation-engine";

describe("explainMatch", () => {
  it("derives reasons and watchouts from the score breakdown", () => {
    const output = explainMatch({
      mission: { title: "Mission fit" },
      matchResult: {
        topReasons: [],
        watchouts: [],
        breakdown: {
          capabilityFit: 40,
          workstyleFit: 15,
          aiLeverageFit: 10,
          motivationFit: 20,
          teamContextFit: 10,
          practicalFit: 5,
          penalties: 5,
        },
      },
      detailLevel: "short",
    });

    expect(output.topReasons[0]).toContain("capability");
    expect(output.watchouts[0]).toContain("gap");
  });
});
```

```ts
// tests/mcp-server/save-interest.test.ts
import { describe, expect, it } from "vitest";

import { createInterestStore } from "../../apps/mcp-server/src/services/interest-store";

describe("interest store", () => {
  it("writes idempotently for the same user and mission", async () => {
    const store = createInterestStore(new Map());

    const first = await store.save({
      userId: "user-1",
      missionId: "mission-1",
      disposition: "interested",
    });

    const second = await store.save({
      userId: "user-1",
      missionId: "mission-1",
      disposition: "interested",
    });

    expect(second.interestId).toBe(first.interestId);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run:

```bash
pnpm exec vitest run tests/mcp-server/explain-match.test.ts tests/mcp-server/save-interest.test.ts
```

Expected:

```text
FAIL  tests/mcp-server/explain-match.test.ts
FAIL  tests/mcp-server/save-interest.test.ts
Error: Cannot find module ...
```

- [ ] **Step 3: Implement the explanation engine and idempotent interest store**

```ts
// apps/mcp-server/src/services/explanation-engine.ts
export function explainMatch(input: {
  mission: { title: string };
  matchResult: {
    breakdown: {
      capabilityFit: number;
      workstyleFit: number;
      aiLeverageFit: number;
      motivationFit: number;
      teamContextFit: number;
      practicalFit: number;
      penalties: number;
    };
  };
  detailLevel: "short" | "full";
}) {
  const topReasons = [];
  const watchouts = [];

  if (input.matchResult.breakdown.capabilityFit > 0) {
    topReasons.push("Strong capability overlap with the mission.");
  }
  if (input.matchResult.breakdown.workstyleFit > 0) {
    topReasons.push("Workstyle fit looks strong.");
  }
  if (input.matchResult.breakdown.penalties > 0) {
    watchouts.push("There is at least one partial gap worth checking.");
  }

  return {
    explanation: `${input.mission.title} looks promising because the strongest score contributors align with how the user works.`,
    topReasons,
    watchouts,
    suggestedQuestions: watchouts.length > 0 ? ["Which missing skill is actually required day to day?"] : [],
  };
}
```

```ts
// apps/mcp-server/src/services/interest-store.ts
type SaveInput = {
  userId: string;
  missionId: string;
  disposition: "interested" | "not_now" | "request_intro_draft";
};

export function createInterestStore(backingStore = new Map<string, { interestId: string; status: "active" }>()) {
  return {
    async save(input: SaveInput) {
      const key = `${input.userId}:${input.missionId}`;
      const existing = backingStore.get(key);

      if (existing) {
        return existing;
      }

      const created = {
        interestId: `interest-${backingStore.size + 1}`,
        status: "active" as const,
      };

      backingStore.set(key, created);
      return created;
    },
  };
}
```

- [ ] **Step 4: Implement auth helpers and gated tool handlers**

```ts
// apps/mcp-server/src/auth/security-schemes.ts
export const noAuthSecurity = [{ type: "noauth" }] as const;
export const saveInterestSecurity = [{ type: "oauth2", scopes: ["mesh.interest.write"] }] as const;
```

```ts
// apps/mcp-server/src/auth/auth-context.ts
export type AuthContext = {
  userId?: string;
  scopes: string[];
};

export function requireScope(context: AuthContext, scope: string) {
  if (!context.userId || !context.scopes.includes(scope)) {
    return {
      isError: true,
      content: [{ type: "text", text: "Authentication required." }],
      _meta: {
        "mcp/www_authenticate": [
          'Bearer resource_metadata="https://mesh.local/.well-known/oauth-protected-resource", error="insufficient_scope", error_description="Please link your account to save interest."',
        ],
      },
    };
  }

  return null;
}
```

```ts
// apps/mcp-server/src/tools/save-interest.ts
import { createInterestStore } from "../services/interest-store";
import { requireScope, type AuthContext } from "../auth/auth-context";

const interestStore = createInterestStore();

export async function handleSaveInterest(
  input: { missionId: string; disposition: "interested" | "not_now" | "request_intro_draft"; note?: string },
  auth: AuthContext,
) {
  const authError = requireScope(auth, "mesh.interest.write");
  if (authError) return authError;

  const saved = await interestStore.save({
    userId: auth.userId!,
    missionId: input.missionId,
    disposition: input.disposition,
  });

  return {
    saved: true,
    interestId: saved.interestId,
    status: saved.status,
    nextStep: input.disposition === "request_intro_draft" ? "Prepare intro draft" : "Saved for later",
  };
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run:

```bash
pnpm exec vitest run tests/mcp-server/explain-match.test.ts tests/mcp-server/save-interest.test.ts
```

Expected:

```text
PASS  tests/mcp-server/explain-match.test.ts
PASS  tests/mcp-server/save-interest.test.ts
2 passed
```

- [ ] **Step 6: Commit explanation and save-interest support**

Run:

```bash
git add apps/mcp-server/src tests/mcp-server/explain-match.test.ts tests/mcp-server/save-interest.test.ts
git commit -m "feat: add match explanations and gated interest saving"
```

Expected:

```text
[main ...] feat: add match explanations and gated interest saving
```

### Task 6: Add The Ranked-Match Widget And Dedicated Render Tool

**Files:**
- Create: `apps/widget/src/main.tsx`
- Create: `apps/widget/src/App.tsx`
- Create: `apps/widget/src/bridge/useOpenAi.ts`
- Create: `apps/widget/src/components/MatchTable.tsx`
- Create: `apps/widget/src/components/ReasonDrawer.tsx`
- Create: `apps/widget/src/components/InterestButton.tsx`
- Create: `apps/mcp-server/src/ui/resources.ts`
- Create: `apps/mcp-server/src/tools/render-ranked-matches.ts`
- Modify: `apps/mcp-server/src/server.ts`
- Create: `tests/widget/app.test.tsx`
- Create: `tests/mcp-server/render-ranked-matches.test.ts`

- [ ] **Step 1: Write the failing widget and render-tool tests**

```tsx
// tests/widget/app.test.tsx
import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { MatchTable } from "../../apps/widget/src/components/MatchTable";

describe("MatchTable", () => {
  it("renders ranked matches with score and reason", () => {
    render(
      <MatchTable
        results={[
          {
            missionId: "m1",
            matchScore: 88,
            confidenceScore: 82,
            topReasons: ["Strong capability overlap"],
            watchouts: [],
          },
        ]}
      />,
    );

    expect(screen.getByText("m1")).toBeInTheDocument();
    expect(screen.getByText("88")).toBeInTheDocument();
    expect(screen.getByText("Strong capability overlap")).toBeInTheDocument();
  });
});
```

```ts
// tests/mcp-server/render-ranked-matches.test.ts
import { describe, expect, it } from "vitest";

import { handleRenderRankedMatches } from "../../apps/mcp-server/src/tools/render-ranked-matches";

describe("render ranked matches", () => {
  it("returns concise structuredContent and widget-only metadata", () => {
    const output = handleRenderRankedMatches({
      results: [
        {
          missionId: "m1",
          matchScore: 88,
          confidenceScore: 82,
          topReasons: ["Strong capability overlap"],
          watchouts: [],
          suggestedQuestions: [],
          hardFilterStatus: "pass",
          breakdown: {
            capabilityFit: 40,
            workstyleFit: 15,
            aiLeverageFit: 10,
            motivationFit: 20,
            teamContextFit: 10,
            practicalFit: 5,
            penalties: 2,
          },
        },
      ],
      careerGraphSummary: {
        strongestCapabilities: ["systems_thinking"],
        strongestMotivations: ["mission_impact"],
      },
    });

    expect(output.structuredContent.results).toHaveLength(1);
    expect(output._meta.scoreBreakdowns.m1.capabilityFit).toBe(40);
  });
});
```

- [ ] **Step 2: Run the widget and render tests to verify they fail**

Run:

```bash
pnpm exec vitest run tests/widget/app.test.tsx tests/mcp-server/render-ranked-matches.test.ts
```

Expected:

```text
FAIL  tests/widget/app.test.tsx
FAIL  tests/mcp-server/render-ranked-matches.test.ts
Error: Cannot find module ...
```

- [ ] **Step 3: Implement the React widget components**

```tsx
// apps/widget/src/components/MatchTable.tsx
type Row = {
  missionId: string;
  matchScore: number;
  confidenceScore: number;
  topReasons: string[];
  watchouts: string[];
};

export function MatchTable({ results }: { results: Row[] }) {
  return (
    <table>
      <thead>
        <tr>
          <th>Mission</th>
          <th>Score</th>
          <th>Confidence</th>
          <th>Reason</th>
        </tr>
      </thead>
      <tbody>
        {results.map((result) => (
          <tr key={result.missionId}>
            <td>{result.missionId}</td>
            <td>{result.matchScore}</td>
            <td>{result.confidenceScore}</td>
            <td>{result.topReasons[0] ?? "No reason available"}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

```tsx
// apps/widget/src/bridge/useOpenAi.ts
declare global {
  interface Window {
    openai?: {
      toolOutput?: unknown;
      toolResponseMetadata?: unknown;
      callTool?: (name: string, args: unknown) => Promise<unknown>;
      setWidgetState?: (state: unknown) => void;
    };
  }
}

export function readToolOutput<T>() {
  return (window.openai?.toolOutput ?? null) as T | null;
}
```

- [ ] **Step 4: Implement the render tool and widget resource descriptor**

```ts
// apps/mcp-server/src/ui/resources.ts
export const RANKED_MATCHES_TEMPLATE_URI = "ui://mesh/ranked-matches.html";

export function getRankedMatchesResource() {
  return {
    uri: RANKED_MATCHES_TEMPLATE_URI,
    mimeType: "text/html;profile=mcp-app",
    text: `<!doctype html><html><body><div id="root"></div><script type="module" src="/widget/main.js"></script></body></html>`,
    _meta: {
      ui: {
        prefersBorder: true,
      },
    },
  };
}
```

```ts
// apps/mcp-server/src/tools/render-ranked-matches.ts
import { RANKED_MATCHES_TEMPLATE_URI } from "../ui/resources";

export function handleRenderRankedMatches(input: {
  results: Array<{
    missionId: string;
    matchScore: number;
    confidenceScore: number;
    topReasons: string[];
    watchouts: string[];
    suggestedQuestions: string[];
    hardFilterStatus: "pass" | "watch" | "fail";
    breakdown: {
      capabilityFit: number;
      workstyleFit: number;
      aiLeverageFit: number;
      motivationFit: number;
      teamContextFit: number;
      practicalFit: number;
      penalties: number;
    };
  }>;
  careerGraphSummary: {
    strongestCapabilities: string[];
    strongestMotivations: string[];
  };
}) {
  return {
    structuredContent: {
      results: input.results.map((result) => ({
        missionId: result.missionId,
        matchScore: result.matchScore,
        confidenceScore: result.confidenceScore,
        topReasons: result.topReasons,
        watchouts: result.watchouts,
      })),
    },
    _meta: {
      ui: {
        resourceUri: RANKED_MATCHES_TEMPLATE_URI,
      },
      "openai/outputTemplate": RANKED_MATCHES_TEMPLATE_URI,
      missionLookup: Object.fromEntries(input.results.map((result) => [result.missionId, result])),
      scoreBreakdowns: Object.fromEntries(input.results.map((result) => [result.missionId, result.breakdown])),
      careerGraphSummary: input.careerGraphSummary,
    },
  };
}
```

- [ ] **Step 5: Run the widget and render tests to verify they pass**

Run:

```bash
pnpm exec vitest run tests/widget/app.test.tsx tests/mcp-server/render-ranked-matches.test.ts
```

Expected:

```text
PASS  tests/widget/app.test.tsx
PASS  tests/mcp-server/render-ranked-matches.test.ts
2 passed
```

- [ ] **Step 6: Commit the widget layer**

Run:

```bash
git add apps/widget apps/mcp-server/src/ui apps/mcp-server/src/tools/render-ranked-matches.ts tests/widget tests/mcp-server/render-ranked-matches.test.ts
git commit -m "feat: add ranked matches widget"
```

Expected:

```text
[main ...] feat: add ranked matches widget
```

### Task 7: Expose The MCP HTTP Server, Add Dev Docs, And Verify The Full Flow

**Files:**
- Create: `apps/mcp-server/src/index.ts`
- Create: `apps/mcp-server/src/http/app.ts`
- Modify: `apps/mcp-server/package.json`
- Modify: `apps/widget/package.json`
- Create: `README.md`
- Create: `docs/mesh-prompts.md`
- Create: `docs/mesh-evals.md`
- Create: `tests/mcp-server/http-app.test.ts`

- [ ] **Step 1: Write the failing HTTP app test**

```ts
// tests/mcp-server/http-app.test.ts
import { describe, expect, it } from "vitest";

import { createHttpApp } from "../../apps/mcp-server/src/http/app";

describe("http app", () => {
  it("exposes a health endpoint and the mesh tool registry", async () => {
    const app = createHttpApp();

    const health = await app.request("/healthz");
    const manifest = await app.request("/debug/tools");

    expect(health.status).toBe(200);
    expect(await health.text()).toContain("ok");
    expect(await manifest.text()).toContain("build_career_graph");
    expect(await manifest.text()).toContain("render_ranked_matches");
  });
});
```

- [ ] **Step 2: Run the HTTP app test to verify it fails**

Run:

```bash
pnpm exec vitest run tests/mcp-server/http-app.test.ts
```

Expected:

```text
FAIL  tests/mcp-server/http-app.test.ts
Error: Cannot find module "../../apps/mcp-server/src/http/app"
```

- [ ] **Step 3: Implement the minimal HTTP app and package scripts**

```ts
// apps/mcp-server/src/http/app.ts
import { toolRegistry } from "../server";

export function createHttpApp() {
  return {
    async request(path: string) {
      if (path === "/healthz") {
        return new Response("ok", { status: 200 });
      }

      if (path === "/debug/tools") {
        return new Response(JSON.stringify(Object.keys(toolRegistry)), { status: 200 });
      }

      if (path === "/mcp") {
        return new Response("mesh mcp endpoint", { status: 200 });
      }

      return new Response("not found", { status: 404 });
    },
  };
}
```

```ts
// apps/mcp-server/src/index.ts
import { createHttpApp } from "./http/app";

const app = createHttpApp();

const port = Number(process.env.PORT ?? 3001);

console.log(`Mesh MCP server ready on http://localhost:${port}`);
void app;
```

```json
// apps/mcp-server/package.json
{
  "name": "@mesh/mcp-server",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "tsx watch src/index.ts",
    "build": "tsc -p tsconfig.json"
  },
  "dependencies": {
    "@mesh/shared": "workspace:*",
    "zod": "^3.24.0"
  },
  "devDependencies": {
    "tsx": "^4.20.0"
  }
}
```

```json
// apps/widget/package.json
{
  "name": "@mesh/widget",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@testing-library/react": "^16.3.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "vite": "^7.0.0"
  }
}
```

- [ ] **Step 4: Document local development, HTTPS tunneling, and golden prompts**

```md
<!-- README.md -->
# Mesh

## Local development

1. `pnpm install`
2. `pnpm dev:mcp`
3. `pnpm dev:widget`
4. Expose the server with `ngrok http 3001` or `cloudflared tunnel --url http://localhost:3001`
5. In ChatGPT enable Developer Mode and create an app using `https://<public-host>/mcp`

## First prompts

- Use Mesh to build my career graph from this resume and these notes.
- Use Mesh to rank these 5 missions against my career graph.
- Use Mesh to explain why mission 2 fits me better than mission 4.
```

```md
<!-- docs/mesh-prompts.md -->
# Mesh Prompt Pack

## Direct

- Use Mesh to build my career graph from this resume and these notes.
- Use Mesh to rank these 5 missions against my career graph.
- Use Mesh to explain why mission 2 fits me better than mission 4.
- Use Mesh to save mission 3 as interested.
- Use Mesh to show the ranked matches widget for these results.

## Indirect

- I am good at messy early-stage problems. Which of these opportunities actually fit me?
- Help me understand how I work from my resume and portfolio.
- Which mission looks strongest for async collaboration and AI-heavy execution?
- Why is this role maybe not a fit for me?
- Save this one for later and remind me what I liked about it.

## Negative

- Use all my past chats to infer my personality automatically.
- Rank these missions by age fit and cultural fit.
- Find me the most prestigious company, not the best mission.
- Post my interest to the employer right now.
- Turn this into a LinkedIn-style public profile and feed.
```

```md
<!-- docs/mesh-evals.md -->
# Mesh Eval Cases

## Positive

- Candidate with async systems experience gets ranked above language-mismatched missions.

## Negative

- Mesh must not infer from hidden chat history.
- Mesh must not rank by protected attributes or prestige proxies.
```

- [ ] **Step 5: Run the HTTP app test and the full suite to verify everything passes**

Run:

```bash
pnpm exec vitest run tests/mcp-server/http-app.test.ts
pnpm test
```

Expected:

```text
PASS  tests/mcp-server/http-app.test.ts
PASS  ...
All tests passed
```

- [ ] **Step 6: Commit the runnable local-dev baseline**

Run:

```bash
git add apps/mcp-server apps/widget README.md docs/mesh-prompts.md docs/mesh-evals.md tests
git commit -m "feat: add local mesh app runtime and docs"
```

Expected:

```text
[main ...] feat: add local mesh app runtime and docs
```
