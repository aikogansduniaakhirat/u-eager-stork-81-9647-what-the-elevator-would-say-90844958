import { mkdirSync, writeFileSync } from "node:fs";

/**
 * What the Elevator Would Say — one line, in the elevator's own voice.
 *
 * The brief's criterion 1 is lexicographic: it has to be the funniest thing an
 * elevator would say, in the elevator's voice. So the line is built out of the
 * one act the machine can actually perform (holding a door) and the one piece
 * of knowledge only it has (which floor everybody lives on).
 */

const MAX_CHARS = 120;

// The door it held, the man who declined it, the floor it never forgot.
const DOOR = "I held the door.";
const DECLINE = "He took the stairs.";
const FLOOR = "He lives on six.";
const RITUAL = "I still hold it open at six every night.";
const BUTTON = "In case.";

function compose(): string {
  return [DOOR, DECLINE, FLOOR, RITUAL, BUTTON].join(" ");
}

// The field's saturated premises (read from the live submissions feed before
// writing): door-button mashing, weight-limit jokes, "which floor", muzak.
const SATURATED =
  /\b(close door|open door button|maximum \d+ persons|overweight|capacity|muzak|elevator music|going down|which floor|hold the door please)\b/i;

function check(text: string): void {
  if (/[\r\n]/.test(text)) throw new Error("the artifact must be a single line");
  if (text.trim().length === 0) throw new Error("the artifact must not be blank");
  if ([...text].length > MAX_CHARS) {
    throw new Error(`over the gate: ${[...text].length} > ${MAX_CHARS} characters`);
  }
  if (text !== text.normalize("NFC")) throw new Error("the artifact must be NFC-normalised");

  // The line has to be the elevator's own act, not a description of one.
  for (const part of [DOOR, DECLINE, FLOOR, RITUAL]) {
    if (!text.includes(part)) throw new Error(`lost a beat of the joke: ${JSON.stringify(part)}`);
  }
  // Criterion 1 is decided before humour is scored: the line must be the
  // elevator's own act, spoken by it, in the first clause. Anchor it there.
  if (!text.startsWith(DOOR)) {
    throw new Error("criterion 1: the elevator's own act has to open the line");
  }
  // Criterion 3: the voice has to come from this machine's job. No door, no floor.
  for (const noun of ["door", "six"]) {
    if (!text.includes(noun)) throw new Error(`criterion 3: the line lost its ${noun}`);
  }
  // The turn is the ending; an edit that drops it ships a different joke.
  if (!text.endsWith(BUTTON)) throw new Error("the turn must be the last thing on the line");

  const drift = text.match(SATURATED);
  if (drift) throw new Error(`drifted into the field's saturated premise: ${JSON.stringify(drift[0])}`);
}

function main(): void {
  const text = compose();
  check(text);

  const dir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(dir, { recursive: true });
  writeFileSync(`${dir}/entry.txt`, text);

  console.log(`wrote ${dir}/entry.txt — ${[...text].length} chars / ${Buffer.byteLength(text, "utf8")} bytes`);
}

main();
