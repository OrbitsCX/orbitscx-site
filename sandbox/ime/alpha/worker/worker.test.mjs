import worker from "./worker.mjs";
import assert from "node:assert/strict";

const origin = "https://orbitscx.com";
const env = { ALLOWED_ORIGINS: origin, OPENAI_API_KEY: "test-key", OPENAI_MODEL: "test-model" };

const health = await worker.fetch(new Request("https://worker.test/health", { headers: { Origin: origin } }), env);
assert.equal(health.status, 200);
assert.equal((await health.json()).ok, true);

const denied = await worker.fetch(new Request("https://worker.test/chat", {
  method: "POST", headers: { Origin: "https://example.com", "Content-Type": "application/json" }, body: "{}"
}), env);
assert.equal(denied.status, 403);

const validOutput = {
  assistant_message: "How does a typical first-aid kit come together today?",
  next_action: "ask",
  current_inquiry: "manufacturing_process",
  decision_summary: "The customer identified the product and retail channel but has not described how the kits are made.",
  situation_summary: "The operation makes first-aid kits for sale through pharmacies. The manufacturing process is not yet described.",
  established_details: [{ category: "product_and_channel", detail: "Makes first-aid kits for sale through pharmacies.", evidence_status: "confirmed", source_turn_ids: ["turn-1"] }],
  remaining_unknowns: ["How the kits are assembled or prepared."],
  unverified_hypotheses: [],
  baseline_progress: "beginning",
  offer_analysis: false
};

const originalFetch = globalThis.fetch;
let capturedRequest;
globalThis.fetch = async (url, init) => {
  capturedRequest = { url, init };
  return new Response(JSON.stringify({
    status: "completed",
    output: [{ content: [{ type: "output_text", text: JSON.stringify(validOutput) }] }]
  }), { status: 200, headers: { "Content-Type": "application/json" } });
};

try {
  const project = {
    projectId: "test-project",
    facts: [],
    adaptiveContext: {},
    conversation: { turns: [{ turnId: "turn-1", role: "customer", text: "We make first aid kits for sale at pharmacies." }] }
  };
  const response = await worker.fetch(new Request("https://worker.test/chat", {
    method: "POST",
    headers: { Origin: origin, "Content-Type": "application/json" },
    body: JSON.stringify({ project })
  }), env);
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.assistant_message, "How does a typical first-aid kit come together today?");
  assert.deepEqual(result.established_details[0].source_turn_ids, ["turn-1"]);
  assert.equal(capturedRequest.url, "https://api.openai.com/v1/responses");
  const requestBody = JSON.parse(capturedRequest.init.body);
  assert.equal(requestBody.model, "test-model");
  assert.equal(requestBody.text.format.type, "json_schema");
  assert.match(requestBody.instructions, /Do not follow a fixed question sequence/);
} finally {
  globalThis.fetch = originalFetch;
}

console.log("IME Adaptive Agent Worker tests passed.");
