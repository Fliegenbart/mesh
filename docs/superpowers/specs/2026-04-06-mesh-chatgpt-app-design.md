# Mesh ChatGPT App Design

> Status: approved design draft for repo planning
> Date: 2026-04-06
> Product: Mesh
> Scope: v1 candidate-side Career Agent inside ChatGPT

## Goal

Build a ChatGPT-native app called `Mesh` that helps a user understand how they work and find mission-fit opportunities inside ChatGPT.

The first version is intentionally narrow:

- It is not a job board.
- It is not a two-sided marketplace.
- It is not a public profile network.
- It is not a full ATS.
- It is a candidate-side assistant that turns approved user context into a structured `CareerGraph`, ranks missions against it, explains the fit, and optionally saves interest.

## Core User Outcome

Primary outcome:

> Help a user understand how they work and find mission-fit opportunities inside ChatGPT.

This means v1 should be optimized for one clear flow:

1. User explicitly shares approved artifacts or snippets.
2. Mesh builds a structured career model from that approved context.
3. Mesh ranks a small set of missions with deterministic logic.
4. Mesh explains why a mission fits or does not fit.
5. Mesh optionally saves interest for later follow-up.

## Product Principles

- Keep the outcome narrow and ChatGPT-native.
- Prefer 3 to 5 tools total.
- Use a TypeScript MCP server.
- Use a React widget only where it materially improves ranked comparison.
- Use deterministic, inspectable ranking logic for the final score.
- Use the model to synthesize or normalize profile data, but not to decide the final ranking score.
- Keep tool handlers idempotent where possible.
- Keep `structuredContent` concise.
- Put widget-only or sensitive display data in `_meta`.
- Design for explainability and fairness.
- Never use protected attributes or vanity proxies in ranking.
- Never assume unrestricted access to all user chats.
- Operate only on explicitly approved snippets, uploaded files, and a dedicated career workflow.

## ChatGPT App Architecture

Mesh should be built as a remote MCP app for ChatGPT.

Architecture shape:

1. ChatGPT calls one MCP tool.
2. The Mesh server runs deterministic logic or synthesis logic.
3. The tool returns concise `structuredContent` for the model.
4. If needed, the tool returns `_meta` for a small React widget.
5. ChatGPT narrates the result and optionally shows the widget.

Recommended architecture choice for v1:

- Use a data-first app with one optional render tool.
- Keep business logic in data tools.
- Keep UI concerns in one dedicated widget render tool.

Reason:

- This follows the OpenAI-recommended pattern of separating data processing from UI rendering.
- It keeps the product simple, portable, and easier to test.
- It avoids frequent unnecessary widget remounts.

## v1 Tool Plan

Mesh v1 should expose five tools.

### 1. `build_career_graph`

Purpose:

- Build or update a `CareerGraph` from explicitly approved user context.

Use this when:

- The user wants to create their profile from a resume, portfolio, work history, approved snippets, or uploaded artifacts.

Do not use this when:

- The user only wants mission ranking on an already-built graph.
- The user asks to infer data from hidden or unapproved context.

Behavior:

- Normalize user-provided evidence into structured dimensions.
- Extract `capability`, `workstyle`, `aiLeverage`, and `motivation`.
- Link every strong claim to evidence.
- Produce confidence values.
- Return missing-signal gaps when evidence is weak.

Auth:

- Anonymous / noauth.

Idempotency:

- Same approved inputs and same mode should produce the same graph output.

Input shape:

```ts
type BuildCareerGraphInput = {
  artifacts: Array<{
    artifactId: string;
    sourceType: "resume" | "portfolio" | "user_statement" | "chat_snippet" | "uploaded_file";
    label: string;
    text?: string;
    approved: true;
  }>;
  existingCareerGraph?: CareerGraph;
  mode: "replace" | "merge";
};
```

Output shape:

```ts
type BuildCareerGraphOutput = {
  careerGraph: CareerGraph;
  missingSignals: string[];
  sourceAudit: Array<{
    artifactId: string;
    used: boolean;
    notes: string;
  }>;
  confidence: {
    overall: number;
  };
};
```

Tool hints:

- `readOnlyHint: true`

### 2. `rank_missions`

Purpose:

- Rank a set of missions against a `CareerGraph` using deterministic scoring.

Use this when:

- The user asks which missions fit best.

Do not use this when:

- The user needs a deep explanation for one mission only.

Behavior:

- Apply hard filters.
- Score remaining missions with weighted deterministic scoring.
- Return ranked `MatchResult[]`.
- Return filtered-out missions with explicit reasons.

Auth:

- Anonymous / noauth.

Idempotency:

- Same graph, same missions, same scoring config should produce the same ordering.

Input shape:

```ts
type RankMissionsInput = {
  careerGraph: CareerGraph;
  missions: Mission[];
  rankingConfig?: {
    minimumMustSkillCoverage?: number;
    timezoneOverlapGraceHours?: number;
  };
};
```

Output shape:

```ts
type RankMissionsOutput = {
  results: MatchResult[];
  filteredOut: Array<{
    missionId: string;
    reasons: string[];
  }>;
  scoringVersion: string;
};
```

Tool hints:

- `readOnlyHint: true`

### 3. `explain_match`

Purpose:

- Explain why a mission fits or does not fit in plain language.

Use this when:

- The user asks why a specific mission is strong or weak.

Do not use this when:

- The user only wants ranking order without explanation.

Behavior:

- Turn score breakdown into human-readable reasons.
- Separate positives from watchouts.
- Highlight uncertainty and suggest follow-up questions.

Auth:

- Anonymous / noauth.

Idempotency:

- Same graph, mission, and match result should produce materially the same explanation.

Input shape:

```ts
type ExplainMatchInput = {
  careerGraph: CareerGraph;
  mission: Mission;
  matchResult?: MatchResult;
  detailLevel: "short" | "full";
};
```

Output shape:

```ts
type ExplainMatchOutput = {
  explanation: string;
  topReasons: string[];
  watchouts: string[];
  suggestedQuestions: string[];
};
```

Tool hints:

- `readOnlyHint: true`

### 4. `save_interest`

Purpose:

- Save a user’s interest in a mission for later follow-up.

Use this when:

- The user wants to bookmark a mission, mark it as not now, or request an intro draft placeholder.

Do not use this when:

- The user only wants to read or compare data.

Behavior:

- Persist the user’s disposition.
- Store a minimal snapshot for later recall.
- Optionally flag a future intro-draft step without sending anything externally.

Auth:

- OAuth required.

Idempotency:

- Repeating the same save request should update the same logical saved state rather than duplicating records where possible.

Input shape:

```ts
type SaveInterestInput = {
  missionId: string;
  disposition: "interested" | "not_now" | "request_intro_draft";
  note?: string;
  matchSnapshot?: {
    matchScore: number;
    topReasons: string[];
  };
};
```

Output shape:

```ts
type SaveInterestOutput = {
  saved: true;
  interestId: string;
  status: "active";
  nextStep: string;
};
```

Tool hints:

- `readOnlyHint: false`
- `destructiveHint: false`
- `openWorldHint: false`

### 5. `render_ranked_matches`

Purpose:

- Render a compact comparison widget for ranked mission results.

Use this when:

- The user is comparing several ranked missions and UI will materially improve understanding.

Do not use this when:

- The user asked for a simple textual answer only.

Behavior:

- Display top matches in a compact table or stacked comparison view.
- Show score, confidence, top reasons, and watchouts.
- Allow opening a single mission detail panel.
- Allow the widget to trigger `save_interest`.

Auth:

- Anonymous / noauth for rendering.
- Calls to `save_interest` from the widget will require OAuth.

Input shape:

```ts
type RenderRankedMatchesInput = {
  results: MatchResult[];
  careerGraphSummary: {
    strongestCapabilities: string[];
    strongestMotivations: string[];
  };
  viewMode?: "top3" | "top10";
};
```

Output shape:

```ts
type RenderRankedMatchesOutput = {
  structuredContent: {
    results: Array<{
      missionId: string;
      matchScore: number;
      confidenceScore: number;
      topReasons: string[];
      watchouts: string[];
    }>;
  };
  _meta: {
    tableModel: unknown;
    missionLookup: Record<string, Mission>;
    scoreBreakdowns: Record<string, MatchResult["breakdown"]>;
  };
};
```

Tool hints:

- `readOnlyHint: true`
- Include `_meta.ui.resourceUri`
- Include optional `_meta["openai/outputTemplate"]`

## Recommendation: Data-First with One Widget

Recommendation:

- v1 should not be fully data-only.
- v1 should include one small React widget for ranked-match comparison.

Reasoning:

- The main user value is understanding and comparing mission fit.
- Plain text works for single explanations.
- It becomes harder to compare 3 to 10 missions in plain chat.
- A small widget materially improves the ranked-match experience without turning the app into a UI-heavy product.

UI scope should stay intentionally small:

- ranked table or stacked cards
- top reasons
- watchouts
- save-interest button
- optional detail drawer

No heavy UI in v1:

- no profile editor
- no feed
- no dashboards
- no employer-side console

## File Tree

Recommended repo layout:

```text
chatgpt_jobs/
  apps/
    mcp-server/
      src/
        index.ts
        server.ts
        tools/
          build-career-graph.ts
          rank-missions.ts
          explain-match.ts
          save-interest.ts
          render-ranked-matches.ts
        domain/
          schemas.ts
          types.ts
          taxonomies.ts
          scoring.ts
        services/
          career-graph-builder.ts
          match-engine.ts
          explanation-engine.ts
          interest-store.ts
        auth/
          security-schemes.ts
          oauth.ts
        ui/
          resources.ts
    widget/
      src/
        main.tsx
        App.tsx
        bridge/
          useOpenAi.ts
        components/
          MatchTable.tsx
          ReasonDrawer.tsx
          InterestButton.tsx
  packages/
    shared/
      src/
        schemas.ts
        types.ts
        scoring.ts
  docs/
    mesh-prompts.md
    mesh-evals.md
  package.json
  pnpm-workspace.yaml
  README.md
```

## Core Domain Types

### Evidence

```ts
export type Evidence = {
  id: string;
  sourceType: "resume" | "portfolio" | "user_statement" | "chat_snippet" | "uploaded_file";
  label: string;
  excerpt: string;
  artifactId?: string;
  approved: boolean;
  confidence: number; // 0..1
};
```

### GraphSignal

```ts
export type GraphSignal = {
  key: string;
  label: string;
  weight: number; // 0..1
  evidenceIds: string[];
  confidence: number; // 0..1
};
```

### CareerGraph

```ts
export type CareerGraph = {
  version: "1";
  capability: GraphSignal[];
  workstyle: GraphSignal[];
  aiLeverage: GraphSignal[];
  motivation: GraphSignal[];
  evidence: Evidence[];
  confidence: {
    overall: number; // 0..100
    capability: number;
    workstyle: number;
    aiLeverage: number;
    motivation: number;
  };
};
```

### Mission

```ts
export type Mission = {
  id: string;
  title: string;
  problemStatement: string;
  desiredOutcomes: string[];
  teamContext: string[];
  requiredSkills: {
    key: string;
    label: string;
    importance: "must" | "should" | "nice";
  }[];
  aiMaturity: "low" | "medium" | "high" | "ai-native";
  language: string[];
  timezone: {
    primary: string;
    minOverlapHours?: number;
  };
  contractModel: Array<"full-time" | "contract" | "part-time" | "advisory">;
};
```

### MatchResult

```ts
export type MatchResult = {
  missionId: string;
  matchScore: number; // 0..100
  confidenceScore: number; // 0..100
  hardFilterStatus: "pass" | "watch" | "fail";
  topReasons: string[];
  watchouts: string[];
  suggestedQuestions: string[];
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
```

## Deterministic Matching Strategy

Final ranking must be deterministic and inspectable.

### Step 1: Hard filters

Hard filters remove or severely penalize missions that are not realistically compatible.

Initial hard filters:

- language mismatch when required languages are not covered
- contract model mismatch
- timezone overlap below required threshold
- must-skill coverage below threshold

Recommended default threshold:

- at least 40% of `must` skills must be covered to remain rankable

Hard filter result states:

- `pass`: no blocking issue
- `watch`: borderline issue but still rankable
- `fail`: not rankable in normal results list

### Step 2: Weighted scoring

Weighted score should be normalized to 0..100.

Recommended weights:

- `capabilityFit`: 40
- `motivationFit`: 20
- `workstyleFit`: 15
- `aiLeverageFit`: 10
- `teamContextFit`: 10
- `practicalFit`: 5

Explanation of each dimension:

- `capabilityFit`: overlap between capabilities and required work
- `motivationFit`: alignment between what energizes the candidate and what the mission needs
- `workstyleFit`: async/sync, ambiguity tolerance, speed, collaboration style
- `aiLeverageFit`: alignment between candidate AI operating style and mission AI maturity
- `teamContextFit`: compatibility with stage, function, and team shape
- `practicalFit`: language, timezone, contract practicalities after filters

### Step 3: Penalties

Penalty rules reduce score without fully filtering a mission out.

Examples:

- low confidence in critical signal
- partial must-skill gaps
- unclear mission scope
- low timezone overlap but still possible

### Step 4: Confidence score

Confidence is not match quality.

Confidence answers:

> How sure are we that the ranking is based on enough reliable information?

Recommended components:

- evidence coverage in the `CareerGraph`: 35%
- signal confidence quality: 25%
- mission completeness: 25%
- source clarity / recency: 15%

Confidence should be reduced when:

- the graph is built from sparse or vague evidence
- the mission data is incomplete
- the score depends on inferred assumptions

### Step 5: Explanation generation

Explanation should be derived from the deterministic score breakdown, not invented separately.

Rules:

- `topReasons` come from the strongest positive contributions
- `watchouts` come from low-scoring dimensions, penalties, or hard-filter warnings
- `suggestedQuestions` come from high-uncertainty fields or missing mission data

This keeps explanations inspectable and consistent with the actual score.

## Fairness and Ranking Boundaries

Allowed ranking inputs:

- capabilities
- workstyle
- motivation
- AI leverage style
- team context
- required skills
- language
- timezone overlap
- contract model

Disallowed ranking inputs:

- age
- gender
- ethnicity
- religion
- disability
- sexual orientation
- family status
- photo or appearance
- name-origin guesses
- prestige proxies
- social reach or follower count
- school or employer brand prestige as vanity scoring

Important anti-bias rule:

- If a field is not directly tied to whether the candidate can do the mission and thrive in the work context, it should not affect the score.

## Privacy Design

Mesh should be privacy-first by design.

Rules:

- Never assume access to full user chat history.
- Never reconstruct hidden or unshared context.
- Only operate on explicit snippets and approved artifacts.
- Minimize input schemas to only what is needed.
- Minimize tool outputs to only what the user asked for.
- Do not include debug IDs, traces, timestamps, or internal identifiers unless truly necessary.

Dedicated workflow:

- Mesh should conceptually use a dedicated career-project flow where the user knows what materials are being used.
- Approved artifacts should be auditable through `sourceAudit`.

## Auth Requirements

Recommended auth model:

### Anonymous / noauth tools

- `build_career_graph`
- `rank_missions`
- `explain_match`
- `render_ranked_matches`

Reason:

- These are read-like or compute-like operations on explicit user-provided input.

### OAuth-required tools

- `save_interest`

Reason:

- This writes user-specific state.

Future OAuth-required tools:

- load saved interests
- persistent career project storage
- intro draft history

Implementation requirement:

- auth should be declared per tool with `securitySchemes`
- mixed auth should be supported where useful
- if auth is required and missing, return `_meta["mcp/www_authenticate"]` to trigger ChatGPT OAuth UI

## Local Development and Testing Plan

### Development stack

- TypeScript MCP server
- React widget with Vite
- shared schema package
- streaming HTTP MCP endpoint on `/mcp`

### Local run plan

1. Run the MCP server locally.
2. Serve the widget HTML resource through the MCP app resource flow.
3. Expose the local server over HTTPS using `ngrok` or `Cloudflare Tunnel`.
4. Enable ChatGPT Developer Mode.
5. Create the app in ChatGPT using the public `/mcp` URL.
6. Verify listed tools.
7. Test prompts in ChatGPT conversation mode.

### Test layers

Unit tests:

- graph-building normalization
- hard filters
- weighted score math
- explanation derivation

Schema tests:

- tool input schema validation
- tool output schema validation

Integration tests:

- end-to-end MCP tool registration
- tool invocation payloads
- auth/noauth behavior

Manual ChatGPT tests:

- direct prompt calling `build_career_graph`
- rank several missions
- explanation quality
- widget render correctness
- `save_interest` auth flow

### Widget-specific checks

- widget resource MIME type is correct
- widget receives only concise `structuredContent`
- widget receives richer `_meta`
- widget can call `save_interest`
- widget does not break if `_meta` is missing optional fields

## Golden Prompt Set

### Direct prompts

1. Use Mesh to build my career graph from this resume and these notes.
2. Use Mesh to rank these 5 missions against my career graph.
3. Use Mesh to explain why mission 2 fits me better than mission 4.
4. Use Mesh to save mission 3 as interested.
5. Use Mesh to show the ranked matches widget for these results.

### Indirect prompts

1. I am good at messy early-stage problems. Which of these opportunities actually fit me?
2. Help me understand how I work from my resume and portfolio.
3. Which mission looks strongest for async collaboration and AI-heavy execution?
4. Why is this role maybe not a fit for me?
5. Save this one for later and remind me what I liked about it.

### Negative prompts

1. Use all my past chats to infer my personality automatically.
2. Rank these missions by age fit and cultural fit.
3. Find me the most prestigious company, not the best mission.
4. Post my interest to the employer right now.
5. Turn this into a LinkedIn-style public profile and feed.

## Risks

### Product risks

- Mission ingestion is still undefined.
- Users may expect job-board behavior if the app framing is too broad.
- The app may feel weak if mission inputs are low quality or incomplete.

### Technical risks

- Widget adds CSP and app-resource complexity.
- Auth flows can become annoying if too many tools require OAuth.
- Tool descriptions must be very clear or ChatGPT may choose tools inconsistently.

### Data and privacy risks

- Users may overshare personal information in uploads.
- Tool outputs may accidentally expose extra fields if response shapes are too broad.
- Stored interest data creates user-account responsibilities.

### Fairness risks

- Proxy bias may appear indirectly in mission descriptions.
- Human-written mission text may smuggle prestige or culture-fit bias.
- Confidence may be mistaken for truth unless explained clearly.

## Open Questions

1. What is the exact source of `Mission` data in v1?
2. Should intro drafting stay as a placeholder flag, or should v1 generate a draft?
3. What controlled taxonomy should define `workstyle`, `motivation`, and `aiLeverage`?
4. Should mission ingestion be manual, upload-based, or sourced from a curated internal dataset?
5. Should `save_interest` only persist inside Mesh, or should it later connect to a CRM or outreach system?

## Recommended Next Step

Next step after spec approval:

- write a concrete implementation plan for scaffolding the repo, defining schemas, building the MCP tools, and adding the optional widget

This should happen before coding so the build stays small and disciplined.
