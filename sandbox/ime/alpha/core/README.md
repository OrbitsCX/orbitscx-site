# IME Adaptive Agent — Alpha Core Contracts

## Current status
The browser project model preserves conversation turns, structured facts, evidence provenance, and a model-generated situational understanding. The browser no longer calls the legacy deterministic keyword engine. Adaptive response generation is delegated to the separately deployed server-side model service.

## Model-backed decision cycle
1. Send the complete recent transcript, including the exact preceding agent question, plus the current project context.
2. The model interprets the customer's contribution in relation to that context.
3. The model returns one next contribution and a schema-constrained situational update.
4. The Worker validates evidence references against actual conversation turn IDs.
5. The browser stores the updated understanding, evidence-linked details, decision metadata, and agent response in the project.
6. The updated baseline is rendered alongside the conversation.

## First-aid-kit acceptance case
Agent asks: "Let's start by understanding the operation as it runs today. What do you make, and how does the work get done?"
Customer replies: "We make first aid kits for sale at pharmacies."

Expected understanding:
- Product: first-aid kits.
- Sales channel: pharmacies.
- Manufacturing or assembly process: not yet described.

Expected next contribution: a natural question about how a typical first-aid kit comes together. The agent must not ask a generic question about what the situation affects or introduce a menu of possible concerns.

## Evidence semantics
- confirmed: explicitly stated by the customer; not independently verified.
- estimated: approximate customer-provided value.
- hypothesis: inference requiring verification.
- unknown: unresolved information.
- validated: reserved for an appropriate independent validation process; the model must not claim validation.

Each model-extracted detail includes source turn IDs. The Worker removes references that do not exist in the supplied transcript. Details without a valid source reference are downgraded to unknown. The browser stores the source turn references and records that model extraction is not independent verification.

## Conversational discipline
The governing loop is Listen → Assess → Advance. Interpret every answer in context, pursue unanswered parts of compound questions, follow the customer's language, ask one useful question at a time, avoid planted alternatives, and do not infer problems or opportunities prematurely. No performative empathy, emotional assumptions, or generic praise.

## Security and integration boundary
The model-provider key exists only as a Worker secret. The browser sends project context to the Worker; the Worker sends the relevant context to the configured model provider. The static site does not contain a provider key. CORS is not authentication; public deployment requires rate limiting and abuse controls. The Alpha continues to store projects locally in the browser and is not production-grade persistence.
