# Artifact types — not created from the chat yet

An **artifact type** is a reusable, versioned package (`cinatra.kind: "artifact"`) that defines a new kind of work product other instances can install. **The chat cannot create one yet.** Say so plainly, in one or two sentences, and do not promise a date or a future change.

**Read this bundle's `SKILL.md` router first.** It states what the chat can do today.

## Why the chat cannot do it

The chat reaches no tool that writes, validates, compiles or publishes an artifact package. The `artifact_source_*` tools are not reachable from the chat, for any user and for an admin too, and there is no proposal tool for artifact types as there is for agents. Do not call them, do not describe them as a step you take, and do not offer to "start" one.

## What the chat can do instead

- **Find an existing artifact type.** `extensions_search { query: "<keywords>" }` searches the registry, and `artifact_extension_search` and `artifact_extension_get` read the artifact extensions installed on this instance. If one fits, tell the user which. Installing a package is an admin step in `/configuration/marketplace`.
- **Produce one document of a type that already exists.** That is an INSTANCE, not a package; use the `chat-create-artifact` skill.

## Package or instance

| The user wants | That is | What to do |
|----------------|---------|------------|
| "A reusable artifact TYPE anyone can install" | PACKAGE | Search for an existing one. If none fits, say the chat cannot create artifact types yet. |
| "Create an ICP for ACME", "draft a contract" | INSTANCE | The `chat-create-artifact` skill. |

When the request is unclear, ask: "Do you want a reusable artifact TYPE (installable on any instance), or one concrete document of an existing type?"

## Rules

- **Never describe a source, validate, compile or publish tool as a step you take for an artifact type.**
- **Never promise a date or a future feature.** The honest answer is that artifact types are not created from the chat yet.
- **Search first**, and offer an existing type when one fits.
