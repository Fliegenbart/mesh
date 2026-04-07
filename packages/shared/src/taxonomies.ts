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
