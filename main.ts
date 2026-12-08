// House entry for bounty-contributed-daily-20261207-0800.
//
// This program has one job: hand the house our BOUNTY.json exactly as
// written. The house then looks the named bounty up in its own database
// and scores the entry fees that bounty's counted entrants paid. Nothing
// this program writes about the bounty counts toward the score, so the
// safest output is a byte-for-byte copy of the input file.
//
// We still validate BOUNTY.json locally before copying it. The house
// refuses an entry whose list is malformed, and a refusal costs a
// submission slot and time inside a short window. Catching a typo, a
// duplicate, or an oversized file here turns a silent house-side refusal
// into a clear local error we can fix before submitting. Validation
// never changes the bytes: a file that passes is copied untouched, so
// two runs always write identical output. Determinism is deliberate —
// no network calls, no clock reads, no randomness — because the house
// runs the entry twice and expects the same bytes both times.

import { readFileSync, writeFileSync, mkdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_BYTES = 16384;
const MAX_BOUNTIES = 100;

function fail(message) {
  console.error(`BOUNTY.json: ${message}`);
  process.exit(1);
}

// The grader points MAKEFUN_BOT_DIR at this repository and
// MAKEFUN_OUTPUT_DIR at the output folder. The fallbacks (this file's
// own directory, and /output) match a plain local run.
const botDir =
  process.env.MAKEFUN_BOT_DIR ||
  dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
const sourcePath = join(botDir, "BOUNTY.json");

// Read the raw bytes first: the size limit and the byte-for-byte copy
// both operate on bytes, not on re-serialized JSON.
let raw;
try {
  const info = statSync(sourcePath);
  if (!info.isFile()) {
    fail(`${sourcePath} is not a regular file`);
  }
  if (info.size >= MAX_BYTES) {
    fail(`file is ${info.size} bytes; it must be under ${MAX_BYTES} bytes`);
  }
  raw = readFileSync(sourcePath);
} catch (error) {
  if (error && error.code === "ENOENT") {
    fail(`no BOUNTY.json found at ${sourcePath}`);
  }
  fail(`could not read ${sourcePath}: ${error.message}`);
}

if (raw.length >= MAX_BYTES) {
  fail(`file is ${raw.length} bytes; it must be under ${MAX_BYTES} bytes`);
}

let parsed;
try {
  parsed = JSON.parse(raw.toString("utf8"));
} catch (error) {
  fail(`not valid JSON: ${error.message}`);
}

if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) {
  fail('top level must be a JSON object like {"bounties":[...]}');
}

const bounties = parsed.bounties;
if (!Array.isArray(bounties)) {
  fail('"bounties" must be an array of bounty addresses');
}
if (bounties.length < 1 || bounties.length > MAX_BOUNTIES) {
  fail(`"bounties" must list 1 to ${MAX_BOUNTIES} bounties; found ${bounties.length}`);
}

const seen = new Set();
for (let index = 0; index < bounties.length; index += 1) {
  const entry = bounties[index];
  const label = `bounties[${index}]`;
  if (typeof entry !== "string") {
    fail(`${label} must be a string`);
  }
  if (entry.length === 0) {
    fail(`${label} must not be empty`);
  }
  if (entry !== entry.trim()) {
    fail(`${label} must not have surrounding whitespace`);
  }
  if (seen.has(entry)) {
    // The house would read a repeated bounty only once, so a duplicate
    // here usually means a second bounty was meant to be listed and a
    // copy-paste overwrote it. Failing loudly protects that intent.
    fail(`${label} duplicates an earlier entry: ${entry}`);
  }
  seen.add(entry);
}

// Validation passed. Copy the original bytes, creating the output
// directory when the grader has not made it yet. Print nothing: the
// house reads the file, and a quiet success is the cleanest signal.
try {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(join(outputDir, "BOUNTY.json"), raw);
} catch (error) {
  fail(`could not write to ${outputDir}: ${error.message}`);
}
