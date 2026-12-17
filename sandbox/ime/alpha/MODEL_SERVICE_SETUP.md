# IME Adaptive Agent Alpha — Model Service Setup

## What this adds

The browser sends the current project transcript and structured context to a server-side model service. The model interprets the conversation and returns a schema-constrained next contribution plus an updated situational understanding. The previous deterministic keyword engine is no longer used by the customer-facing page.

## Architecture

- index.html: API endpoint configured through the ime-agent-api meta tag.
- app.js: sends the project snapshot to the model service; no scripted fallback questions.
- worker/worker.mjs: Cloudflare Worker endpoint. The provider key remains server-side.
- worker/wrangler.toml: deployment configuration.
- worker/worker.test.mjs: mocked-provider and first-aid-kit regression tests.

The service uses the OpenAI Responses API with Structured Outputs. The model response is constrained to a JSON Schema and the Worker validates source-turn references before returning it.

## Required deployment

The OrbitsCX site is a static GitHub Pages site. GitHub Pages cannot execute this Worker. The Worker must be deployed separately to Cloudflare Workers (or the endpoint must be ported to another server-side runtime).

1. Create or select a Cloudflare account and install Node.js/npm.
2. From this worker directory, run: npm exec --yes wrangler -- deploy
3. Add the provider key as a Worker secret: npm exec --yes wrangler -- secret put OPENAI_API_KEY
4. Set OPENAI_MODEL as a non-secret Worker variable in the Cloudflare dashboard. Choose a model available to the API project that supports Structured Outputs.
5. Confirm ALLOWED_ORIGINS is exactly the deployed site origin. The supplied Wrangler file allows https://orbitscx.com.
6. Copy the deployed Worker URL and set the ime-agent-api meta tag in ../index.html to https://YOUR-WORKER.workers.dev/chat.
7. Redeploy the static site.

Required Worker values:
- OPENAI_API_KEY — secret.
- OPENAI_MODEL — model identifier with Structured Outputs support.
- ALLOWED_ORIGINS — comma-separated exact browser origins.

This repository integration cannot create Cloudflare resources, set Cloudflare secrets, or deploy the Worker. Do not claim live model connectivity until the Worker is deployed, the secret and model are configured, the endpoint is added to the page, and a live request succeeds.

## Security and privacy

- Never put the model-provider key in browser code, HTML, localStorage, or a public GitHub file.
- CORS is a browser-origin control, not authentication. Before exposing the endpoint publicly, add Cloudflare rate limiting and an abuse-control mechanism such as Turnstile or authenticated access.
- The Worker does not log conversation content.
- When connected, conversation text and project context are transmitted to the configured model provider. Confirm the provider's data-processing terms and disclose this before collecting real customer information.
- Saved conversations remain local to the browser/device. They are not account-backed or synchronized.
- This is a controlled evaluation prototype, not a production customer-data system. Production requires authentication, server-side project storage, retention/deletion controls, monitoring, rate limiting, and access controls.

## Local checks

Run node worker.test.mjs from the worker directory. This uses a mocked provider response and does not make a live model call.

## Behavioral acceptance case

Input: the agent asks what the customer makes and how the work gets done. The customer replies, "We make first aid kits for sale at pharmacies."

Expected:
- Retain first-aid kits as the product and pharmacies as the sales channel.
- Recognize that the manufacturing/assembly method has not been described.
- Ask a natural process question, such as "How does a typical first-aid kit come together today?"
- Do not introduce a generic menu about people, production flow, quality, or delivery.
- Do not infer a problem or automation opportunity.
