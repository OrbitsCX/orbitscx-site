# IME Adaptive Agent — Alpha Core Contracts

## Status
Contextual-awareness demonstration, version 0.4.0. The browser engine is deterministic and rule-based. It demonstrates a stronger context model and multi-turn follow-up policy; it is not yet a production language model or proof of general semantic understanding.

## What changed in this build
The previous demo selected questions by checking whether broad keywords appeared anywhere in the transcript. That produced disconnected follow-ups: a customer could identify a product and its retail customers, yet receive a generic question about operational impact.

The revised demo keeps an explicit adaptive context record and derives the next contribution from the accumulated conversation:
- Retains identified product and customer/channel information.
- Tracks emerging process, materials, sequence, equipment, people, production and operating-condition details.
- Records the preceding agent turn that the customer is responding to.
- Maintains open questions rather than treating the conversation as a fixed question sequence.
- Shows the developing understanding and remaining areas to establish in the interface.
- Keeps opportunity assessment deferred during baseline discovery.

## First-aid kit demonstration
Customer: "We make first aid kits for our retailers."

The engine records the product and customer channel, then asks: "How does a typical first aid kit come together today?"

If the customer describes components and manual assembly, the next question follows that information and asks about the actual assembly sequence. Once the sequence is described, the engine can ask about the equipment or workstations involved. It does not jump to generic concerns such as people, quality or delivery.

This is a narrow, explicit demonstration fixture. The heuristics are not intended to generalize reliably to arbitrary manufacturing language.

## Evidence semantics
- confirmed: customer explicitly stated it; not independently verified.
- estimated: approximate customer-provided value or judgment.
- hypothesis: agent interpretation requiring investigation.
- unknown: material information not yet known.
- validated: checked through an appropriate validation process.

The system preserves source, originating turn and limitations. Agent interpretation must never silently become a customer-confirmed fact.

## Conversational discipline
The governing loop is **Listen → Assess → Advance**. Interpret each response in relation to the question asked, the accumulated conversation and the evolving operational picture. Ask one purposeful question at a time. Begin open-ended, follow the customer's actual language and details, and probe the situation as described. Avoid presenting lists of possible causes or alternative answers. A suspicion is a reason to ask a neutral clarifying question—not a conclusion. Do not claim understanding that has not been established, presume feelings, perform empathy, or repeat statements merely to sound attentive.

## Engine contract
Input: current project record plus latest customer contribution.
Output: selected next action, one contextual follow-up question, concise decision reason, updated project record, evidence references, and a link to the preceding agent turn where available.

The project stores a compact adaptive context summary: known details, open questions, current inquiry and conversational linkage. Private chain-of-thought is neither requested nor stored; concise decision metadata is sufficient for audit and evaluation.

## Important limitation
This Alpha remains a deterministic demonstration. It uses explicit patterns for a small number of concepts and scenarios. It does not yet possess general semantic understanding, robust entity resolution, reliable interpretation of arbitrary answers, or model-based reasoning. The next production step is a server-side model adapter that can interpret customer language semantically and return schema-constrained structured updates while preserving evidence provenance and customer control. Never put model-provider API keys in browser JavaScript.

## Persistence and security boundary
The Alpha stores each project in browser localStorage and restores the most recently active conversation on return. Customers can open My conversations, resume an earlier project or start a separate one. This is device- and browser-specific storage, not account-based synchronization or a production backup; clearing browser storage can remove it. The demo does not transmit conversation content to IME. Production continuity requires authenticated customer identity, server-side persistence, access controls, retention/deletion policy, encryption and conflict/version handling for concurrent sessions.
