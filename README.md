# Cinatra Extension Authoring Skill

The drafting knowledge of the Cinatra author agent. When a person asks the chat for a new agent, the chat confirms the request and starts the author agent; the author agent drafts the new agent package from this skill and files the draft as a proposal, which an administrator approves or rejects. The chat itself does not draft agents and does not read this skill.

**Install:** Install `@cinatra-ai/extension-authoring-skill` in your Cinatra instance. The author agent declares it as its skill dependency, so the host delivers it into the author agent's runs.

**Usage:** You do not invoke the skill directly. The host delivers it to the author agent's drafting step.

**Configuration:** None. The skill carries no credentials and reads no settings.

**Development:** Clone the repository and run `npm test` to check the bundle's shape, then the shared extension conformance check from the application repository to validate the manifest. The bundle lives in `skills/extension-authoring/`: a `SKILL.md` router plus one-hop reference files.

**Troubleshooting:** If the author agent drafts without these rules, check that the author agent's package still declares the skill dependency and that this package is installed and active.

## Works with

- `@cinatra-ai/author-agent`, which declares this skill as its dependency

## Capabilities

- State the typed draft contract the author agent emits
- Describe the agent package: naming, the package file, dependency edges, and what an agent package may never carry (program code, screen modules, skills)
- Describe the agent flow format and the runtime rules the host checks, the person-facing steps the host draws, and composition of existing agents
- Describe the road a draft takes: the creation review, the proposal and the administrator's decision, the install gate
- Carry Anthropic's skill-creator methodology (Apache-2.0, vendored with its notice) for drafts that need behaviour guidance written as a skill
