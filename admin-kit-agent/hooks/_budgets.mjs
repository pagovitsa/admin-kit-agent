// Time the hooks give the project tools, in milliseconds. Each must stay below the matching
// "timeout" in hooks.json (60 s for PostToolUse, 120 s for Stop), so the hook itself stops a slow
// tool and reports it, instead of being cut off by Claude Code without a message.
export const POST_TOOL_BUDGET_MS = 45_000
export const STOP_BUDGET_MS = 100_000
