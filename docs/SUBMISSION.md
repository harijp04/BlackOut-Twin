# Winter Hacks manual submission package

**Title:** BlackoutTwin: Winter Infrastructure Digital Twin for Cascading Failure Prediction, Human Impact Assessment and Proactive Recovery Optimization.

**Problem:** Severe winter outages can cascade into failures of healthcare, water, communications and heating. Response coordinators need a way to estimate which services fail next and where limited backup resources make the biggest difference.

**Description:** BlackoutTwin is a deterministic fictional-community digital twin. It simulates time-dependent dependency failures, deduplicates affected populations and compares recovery plans under a resource budget. A transparent optimizer evaluates feasible intervention combinations and prioritizes vulnerable residents. The v1.1 Disaster Time Machine compares no response, early response and delayed response under the same plan.

**Differentiation:** Unlike a simple outage map, it connects infrastructure dependency propagation, time-limited backup, unique population exposure and an explainable optimization objective. Claims are limited to the model, not real-world prediction.

**AWS:** AWS SAM CLI validated and built the Lambda and API Gateway template. AWS SAM invoked the official Node.js 22 runtime container on Omarchy (participant-provided successful terminal output); health, simulate, and optimize each returned 200. Run `bash scripts/demo-sam-local.sh` to reproduce it. No AWS cloud resources were deployed. See [AWS setup](AWS.md).

**Repository:** https://github.com/harijp04/BlackOut-Twin
**Live demo:** https://black-out-twin.vercel.app/ (verified Vercel production, browser simulation).

**AI tools:** OpenAI ChatGPT was used extensively for code generation, debugging, testing, design and documentation from the participant's project brief.

## Video script (2 min 45 sec)
- 0:00–0:25 — Introduce the winter outage and the synthetic-model limitation.
- 0:25–0:55 — Show the dashboard, initial state, play the simulation and inspect how the water pump fails after backup expires.
- 0:55–1:30 — Apply the optimized recovery plan with the fixed budget. Show actual baseline and intervention impact, person-hours, recovery and resources.
- 1:30–2:00 — Show scenario selection, group-level population deduplication and the report.
- 2:00–2:35 — Show the actual AWS SAM local demo output for health, simulate and optimize. Label this local AWS SAM emulation, not live AWS.
- 2:35–2:45 — Explain model limitations and the benefit of transparent planning.

## Manual checklist
- [ ] Public repository opens signed out, includes source, license, README and AI disclosure.
- [ ] Actual AWS cloud or accepted open-source AWS workflow shown in the video.
- [ ] Public/unlisted YouTube video under 3 minutes opens signed out.
- [ ] Complete write-up including real verified links and AWS usage.
- [ ] Verify university enrollment and AWS Builder Center profile.
- [ ] Submit yourself on the official form before the cutoff; no automation submits the entry.

Rules: https://www.wemakedevs.org/aws/winter/rules
Official event brief lists SAM CLI as an eligible open-source tool and permits local projects: https://www.wemakedevs.org/aws/winter (Where it runs / judging).
