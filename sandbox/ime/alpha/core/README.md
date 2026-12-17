# IME Adaptive Agent — Alpha Core Contracts

## Status
Version 0.2.0 demonstration implementation. The project model and decision contract are browser-side modules for transparent prototyping, not production persistence or a live AI reasoning service.

## Files
- project-model.js: project lifecycle, evidence records, opportunities, objectives, corrections, audit events and snapshots.
- intelligence-engine.js: deterministic demonstration policy for situational-baseline discovery.
- project.schema.json: initial JSON Schema contract for persisted project records.
- test-scenarios.json: representative manufacturing discovery fixtures and pass criteria.
- test-harness.js: browser/Node-compatible contract checks.

## Evidence semantics
- confirmed: customer explicitly stated it; not independently verified.
- estimated: approximate customer-provided value or judgment.
- hypothesis: agent interpretation requiring investigation.
- unknown: material information not yet known.
- validated: checked through an appropriate validation process.

The system preserves source, originating turn and limitations. Agent interpretation must never silently become a customer-confirmed fact.

## First investigative objective: situational baseline
The agent's first task is to establish a grounded picture of the manufacturing operation as it exists today. This includes the products and work performed, process flow, equipment, people, production organization and current operating conditions. These are dimensions to explore conversationally, not a form or mandatory checklist.

Situational discovery precedes situational analysis. The agent should not characterize root causes, recommend automation, create an opportunity conclusion or calculate ROI from an incomplete picture. The baseline is built progressively from customer statements, with provenance and limitations preserved.

## Conversational discipline
The governing loop is **Listen → Assess → Advance**. Ask one purposeful question at a time. Begin open-ended, follow the customer's actual language and details, and probe the situation as described. Avoid presenting lists of possible causes or alternative answers: they can lead the customer and narrow what they disclose. If the agent suspects something, that suspicion is a reason to ask a neutral clarifying question—not a conclusion. Do not claim understanding that has not been established, presume feelings, perform empathy, or repeat statements merely to sound attentive.

The deterministic browser demo illustrates this discipline conservatively. It is not a substitute for a model capable of nuanced contextual interpretation. It intentionally defers opportunity assessment rather than pretending that a few keyword matches establish a complete baseline.

## Engine contract
Input: current project record plus latest customer contribution.
Output: selected next action, one next question, concise decision reason, updated project record and references to the evidence affected.

The production model adapter must return schema-constrained structured output. Private chain-of-thought is neither requested nor stored; concise decision metadata is sufficient for audit and evaluation.

## Security and integration boundary
Never place model-provider API keys in browser JavaScript. Production connection requires server-side orchestration, authentication and authorization, rate limits, input/output validation, secure secret management, privacy disclosures and controlled persistence. The Alpha now stores each project in browser localStorage and restores the most recently active conversation on return. Customers can open My conversations, resume an earlier project or start a separate conversation. This is device- and browser-specific storage, not account-based synchronization or a production backup; clearing browser storage can remove it. The demo does not transmit conversation content to IME.

## Conversation continuity in Alpha
The browser prototype auto-saves the structured project after each customer contribution and agent response. Multiple projects are kept separately under a versioned local storage key. The conversation transcript is reconstructed from project turns when resumed, and the situational baseline panel is rebuilt from saved evidence. This is a convenience prototype only: production continuity requires authenticated customer identity, server-side persistence, access controls, retention/deletion policy, encryption, and conflict/version handling for concurrent sessions.

## Next milestone
Replace the deterministic demonstration policy with a server-side model adapter that implements situational-baseline discovery and the Listen → Assess → Advance contract while preserving project evidence provenance and customer control.
