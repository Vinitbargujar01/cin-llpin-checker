// Is this number written correctly? This file knows nothing about the page.
//
// checkCin(text) and checkLlpin(...) each check one number, in two steps:
//   1. Cut the CIN into its six parts            (cutIntoParts)
//   2. Check each part and collect the mistakes  (checkPart, problemWithValue)
//
// find.js finds the numbers in a messy paste and calls these functions.

const CIN_PARTS = [
  { id: "listing", name: "first letter", size: 1, needs: "letters" },
  { id: "industry", name: "industry code", size: 5, needs: "digits" },
  { id: "state", name: "state code", size: 2, needs: "letters" },
  { id: "year", name: "year", size: 4, needs: "digits" },
  { id: "type", name: "company type", size: 3, needs: "letters" },
  { id: "registration", name: "registration number", size: 6, needs: "digits" },
];
const CIN_LENGTH = 21;
const MOST_PROBLEMS = 6; // with more problems than this, it is probably not a CIN at all

const CANNOT_TELL = "Can’t tell";
const NOT_KNOWN = "Not known";
const NOT_STATED = "Not stated";
const DOES_NOT_APPLY = "Does not apply";

// ====================================================================
// Characters
// ====================================================================

// Letters and digits that people mix up, such as O and 0.
const DIGIT_FOR = { O: "0", Q: "0", I: "1", L: "1", Z: "2", S: "5", G: "6", B: "8" };
const LETTER_FOR = { 0: "O", 1: "I", 2: "Z", 5: "S", 6: "G", 8: "B" };

// Greek and Russian letters that look exactly like English ones.
const ENGLISH_FOR = {
  А: "A", В: "B", С: "C", Е: "E", Н: "H", І: "I", Ј: "J", К: "K", М: "M", О: "O", Р: "P", Ѕ: "S", Т: "T", У: "Y", Х: "X",
  а: "a", с: "c", е: "e", і: "i", о: "o", р: "p", ѕ: "s", у: "y", х: "x",
  Α: "A", Β: "B", Ε: "E", Ζ: "Z", Η: "H", Ι: "I", Κ: "K", Μ: "M", Ν: "N", Ο: "O", Ρ: "P", Τ: "T", Υ: "Y", Χ: "X",
};

const INVISIBLE = "\\u00AD\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u2064\\uFEFF";
const ALL_INVISIBLE = new RegExp(`[${INVISIBLE}]`, "g");
const isInvisible = new RegExp(`^[${INVISIBLE}]$`);
const isWordCharacter = /^[\p{L}\p{N}\p{M}]$/u;

// Returns the plain English letter or digit for one character.
function plain(character) {
  if (/^[A-Za-z0-9]$/.test(character)) return character;
  if (ENGLISH_FOR[character]) return ENGLISH_FOR[character];
  const hindiDigit = "०१२३४५६७८९".indexOf(character);
  if (hindiDigit >= 0) return String(hindiDigit);
  const simple = character.normalize("NFKC"); // turns wide or bold letters into normal ones
  return /^[A-Za-z0-9]$/.test(simple) ? simple : character;
}

// Reads a piece of text one character at a time. Letters and digits go to
// "main". Spaces, hyphens and invisible characters go to "extra".
// "from" and "to" say where each character sits in the text.
function readCharacters(text) {
  const main = [];
  const extra = [];
  let from = 0;
  for (const raw of text) {
    const to = from + raw.length;
    if (isWordCharacter.test(raw)) {
      const letter = plain(raw);
      const small = /^[a-z]$/.test(letter);
      main.push({ raw, from, to, small, foreign: letter !== raw, value: small ? letter.toUpperCase() : letter });
    } else {
      extra.push({ raw, from, to, invisible: isInvisible.test(raw) });
    }
    from = to;
  }
  return { main, extra };
}

const valueOf = (characters) => characters.map((c) => c.value).join("");
const isRight = (character, needs) => (needs === "digits" ? /^[0-9]$/ : /^[A-Z]$/).test(character.value);
const marksFor = (characters) => characters.map((c) => [c.from, c.to]);

// Puts marks that touch each other together: [1,2] and [2,3] become [1,3].
function joinMarks(marks) {
  const joined = [];
  for (const [from, to] of marks) {
    const last = joined[joined.length - 1];
    if (last && last[1] === from) last[1] = to;
    else joined.push([from, to]);
  }
  return joined;
}

function mistake(text, marks) {
  return { text, marks: joinMarks(marks) };
}

// ====================================================================
// CIN: cut the number into six parts
// ====================================================================

// A correct CIN has 21 characters, so the parts have fixed places. When some
// are missing or extra, we do not know where. So we try every sensible way to
// cut the number, and keep the one with the fewest problems.
function cutIntoParts(characters) {
  const normal = CIN_PARTS.map((part) => part.size);
  const difference = characters.length - CIN_LENGTH;

  const ways = [];
  if (difference === 0) {
    ways.push(normal);
  } else {
    // One part is too short or too long. Try each part in turn.
    CIN_PARTS.forEach((part, i) => {
      const sizes = [...normal];
      sizes[i] += difference;
      if (sizes[i] >= 0) ways.push(sizes);
    });
  }
  // Several parts have the wrong length. Cut where letters change to digits.
  const groups = valueOf(characters).match(/[A-Z]+|[0-9]+|[^A-Z0-9]+/g) || [];
  if (groups.length === 5 && /^[0-9]/.test(groups[0])) groups.unshift(""); // the first letter is missing
  if (groups.length === 6 && !/^[0-9]/.test(groups[0])) ways.unshift(groups.map((group) => group.length));

  let best = null;
  for (const sizes of ways) {
    let start = 0;
    const parts = CIN_PARTS.map((part, i) => {
      const own = characters.slice(start, start + sizes[i]);
      start += sizes[i];
      return { ...part, start: start - sizes[i], characters: own, value: valueOf(own) };
    });
    const problems = parts.reduce((sum, part) => sum + countProblems(part), 0);
    if (!best || problems < best.problems) best = { parts, problems };
  }
  return best;
}

function countProblems(part) {
  const wrongKind = part.characters.filter((c) => !isRight(c, part.needs)).length;
  const wrongLength = Math.abs(part.characters.length - part.size);
  if (wrongKind + wrongLength > 0) return wrongKind + wrongLength;
  return problemWithValue(part) ? 1 : 0;
}

// ====================================================================
// CIN: check the parts
// ====================================================================

// The year on this device, but never less than 2026, in case its clock is wrong.
const thisYear = () => Math.max(new Date().getFullYear(), 2026);

// The part has the right length and the right kind of characters.
// Is what it says also possible? Returns a sentence, or null if all is fine.
function problemWithValue({ id, value }) {
  const hint = WRONG_CODES[value] ? " " + WRONG_CODES[value].hint : "";
  if (id === "listing" && value !== "L" && value !== "U") return "The first letter must be L (listed) or U (unlisted).";
  if (id === "state" && !STATES[value]) return `${value} is not a state code.${hint}`;
  if (id === "type" && !TYPES[value]) return `${value} is not a company type.${hint}`;
  if (id === "year" && Number(value) > thisYear()) return `The year ${value} is in the future.`;
  if (id === "year" && Number(value) < FIRST_YEAR) return `The year ${value} is too early for a registered company.`;
  if (id === "registration" && value === "000000") return "The registration number cannot be 000000.";
  return null;
}

// Finds what is wrong with one part. Returns a mistake, or null.
// "place" is where the part should be, in case it is missing.
function checkPart(part, place) {
  const { characters, name, size, needs } = part;
  const count = characters.length;
  const oneKind = needs === "digits" ? "digit" : "letter";
  const wrong = characters.filter((c) => !isRight(c, needs));

  if (count === 0) {
    return mistake(`The ${name} is missing.`, [[place, place]]);
  }

  const sentences = [];
  if (count !== size) {
    const unit = wrong.length > 0 ? "character" : oneKind;
    if (part.id === "listing") sentences.push("The number must start with only one letter, L or U.");
    else sentences.push(`The ${name} has ${count} ${unit}${count === 1 ? "" : "s"}. It needs ${size}.`);
  }
  if (wrong.length === 1) {
    const place = part.start + characters.indexOf(wrong[0]) + 1;
    sentences.push(`Character ${place} is ${describe(wrong[0])}. It must be a ${oneKind}.`);
  } else if (wrong.length > 1) {
    sentences.push(`The ${name} can only have ${needs}.`);
  }
  if (sentences.length > 0) return mistake(sentences.join(" "), marksFor(count !== size ? characters : wrong));

  const problem = problemWithValue(part);
  return problem ? mistake(problem, marksFor(characters)) : null;
}

function describe({ raw, value }) {
  if (/^[0-9]$/.test(value)) return "the digit " + value;
  if (/^[A-Z]$/.test(value)) return "the letter " + (/^[a-z]$/.test(raw) ? raw : value);
  return `“${raw}”`;
}

// Returns the corrected part, or null when there is no single clear answer.
function repairPart(part) {
  if (part.characters.length !== part.size) return null;
  let value = part.characters
    .map((c) => (isRight(c, part.needs) ? c.value : (part.needs === "digits" ? DIGIT_FOR : LETTER_FOR)[c.value] || "?"))
    .join("");
  if (part.id === "listing" && value === "I") value = "L"; // 1, l and I look the same
  if (WRONG_CODES[value] && WRONG_CODES[value].fix) value = WRONG_CODES[value].fix;
  return value.includes("?") || problemWithValue({ ...part, value }) ? null : value;
}

function checkCin(text) {
  const { main, extra } = readCharacters(text);
  const { parts, problems } = cutIntoParts(main);

  // The number has the right length, but almost nothing is in the right place.
  if (problems > MOST_PROBLEMS) {
    const onlyDigits = main.every((c) => isRight(c, "digits")) ? " It has only digits." : "";
    const sentence = `This has ${main.length} characters, but it does not follow the pattern of a CIN.${onlyDigits}`;
    return finish(text, "CIN", [mistake(sentence, marksFor(main))], null, null, []);
  }

  // Where each part starts in the text. The page shows the parts slightly apart.
  const cuts = parts.filter((part) => part.characters.length > 0).map((part) => part.characters[0].from);
  const partMistakes = parts.map((part, i) => {
    const next = parts.slice(i).find((other) => other.characters.length > 0);
    return checkPart(part, next ? next.characters[0].from : text.length);
  });
  const mistakes = [...partMistakes.filter(Boolean), ...checkWriting(main, extra, lettersIn(parts))];

  const good = Object.fromEntries(parts.map((part, i) => [part.id, partMistakes[i] ? null : part.value]));
  const type = TYPES[good.type];
  const facts = {
    kind: "Company",
    listing: good.listing ? (good.listing === "L" ? "Listed" : "Unlisted") : CANNOT_TELL,
    state: good.state ? STATES[good.state] : CANNOT_TELL,
    year: good.year || CANNOT_TELL,
    type: type ? type.name : CANNOT_TELL,
  };

  const oddButReal = ODD_BUT_REAL[valueOf(main)];
  if (oddButReal) {
    if (!good.state) facts.state = NOT_KNOWN;
    if (!good.type) facts.type = NOT_KNOWN;
    return finish(text, "CIN", checkWriting(main, extra, main), valueOf(main), facts, [oddButReal], cuts);
  }

  const warnings = [];
  if (good.listing === "L" && type && type.notListed) {
    warnings.push(`Unusual: ${type.notListed} are not normally listed. Check the first letter.`);
  }

  const repaired = parts.map(repairPart);
  const fix = repaired.includes(null) ? null : repaired.join("");
  return finish(text, "CIN", mistakes, fix, facts, warnings, cuts);
}

// The letters that are in a place for letters.
const lettersIn = (parts) => parts.flatMap((part) => part.characters.filter((c) => part.needs === "letters" && isRight(c, "letters")));

// Mistakes in how the number is typed. These are the same for CIN and LLPIN.
function checkWriting(main, extra, letters) {
  const mistakes = [];
  const small = letters.filter((c) => c.small);
  const foreign = main.filter((c) => c.foreign && /^[A-Z0-9]$/.test(c.value));
  const invisible = extra.filter((c) => c.invisible);
  const visible = extra.filter((c) => !c.invisible);

  if (small.length > 0) mistakes.push(mistake("Letters must be capitals.", marksFor(small)));
  if (foreign.length === 1) {
    const { raw, value } = foreign[0];
    mistakes.push(mistake(`“${raw}” is not the normal English ${/[0-9]/.test(value) ? "digit" : "letter"} ${value}.`, marksFor(foreign)));
  } else if (foreign.length > 1) {
    mistakes.push(mistake("These are not normal English letters or digits.", marksFor(foreign)));
  }
  if (invisible.length > 0) mistakes.push(mistake("There is an invisible character inside the number.", marksFor(invisible)));
  if (visible.length > 0) {
    const onlySpaces = visible.every((c) => /^\s$/.test(c.raw));
    mistakes.push(mistake(onlySpaces ? "There are spaces inside the number." : "There are extra characters inside the number.", marksFor(visible)));
  }
  return mistakes;
}

// ====================================================================
// LLPIN
// ====================================================================

// letters, middle and digits are the three parts as written, for example "AAA", "-" and "1234".
function checkLlpin(letters, middle, digits) {
  const text = letters + middle + digits;
  const first = readCharacters(letters);
  const last = readCharacters(digits);
  const shift = letters.length + middle.length;
  for (const c of [...last.main, ...last.extra]) { c.from += shift; c.to += shift; }

  const mistakes = [];
  const series = valueOf(first.main);
  const number = valueOf(last.main);

  const lettersMistake = checkPart({ name: "first part", start: 0, size: 3, needs: "letters", characters: first.main }, 0);
  if (lettersMistake) mistakes.push(lettersMistake);
  else if (series[0] !== "A") mistakes.push(mistake("LLPINs issued so far all start with A.", marksFor(first.main.slice(0, 1))));

  const middlePlace = [letters.length, letters.length + middle.length];
  const invisible = readCharacters(middle).extra.filter((c) => c.invisible);
  for (const c of invisible) { c.from += letters.length; c.to += letters.length; }
  middle = middle.replace(ALL_INVISIBLE, "");
  if (middle === "") mistakes.push(mistake("The hyphen is missing after the letters.", [middlePlace]));
  else if (/^\s+$/.test(middle)) mistakes.push(mistake("There is a space where the hyphen should be.", [middlePlace]));
  else if (middle !== "-") mistakes.push(mistake("Use one normal hyphen (-) here, with no spaces.", [middlePlace]));

  const digitsMistake = checkPart({ name: "second part", start: first.main.length, size: 4, needs: "digits", characters: last.main }, text.length);
  if (digitsMistake) mistakes.push(digitsMistake);
  else if (number === "0000") mistakes.push(mistake("The digits cannot be 0000.", marksFor(last.main)));

  mistakes.push(...checkWriting([...first.main, ...last.main], [...first.extra, ...invisible, ...last.extra], lettersIn([{ needs: "letters", characters: first.main }])));

  const warnings = [];
  if (/^AB[E-Y]$/.test(series)) warnings.push("Unusual: we found no LLPIN from ABE to ABY. Check the letters.");

  const goodSeries = repairPart({ size: 3, needs: "letters", characters: first.main });
  const goodNumber = repairPart({ size: 4, needs: "digits", characters: last.main });
  const possible = goodSeries && goodNumber && goodSeries[0] === "A" && goodNumber !== "0000";
  let facts = {
    kind: "LLP",
    listing: DOES_NOT_APPLY,
    state: NOT_STATED,
    year: NOT_STATED,
    type: "Limited liability partnership",
  };
  // INV-2024 is probably an invoice number, so we do not say that it is an LLP.
  if (/^[B-Z]/.test(series)) {
    facts = { kind: CANNOT_TELL, listing: CANNOT_TELL, state: CANNOT_TELL, year: CANNOT_TELL, type: CANNOT_TELL };
  }
  return finish(text, "LLPIN", mistakes, possible ? `${goodSeries}-${goodNumber}` : null, facts, warnings);
}

// ====================================================================
// One result
// ====================================================================

// status is "valid", "unusual" (valid, with a warning), "wrong" or "none".
function finish(text, kind, mistakes, fix, facts, warnings, cuts = []) {
  const wrong = mistakes.length > 0;
  return {
    text,
    kind,
    status: wrong ? "wrong" : warnings.length > 0 ? "unusual" : "valid",
    mistakes,
    warnings: wrong ? [] : warnings,
    facts,
    cuts,
    fix: wrong && fix ? { show: fix, replaceWith: fix } : null,
  };
}
