# The creation road

Read `../SKILL.md` first. This reference says what happens to your draft after you emit it, so you can draft for it. You take none of these steps yourself.

## 1. Filing

The run stops on its publish card, which shows your draft text exactly as you wrote it. Only after the person releases it does the flow's last step hand that text to the host's `agent_creation_request_propose`; the host rebuilds the call from the released text and refuses any other. The host files it only for a run of the agent that holds the `agent-author` role, and only when the draft passes the strict draft gate, declares `cinatra.kind` `agent` and carries no skill. The proposal holds your flow and your package file unchanged, under the person who started you.

## 2. The creation review

The host reviews every proposal before anyone decides on it:

- **The fixed rule check** runs first: literal credentials, untrusted addresses, the model-step wiring and every runtime rule in the flow reference. It is the only check whose findings block. A blocker stops the other checks.
- **The review agents** then read the flow: the agents that declare, in their own manifests, that they review a newly created agent (security, code quality, design). Their findings are advisory; a "blocker" they claim is shown as a warning.

The report is stored with the proposal for the administrator. Draft so the fixed rule check finds nothing: it is the check you can satisfy exactly.

## 3. The proposal and the decision

- The proposal waits at status `proposed`. An administrator approves or rejects it on the approvals screen; nothing approves it automatically, also when the person who asked is an administrator.
- Approval publishes the agent privately on the instance, for the people the administrator grants it to. Until then the agent does not exist and cannot run.
- After a rejection the person can ask again; the chat starts you again with the rejection reason in the request. Draft the whole package again with the reason addressed, and raise `version` when you change an existing agent.

## 4. The install gate

An approved agent runs only when the instance has every package it requires: each `"requirement": "required"` dependency must be installed and active. A missing required dependency keeps the agent from running and names the package. So depend only on packages the request or the chat named as present.

## What the person sees

The chat tells the person that you were started. Your run's card shows your progress; when you finish, the proposal is filed and waits for an administrator. You never write to the person directly.
