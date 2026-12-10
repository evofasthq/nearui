export type ContextCategory = {
  label: string;
  tokens: number;
  detail?: string;
};

/** Snapshot of one session's context window, as reported by the agent. */
export type ContextUsage = {
  used: number;
  limit: number;
  /** 0-100, as the agent computed it. */
  percent: number;
  systemPromptTokens: number;
  toolDefinitionsTokens: number;
  toolDefinitionsCount: number;
  /** Estimate of all non-system conversation items. */
  messageTokens: number;
  messageCount: number;
  turnCount: number;
  toolCallCount: number;
  compactionCount: number;
  freeTokens: number;
  /** The percent at which auto-compact fires for this model. */
  autoCompactThresholdPercent: number;
  /** Itemized rows (skills, MCP servers); may be empty. */
  categories: ContextCategory[];
};
