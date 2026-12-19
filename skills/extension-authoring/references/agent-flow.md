# The agent flow

Read `../SKILL.md` first. This reference covers the `oas` object of your draft: the new agent's `cinatra/oas.json`, an Open Agent Specification Flow (`agentspec_version` `26.1.0`).

## The frame

```json
{
  "agentspec_version": "26.1.0",
  "component_type": "Flow",
  "id": "<slug>",
  "name": "<Display Name>",
  "description": "<one sentence>",
  "metadata": { "cinatra": { "type": "node", "packageName": "@cinatra-ai/<slug>" } },
  "inputs": [],
  "outputs": [],
  "start_node": { "$component_ref": "start" },
  "nodes": [{ "$component_ref": "start" }, { "$component_ref": "end" }],
  "control_flow_connections": [],
  "data_flow_connections": [],
  "$referenced_components": {}
}
```

- `metadata.cinatra.packageName` is the package name exactly.
- `metadata.cinatra.type` is `node` for one self-contained step, `flow` for a flow with steps where a person decides, `orchestrator` for a flow that runs other agents.
- Every step is a component in `$referenced_components`, listed in `nodes` by `$component_ref`. The run knows steps only there (and inside a subflow); a model step placed anywhere else is refused.
- Exactly one `StartNode` and one `EndNode` per flow (a subflow has its own pair).
- `control_flow_connections` (`ControlFlowEdge`: `from_node`, `to_node`) order the steps; `data_flow_connections` (`DataFlowEdge`: `source_node`, `source_output`, `destination_node`, `destination_input`) carry values. Port titles match exactly on both ends.

## Inputs: what the agent needs to start

The `StartNode` declares the inputs; the flow's top-level `inputs` mirror them.

- `metadata.cinatra.required` lists the inputs a person is asked for before the run starts.
- `metadata.cinatra.hidden` lists the inputs the platform supplies (`agent_run_id` is always one of them).
- Every input is in one of the two lists. An input in neither is never asked for: the run starts without it, or fails at start when it has no default.
- A hidden input carries a `default` (`""` is enough). A hidden input without one can never be supplied and the run fails at start.
- Keep start inputs plain strings (`{ "type": "string" }`, no `format`): the chat fills them from the person's words and cannot invent a structured object.
- Every step that calls the host passes `agent_run_id`, fed from the start node by a data edge.

## Step kinds

| Step | Component | Use when |
|---|---|---|
| Model step | `ApiNode` to `{{CINATRA_BASE_URL}}/api/llm-bridge` | Real judgement: drafting, planning, classifying, generating. |
| Fixed call | `ApiNode` to `{{CINATRA_BASE_URL}}/api/agents/passthrough` | One host tool called with arguments the flow already has; no model, no cost. |
| Person decides | `InputMessageNode` | A person must give a value or a decision mid-run. |
| Another agent | `FlowNode` with an inline subflow `Flow` | The work is done by an agent installed on this instance. |

### Model step

```json
"draft_summary": {
  "component_type": "ApiNode",
  "id": "draft_summary",
  "name": "Draft the summary",
  "url": "{{CINATRA_BASE_URL}}/api/llm-bridge",
  "http_method": "POST",
  "data": {
    "system": "<what this step does and the JSON it answers>",
    "user": "<the task, with {{ placeholders }} for its inputs>",
    "agent_id": "<slug>",
    "agent_run_id": "{{ agent_run_id }}"
  },
  "inputs": [{ "title": "agent_run_id", "type": "string", "default": "" }],
  "outputs": [{ "title": "summary", "type": "string" }],
  "metadata": { "cinatra": { "riskClass": "read_only", "requiresApproval": false, "tools": [] } }
}
```

- Every `{{ placeholder }}` in `data` is a declared input of the step, and every input is used. Placeholders are plain names: no JavaScript-style ternary.
- The model answers a JSON object whose keys are the step's outputs; every branch of the prompt (the empty case and the failure case too) answers that object, never a bare array.
- `metadata.cinatra.tools` lists the host tools this step may call, as distinct lower-case names. A step that needs no tool lists none.
- When the flow declares a model preference in top-level `metadata.cinatra.llm`, every model step carries the same preference in `data.cinatra_llm`; when it declares `metadata.cinatra.toolboxes`, every model step carries `data.toolbox_ids`.
- The only environment placeholder is `{{CINATRA_BASE_URL}}`.
- An integer default is declared as `"type": "integer"`, never `"number"`.

### Fixed call

A step whose whole job is to call one host tool with values the flow already holds is a fixed call, not a model step: route it to the passthrough with `data: { "tool": "<tool>", "input": { … }, "agent_run_id": "{{ agent_run_id }}" }`. The host admits only the tools it lists for that road, and runs them as the run's owner. A model step that only "parses and calls one tool" spends a model call for no judgement.

### Person decides

```json
"approve_summary": {
  "component_type": "InputMessageNode",
  "id": "approve_summary",
  "name": "Check the summary",
  "metadata": {
    "cinatra": {
      "riskClass": "read_only",
      "requiresApproval": true,
      "description": "<one sentence the person reads: what they decide>",
      "inputMessageSchema": {
        "type": "object",
        "properties": { "userResponse": { "type": "string", "title": "Your answer", "x-required": true } },
        "required": ["userResponse"]
      }
    }
  },
  "outputs": [{ "title": "userResponse", "type": "string" }]
}
```

- The host draws every screen a step shows from the step's declaration (its fields and choices, as A2UI). The agent ships no screen code and names no renderer module of its own.
- The gate is an `InputMessageNode` with declared outputs; anything it shows is fed by data edges into declared inputs.
- Declare a person's decision; never describe it only in a prompt. The runtime pauses only on a declared gate.
- Use a gate only where a person must decide. Review of the agent's produced content and the run's skill recommendation are host checkpoints; never build them as gates.

### Another agent

An agent that uses another agent inlines it as a subflow: a `FlowNode` whose `flow` points to a complete `Flow` component in `$referenced_components` (its own `agentspec_version`, start and end), with `metadata.cinatra.packageName` set to the child's package name. Copy the child's inputs and outputs into the subflow's signature.

- Use only an agent the request names as installed on this instance at an approved version: installed from the instance's local registry, from the marketplace, or shipped with the instance.
- Declare each agent a subflow uses in the package's `cinatra.dependencies` list with `"kind": "agent"` (see the package reference), and declare none that no subflow uses. Declare it in the package file only: an `agentDependencies` key inside the flow declares nothing and is removed when the flow is written.
- The subflow is part of your flow as you write it. A later fix of the installed agent does not reach it; the new agent changes only when a new version of it is drafted.

- Never use an `A2AAgent` for an agent of this instance: an `agent_url` that points back at the instance is refused. A2A is only for an agent on another system.
- A `FlowNode` points to a `Flow`, never to an `Agent`.

## Outputs

The `EndNode` declares the run's outputs; each one is fed by a data edge from a step. Declare only the outputs something reads.

## Before you emit

1. Every `$component_ref` resolves to a key of `$referenced_components`.
2. Every start input is `required` or `hidden`; every hidden input has a default.
3. Every placeholder is a declared input, and every model step answers its outputs as one object.
4. Every person-facing decision is a declared gate.
5. No credential, private host or personal data anywhere.
