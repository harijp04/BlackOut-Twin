# BlackoutTwin ❄️

**Predict the next failure. Protect the people behind it.**

BlackoutTwin is a synthetic winter infrastructure resilience research prototype for emergency response coordinators. It models how an outage can cascade from power into water, healthcare, communications and heating; compares alternative emergency actions; and evaluates limited resource allocations against a human-impact objective.

## Why this project?

Independent infrastructure dashboards can miss cross-service dependencies. BlackoutTwin connects temporal backup capacity, system availability, deduplicated population exposure and transparent counterfactual response planning in one workflow. It does not claim to be the first such tool or a validated predictor.

## Features
- Eight fictional infrastructure assets, three disjoint fictional population groups (14,100 residents; 2,550 vulnerable).
- Interactive dependency graph with operational, degraded, failed and recovering states.
- 36-hour deterministic simulations, scenario selection, play/pause/reset, failure timeline and asset inspector.
- Baseline versus intervention charts, estimated unique residents affected, peak exposure, cumulative person-hours, backup remaining and recovery time.
- Six emergency interventions, configurable resource budget and exhaustive optimizer over at most 64 subsets.
- Backup duration sensitivity analysis and downloadable JSON incident report.
- Shared TypeScript engine for browser and Lambda, with explicit execution source.
- Failure countdown, timed intervention, disaster time machine and leave-one-out recovery explanations. See [v1.1 foresight features](docs/FORESIGHT.md).

## Architecture

```mermaid
flowchart LR
  C[React operations dashboard] -->|Configured API| A[API Gateway HTTP API]
  A --> L[AWS Lambda]
  L --> E[Shared deterministic engine]
  C -->|Offline fallback| E
  E --> G[Dependency fixed point]
  G --> I[Deduplicated impact metrics]
  I --> O[Counterfactual comparison / optimizer]
```

React, TypeScript, Vite, Tailwind CSS, React Flow, Recharts and Lucide provide the interface. AWS SAM declares Lambda and API Gateway; GitHub Actions runs tests and builds. No database or paid AI API.

## Local installation (Node.js 24)

```bash
npm ci
npm test
npm run build
npm run dev
```

Open http://localhost:5173. Choose a storm, drag the clock, select an asset, toggle emergency resources and apply the recommended plan. Use **Export report** to save the actual calculations.

Browser regression test: `npx playwright install chromium && node tests/browser.mjs`.

## Algorithm

1. Start each hour from an optimistic availability set, remove the externally failed grid, then remove any node whose AND-of-OR dependency requirements are unmet and whose backup is exhausted. Each pass only removes nodes; at most N passes are required even with cycles.
2. A node operating on backup is degraded; each degraded hour consumes one backup hour. Available nodes following a failure become recovering for one hour. Backup does not recharge during the 36-hour run; severity scales its initial endurance.
3. Union the population-group IDs associated with failed services, then sum each disjoint group only once. Vulnerable residents are a subset of the affected population.
4. Integrate unique population exposure by summing each hourly interval. Baseline and intervention runs use identical assumptions.
5. Enumerate all feasible subsets of the six interventions. Select the minimum of person-hours + 2 × vulnerable person-hours, breaking ties by person-hours then resource cost. This is exact only within the modeled candidate set.

## AWS setup

The repository includes a deployable SAM template, bounded JSON validation, throttling, restricted origin CORS and an execution role limited to default Lambda logging. See [AWS deployment](docs/AWS.md). **Do not claim AWS Cloud Mode until a real configured endpoint responds.** The browser runs the same engine locally without credentials.

## Deployment

Vercel Hobby: import the GitHub repository, choose Vite, build command `npm run build`, output `dist`. Set optional `VITE_AWS_API_URL` to the deployed API base; otherwise leave it empty. Enable the public preview of production and confirm HTTPS. The included Vercel config sets build options.

**Public demo:** https://black-out-twin.vercel.app/ — Vercel production, verified v1.1. Runs the shared model in the visitor's browser without a running laptop or AWS credentials. AWS SAM is demonstrated locally; no live AWS cloud backend is deployed.

## Tests

`npm test` checks initial state, cascading outages, backup exhaustion, alternate supply, cycle handling, repair, population deduplication, resource budgets, optimization, cumulative person-hours and API validation. TypeScript and Vite production build run in CI.

## Limitations and responsible use
- All assets, population counts, dependencies and intervention costs are fictional; no actual sensitive infrastructure is mapped.
- Hourly deterministic approximations, static capacity, no weather forecast, real-time telemetry, repair crew logistics or casualty predictions.
- No spatial, shelter-capacity, varying demand or medical-risk model; service availability is an equal-weight asset share, not service quality.
- Cyclic supply is modeled optimistically unless broken by an external failure; backups are not recharged.
- This prototype is not suitable for operational or medical emergency decisions.

## Credits / AI disclosure
Created for the Winter Hacks event using a project brief supplied by Hariramakrishnan J. OpenAI ChatGPT assisted substantially with implementation, interface design, tests and documentation. The participant should review and understand all code and disclose this AI assistance in the submission. Third-party packages: React, React DOM, React Flow (@xyflow/react), Recharts, Lucide, Vite, TypeScript, Tailwind CSS, esbuild and Playwright; see package metadata and their respective licenses. The project source uses MIT.

## Next steps
Connect real authorized telemetry, calibrate dependency and outage models with emergency managers, incorporate finite shelter capacities and repair scheduling, and validate against historical outage records.

## Verified test results (December 20, 2026)
- 19 automated tests passed; TypeScript check and Vite production build passed.
- Real Chromium browser smoke test passed for all seven sections, including the disaster time machine, scenario switching, playback, asset selection, applying optimization and report download. No uncaught runtime errors.
- AWS SAM CLI 1.175.0 validated and built the template. Participant-provided terminal output from Omarchy confirms that the official Node.js 22 Lambda runtime container returned 200 for all three routes. Run `bash scripts/demo-sam-local.sh` to reproduce it. No live AWS deployment was performed.
- Default storm with six resource units: baseline 204,700 person-hours, optimized 91,900 person-hours; 112,800 avoided (approximately 55.1%), modeled recovery 18h to 10h.

### Actual application screenshots

![Operations dashboard](screenshots/dashboard.png)
![Recovery comparison](screenshots/recovery.png)
![Responsive mobile interface](screenshots/mobile.png)
