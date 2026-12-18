# Cinatra Extension Authoring Skill

The chat assistant's guide to extension PACKAGES, written for what the chat can do today: draft and propose an agent, which an admin then approves or rejects. The chat never compiles or publishes. Artifact types and skill packages are not created from the chat yet, and neither are workflow packages or connectors.

**Install:** Install `@cinatra-ai/extension-authoring-skill` in your Cinatra instance; the chat assistant consumes it when a user asks to build or author an extension.

**Usage:** The skill is delivered into chat sessions by the host — you do not invoke it directly. It routes a request to the agent road, or says plainly that the chat cannot do it yet.

**Configuration:** None. The skill carries no credentials and reads no settings.

**Development:** Clone the repository and run the shared extension conformance check from the application repository. The bundle lives in `skills/chat-extension-authoring/` — a `SKILL.md` router plus reference files.

**Troubleshooting:** If a package-authoring chat produces drafts or instances instead of a proposal, the delivering assistant is not mounting the bundle. A proposal waits at `proposed` until an admin decides on the approvals screen.

## Works with

- The Cinatra chat assistant (delegated chat sessions)
- Any extension declaring a skill dependency on this package

## Capabilities

- Tell a reusable extension PACKAGE from a one-off draft or instance
- Discover existing agents and marketplace packages before proposing a new one
- Draft an OAS Flow agent and submit it with `agent_creation_request_propose` for admin approval
- Resubmit a rejected proposal and read back the user's own proposals
- State plainly that artifact types and skill packages are not created from the chat yet
