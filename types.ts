/**
 * Maina Receipt — TypeScript types.
 *
 * Generated-friendly hand-written mirror of v1.json. Both ship together;
 * changes land in v2.json, never by editing v1.
 *
 * Canonical URL: https://schemas.mainahq.com/v1.json
 * Repo:          https://github.com/mainahq/receipt-schema
 */

export type CheckStatus = "passed" | "failed" | "skipped";

export type CheckTool =
	| "biome"
	| "semgrep"
	| "sonar"
	| "trivy"
	| "secretlint"
	| "diff-cover"
	| "stryker"
	| "slop"
	| "review-spec"
	| "review-quality"
	| "tests"
	| "visual"
	| "doc-claims";

export type ReceiptStatus = "passed" | "failed" | "partial";

export interface Finding {
	severity: "info" | "warning" | "error";
	/** Path relative to repo root, POSIX forward slashes, no leading "./". */
	file: string;
	/** 1-based line number. */
	line?: number;
	message: string;
	/** Tool-specific rule id, e.g. "no-explicit-any". */
	rule?: string;
}

export interface Patch {
	/** Unified diff (git-style, with a/ b/ prefixes). */
	diff: string;
	rationale: string;
}

export interface Check {
	/** Stable slug. Synthesis rule for v1: `${tool}-check`. */
	id: string;
	/** Human label, tool-specific. */
	name: string;
	status: CheckStatus;
	tool: CheckTool;
	findings: Finding[];
	patch?: Patch;
}

export interface Diff {
	additions: number;
	deletions: number;
	files: number;
}

export interface Agent {
	id: string;
	modelVersion: string;
}

export interface PromptVersion {
	/** sha256, lowercase hex. */
	constitutionHash: string;
	/** sha256, lowercase hex. */
	promptsHash: string;
}

export interface FeedbackEntry {
	checkId: string;
	reason: string;
	/** sha256, lowercase hex — binds feedback to the constitution version. */
	constitutionHash: string;
}

export interface Receipt {
	prTitle: string;
	/** owner/name */
	repo: string;
	/** ISO 8601. */
	timestamp: string;
	status: ReceiptStatus;
	/** sha256 (lowercase hex) of the canonicalized receipt with `hash` excluded from the input. */
	hash: string;
	diff: Diff;
	agent: Agent;
	promptVersion: PromptVersion;
	checks: Check[];
	/** 3-sentence summary. */
	walkthrough: string;
	feedback: FeedbackEntry[];
	/** Default cap of 3 per constitution C3. At cap, status forces "partial". */
	retries: number;
}

/** The JSON Schema document (imported for ajv validators). */
export { default as schema } from "./v1.json";
