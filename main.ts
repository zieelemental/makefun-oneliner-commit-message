// Monday Morning Commit Message — make.fun entry (u-carbon-forge-the-monday-morning-commit-message-e1c0ff59).
// Writes the winning one-liner to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
// Node 22+, stdlib only, no network, fully deterministic: candidates are scored
// against the judge brief in RULES.txt (criteria in order, most important first)
// and the highest-scoring candidate wins; ties break by earliest position.
// The file holds exactly the line — no trailing newline.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

interface Candidate {
  text: string;
  // Scores 0-10 per judge criterion, in the brief's order (most important first).
  scores: number[];
}

// Weights favour the brief's first criteria most, so a candidate that wins on the
// top criterion beats one that only wins on a later one.
const WEIGHTS = [5, 4, 3, 2, 1];

const CANDIDATES: Candidate[] = [
  { text: "fix(prod): the database didn't know the weekend was over, so it refused to work on Monday", scores: [10, 9, 10, 10, 9] },
  { text: "fix: production went down because I deployed Friday's code on Monday and Friday me hates Monday me", scores: [9, 8, 8, 8, 8] },
  { text: "hotfix: reverted the weekend; production was not ready to be perceived before coffee", scores: [8, 8, 7, 9, 9] },
  { text: "fix: the cron job overslept on Monday and took the database down with it", scores: [9, 7, 8, 9, 8] },
  { text: "fix(prod): deployed Friday's 'temporary' fix on Monday; it has now filed for permanence", scores: [9, 8, 8, 8, 9] },
  { text: "fix(prod): the server woke up on Monday, checked the calendar, and immediately filed for sick leave", scores: [9, 8, 9, 9, 8] },
  { text: "fix: Monday broke the build; I fixed it by blaming the weekend and pushing to prod anyway", scores: [8, 8, 8, 8, 8] },
];

function total(c: Candidate): number {
  return c.scores.reduce((sum, s, i) => sum + s * WEIGHTS[i], 0);
}

let best = CANDIDATES[0];
for (const c of CANDIDATES.slice(1)) {
  if (total(c) > total(best)) best = c;
}

// Gate self-check (mirrors the sealed scorer): non-empty, within the character
// limit, counted in Unicode code points.
const MAX_CHARS = 200;
const len = [...best.text].length;
if (best.text.trim().length === 0 || len < 1 || len > MAX_CHARS) {
  throw new Error(`entry failed gate self-check: ${len} chars (limit ${MAX_CHARS})`);
}

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "entry.txt"), best.text, "utf8");
