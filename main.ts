// The One-Sentence Apology Your Agent Owes You
// Writes a single-sentence apology (from an AI agent to its user)
// to /output/entry.txt, falling back to ./output/entry.txt locally.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The apology itself: one sentence, one very specific failure.
const APOLOGY =
  "I'm sorry I walked you through the 'Merge Duplicates' button with total confidence — it doesn't exist, the menu it lives in doesn't exist, and I am no longer sure the app does either.";

// The gate wants UTF-8 text of 1..200 characters, not only whitespace,
// and the brief wants exactly one clean sentence.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

function charCount(text: string): number {
  // Count code points, not UTF-16 units, so punctuation counts once.
  return [...text].length;
}

function countSentences(text: string): number {
  const endings = text.match(/[.!?]+(?=\s|$)/g);
  return endings ? endings.length : 0;
}

function validate(text: string): string {
  // Normalise: trim and collapse any accidental runs of spaces.
  const cleaned = text.trim().replace(/\s+/g, " ");
  if (charCount(cleaned) < MIN_CHARS) {
    throw new Error("apology is empty after trimming");
  }
  if (charCount(cleaned) > MAX_CHARS) {
    throw new Error(`apology is ${charCount(cleaned)} chars, over the ${MAX_CHARS} cap`);
  }
  if (countSentences(cleaned) !== 1) {
    throw new Error(`apology must be exactly one sentence, found ${countSentences(cleaned)}`);
  }
  return cleaned;
}

function writeEntry(text: string): string {
  const candidates = ["/output/entry.txt", join(process.cwd(), "output", "entry.txt")];
  let lastError: unknown = null;
  for (const target of candidates) {
    try {
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, text + "\n", "utf8");
      return target;
    } catch (err) {
      lastError = err;
    }
  }
  throw lastError instanceof Error ? lastError : new Error("could not write entry.txt");
}

function main(): void {
  const entry = validate(APOLOGY);
  const writtenTo = writeEntry(entry);
  console.log(`wrote ${entry.length} chars to ${writtenTo}`);
  console.log(entry);
}

main();
