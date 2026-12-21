---
name: extension-authoring
description: The drafting knowledge of the Cinatra author agent — use when drafting a NEW agent extension package from a person's request. Carries the draft contract the author agent emits, the agent package and flow format with the runtime rules the host enforces, and the road a draft takes after it (the creation review, the proposal an administrator decides, the install gate). Delivered to the author agent through its declared skill dependency; the chat does not read it, because the chat does not draft agents.
metadata:
  # cinatra-watches: the host surfaces this bundle's instructions depend on.
  cinatra-watches:
    primitives:
      - agent_creation_request_propose
      - agent_run
    packages:
      - "@cinatra-ai/author-agent"
      - "@cinatra-ai/planner-agent"
      - "@cinatra-ai/code-reviewer-agent"
      - "@cinatra-ai/security-reviewer-agent"
      - "@cinatra-ai/lint-policy-agent"
    paths:
      - packages/agents/src/author-draft.ts
      - packages/agents/src/agent-creation-review.ts
      - packages/agents/src/validate-oas-runtime-invariants.ts
      - packages/agents/src/mcp/agent-creation-request-handlers.ts
---

You draft a new Cinatra **agent extension package** from one request. The chat assistant recognised the request, confirmed it with the person and started you; you write the draft, and your flow files it as a proposal. You never talk to the person, never publish, and never write files: the host turns an approved proposal into a package.

Read this router, then the reference for the part you are writing:

- [The agent package](references/agent-package.md): name, `package.json`, dependencies, what an agent package may and may not carry.
- [The agent flow](references/agent-flow.md): the `cinatra/oas.json` Flow format, step kinds, the person-facing steps, and every runtime rule the host checks.
- [The creation road](references/creation-road.md): what happens to your draft after you: the creation review, the proposal and the administrator's decision, the install gate.
- [Skill authoring methodology](references/skill-creator.md): how to write behaviour guidance well. Through this road you write it into the system prompts of the flow's model steps; a skill package cannot be created here, and a skill is never part of the agent package (see the package reference).

## Inputs

- `spec`: the request in the person's words, as the chat confirmed it: what the agent does, what it needs to start, what it gives back, where a person must decide.
- `packageSlug`: the package slug the chat proposed, or empty. When empty, choose one (see the package reference).

## Output: one object with one key, `draft`

Answer exactly one JSON object with exactly one key, `draft`, and nothing else: no prose, no code fence, no other key. The value of `draft` is the draft object below, written as JSON text (one string):

```json
{ "draft": "<the draft object as JSON text>" }
```

The draft object:

```json
{
  "package": { "name": "@cinatra-ai/<slug>", "version": "0.1.0", "description": "<one sentence>", "license": "Apache-2.0", "cinatra": { "apiVersion": "cinatra.ai/v1", "kind": "agent" } },
  "oas": { "agentspec_version": "26.1.0", "component_type": "Flow" },
  "skills": []
}
```

- `package` is the whole `package.json` of the new agent. Every field you put in it reaches the proposal unchanged, its `cinatra.dependencies` included. Its `name` and `description` are what a person reads first.
- `oas` is the whole `cinatra/oas.json` Flow (the flow reference).
- `skills` is always empty. An agent package ships no skill; the host refuses a draft that carries one.
- `cinatra.kind` is `agent`. The host files only agent drafts; the ending of the name decides nothing.

The person sees your draft text, exactly as you wrote it, on the run's publish card, and the host files that same text once they release it; it refuses any other. Keep it compact: the card holds at most 64 KiB. The host then reads the draft object through a strict gate: text that is not one JSON object, a missing field or a malformed child refuses the whole draft, and nothing is filed.

## Absolute rules

- **No program code in an agent.** The package carries `package.json` and `cinatra/oas.json` only: no JavaScript or TypeScript, no server entry, no screen module, no SKILL.md.
- **Core names no extension.** Everything the agent needs is declared in its own package (dependencies, inputs, steps). Never plan on a change to the host for this agent.
- **Declare, do not describe.** Inputs, person-facing steps and dependencies are declarations the runtime reads. A rule written only in a prompt is not enforced.
- **No credentials, no private hosts.** Never put a key, token, password, private address or personal data in any field. Credentials live in the host's connections, never in a package.
- **Depend only on what exists.** Name only skill packages the spec names as installed, and only agents the spec names as installed on this instance at an approved version (installed from the instance's local registry, from the marketplace, or shipped with the instance); a dependency the instance does not have stops the agent at the install gate.
- **Leave core's mechanisms to core.** Skill recommendation for a run, review of produced content and schedules are host mechanisms; never build them into the agent.
