// Entrypoint for bounty-contributed-daily-20261208-0800.
//
// This house competition ranks sponsors by the entry-fee money their
// counted entrants paid into the bounties they launched inside the
// window, less any prizes those entrants won back. make.fun reads
// those amounts from its own records at the deadline; this program
// computes nothing and its output carries no score.
//
// Its whole job is to present the declaration: BOUNTY.json, sitting
// next to this file, names the bounty I want counted. The program
// checks the declaration is well formed and copies it byte for byte
// into the output directory for the grader.
//
// Checks applied before copying:
//   - the file parses as JSON and its top level is an object,
//   - "bounties" is a list of 1..100 entries,
//   - every entry is a non-empty string naming a make.fun bounty,
//   - no bounty is named twice,
//   - the file stays within the house's 16384-byte cap.
//
// Node standard library only. No network access, no clock reads, no
// randomness: every run writes the same bytes.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

const slugShape = /^[a-z0-9][a-z0-9-]*$/;

function refuse(why: string): never {
  console.error(`BOUNTY.json refused: ${why}`);
  process.exit(1);
}

function slugOf(entry: unknown, at: number): string {
  if (typeof entry !== "string") {
    refuse(`entry ${at} is not a string`);
  }
  const text = entry.trim();
  if (text === "") {
    refuse(`entry ${at} is blank`);
  }
  const slug = text
    .replace(/^https?:\/\/(www\.)?make\.fun\/(bounty|c)\//, "")
    .replace(/[/?#].*$/, "");
  if (!slugShape.test(slug)) {
    refuse(`entry ${at} does not look like a bounty slug`);
  }
  return slug;
}

async function main(): Promise<void> {
  const from = join(botDir, "BOUNTY.json");
  const to = join(outputDir, "BOUNTY.json");

  let raw: Buffer;
  try {
    raw = await readFile(from);
  } catch {
    refuse(`cannot read ${from}`);
  }
  if (raw.length > 16384) {
    refuse("file is larger than 16384 bytes");
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw.toString("utf8"));
  } catch {
    refuse("contents are not valid JSON");
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    refuse("top level must be an object");
  }

  const named = (parsed as Record<string, unknown>).bounties;
  if (!Array.isArray(named)) {
    refuse('"bounties" must be an array');
  }
  if (named.length < 1 || named.length > 100) {
    refuse('"bounties" must hold 1 to 100 entries');
  }

  const slugs = named.map(slugOf);
  if (new Set(slugs).size !== slugs.length) {
    refuse("the same bounty is named more than once");
  }

  // A bounty counts here only if it charges an entry fee; the fee
  // itself lives on make.fun's side, so there is nothing to verify
  // locally beyond the declaration's shape. Log the named slugs to
  // stderr for the run record, keeping stdout clean.
  console.error(`naming ${slugs.length} bounty: ${slugs.join(", ")}`);

  try {
    await mkdir(outputDir, { recursive: true });
    await writeFile(to, raw);
  } catch {
    refuse(`cannot write ${to}`);
  }
}

await main();
