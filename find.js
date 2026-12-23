// Where are the numbers in a messy paste? This file knows nothing about the page.
//
// checkList(text) is the only function the page needs. It returns one result
// for every number it finds, and one for every line without a number.
//
// The checking itself is in rules.js.

// ====================================================================
// Search patterns
// ====================================================================

const CIN_SHAPE = "[LU][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}";
const LLPIN_SHAPE = "A[A-Z]{2}-[0-9]{4}";

const HYPHENS = "\\-_\\u2010-\\u2015\\u2212\\uFE58\\uFE63\\uFF0D";

// Other numbers that people paste by mistake.
const OTHER_NUMBERS = [
  { name: "a GSTIN", shape: /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][0-9A-Z]{3}$/i },
  { name: "a PAN", shape: /^[A-Z]{5}[0-9]{4}[A-Z]$/i },
  { name: "a foreign company number (FCRN)", shape: /^F[0-9]{5}$/i },
];

// The search patterns, built once.
const WORDS = new RegExp(`[\\p{L}\\p{N}\\p{M}${INVISIBLE}]+`, "gu");
const NUMBER = new RegExp(`${CIN_SHAPE}|${LLPIN_SHAPE}`, "gi");
const JOINED_NUMBERS = new RegExp(`(?:${CIN_SHAPE}|${LLPIN_SHAPE}){2,}`, "gi");
// One to six digits after a CIN mean that its last part is too long. That is not "other text".
const CIN_WITH_TEXT = new RegExp(`^(.*?)(${CIN_SHAPE})(?![0-9]{1,6}(?![0-9]))(.*)$`, "i");
const LLPIN_WITH_TEXT = new RegExp(`^(LLPIN|LLP|CIN|NO)?((A[A-D][A-Z])([${HYPHENS}]?)([0-9]{4}))([A-Z].+)?$`, "i");
const HAS_HYPHEN = new RegExp(`[${HYPHENS}]`);
const ONLY_HYPHENS = new RegExp(`^[${HYPHENS}]{1,3}$`);
const HYPHENS_OR_SPACES = new RegExp(`^[ \\u00A0${HYPHENS}./]{1,3}$`);
const BLANK = new RegExp(`^[\\s${INVISIBLE}]*$`);

const MONTH = /^(JAN|FEB|MAR|APR|MAY|JUN|JUL|AUG|SEP|OCT|NOV|DEC)$/i;

// ====================================================================
// Find the numbers in one line
// ====================================================================

// Returns the numbers in a line, in order. Each one has "start" and "end".
function findNumbers(line) {
  const words = findWords(line);
  const found = [];
  const add = (start, end, result) => {
    found.push({ start, end, ...result });
    for (let i = firstWordAfter(words, start); i < words.length && words[i].start < end; i++) words[i].used = true;
  };

  findJoinedNumbers(line, words, add);
  findCins(line, words, add);
  findLlpins(line, words, add);

  // Only if there was nothing else: a GSTIN, a PAN or a foreign company number.
  if (found.length === 0) {
    for (const word of words) {
      const other = OTHER_NUMBERS.find(({ shape }) => shape.test(word.text));
      if (!other) continue;
      const sentence = `This looks like ${other.name}, not a CIN or LLPIN.`;
      add(word.start, word.end, finish(word.text, null, [mistake(sentence, [[0, word.text.length]])], null, null, []));
    }
  }

  found.sort((a, b) => a.start - b.start);
  return found.map((number, i) => checkTail(line, number, found[i + 1]));
}

// Words are runs of letters and digits. Everything else is between words.
// "size" counts the letters and digits, without invisible characters.
function findWords(line) {
  const words = [];
  for (const { 0: run, index } of line.matchAll(WORDS)) {
    let from = 0;
    let to = run.length;
    while (from < to && isInvisible.test(run[from])) from += 1;
    while (to > from && isInvisible.test(run[to - 1])) to -= 1;
    if (from === to) continue;
    const text = run.slice(from, to);
    const value = /^[A-Za-z0-9]*$/.test(text) ? text : valueOf(readCharacters(text).main);
    const digits = value.replace(/[^0-9]/g, "").length;
    words.push({ text, value, size: [...value].length, digits, start: index + from, end: index + to, used: false });
  }
  return words;
}

// The first word that ends after this position. The words are in order, so we
// can halve the search each time. This keeps very long lines fast.
function firstWordAfter(words, position) {
  let low = 0;
  let high = words.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (words[middle].end > position) high = middle;
    else low = middle + 1;
  }
  return low;
}

// "AAA-1234-5" is wrong: something short is attached to the number.
// "AAA-1234-Mumbai" is probably a number and a word, so it only gets a warning.
function checkTail(line, number, next) {
  if (!number.kind || (next && next.start <= number.end + 1)) return number;
  const tail = line.slice(number.end, number.end + 40).match(/^(?:[-/_][\p{L}\p{N}]+|\.[0-9]+)/u);
  if (!tail || OTHER_NUMBERS.some(({ shape }) => shape.test(tail[0].slice(1)))) return number;

  const { start, end, text, kind, mistakes, facts, cuts } = number;
  if (/^.([0-9]{1,4}|\p{L})$/u.test(tail[0])) {
    const longer = text + tail[0];
    const extra = mistake(`There is something extra after the number: ${tail[0]}`, [[text.length, longer.length]]);
    return { start, end: end + tail[0].length, ...finish(longer, kind, [...mistakes, extra], null, facts, [], cuts) };
  }
  if (number.status === "wrong") return number;
  const warning = `There is text directly after the number: ${tail[0]} Check where the number ends.`;
  return { ...number, status: "unusual", warnings: [...number.warnings, warning] };
}

// Two correct numbers with nothing between them, or other text stuck to a number.
function findJoinedNumbers(line, words, add) {
  const touchesWord = (position) => position >= 0 && position < line.length && isWordCharacter.test(line[position]);

  for (const match of line.matchAll(JOINED_NUMBERS)) {
    const text = match[0];
    const end = match.index + text.length;
    if (touchesWord(match.index - 1) || touchesWord(end)) continue;
    const numbers = text.match(NUMBER);
    const mistakes = [mistake(`${numbers.length} numbers are joined together.`, [[0, text.length]])];
    const correct = [];
    let from = 0;
    for (const number of numbers) {
      const inner = number.includes("-") ? checkLlpin(number.slice(0, 3), "-", number.slice(4)) : checkCin(number);
      mistakes.push(...moveMarks(inner.mistakes, from));
      correct.push(inner.status === "wrong" ? inner.fix && inner.fix.show : number);
      from += number.length;
    }
    const result = finish(text, null, mistakes, null, null, []);
    if (correct.every(Boolean)) result.fix = { show: correct.join(" and "), replaceWith: correct.join("\n") };
    add(match.index, end, result);
  }

  words.forEach((word, i) => {
    if (word.used) return;
    const next = words[i + 1];
    if (word.text.length > CIN_LENGTH) {
      const parts = word.text.match(CIN_WITH_TEXT);
      if (parts && !/^[LU]$/i.test(parts[1])) add(word.start, word.end, checkWithText(parts, checkCin(parts[2])));
      return;
    }
    // LLPINAAA1234 is one word. LLPINAAA-1234 is two words with a hyphen between them.
    const twoWords = next && !next.used && next.start === word.end + 1 && HAS_HYPHEN.test(line[word.end]);
    const end = twoWords ? next.end : word.end;
    if (end - word.start > 40) return;
    const parts = line.slice(word.start, end).match(LLPIN_WITH_TEXT);
    if (!parts) return;
    const [text, before, number, letters, hyphen, digits, after] = parts;
    if (!before && !(hyphen && after && after.length > 1)) return;
    add(word.start, end, checkWithText([text, before, number, after], checkLlpin(letters, hyphen, digits)));
  });
}

// The same mistakes, for a number that starts later in the text.
function moveMarks(mistakes, distance) {
  return mistakes.map((m) => ({ ...m, marks: m.marks.map(([from, to]) => [from + distance, to + distance]) }));
}

// "inner" is the result for the number itself. We keep its mistakes too.
function checkWithText([text, before = "", number, after = ""], inner) {
  const ends = [[0, before.length], [before.length + number.length, text.length]].filter(([from, to]) => to > from);
  const mistakes = [mistake("Other text is joined to the number.", ends), ...moveMarks(inner.mistakes, before.length)];

  const cuts = inner.cuts.map((cut) => cut + before.length);
  const result = finish(text, inner.kind, mistakes, null, inner.facts, [], cuts);
  const correct = inner.status === "wrong" ? inner.fix && inner.fix.show : number;
  // If digits follow, we cannot be sure where the number ends.
  if (correct && !/^[0-9]/.test(after)) {
    result.fix = { show: correct, replaceWith: [before, correct, after].filter(Boolean).join(" ") };
  }
  return result;
}

// Tries every word, and every group of neighbouring words, as a CIN.
// The best match wins. This finds "L17110 MH 1973 PLC 019786" too.
function findCins(line, words, add) {
  const matches = [];
  for (let i = 0; i < words.length; i++) {
    let size = 0;
    let digits = 0;
    let joined = "";
    let crossesCells = false;
    for (let j = i; j < words.length && !words[j].used; j++) {
      if (j > i) {
        const between = line.slice(words[j - 1].end, words[j].start);
        if (/["<>]/.test(between)) break;
        if (/[\t,;|]/.test(between)) crossesCells = true;
      }
      size += words[j].size;
      digits += words[j].digits;
      joined += words[j].value;
      if (size > 30) break;
      if (size < 15) continue;
      // Never complete a CIN with a digit from the next Excel cell. We only join
      // cells when none of them is almost a CIN on its own.
      if (crossesCells && (size !== CIN_LENGTH || words.slice(i, j + 1).some((word) => word.size >= 15))) continue;
      if (digits < 8) continue; // a CIN has 15 digits, so these are ordinary words
      if (j > i) {
        // Join words only if they start like a CIN, or if there is nothing else on the line.
        if (digits < 11 || digits > 19 || !/[0-9]{3}/.test(joined)) continue;
        if (!/^[LU]/i.test(words[i].text) && !standsAlone(line, words[i].start, words[j].end)) continue;
      }

      const { main } = readCharacters(line.slice(words[i].start, words[j].end));
      const { problems } = cutIntoParts(main);
      const perfect = main.length === CIN_LENGTH && problems === 0;
      if (i === j) {
        if (problems <= MOST_PROBLEMS || main.length === CIN_LENGTH) matches.push({ i, j, score: problems });
      } else if (perfect || (problems <= 4 && !crossesCells)) {
        // Joining words counts as one problem, but less when they fill the line on their own.
        const fillsLine = perfect && standsAlone(line, words[i].start, words[j].end);
        matches.push({ i, j, score: problems + (fillsLine ? 0.5 : 1) });
      }
    }
  }
  matches.sort((a, b) => a.score - b.score || (a.j - a.i) - (b.j - b.i) || a.i - b.i);
  for (const { i, j } of matches) {
    if (words.slice(i, j + 1).some((word) => word.used)) continue;
    const start = words[i].start;
    const end = words[j].end;
    add(start, end, checkCin(line.slice(start, end)));
  }
}

function findLlpins(line, words, add) {
  words.forEach((word, i) => {
    if (word.used || word.size > 9) return;
    const start = word.start;
    const next = words[i + 1];

    // Spaces inside: "AAA-12 34" or "A A A - 1 2 3 4"
    let size = word.size;
    for (let j = i + 1; j < words.length && size < 7 && !words[j].used; j++) {
      size += words[j].size;
      if (j === i + 1 || size !== 7) continue;
      const text = line.slice(start, words[j].end);
      const { main } = readCharacters(text);
      if (text.length > 21 || /[\t,;|"<>]/.test(text) || !/^A[A-D][A-Z][0-9]{4}$/.test(valueOf(main))) continue;
      if (!standsAlone(line, start, words[j].end)) continue;
      add(start, words[j].end, checkLlpin(text.slice(0, main[2].to), text.slice(main[2].to, main[3].from), text.slice(main[3].from)));
      return;
    }

    // Written as one word: AAA1234
    if (word.size >= 5) {
      const { main } = readCharacters(word.text);
      const value = valueOf(main);
      const count = main.length === 7 ? 3 : value.match(/^[A-Z]*/)[0].length; // with 7 characters, cut after the third
      if (count > 0 && looksLikeLlpin(value.slice(0, count), value.slice(count), standsAlone(line, start, word.end))) {
        const cut = main[count - 1].to;
        add(start, word.end, checkLlpin(word.text.slice(0, cut), "", word.text.slice(cut)));
        return;
      }
    }

    // Written as two words: AAA-1234
    if (!next || next.used || next.size > 9) return;
    const middle = line.slice(word.end, next.start);
    const visible = middle.replace(ALL_INVISIBLE, "");
    if (!ONLY_HYPHENS.test(visible) && !HYPHENS_OR_SPACES.test(visible)) return;

    const letters = valueOf(readCharacters(word.text).main);
    const digits = valueOf(readCharacters(next.text).main);
    if (!looksLikeLlpin(letters, digits, true)) return;
    // "AAA - 1234" also has a clear hyphen, if the letters and digits look real.
    const looksReal = /^A[A-D][A-Z]$/.test(letters) && /^[0-9]{4}$/.test(digits);
    const hyphen = ONLY_HYPHENS.test(visible) || (HAS_HYPHEN.test(visible) && looksReal);
    // "Companies Act 2013" is not an LLPIN. So without a clear hyphen, the number must stand alone.
    const alone = standsAlone(line, start, next.end);
    if (!looksLikeLlpin(letters, digits, hyphen && alone) || !(hyphen || alone)) return;

    const result = checkLlpin(word.text, middle, next.text);
    if (looksLikeLaw(line, start, letters, digits)) {
      if (result.status === "wrong") return; // "Companies Act-2013" is only text
      result.status = "unusual"; // "COMPANIES ACT-2013" could be both
      result.warnings.push("This may be the name of a law, not an LLPIN.");
    }
    add(start, next.end, result);
  });
}

// "Companies Act 2013": the word Act and a year, with another word before it.
// ACT-2013 alone is a real LLPIN, so it must stay valid.
function looksLikeLaw(line, start, letters, digits) {
  const wordBefore = line.slice(Math.max(0, start - 40), start).match(/(\p{L}+),? $/u);
  return letters === "ACT" && /^(18|19|20)[0-9]{2}$/.test(digits) && wordBefore !== null && !/^LLPIN$/i.test(wordBefore[1]);
}

// Is there nothing else in this line, or in this Excel cell? A label or a row number is fine.
// It is enough to look at 40 characters on each side.
function standsAlone(line, start, end) {
  const before = (start > 40 ? "x" : "") + line.slice(Math.max(0, start - 40), start);
  const after = line.slice(end, end + 40) + (line.length > end + 40 ? "x" : "");
  return /(^|[\t,;|":]|\bLLP|\bLLPIN|\bCIN|\bno\.?|^\s*[0-9]{1,5}\s)\s*$/i.test(withoutListMark(before)) && /^[\s.]*($|[\t,;|"])/.test(after);
}

// Is this close enough to three letters and four digits?
// When it stands alone, it is probably meant as an LLPIN, so we are less strict.
function looksLikeLlpin(letters, digits, alone) {
  if (MONTH.test(letters) && /^(19|20)[0-9]{2}$/.test(digits)) return false; // DEC-2026
  if (/^[A-Z]{3}$/.test(letters) && /^[0-9]{4}$/.test(digits)) return true;

  if (alone && /^[A-Z0-9]{2,4}$/.test(letters) && /[A-Z].*[A-Z]/.test(letters) && /^[0-9]{3,5}$/.test(digits)) return true;

  // With small mistakes, it must at least start like a real LLPIN: AA, AB, AC or AD.
  const repaired = [...letters].map((c) => LETTER_FOR[c] || c).join("");
  const realDigits = digits.replace(/[^0-9]/g, "").length;
  return /^A[A-D][A-Z]{0,2}$/.test(repaired) && /[A-Z]{2}/.test(letters) && digits.length >= 3 && digits.length <= 6 && realDigits >= 2;
}

// ====================================================================
// The whole list
// ====================================================================

function withoutListMark(text) {
  return text.replace(/^\s*(?:[0-9]{1,5}[.):\]]|[-•*·–—>]+)\s*/, "");
}

// What is left on the line when the numbers are taken out.
function findIgnored(line, numbers) {
  const rest = [];
  let position = 0;
  for (const { start, end } of numbers) {
    rest.push(line.slice(position, start));
    position = end;
  }
  rest.push(line.slice(position));
  rest[0] = withoutListMark(rest[0]);
  return rest
    .map((text) => text.replace(/\s+/g, " ").replace(/^[ ,;|]+/, "").trim())
    .filter((text) => /[\p{L}\p{N}]/u.test(text))
    .join(" … ");
}

function checkList(text) {
  const results = [];
  const firstLine = new Map(); // number -> the line where we first saw it
  let blankLines = 0;
  let lineNumber = 0;

  for (const match of text.matchAll(/([^\r\n\u2028\u2029]*)(\r\n|\r|\n|\u2028|\u2029|$)/g)) {
    const line = match[1];
    if (match[0] === "") break; // the end of the text
    lineNumber += 1;
    if (BLANK.test(line)) {
      blankLines += 1;
      continue;
    }

    const numbers = findNumbers(line);
    if (numbers.length === 0) {
      results.push({
        line: lineNumber, start: match.index, end: match.index + line.length, text: line.trim(),
        kind: null, status: "none", mistakes: [], warnings: [], facts: null, cuts: [], fix: null, ignored: "", sameAs: null,
      });
      continue;
    }

    const ignored = findIgnored(line, numbers);
    numbers.forEach((number, i) => {
      results.push({
        ...number,
        line: lineNumber,
        start: match.index + number.start, // the place in the whole text, so a fix can replace it
        end: match.index + number.end,
        ignored: i === 0 ? ignored : "",
        sameAs: firstLine.get(number.text) || null,
      });
      if (!firstLine.has(number.text)) firstLine.set(number.text, lineNumber);
    });
  }
  return { results, blankLines };
}
