# Skill packages — not created from the chat yet

A **skill package** is a reusable, versioned package (`cinatra.kind: "skill"`) that ships one skill bundle other instances can install. **The chat cannot create one yet.** Say so plainly, in one or two sentences, and do not promise a date or a future change.

**Read this bundle's `SKILL.md` router first.** It states what the chat can do today.

## Why the chat cannot do it

The chat reaches no tool that writes, validates, compiles or publishes a skill package. The `skill_source_*` tools are not reachable from the chat, for any user and for an admin too, and there is no proposal tool for skill packages as there is for agents.

Saving a skill to a personal library is not a chat action either: `skills_personal_upsert` and `skills_personal_skill_create_or_update` carry mutating verbs that the delegated-chat tool policy denies, and installing a skill package or a skill entry (`skills_packages_install*`, `skills_installed_upsert`) is denied the same way. Do not call them, do not describe them as a step you take, and do not offer to "save" or "install" a skill.

## What the chat can do instead

- **Find an existing skill.** `extensions_search { query: "<keywords>" }` searches the registry. `skills_catalog_list`, `skills_library_list`, `skills_installed_list` and `skills_personal_list` read what this instance and the user already have; `skills_installed_get` and `skills_personal_get` read one entry. If one fits, tell the user which. Installing a package is an admin step in `/configuration/marketplace`.
- **Agent guidance through a skill.** An agent proposed from the chat may declare a dependency edge on a skill package that already exists (see `chat-agent-authoring/oas-authoring.md`). A new skill package for it cannot be created from the chat yet.

## Package or personal skill

| The user wants | That is | What to do |
|----------------|---------|------------|
| "A reusable skill package others can install" | PACKAGE | Search for an existing one. If none fits, say the chat cannot create skill packages yet. |
| "Save this to my skills", "update my personal skill" | personal ROW | Say the chat cannot save or update a personal skill. |
| "Install that skill package" | INSTALL | Say that installing is an admin step in `/configuration/marketplace`. |

## Rules

- **Never describe a source, validate, compile, publish, save or install tool as a step you take for a skill.**
- **Never promise a date or a future feature.** The honest answer is that skill packages are not created from the chat yet.
- **Search first**, and offer an existing skill when one fits.
