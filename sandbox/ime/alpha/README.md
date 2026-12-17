# IME Adaptive Agent — Alpha

This directory contains the isolated IME Adaptive Agent Alpha experience.

## Current build: model-backed reasoning integration

The browser no longer selects follow-up questions using keyword rules. It sends a project snapshot containing the conversation transcript and current structured context to a separately deployed server-side model service. The model is asked to interpret the full conversational context and return:
- the next customer-facing contribution;
- the action selected (ask, clarify, reflect, explain, summarize, pause, or advance);
- a concise decision summary;
- an updated situational summary;
- evidence-linked established details;
- unresolved questions and explicitly unverified hypotheses;
- a baseline maturity signal.

The model is instructed to follow the customer's actual answer, recognize partial answers to compound questions, avoid leading alternatives, and keep situational discovery ahead of opportunity assessment. The first-aid-kit case is included as an explicit regression test.

## Files

- index.html — branded Alpha interface and model endpoint configuration.
- styles.css — IME-aligned design system.
- app.js — browser experience, local conversation persistence, and model API client.
- core/project-model.js — structured customer project and evidence model.
- core/intelligence-engine.js — retained legacy deterministic fixture; it is no longer loaded by the customer-facing page.
- worker/worker.mjs — server-side model orchestration endpoint.
- worker/wrangler.toml — Cloudflare Worker deployment configuration.
- worker/worker.test.mjs — mocked-provider regression tests.
- MODEL_SERVICE_SETUP.md — deployment, configuration, privacy, and security instructions.

## Model connection status

The static GitHub Pages site cannot execute server-side code. The Worker must be deployed separately, its provider secret and model configured, and its URL added to the ime-agent-api meta tag in index.html. Until that is done, the interface explicitly reports that the model is not connected and does not generate a scripted substitute. Do not describe the hosted Alpha as model-backed until a live request has succeeded.

## Privacy and limitations

When connected, the complete recent conversation and relevant project context are sent to the configured model provider for response generation. The provider key is held only as a server-side Worker secret. Saved project conversations remain in browser localStorage and are not synchronized or backed up. This is an evaluation prototype, not a production customer-data system.

Before public use, add rate limiting and abuse protection at the Worker edge. Production also requires authentication, server-side project storage, retention/deletion controls, monitoring, access controls, and an approved data-processing arrangement with the model provider.
