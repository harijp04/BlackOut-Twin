#!/usr/bin/env bash
# Run real AWS SAM local container invocations. Never deploy resources.
set -euo pipefail
cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.."
sam_bin="${SAM_BIN:-sam}"
if ! command -v "$sam_bin" >/dev/null; then
  sam_bin="$PWD/.aws-sam/student-tools/bin/sam"
fi
test -x "$(command -v "$sam_bin")" || { echo "Install AWS SAM CLI or set SAM_BIN." >&2; exit 1; }
export SAM_CLI_TELEMETRY=0 AWS_EC2_METADATA_DISABLED=true AWS_DEFAULT_REGION=us-east-1
export AWS_CONFIG_FILE=/dev/null AWS_SHARED_CREDENTIALS_FILE=/dev/null
unset AWS_PROFILE AWS_ACCESS_KEY_ID AWS_SECRET_ACCESS_KEY AWS_SESSION_TOKEN AWS_WEB_IDENTITY_TOKEN_FILE AWS_ROLE_ARN
tmp=$(mktemp -d "${TMPDIR:-/tmp}/blackouttwin-sam.XXXXXX")
server=
cleanup() {
  if [[ -n $server ]]; then kill "$server" 2>/dev/null || true; fi
  rm -f -- "$tmp"/{podman.sock,podman.log,event.json,response.json}
  rmdir -- "$tmp" 2>/dev/null || true
}
trap cleanup EXIT
if ! docker info >/dev/null 2>&1; then
  command -v podman >/dev/null || { echo "Start Docker or install rootless Podman." >&2; exit 1; }
  podman system service --time=0 "unix://$tmp/podman.sock" >"$tmp/podman.log" 2>&1 &
  server=$!
  export DOCKER_HOST="unix://$tmp/podman.sock"
  for _ in {1..30}; do [[ -S $tmp/podman.sock ]] && break; sleep .2; done
  if [[ ! -S $tmp/podman.sock ]]; then cat "$tmp/podman.log" >&2; exit 2; fi
fi
"$sam_bin" --version
if [[ ! -f .aws-sam/build/SimulationFunction/lambda.js ]]; then
  PATH="$PWD/node_modules/.bin:$PATH" "$sam_bin" build
fi
for endpoint in health simulate optimize; do
  node --input-type=commonjs - "$endpoint" <<'JS' >"$tmp/event.json"
const name = process.argv[2];
const method = name === "health" ? "GET" : "POST";
console.log(JSON.stringify({
  rawPath: "/" + name,
  requestContext: {http: {method}},
  ...(method === "POST" ? {body: JSON.stringify({scenario:"storm",budget:6,interventions:[]})} : {})
}));
JS
  printf '\n$ sam local invoke SimulationFunction (%s)\n' "$endpoint"
  timeout 180 "$sam_bin" local invoke SimulationFunction --template .aws-sam/build/template.yaml --event "$tmp/event.json" --skip-pull-image >"$tmp/response.json"
  node --input-type=commonjs - "$endpoint" "$tmp/response.json" <<'JS'
const [mode, path] = process.argv.slice(2);
const assert = require("node:assert/strict");
const response = JSON.parse(require("node:fs").readFileSync(path,"utf8"));
assert.equal(response.statusCode, 200);
const value = JSON.parse(response.body);
if (mode === "health") assert.equal(value.status,"ok");
if (mode === "simulate") assert.equal(value.personHours,204700);
if (mode === "optimize") assert.equal(value.result.personHours,91900);
console.log("/" + mode, "→", response.statusCode, mode === "health" ? value.status : (mode === "simulate" ? value : value.result).personHours + " modeled person-hours");
JS
done
printf '\nAWS SAM local container demo passed. No AWS cloud resources were deployed.\n'
