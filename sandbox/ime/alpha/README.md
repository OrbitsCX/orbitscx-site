# IME Adaptive Agent — Alpha

This directory is an isolated Alpha experience prototype within the existing IME sandbox.

## Entry point
- `index.html` — branded Alpha interface
- `styles.css` — dedicated IME-aligned design system for this experience
- `app.js` — local interaction prototype

## Current status
This first pass establishes the branded front-end shell and a scripted discovery demonstration. The conversation logic is deliberately labeled as an Alpha preview; it is not yet connected to an AI model, persistent customer project storage, IME knowledge retrieval, the ROI calculator, authentication, or customer sharing services.

The preview does not transmit or persist typed customer content. Do not use it to collect real customer information.

## Brand alignment
The interface uses the IME sandbox's existing Archivo and Source Sans 3 typography, graphite/deep-blue/warm-neutral/copper palette, and the existing IME logo asset. Its styles are scoped to this directory and do not modify the parent site's CSS or scripts.

## Next integration work
1. Connect a server-side model orchestration endpoint.
2. Implement the structured customer/project and opportunity model.
3. Add approved IME knowledge retrieval with source provenance.
4. Generate the Automation Analysis from structured project data.
5. Add secure persistence, authentication, consent and sharing controls.
6. Establish automated and human validation scenarios.
