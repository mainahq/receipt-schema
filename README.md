# @mainahq/receipt-schema

Canonical JSON schema for **Maina proof-of-correctness receipts** — the signed-shaped, integrity-checked document emitted by the [Maina verification pipeline](https://github.com/mainahq/maina) on every PR.

- **Canonical URL:** https://schemas.mainahq.com/v1.json
- **npm:** [`@mainahq/receipt-schema`](https://www.npmjs.com/package/@mainahq/receipt-schema)
- **License:** MIT
- **Version:** v1 (immutable; v2 will ship as a sibling `v2.json`)

## What's a receipt?

A receipt is the output of running Maina's 13-tool verification pipeline against a PR. One URL per PR. Static HTML + signed JSON. Shareable, embeddable as a GitHub check, verifiable offline.

You can verify any receipt without trusting Maina's hosted infra:

```bash
npx @mainahq/cli verify-receipt path/to/receipt.json
```

## Integrity model (v1)

- Canonicalize the receipt via [RFC 8785 (JSON Canonicalization Scheme)](https://datatracker.ietf.org/doc/html/rfc8785) with the `hash` field **excluded from the canonicalization input** (never set to an empty string — removed entirely).
- `hash = sha256(canonical)`, lowercase hex.
- v1 is integrity-only — anyone with the canonical JSON can verify the hash. Authenticity (keypair signing) lands in v2 alongside hosted receipt infrastructure.

## Usage

### Validate a receipt

```ts
import Ajv from "ajv";
import addFormats from "ajv-formats";
import schema from "@mainahq/receipt-schema/v1.json" with { type: "json" };

const ajv = new Ajv({ strict: false });
addFormats(ajv);
const validate = ajv.compile(schema);

if (!validate(receipt)) {
	console.error(validate.errors);
}
```

### Use the TypeScript types

```ts
import type { Receipt, Check } from "@mainahq/receipt-schema";

function countFailingChecks(r: Receipt): number {
	return r.checks.filter((c: Check) => c.status === "failed").length;
}
```

## Field reference

| Field | Type | Notes |
|---|---|---|
| `prTitle` | `string` | PR title from git context |
| `repo` | `string` | `owner/name` |
| `timestamp` | `string` (ISO 8601) | Verification completion time |
| `status` | `"passed" \| "failed" \| "partial"` | Surface copy: *"passed N of M checks"* |
| `hash` | `string` (sha256, lowercase hex) | RFC 8785 canonicalize (without `hash`) → sha256 |
| `diff` | `{ additions, deletions, files }` | Diff summary |
| `agent` | `{ id, modelVersion }` | Generating agent identity |
| `promptVersion` | `{ constitutionHash, promptsHash }` | sha256 hex of constitution + prompts at verify time |
| `checks` | `Check[]` | One per tool — see schema for enum of supported tools |
| `walkthrough` | `string` | 3-sentence summary |
| `feedback` | `FeedbackEntry[]` | False-positive reports, keyed by `constitutionHash` |
| `retries` | `integer` | Agent retry count; capped at 3 by default |

Full shape is in [`v1.json`](./v1.json) and [`types.ts`](./types.ts).

## Versioning policy

- `v1.json` is immutable. Consumers pin `https://schemas.mainahq.com/v1.json` and it will never change.
- New fields or semantic changes ship as `v2.json` beside it.
- The npm package tracks v1 as the major; a `v2` major will ship when v2 lands.

## Related

- **[mainahq/maina](https://github.com/mainahq/maina)** — the CLI, MCP server, and verification pipeline that emits receipts.
- **adr/0030** (in `mainahq/maina`) — the ADR this schema implements.
- **adr/0031** (in `mainahq/maina`) — the agent-retry recording policy tied to the `retries` field.

## Contributing

Field changes require an ADR in `mainahq/maina` and will ship as `v2.json` — `v1.json` never changes. See [`CONTRIBUTING.md`](./CONTRIBUTING.md) (coming soon) for the process.
