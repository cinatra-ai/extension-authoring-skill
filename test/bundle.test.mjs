// The bundle's shape: one router for the author agent, every one-hop reference
// it names present and every reference named, and the draft contract the host's
// draft gate reads (an agent package ships no skill).
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const ROOT = join(import.meta.dirname, "..");
const BUNDLE = join(ROOT, "skills", "extension-authoring");
const router = () => readFileSync(join(BUNDLE, "SKILL.md"), "utf8");

test("the package ships exactly one bundle, extension-authoring", () => {
  assert.deepEqual(readdirSync(join(ROOT, "skills")), ["extension-authoring"]);
  assert.match(router(), /^---\nname: extension-authoring\n/);
});

test("every reference the router names exists, and the router names every reference", () => {
  const named = [...router().matchAll(/\]\((references\/[^)]+)\)/g)].map((m) => m[1]);
  assert.ok(named.length > 0);
  for (const rel of named) assert.ok(existsSync(join(BUNDLE, rel)), `missing ${rel}`);
  const present = readdirSync(join(BUNDLE, "references"))
    .filter((f) => f.endsWith(".md"))
    .map((f) => `references/${f}`);
  assert.deepEqual([...present].sort(), [...new Set(named)].sort());
});

test("the draft contract keeps skills empty and the kind an agent", () => {
  const text = router();
  // One answer shape only: one key, draft, whose value is the draft object as JSON text (the author agent's step
  // and its publish card read exactly that).
  assert.match(text, /Answer exactly one JSON object with exactly one key, `draft`, and nothing else/);
  assert.match(text, /\{ "draft": "<the draft object as JSON text>" \}/);
  assert.doesNotMatch(text, /agentName|summary`/);
  assert.match(text, /"skills": \[\]/);
  assert.match(text, /"kind": "agent"/);
});

test("the vendored methodology ships with its licence and notice", () => {
  assert.ok(existsSync(join(BUNDLE, "references", "skill-creator-LICENSE.txt")));
  assert.match(
    readFileSync(join(BUNDLE, "references", "skill-creator.md"), "utf8"),
    /Vendored from https:\/\/github\.com\/anthropics\/skills at commit 690f15cac7f7b4c055c5ab109c79ed9259934081/,
  );
  // The notice names every change: the introduction added before the upstream body too.
  assert.doesNotMatch(readFileSync(join(BUNDLE, "references", "skill-creator.md"), "utf8"), /The body below is unchanged\./);
});

test("the flow and package references state the rule for using another agent", () => {
  const flow = readFileSync(join(BUNDLE, "references", "agent-flow.md"), "utf8");
  const pkg = readFileSync(join(BUNDLE, "references", "agent-package.md"), "utf8");
  const all = [router(), flow, pkg].join("\n");
  // Only installed agents at an approved version; each agent a subflow uses is a package dependency of kind agent.
  assert.match(router(), /agents the spec names as installed on this instance at an approved version/);
  assert.match(flow, /Declare each agent a subflow uses in the package's `cinatra\.dependencies` list with `"kind": "agent"`/);
  assert.match(flow, /declare none that no subflow uses/);
  assert.match(pkg, /lists no agent that no subflow uses/);
  // The copy stays as written: a later fix of the installed agent does not reach it.
  assert.match(flow, /A later fix of the installed agent does not reach it/);
  assert.doesNotMatch(all, /propagate automatically/);
  // The dependency is never declared inside the flow.
  assert.doesNotMatch(all, /metadata\.cinatra\.agentDependencies/);
});
