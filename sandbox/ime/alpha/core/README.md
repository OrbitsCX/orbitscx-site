# IME Adaptive Agent — Alpha Core Contracts

## Status
Version 0.1.0 demonstration implementation. The project model and decision contract are browser-side modules for transparent prototyping, not production persistence or a live AI reasoning service.

## Files
- project-model.js: project lifecycle, evidence records, opportunities, objectives, corrections, audit events and snapshots.
- intelligence-engine.js: deterministic demonstration decision policy that reads and updates the project model.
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

## Engine contract
Input: current project record plus latest customer contribution.
Output: selected next action, one next question, concise decision reason, updated project record and references to the evidence/opportunity affected.

The production model adapter must return schema-constrained structured output. Private chain-of-thought is neither requested nor stored; concise decision metadata is sufficient for audit and evaluation.

## Security and integration boundary
Never place model-provider API keys in browser JavaScript. Production connection requires server-side orchestration, authentication and authorization, rate limits, input/output validation, secure secret management, privacy disclosures and controlled persistence. This static Alpha keeps project state in current page memory and does not transmit it.

## Conversational behavior: listen, assess, advance
The opening is conversational, not a menu or questionnaire. The agent invites the customer to describe the operation in their own terms. It then assesses what was actually said and selects one relevant next contribution. If the customer is only describing the business, the demo stays in warm-up and asks about the operation rather than inventing a problem. If the customer identifies a concern or a defined automation idea, the next question probes that subject directly.

The agent does not perform empathy, claim understanding, presume feelings or repeat statements merely to sound attentive. Psychological awareness informs question selection, pacing and depth; it is not expressed as simulated emotional intimacy. Warmth comes from respectful, relevant and useful conversation. The deterministic browser demo illustrates this rule but is not a substitute for a model capable of contextual interpretation.

## Next milestone
Replace the deterministic demonstration policy with a server-side model adapter that implements the listen-assess-advance decision contract while preserving this project schema. Add durable project storage only after identity, consent, retention and deletion behavior are defined.
