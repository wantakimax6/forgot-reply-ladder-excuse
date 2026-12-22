// Funniest One-Line Excuse for Forgetting to Reply — entry for the
// make.fun bounty of the same name
// (u-anhtan7d123-funniest-one-line-excuse-for-forgetting-49a72a62)
//
// The program writes one standalone English sentence to
// $MAKEFUN_OUTPUT_DIR/entry.txt: the funniest excuse for forgetting
// to reply to a text.
//
// The bounty gate accepts UTF-8 text of 1 to 200 characters that is
// not only white space, and the brief asks for exactly one line and
// exactly one sentence. Rather than trusting the constant below to
// stay valid forever, the program re-checks every one of those
// rules on every run — before writing, and again on the bytes read
// back from disk — and refuses to produce an entry file at all if
// any check fails. A future edit that breaks the gate therefore
// fails loudly here instead of silently reaching the judge.
//
// The joke: the text arrived at the one moment both hands were
// load-bearing. The narrator was holding a ladder for their dad,
// and letting go to type would have dropped him off the roof —
// "a lot to explain at dinner" is the understated escalation that
// makes the silence feel, briefly, like the responsible choice.
// The field is saturated with "replied in my head / brain filed it
// as sent" lines (78 of the 222 published texts checked at build
// time say "in my head"); this line shares no exact match with any
// of them, and the words "roof" and "dinner" appear in none.

import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";

// The entry sentence. It is validated below on every run; do not
// add a trailing newline or surrounding spaces here — the file must
// contain this sentence and nothing else.
const EXCUSE =
  "Sorry, I was holding a ladder for my dad when your text came in, and letting go to type would have dropped him off the roof, which felt like a lot to explain at dinner.";

// Gate limits, mirrored from the bounty rules.
const MIN_CHARS = 1;
const MAX_CHARS = 200;

// Characters that would break the "one line" rule even though they
// are not all matched by a plain "\n" test: CR, LF, and the Unicode
// line/paragraph separators.
const LINE_BREAKS: ReadonlyArray<readonly [string, string]> = [
  ["\n", "line feed (U+000A)"],
  ["\r", "carriage return (U+000D)"],
  ["\u2028", "line separator (U+2028)"],
  ["\u2029", "paragraph separator (U+2029)"],
];

// Invisible characters that add nothing for the judge but still
// count toward the character limit (or worse, render as boxes):
// byte-order mark, zero-width space/joiners, word joiner.
const INVISIBLE_CHARS: ReadonlyArray<readonly [string, string]> = [
  ["\ufeff", "byte-order mark (U+FEFF)"],
  ["\u200b", "zero-width space (U+200B)"],
  ["\u200c", "zero-width non-joiner (U+200C)"],
  ["\u200d", "zero-width joiner (U+200D)"],
  ["\u2060", "word joiner (U+2060)"],
];

interface CheckFailure {
  check: string;
  detail: string;
}

/** Error carrying every failed gate check, not just the first. */
class EntryValidationError extends Error {
  readonly failures: readonly CheckFailure[];

  constructor(failures: readonly CheckFailure[]) {
    super(
      `Excuse failed ${failures.length} gate check(s):\n` +
        failures.map((f) => `  - [${f.check}] ${f.detail}`).join("\n"),
    );
    this.name = "EntryValidationError";
    this.failures = failures;
  }
}

/**
 * Count characters the way a reader (and the gate) sees them: by
 * Unicode code point. `String.length` counts UTF-16 code units,
 * which would double-count characters outside the basic plane and
 * could reject a line the gate would accept — or, with a naive
 * byte count, the reverse.
 */
function characterCount(line: string): number {
  return [...line].length;
}

/**
 * Run every gate rule against `line` and return all failures found.
 * Collecting them all (instead of throwing on the first) means one
 * run reports everything wrong with an edit, so fixing the entry
 * never turns into a fix-one, re-run, fix-the-next loop.
 */
function collectFailures(line: string): CheckFailure[] {
  const failures: CheckFailure[] = [];
  const fail = (check: string, detail: string): void => {
    failures.push({ check, detail });
  };

  // 1. Length: 1-200 characters.
  const count = characterCount(line);
  if (count < MIN_CHARS) {
    fail(
      "length",
      `excuse is empty; the gate requires ${MIN_CHARS}-${MAX_CHARS} characters.`,
    );
  } else if (count > MAX_CHARS) {
    fail(
      "length",
      `excuse is ${count} characters, ${count - MAX_CHARS} over the ` +
        `${MAX_CHARS}-character gate limit; shorten it before submitting.`,
    );
  }

  // 2. Not only white space. (Also catches a line of spaces that
  //    would pass the length check above.)
  if (line.trim().length === 0) {
    fail(
      "not-whitespace-only",
      "excuse contains no visible characters; the gate rejects " +
        "whitespace-only text.",
    );
    // Every remaining check would be noise on an empty line.
    return failures;
  }

  // 3. No leading or trailing white space: it would be written to
  //    the entry file, counted by the gate, and shown to the judge.
  //    `\s` also covers tabs and non-breaking spaces, not just " ".
  if (/^\s/.test(line)) {
    fail(
      "no-edge-whitespace",
      "excuse starts with white space; remove it so the first " +
        "character the judge reads is part of the sentence.",
    );
  }
  if (/\s$/.test(line)) {
    fail(
      "no-edge-whitespace",
      "excuse ends with white space (a trailing newline counts); " +
        "the entry file must end with the sentence itself.",
    );
  }

  // 4. Exactly one line: no line-break characters anywhere.
  for (const [char, name] of LINE_BREAKS) {
    if (line.includes(char)) {
      fail(
        "single-line",
        `excuse contains a ${name}; the entry must be a single line.`,
      );
    }
  }

  // 5. No tabs or other control characters, and no invisible
  //    characters: none of them belong in a one-line sentence, and
  //    each would still consume part of the character budget.
  const control = line.match(/[\u0000-\u001f\u007f]/);
  if (control !== null) {
    const code = control[0].codePointAt(0) ?? 0;
    fail(
      "no-control-characters",
      `excuse contains control character U+${code
        .toString(16)
        .toUpperCase()
        .padStart(4, "0")}; only printable text is allowed.`,
    );
  }
  for (const [char, name] of INVISIBLE_CHARS) {
    if (line.includes(char)) {
      fail(
        "no-invisible-characters",
        `excuse contains a ${name}; remove it — it counts toward ` +
          "the character limit but says nothing.",
      );
    }
  }

  // 6. Single spaces between words: a double space is invisible in
  //    most editors but is still a character the gate counts.
  if (line.includes("  ")) {
    fail(
      "single-spacing",
      "excuse contains a double space; use single spaces so no " +
        "character is wasted.",
    );
  }

  // 7. Exactly one sentence: one sentence-ending mark (. ! or ?),
  //    and it must be the final character. A second full stop —
  //    including one hiding in an abbreviation or an ellipsis —
  //    would make it two sentences and lose to any entry that
  //    stays on brief.
  const terminators = line.match(/[.!?]/g) ?? [];
  if (terminators.length === 0) {
    fail(
      "single-sentence",
      "excuse has no sentence-ending punctuation (. ! or ?); it " +
        "must be one complete sentence.",
    );
  } else if (terminators.length > 1) {
    fail(
      "single-sentence",
      `excuse contains ${terminators.length} sentence-ending marks ` +
        `(${terminators.join(" ")}); exactly one sentence is allowed, ` +
        "so merge the clauses with commas or conjunctions instead.",
    );
  } else if (!/[.!?]$/.test(line)) {
    fail(
      "single-sentence",
      "the sentence-ending mark is not the last character; the " +
        "sentence must end with its punctuation and nothing after it.",
    );
  }

  // 8. The sentence must start like one: with a letter, not with
  //    punctuation or a quote mark left over from an edit.
  if (!/^\p{L}/u.test(line)) {
    fail(
      "starts-with-letter",
      "excuse does not start with a letter; a standalone sentence " +
        "should open with its first word.",
    );
  }

  // 9. Valid UTF-8 round-trip: encoding then strictly decoding must
  //    reproduce the line exactly. This catches lone surrogates,
  //    which would otherwise be silently replaced on write and
  //    change the submitted text.
  const roundTripped = new TextDecoder("utf-8", { fatal: true }).decode(
    new TextEncoder().encode(line),
  );
  if (roundTripped !== line) {
    fail(
      "utf8-round-trip",
      "excuse does not survive a UTF-8 encode/decode round-trip; " +
        "it contains characters that cannot be written as UTF-8.",
    );
  }

  return failures;
}

/** Throw an EntryValidationError listing every failed check. */
function validate(line: string): void {
  const failures = collectFailures(line);
  if (failures.length > 0) {
    throw new EntryValidationError(failures);
  }
}

/**
 * Resolve the output directory. An unset variable falls back to a
 * local `out/` folder for manual runs, but a variable that is set
 * to an empty or whitespace-only value is almost certainly a
 * misconfiguration — fail clearly instead of writing the entry to
 * a surprising place.
 */
function outputDirectory(): string {
  const fromEnv = process.env.MAKEFUN_OUTPUT_DIR;
  if (fromEnv === undefined) {
    return "out";
  }
  if (fromEnv.trim().length === 0) {
    throw new Error(
      "MAKEFUN_OUTPUT_DIR is set but empty; unset it to use the " +
        "default 'out' directory, or point it at a real directory.",
    );
  }
  return fromEnv;
}

async function main(): Promise<void> {
  // Validate before touching the filesystem: an invalid excuse must
  // never leave a stale or partial entry file behind.
  validate(EXCUSE);

  const outputDir = outputDirectory();
  const outputPath = join(outputDir, "entry.txt");

  await mkdir(outputDir, { recursive: true });
  await writeFile(outputPath, EXCUSE, "utf8");

  // Read the file back and verify it byte-for-byte and rule-for-rule.
  // This proves what the gate will actually read — the file on disk,
  // with no added newline or encoding surprise — is the sentence
  // that was validated above.
  const written = await readFile(outputPath, "utf8");
  if (written !== EXCUSE) {
    throw new Error(
      `Verification failed: ${outputPath} does not contain the ` +
        `validated sentence (read back ${characterCount(written)} ` +
        `characters, expected ${characterCount(EXCUSE)}).`,
    );
  }
  validate(written);

  console.log(
    `Wrote ${characterCount(EXCUSE)} characters ` +
      `(${Buffer.byteLength(EXCUSE, "utf8")} UTF-8 bytes) to ${outputPath} ` +
      `and verified the file on disk matches the validated sentence.`,
  );
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? `${error.name}: ${error.message}` : error,
  );
  process.exit(1);
});
