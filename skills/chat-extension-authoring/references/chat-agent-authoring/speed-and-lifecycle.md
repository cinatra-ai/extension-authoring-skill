# Triggers, lifecycle ownership, speed, and marketplace — chat-agent-authoring

Read `../chat-agent-authoring.md` first. This covers what core owns around an agent (scheduling,
review, skill recommendation) and the speed-optimization checklist you apply to a draft before you propose it.

## Step 7 — Scheduling (the chat cannot set a trigger)

When the user mentions "every Monday", "tonight at 6", "once a week", "after the demo", scheduling is a platform mechanism — do not wire a trigger step of your own into the agent. The chat has no tool that sets or arms a trigger (`agent_run_trigger_set` is not reachable from the chat), so never say you will schedule a run. Tell the user that scheduling is not something the chat can do, and that an armed trigger is reviewed or cancelled on the run's Trigger tab (releasing a held run now is admin-only).

## Step 8 — Lifecycle concerns (don't reinvent what core owns)

Skill recommendation, human approval of produced content, and scheduling are **core lifecycle mechanisms**, not behaviours to compose an agent for. Never wire one of these into a new agent or declare one as an agent dependency:

| Concern | What owns it |
|---------|--------------|
| Which installed skills apply to a run | The core recommendation checkpoint, evaluated at run start — whether it fires is decided by the policy lattice, not by agent wiring, so a producing agent never composes its own recommender. |
| Human approval of generated content | The core review checkpoint on the artifact lifecycle, fired by the review policy rather than by agent wiring, so a producing agent never composes its own reviewer to gate its own output. |
| Firing on a schedule the user picks | The platform trigger mechanism: the host trigger gate and the run's Trigger tab (Step 7). The chat does not set it. |

Composing a sub-agent is still the right move when the sub-agent does real domain work. In that case use the orchestrator FlowNode/subflow pattern in `oas-authoring.md`: add the sub-agent to `cinatra.agentDependencies` in `package.json`, list any renderer ID it contributes in the orchestrator's `metadata.cinatra.hitlScreens`, and reference it inside `$referenced_components`.

## Step 8.5 — Speed-optimization checklist

Before you propose, audit your draft OAS for these patterns. Each is a latency/cost tax with a known fix:

**A. Deterministic-dispatch wrapped in `/api/llm-bridge` is the #1 latency killer.**

Any ApiNode whose `data.system` reads like *"You are the X agent. CRITICAL: Your first and only action is to parse <input> and call <one MCP tool> EXACTLY ONCE"* is paying a ~15k token LLM round-trip (full MCP tool catalog injected on every dispatch) for a task with zero reasoning. The canonical example, before the passthrough route existed, was a trigger-configuration `persist` node whose entire job was to parse a `userResponse` and hand it to `trigger_config_set`: `gpt-5.5, 15,526 input tokens, 5-30s tail, $0.015/call` for what is structurally `trigger_config_set(args)`.

**Fix:** route the ApiNode at `{{CINATRA_BASE_URL}}/api/agents/passthrough` instead of `/api/llm-bridge`. The passthrough route accepts `{ tool, input, agent_run_id }`, resolves the actor via the run row, and dispatches directly to the cinatra MCP primitive handler in-process. Bypass: zero LLM cost, sub-second latency.

Allowlisted tools today: `trigger_config_set`, `objects_save`, `objects_classify`, `objects_update`. Extend `ALLOWED_TOOLS` in `src/app/api/agents/passthrough/route.ts` to add more deterministic dispatchers.

If the LLM step has REAL reasoning work (drafting, planning, classification, generation), keep `/api/llm-bridge`. The smell: if you could write the system prompt as "parse and dispatch" without any meaningful judgment text, it's deterministic.

**B. HITL renderer mount-fetches block the panel from rendering.**

Custom renderers that `useEffect`-fetch data on mount delay the HITL surface from being interactive. The user sees a spinner where they'd see actionable content. Patterns to fix:

- **Sequential awaits.** Don't `await A()` then `await B()` if neither depends on the other. Wrap in `Promise.all([A(), B()])`. Reference fix: `getSkillsForAgentAction` in `packages/agents/src/server-actions.ts`.
- **Fetch-all-then-filter-client-side.** Push filters to the primitive boundary. If the existing primitive only supports exact-equality filters and you need OR-set semantics, extend the primitive's input schema rather than over-fetching.
- **N+1 in server actions.** A single `JOIN` query beats N round-trips. Look at `WHERE id IN ($ids)` shape.

**C. ApiNode `data.cinatra_llm` is required on every llm-bridge node.**

Every ApiNode whose URL contains `/api/llm-bridge` MUST declare `data.cinatra_llm` (e.g. `{preferredProvider: "openai", preferredModel: "gpt-5"}`) in the source OAS. Without it WayFlow runtime fails with `424 Failed Dependency`. The `tunnel-wiring.spec.ts` test catches violations in CI; do NOT rely on compile-time injection alone.

**D. Use the smallest WayFlow output shape that downstream nodes need.**

Don't over-declare outputs the EndNode won't consume — extra `outputs[]` entries add to the LLM's response-shape pressure. Trim to what the next node + EndNode actually reads.

**E. Composability before authoring.**

Re-using an agent that already ships (the reference packages in `../chat-agent-authoring.md` Step 1) as a `FlowNode` subflow — never `A2AAgent`, which `oas-authoring.md` blocks for internal composition — is cheaper than re-implementing its behaviour in a new agent, and that agent's performance fixes then propagate automatically. Review and skill recommendation are not on that list: both are core lifecycle checkpoints, so dispatching an agent to approve your own output or to pick its own skills adds a whole sub-run of latency for a gate the platform already owns and fires by policy.

## Step 10 — Sharing on the marketplace (not from the chat)

The chat cannot publish, publicly or privately: an admin's approval publishes the agent privately on this instance. Do not offer to share an agent on the public marketplace, and do not promise it. If the user asks, say the chat cannot do it. Do not promise a per-recipient invite list either; the registry has no invite mechanism today.
