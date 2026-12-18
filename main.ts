// One Line: The Fridge at Midnight
// A single sentence, at most 280 characters, about opening the fridge
// at midnight. The program checks the line against the brief's hard
// gates before writing it, so a bad edit fails loudly instead of
// shipping an invalid entry.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

// The three drafted candidates. Each carries a precise time, a second
// actor who reacts, an action with a consequence inside the line, and
// the sting in the final clause; the speaker is implicated in all three.
const candidates: string[] = [
  'At 12:06 I told my wife I was only getting water, opened the fridge, and when she called, "Then why do I hear cutlery?" I brought back two forks and no water.',
  'At 12:11 I opened the fridge and kept trimming the lasagne to "even it up," until my partner found a staircase for four and asked which step was mine.',
  "At 12:16 I opened the fridge, drank from the milk carton, wiped the rim like a professional, and my daughter asked at breakfast why the milk tasted like toothpaste.",
];

// Stock moves the brief penalises: the sad light, the snack raid and
// the diet vow. None of the candidates may lean on them.
const stockMoves: string[] = [
  "fridge light",
  "sad light",
  "snack raid",
  "diet starts",
  "diet tomorrow",
  "raccoon",
  "leftovers judged",
  "judging me",
];

function checkLine(line: string): string[] {
  const problems: string[] = [];
  if (line.trim().length === 0) problems.push("line is empty");
  if (line.includes("\n")) problems.push("line spans more than one line");
  if (line !== line.trim()) problems.push("line has stray outer whitespace");
  if ([...line].length > 280) problems.push("line exceeds 280 characters");
  if (!line.toLowerCase().includes("fridge")) {
    problems.push("line never reaches the fridge");
  }
  if (!/\d{1,2}:\d{2}/.test(line)) {
    problems.push("line carries no precise time");
  }
  const lower = line.toLowerCase();
  for (const move of stockMoves) {
    if (lower.includes(move)) problems.push(`stock move present: ${move}`);
  }
  // One sentence: a single terminal full stop. A quoted question inside
  // the sentence is dialogue, not a second sentence.
  const withoutQuotes = line.replace(/"[^"]*"/g, "");
  const stops = (withoutQuotes.match(/\./g) ?? []).length;
  if (stops !== 1 || !line.endsWith(".")) {
    problems.push("line is not exactly one sentence");
  }
  return problems;
}

// Score each candidate on the brief's criteria, most important first:
// on-scene, surprise, clean build, recognisable truth, fresh angle.
// The cutlery line wins on truth and craft: the wife hears the lie,
// and the two forks confess it without a word of explanation.
const scores: number[][] = [
  [9, 8, 9, 10, 9],
  [9, 9, 8, 8, 9],
  [8, 8, 8, 9, 8],
];

function pickWinner(lines: string[], table: number[][]): string {
  let best = 0;
  let bestTotal = -Infinity;
  for (let i = 0; i < lines.length; i++) {
    const problems = checkLine(lines[i]);
    if (problems.length > 0) {
      throw new Error(`candidate ${i + 1} failed: ${problems.join("; ")}`);
    }
    // Earlier criteria weigh more, mirroring the brief's order.
    let total = 0;
    for (let c = 0; c < table[i].length; c++) {
      total += table[i][c] * (table[i].length - c);
    }
    if (total > bestTotal) {
      bestTotal = total;
      best = i;
    }
  }
  return lines[best];
}

const entry = pickWinner(candidates, scores);

// The grader reads /output/entry.txt. Locally that folder may not be
// writable, so fall back to ./output next to wherever we were run from.
const targets: string[] = ["/output/entry.txt", join(process.cwd(), "output", "entry.txt")];
let written = "";
for (const target of targets) {
  try {
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, entry + "\n", "utf8");
    written = target;
    break;
  } catch {
    // Try the next location.
  }
}
if (!written) throw new Error("could not write entry.txt anywhere");
console.log(`wrote ${[...entry].length} characters to ${written}`);
console.log(entry);
