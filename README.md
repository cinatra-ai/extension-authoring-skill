# Cinatra Extension Authoring Skill

The chat assistant's methodology for authoring Cinatra extension PACKAGES — the reusable, versioned, shippable units that install on any instance. Today the chat drafts and proposes an agent and an admin approves it; the chat never compiles or publishes, and artifact types and skill packages are not created from the chat yet. One router carries the kind-agnostic spine: discover before authoring, confirm before proposing, and the scaffold-to-review lifecycle. It is the content-authoring half of the assistant-skills consolidation, packaged as its own skill.

**Install:** Install `@cinatra-ai/extension-authoring-skill` in your Cinatra instance; the chat assistant consumes it when a user asks to build or author an extension.

**Usage:** The skill is delivered into chat sessions by the host — you do not invoke it directly. It routes package-authoring requests to the right kind and hard-gates implementation tools behind explicit user confirmation.

**Configuration:** None. The skill carries no credentials and reads no settings.

**Development:** Clone the repository and run the shared extension conformance check from the application repository to validate the manifest. The bundle lives in `skills/chat-extension-authoring/` — a `SKILL.md` router plus reference files (the agent-authoring reference keeps its own deep-dive files one hop below).

**Troubleshooting:** If package-authoring chats produce drafts or instances instead of packages, the delivering assistant is not mounting the bundle; a proposal waits at `proposed` until an admin decides on the approvals screen.

## Works with

- The Cinatra chat assistant (delegated chat sessions)
- Any extension declaring a skill dependency on this package

## Capabilities

- Distinguish a reusable extension PACKAGE from a one-off draft or instance and route accordingly
- Select the extension kind and walk the scaffold, write, propose, review lifecycle for agents
- Enforce the trust flow — discovery is free, implementation waits for explicit user confirmation
- Draft OAS Flow agents and propose them for admin approval; state plainly that artifact types and skill packages are not created from the chat yet
- Wire behavioural guidance as skill dependency edges instead of embedding skills in non-skill packages
