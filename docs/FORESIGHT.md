# BlackoutTwin v1.1 — Predictive resilience
Production hosting: https://black-out-twin.vercel.app/

Open **Disaster Time Machine**. Change early deployment time and response delay, then compare the same resource allocation across no response, early response, and delayed response. Apply the early response to the digital twin to inspect its consequences.

## New functionality
- Failure countdown: computes the next unavailable hour for each fictional asset from the current simulation, not a statistical probability or live forecast.
- Timed intervention: backup additions and independent heat activate at the selected hour. Repair accelerates modeled restoration without changing history or postponing natural recovery.
- Disaster Time Machine: same scenario, resource budget and selected intervention set, with different deployment times; compares population exposure and recovery.
- Proactive recovery simulator: exhaustive feasible-subset optimization for the chosen deployment hour and budget. Applying the plan only updates the virtual model.
- Explainable plan: leave-one-out marginal differences in exposure and recovery for each selected action. Contributions can overlap; do not sum them.

## Reproduce
`npm test` (19 automated engine/API tests), `npm run build`, `npm run dev`.
For a browser smoke test, install Chromium with `npx playwright install chromium`, then run `npm run test:browser`.

The base engine supports optional integer `interventionHour` (0–36, default 0) through both existing Lambda POST routes. The foresight comparison and explanations are computed in the browser. All outputs are conditional on synthetic assumptions; no actual emergency controls, trained AI, live weather forecast, or cloud AWS deployment is claimed. Earlier intervention is not always better because backup supply is finite.
