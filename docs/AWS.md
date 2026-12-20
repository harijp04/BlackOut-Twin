# AWS integration and deployment

## Build and demonstrate with AWS SAM CLI

Install AWS SAM CLI, Node.js 24, and Docker (required by SAM local emulation) from their official sources. Run:

```bash
npm ci
sam validate --lint
sam build
sam local start-api
```

In another terminal:

```bash
curl http://127.0.0.1:3000/health
curl -X POST http://127.0.0.1:3000/simulate -H 'content-type: application/json' -d '{"scenario":"storm","budget":6,"interventions":[]}'
curl -X POST http://127.0.0.1:3000/optimize -H 'content-type: application/json' -d '{"scenario":"storm","budget":6,"interventions":[]}'
```

To invoke the shared Lambda handler directly without Docker, use `npm run lambda:demo`. This is a Node.js execution of a Lambda handler, **not** SAM local emulation or AWS cloud execution.

## One-command local demo (Linux)

After installing project dependencies and AWS SAM CLI, run `bash scripts/demo-sam-local.sh`. This uses an accessible Docker daemon or a temporary rootless Podman socket, and invokes three routes in the official Lambda runtime container. The first run may pull the runtime image. No AWS credentials or cloud resources are needed.

## Deploy (only with an authorized AWS account)

Review account free-tier eligibility and quotas; neither API Gateway nor Lambda can be guaranteed cost-free under all usage conditions. Use AWS budget alerts and delete resources after testing if desired. Configure credentials securely outside Git. Then:

```bash
aws sts get-caller-identity
sam build
sam deploy --guided --parameter-overrides AllowedOrigin=https://YOUR-VERCEL-DOMAIN
```

Choose a stack name such as blackouttwin, your preferred region, and review the change set. The template uses AWS Lambda, HTTP API Gateway, CloudFormation and IAM for deployment, and standard Lambda logging. No extra data services are provisioned. Set Vercel's `VITE_AWS_API_URL` to the API URL output and redeploy. Verify health and simulate with curl against that exact URL. The app indicates AWS Cloud Mode only on a successful API response. For local development with a SAM API, use a separate environment file with the correct origin; note local emulation is not a cloud execution.

Cleanup: `sam delete --stack-name blackouttwin` (review resources and costs first).

## Security

Bounded payloads (4 KB), allowlisted scenario and intervention IDs, integer budgets (0–12), factor bounds, no user-controlled graph injection, configured CORS, conservative throttling, and no external persistence. Public API access can still generate requests and charges: enable monitoring and consider authentication before production usage.

## Recorded verification (December 20, 2026)
- AWS SAM CLI 1.175.0 installed; `sam validate --lint` passed.
- `sam build` succeeded and produced `.aws-sam/build/SimulationFunction/lambda.js`.
- The actual SAM-built Lambda JavaScript bundle was executed directly using Node.js; health, simulation and optimizer each returned HTTP-style status 200.
- Participant-provided terminal output confirms AWS SAM CLI 1.175.0 on Omarchy invoked the official Node.js 22 Lambda runtime container. Health, simulation, and optimization returned 200; simulation reported 204,700 and optimization 91,900 modeled person-hours.
- No AWS cloud project resources were provisioned; there is no AWS cloud endpoint. Cloud account access was unavailable for Lambda, so the local SAM pathway was used instead.
