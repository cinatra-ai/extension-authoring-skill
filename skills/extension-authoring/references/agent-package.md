# The agent package

Read `../SKILL.md` first. This reference covers the `package` object of your draft: the new agent's `package.json`.

## Name

- The name is scoped: `@<scope>/<slug>`. Use the `packageSlug` you were given; when it is empty, write the slug as a noun phrase with the kind last, `<domain>-<capability>-agent` (for example `web-page-summary-agent`). The scope is `@cinatra-ai` unless the request names another one.
- The slug must not be a reserved host package slug (for example `agents`, `skills`, `chat`, `objects`, `projects`, `dashboards`, `connectors`, `extensions`, `mcp-server`, or any `connector-*`, `entity-*`, `asset-*`, `sdk-*`, `metric-*` name). The `-agent` ending keeps you clear of them.
- The kind is `cinatra.kind`, never the ending of the name.
- A new version of an existing agent keeps its name and raises `version`.

## The package file

```json
{
  "name": "@cinatra-ai/<slug>",
  "version": "0.1.0",
  "description": "<one sentence: what the agent does>",
  "license": "Apache-2.0",
  "type": "module",
  "files": ["cinatra"],
  "cinatra": {
    "apiVersion": "cinatra.ai/v1",
    "kind": "agent",
    "displayName": "<Display Name>",
    "dependencies": []
  }
}
```

- `license` is required. Use `Apache-2.0` unless the request names another licence.
- `files` is `["cinatra"]`: the package ships its flow and nothing else.
- Never add npm `dependencies`; an agent has no program code to depend on.

## What an agent package carries

Exactly two files: `package.json` and `cinatra/oas.json`. Never:

- program code (JavaScript, TypeScript, a server entry, a tool module);
- a screen module or a custom renderer: every screen a step shows is drawn by the host from the step's declaration (see the flow reference);
- a `SKILL.md` or a `skills/` folder: the packaging gate refuses a skill inside a non-skill package at CI, at install and at publish.

## Behaviour guidance

- The agent's own instructions are configuration: write them in the flow, in the system prompt of the step that needs them.
- Guidance meant to be shared or maintained on its own (a research discipline, an editorial rule set) belongs in a separate `kind: "skill"` package that the agent DEPENDS on. A skill package cannot be created through this road yet, so add such an edge only to a skill package that already exists:

```json
"dependencies": [
  {
    "packageName": "@cinatra-ai/<existing>-skill",
    "edgeType": "runtime",
    "versionConstraint": { "kind": "semver-range", "range": "*" },
    "requirement": "required",
    "kind": "skill"
  }
]
```

The host delivers that skill into the agent's model steps at run time; the skill's fixes then reach every agent that depends on it.

## Other dependencies

- An agent whose flow uses other agents as subflows lists each agent a subflow uses, with `"kind": "agent"` and the version range it needs, in the same `dependencies` list, and lists no agent that no subflow uses. It names only agents installed on the instance at an approved version (see the flow reference).
- An agent that writes an artifact of a type lists that artifact package with `"kind": "artifact"`.
- An agent that works through a connector lists that connector package with `"kind": "connector"`.
- Every `"requirement": "required"` edge must name a package the instance has. A required dependency that is missing keeps the agent from running (see the creation road reference).
