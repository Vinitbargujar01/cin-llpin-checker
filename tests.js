// Every test is one paste and the results we expect, in order.
// Only the fields written here are compared. "marked" is the exact text that
// gets a red bracket. An empty "" means that something is missing there.

const RELIANCE = "L17110MH1973PLC019786";
const LLP_FACTS = { kind: "LLP", listing: "Does not apply", state: "Not stated", year: "Not stated", type: "Limited liability partnership" };
const cinFacts = (listing, state, year, type) => ({ kind: "Company", listing, state, year, type });
const none = { status: "none" };

const TESTS = [
  // ---------- Correct numbers ----------
  { name: "1. A listed public company", paste: RELIANCE,
    expect: [{ status: "valid", facts: cinFacts("Listed", "Maharashtra", "1973", "Public"), fix: null, ignored: "" }] },
  { name: "2. An LLP", paste: "AAA-1234", expect: [{ status: "valid", facts: LLP_FACTS }] },
  { name: "3. New 2026 code MR", paste: "U62099MR2026PTC483635",
    expect: [{ status: "valid", facts: cinFacts("Unlisted", "Maharashtra (Navi Mumbai office)", "2026", "Private") }] },
  { name: "4. New 2026 code DC", paste: "U35201DC2026PTC476435",
    expect: [{ status: "valid", facts: cinFacts("Unlisted", "Delhi (Delhi-II office)", "2026", "Private") }] },
  { name: "5. Nidhi company, a type missing from the guides", paste: "U64990UT2023PLN015417",
    expect: [{ status: "valid", facts: cinFacts("Unlisted", "Uttarakhand", "2023", "Public, Nidhi (members’ savings company)") }] },
  { name: "Old and new state codes, one-person and government companies", paste: "U45200OR2016PTC025290\nU68200OD2026PTC056632\nU79110LD2026OPC024427\nL10102OR1992GOI003038\nL50403WB1863PLC000114",
    expect: [{ status: "valid" }, { status: "valid" }, { status: "valid" }, { status: "valid" }, { status: "valid" }] },

  // ---------- Correct, but unusual ----------
  { name: "6. Listed and private", paste: "L24231PN1995PTC092371",
    expect: [{ status: "unusual", warnings: ["Unusual: private companies are not normally listed. Check the first letter."] }] },
  { name: "7. A real number with an unknown state code", paste: "U63010RH2012PLC040995",
    expect: [{ status: "unusual", facts: cinFacts("Unlisted", "Not known", "2012", "Public"), warnings: ["RH is not a known state code, but this exact number is on record."] }] },
  { name: "38. An LLPIN from a series that we never saw", paste: "ABK-1234",
    expect: [{ status: "unusual", warnings: ["Unusual: we found no LLPIN from ABE to ABY. Check the letters."] }] },

  // ---------- One mistake in a CIN ----------
  { name: "8. The same unknown state code in another number", paste: "U63010RH2012PLC040996",
    expect: [{ status: "wrong", says: ["RH is not a state code."], marked: ["RH"], fix: null, facts: cinFacts("Unlisted", "Can’t tell", "2012", "Public") }] },
  { name: "9. Small letters", paste: "l17110mh1973plc019786",
    expect: [{ status: "wrong", says: ["Letters must be capitals."], marked: ["l", "mh", "plc"], fix: RELIANCE, facts: cinFacts("Listed", "Maharashtra", "1973", "Public") }] },
  { name: "10. Spaces inside", paste: "L17110 MH 1973 PLC 019786",
    expect: [{ status: "wrong", says: ["There are spaces inside the number."], marked: [" ", " ", " ", " "], fix: RELIANCE }] },
  { name: "11. Letter O in the industry code", paste: "L1711OMH1973PLC019786",
    expect: [{ status: "wrong", says: ["Character 6 is the letter O. It must be a digit."], marked: ["O"], fix: RELIANCE }] },
  { name: "A small l in the registration number", paste: "L17110MH1973PLC0l9786",
    expect: [{ status: "wrong", says: ["Character 17 is the letter l. It must be a digit."], marked: ["l"], fix: RELIANCE }] },
  { name: "12. One digit too few", paste: "L17110MH1973PLC19786",
    expect: [{ status: "wrong", says: ["The registration number has 5 digits. It needs 6."], marked: ["19786"], fix: null }] },
  { name: "13. Three digits too many", paste: "L17110MH1973PLC019786123",
    expect: [{ status: "wrong", says: ["The registration number has 9 digits. It needs 6."], marked: ["019786123"], fix: null }] },
  { name: "14. A year in the future", paste: "L17110MH2073PLC019786",
    expect: [{ status: "wrong", says: ["The year 2073 is in the future."], marked: ["2073"], fix: null }] },
  { name: "A year that is too early", paste: "L17110MH1373PLC019786",
    expect: [{ status: "wrong", says: ["The year 1373 is too early for a registered company."], marked: ["1373"], fix: null }] },
  { name: "15. CG for Chhattisgarh", paste: "U46630CG2026PTC019969",
    expect: [{ status: "wrong", says: ["CG is not a state code. Chhattisgarh is CT in a CIN."], marked: ["CG"], fix: "U46630CT2026PTC019969" }] },
  { name: "36. Letter O in the year", paste: "L17110MH19O3PLC019786",
    expect: [{ status: "wrong", says: ["Character 11 is the letter O. It must be a digit."], marked: ["O"], fix: "L17110MH1903PLC019786", facts: cinFacts("Listed", "Maharashtra", "Can’t tell", "Public") }] },
  { name: "37. One letter of the state code is missing", paste: "L17110M1973PLC019786",
    expect: [{ status: "wrong", says: ["The state code has 1 letter. It needs 2."], marked: ["M"], fix: null }] },
  { name: "The first letter is missing", paste: "17110MH1973PLC019786",
    expect: [{ status: "wrong", says: ["The first letter is missing."], marked: [""], fix: null }] },
  { name: "The registration number is missing", paste: "L17110MH1973PLC",
    expect: [{ status: "wrong", says: ["The registration number is missing."], marked: [""], fix: null }] },
  { name: "Digit 1 in place of the first letter L", paste: "117110MH1973PLC019786",
    expect: [{ status: "wrong", says: ["Character 1 is the digit 1. It must be a letter."], marked: ["1"], fix: RELIANCE }] },
  { name: "Registration number 000000", paste: "L17110MH1973PLC000000",
    expect: [{ status: "wrong", says: ["The registration number cannot be 000000."], marked: ["000000"], fix: null }] },
  { name: "40. Twenty-one digits", paste: "123456789012345678901",
    expect: [{ status: "wrong", says: ["This has 21 characters, but it does not follow the pattern of a CIN. It has only digits."], fix: null, facts: null }] },

  // ---------- Several mistakes in one CIN ----------
  { name: "16. Four mistakes, all shown", paste: "X17110ZZ1873ABC01978",
    expect: [{ status: "wrong", fix: null, marked: ["X", "ZZ", "ABC", "01978"], facts: cinFacts("Can’t tell", "Can’t tell", "1873", "Can’t tell"),
      says: ["The first letter must be L (listed) or U (unlisted).", "ZZ is not a state code.", "ABC is not a company type.", "The registration number has 5 digits. It needs 6."] }] },
  { name: "Two parts are too short", paste: "L1711MH1973PLC19786",
    expect: [{ status: "wrong", fix: null, marked: ["1711", "19786"],
      says: ["The industry code has 4 digits. It needs 5.", "The registration number has 5 digits. It needs 6."] }] },
  { name: "Letter O, and one digit too few", paste: "L1711OMH1973PLC19786",
    expect: [{ status: "wrong", fix: null, marked: ["O", "19786"],
      says: ["Character 6 is the letter O. It must be a digit.", "The registration number has 5 digits. It needs 6."] }] },

  { name: "The first letter and one digit are missing", paste: "47890MH2024PTC42796",
    expect: [{ status: "wrong", marked: ["", "42796"], says: ["The first letter is missing.", "The registration number has 5 digits. It needs 6."] }] },
  { name: "Two letters at the start", paste: "UL17110MH1973PLC019786",
    expect: [{ status: "wrong", marked: ["UL"], says: ["The number must start with only one letter, L or U."], fix: null }] },
  { name: "Something extra after a CIN", paste: RELIANCE + "-1",
    expect: [{ status: "wrong", marked: ["-1"], says: ["There is something extra after the number: -1"], fix: null }] },
  { name: "PVT in place of PTC", paste: "U72900KA2015PVT081234",
    expect: [{ status: "wrong", marked: ["PVT"], says: ["PVT is not a company type. Private companies use PTC."], fix: "U72900KA2015PTC081234" }] },

  // ---------- Hidden problems ----------
  { name: "28. A Russian letter that looks like H", paste: "L17110M\u041D1973PLC019786",
    expect: [{ status: "wrong", says: ["“\u041D” is not the normal English letter H."], marked: ["\u041D"], fix: RELIANCE }] },
  { name: "Hindi digits", paste: "L17110MH1973PLC\u0966\u0967\u096F\u096D\u096E\u096C",
    expect: [{ status: "wrong", says: ["These are not normal English letters or digits."], fix: RELIANCE }] },
  { name: "29. An invisible character at the end", paste: RELIANCE + "\u200E", expect: [{ status: "valid", ignored: "" }] },
  { name: "29. An invisible character in the middle", paste: "L17110MH\u200B1973PLC019786",
    expect: [{ status: "wrong", says: ["There is an invisible character inside the number."], marked: ["\u200B"], fix: RELIANCE }] },

  // ---------- LLPINs ----------
  { name: "17. No hyphen", paste: "AAA1234",
    expect: [{ status: "wrong", says: ["The hyphen is missing after the letters."], marked: [""], fix: "AAA-1234", facts: LLP_FACTS }] },
  { name: "18. A long dash", paste: "AAA\u20131234",
    expect: [{ status: "wrong", says: ["Use one normal hyphen (-) here, with no spaces."], marked: ["\u2013"], fix: "AAA-1234" }] },
  { name: "39. A space in place of the hyphen", paste: "AAA 1234",
    expect: [{ status: "wrong", says: ["There is a space where the hyphen should be."], marked: [" "], fix: "AAA-1234" }] },
  { name: "39. The same, after a label", paste: "LLPIN: AAA 1234", expect: [{ status: "wrong", fix: "AAA-1234", ignored: "LLPIN:" }] },
  { name: "Digit 0 in place of the first letter", paste: "0AA-1234",
    expect: [{ status: "wrong", says: ["Character 1 is the digit 0. It must be a letter."], marked: ["0"], fix: null }] },
  { name: "19. Three digits", paste: "AAA-123",
    expect: [{ status: "wrong", says: ["The second part has 3 digits. It needs 4."], marked: ["123"], fix: null }] },
  { name: "19. Digits 0000", paste: "AAA-0000",
    expect: [{ status: "wrong", says: ["The digits cannot be 0000."], marked: ["0000"], fix: null }] },
  { name: "20. A series that does not start with A", paste: "ZZZ-1234\nINV-2024",
    expect: [{ status: "wrong", says: ["LLPINs issued so far all start with A."], marked: ["Z"], fix: null }, { status: "wrong", says: ["LLPINs issued so far all start with A."], marked: ["I"], fix: null }] },
  { name: "Do not say that an invoice number is an LLP", paste: "INV-2024",
    expect: [{ status: "wrong", facts: { kind: "Can’t tell", listing: "Can’t tell", state: "Can’t tell", year: "Can’t tell", type: "Can’t tell" } }] },
  { name: "A letter is missing", paste: "AH-7442",
    expect: [{ status: "wrong", says: ["The first part has 2 letters. It needs 3."], marked: ["AH"], fix: null }] },
  { name: "A letter in place of a digit, without a hyphen", paste: "AAA12O4",
    expect: [{ status: "wrong", says: ["The hyphen is missing after the letters.", "Character 6 is the letter O. It must be a digit."], fix: "AAA-1204" }] },
  { name: "Small letters and the letter O", paste: "aaa-12o4",
    expect: [{ status: "wrong", says: ["Character 6 is the letter o. It must be a digit.", "Letters must be capitals."], marked: ["o", "aaa"], fix: "AAA-1204" }] },
  { name: "Something extra at the end", paste: "AAA-1234-5",
    expect: [{ status: "wrong", says: ["There is something extra after the number: -5"], marked: ["-5"], fix: null }] },

  // ---------- Messy pastes ----------
  { name: "23. A WhatsApp message", paste: "[23/12/26, 10:15 am] Ravi: " + RELIANCE,
    expect: [{ status: "valid", ignored: "[23/12/26, 10:15 am] Ravi:" }] },
  { name: "24. A row from Excel", paste: `"Reliance"\t${RELIANCE}\tMumbai`,
    expect: [{ status: "valid", ignored: "\"Reliance\" … Mumbai" }] },
  { name: "An Excel row with a date, a PAN and a GSTIN", paste: `${RELIANCE}\tDec-2026\tABCDE1234F\t27ABCDE1234F1Z5`,
    expect: [{ status: "valid", ignored: "Dec-2026 ABCDE1234F 27ABCDE1234F1Z5" }] },
  { name: "25. A correct and a wrong number on one line", paste: `${RELIANCE}, L17110MH1973PLC01978`,
    expect: [{ status: "valid" }, { status: "wrong", says: ["The registration number has 5 digits. It needs 6."], marked: ["01978"] }] },
  { name: "Two correct numbers with only a space between them", paste: `${RELIANCE} AAA-1234`,
    expect: [{ status: "valid", kind: "CIN" }, { status: "valid", kind: "LLPIN" }] },
  { name: "26. Two numbers with nothing between them", paste: RELIANCE + "U62099MR2026PTC483635",
    expect: [{ status: "wrong", says: ["2 numbers are joined together."], fix: RELIANCE + "\nU62099MR2026PTC483635" }] },
  { name: "Other text stuck to the number", paste: "CIN" + RELIANCE,
    expect: [{ status: "wrong", says: ["Other text is joined to the number."], marked: ["CIN"], fix: "CIN " + RELIANCE }] },
  { name: "27. List marks", paste: `1.${RELIANCE}\n• AAA-1234\n2) AAB-1234\n- AAC-1234.`,
    expect: [{ status: "valid", ignored: "" }, { status: "valid", ignored: "" }, { status: "valid", ignored: "" }, { status: "valid", ignored: "" }] },
  { name: "30. A script is only text", paste: "<script>alert(1)<\/script>", expect: [{ status: "none", text: "<script>alert(1)<\/script>" }] },
  { name: "31. A table cell copied as HTML", paste: `<td>${RELIANCE}</td>`, expect: [{ status: "valid", ignored: "<td> … </td>" }] },

  // ---------- Found by the code review ----------
  { name: "Bold digits do not stop the check", paste: "\u{1D7D7}\u{1D7D6}\u{1D7D5}\u{1D7D4}\u{1D7D3}\u{1D7D2}\u{1D7D1}\u{1D7D0}\u{1D7CF}\u{1D7CE}\n" + RELIANCE, expect: [none, { status: "valid" }] },
  { name: "A whole CIN in bold", paste: [...RELIANCE].map((c) => String.fromCodePoint(/[0-9]/.test(c) ? 0x1D7CE + Number(c) : 0x1D400 + c.charCodeAt(0) - 65)).join(""),
    expect: [{ status: "wrong", says: ["These are not normal English letters or digits."], fix: RELIANCE }] },
  { name: "One space after the first letter, or before the last digit", paste: "L 17110MH1973PLC019786\nL17110MH1973PLC01978 6",
    expect: [{ status: "wrong", says: ["There are spaces inside the number."], fix: RELIANCE }, { status: "wrong", says: ["There are spaces inside the number."], fix: RELIANCE }] },
  { name: "Do not guess: the 5 may belong to other text", paste: "L17110MH1973PLC01978 5 crore",
    expect: [{ status: "wrong", says: ["The registration number has 5 digits. It needs 6."], fix: null, ignored: "5 crore" }] },
  { name: "Extra digits or a letter attached at the end", paste: `AAA-1234-5678\nAAA-1234/5\n${RELIANCE}-1234\n${RELIANCE}-A`,
    expect: [{ status: "wrong", marked: ["-5678"] }, { status: "wrong", marked: ["/5"] }, { status: "wrong", marked: ["-1234"] }, { status: "wrong", marked: ["-A"] }] },
  { name: "A word attached at the end", paste: "AAA-1234-Mumbai", expect: [{ status: "unusual", text: "AAA-1234", ignored: "-Mumbai" }] },
  { name: "Two LLPINs with a slash", paste: "AAA-1234/AAB-1234", expect: [{ status: "valid" }, { status: "valid" }] },
  { name: "An invisible character beside the hyphen", paste: "AAA\u200B-1234\nAAA-\u200B1234",
    expect: [{ status: "wrong", says: ["There is an invisible character inside the number."], marked: ["\u200B"], fix: "AAA-1234" }, { status: "wrong", marked: ["\u200B"], fix: "AAA-1234" }] },
  { name: "Spaces inside an LLPIN", paste: "AAA-12 34\nAAA-123 4\nA AA-1234",
    expect: Array(3).fill({ status: "wrong", says: ["There are spaces inside the number."], marked: [" "], fix: "AAA-1234" }) },
  { name: "Stuck text does not hide other mistakes", paste: "CINL17110ZZ1973PLC019786\nCINl17110mh1973plc019786",
    expect: [{ status: "wrong", says: ["Other text is joined to the number.", "ZZ is not a state code."], marked: ["CIN", "ZZ"], fix: null }, { status: "wrong", says: ["Other text is joined to the number.", "Letters must be capitals."], fix: "CIN " + RELIANCE }] },
  { name: "Text stuck to an LLPIN", paste: "LLPINAAA-1234", expect: [{ status: "wrong", says: ["Other text is joined to the number."], marked: ["LLPIN"], fix: "LLPIN AAA-1234" }] },
  { name: "A label or a row number before an LLPIN", paste: "LLPIN AAA 1234\nLLPIN AAA - 1234\n1 AAA 1234",
    expect: Array(3).fill({ status: "wrong", fix: "AAA-1234" }) },
  { name: "An odd but real number in small letters", paste: "u63010rh2012plc040995",
    expect: [{ status: "wrong", says: ["Letters must be capitals."], fix: "U63010RH2012PLC040995" }] },
  { name: "A phone number stuck to a CIN", paste: RELIANCE + "9876543210",
    expect: [{ status: "wrong", says: ["Other text is joined to the number."], marked: ["9876543210"], fix: null }] },
  { name: "A comma inside a CIN", paste: "L17110MH1973,PLC019786",
    expect: [{ status: "wrong", says: ["There are extra characters inside the number."], marked: [","], fix: RELIANCE }] },

  { name: "A missing middle part is marked in its place", paste: "L171101973PLC019786",
    expect: [{ status: "wrong", says: ["The state code is missing."], mistakes: [{ text: "The state code is missing.", marks: [[6, 6]] }] }] },
  { name: "Never take a digit from the next Excel cell", paste: "U72900KA2015PTC08123\t4\nU72900KA2015PTC08123, 4",
    expect: Array(2).fill({ status: "wrong", says: ["The registration number has 5 digits. It needs 6."], fix: null, ignored: "4" }) },
  { name: "A space beside the hyphen, with other text", paste: "AAA- 1234 Tata Ltd", expect: [{ status: "wrong", fix: "AAA-1234", ignored: "Tata Ltd" }] },
  { name: "Two joined numbers in small letters", paste: "aaa-1234aab-1235\nl17110mh1973plc019786u62099mr2026ptc483635",
    expect: [{ status: "wrong", says: ["2 numbers are joined together.", "Letters must be capitals.", "Letters must be capitals."], fix: "AAA-1234\nAAB-1235" }, { status: "wrong", fix: RELIANCE + "\nU62099MR2026PTC483635" }] },
  { name: "Text stuck to an LLPIN with a wrong or missing hyphen", paste: "LLPINAAA1234\nAAA\u20101234Tata",
    expect: [{ status: "wrong", says: ["Other text is joined to the number.", "The hyphen is missing after the letters."], fix: "LLPIN AAA-1234" }, { status: "wrong", fix: "AAA-1234 Tata" }] },

  // ---------- Names of laws ----------
  { name: "ACT-2013 is a real LLP", paste: "ACT-2013\nLLPIN: ACT-2013", expect: [{ status: "valid" }, { status: "valid" }] },
  { name: "Names of laws are only text", paste: "Companies Act 2013\nCompanies Act-2013\nCompanies Act, 2013\nLLP Act 2008\nLLP Act, 2008",
    expect: [none, none, none, none, none] },
  { name: "In capitals it could be both", paste: "COMPANIES ACT-2013",
    expect: [{ status: "unusual", warnings: ["This may be the name of a law, not an LLPIN."] }] },
  { name: "A law and a CIN on one line", paste: "Companies Act-2013 " + RELIANCE, expect: [{ status: "valid", text: RELIANCE, ignored: "Companies Act-2013" }] },

  // ---------- Not a CIN or LLPIN ----------
  { name: "21. A GSTIN and a PAN", paste: "27ABCDE1234F1Z5\nABCDE1234F",
    expect: [{ status: "wrong", says: ["This looks like a GSTIN, not a CIN or LLPIN."], fix: null }, { status: "wrong", says: ["This looks like a PAN, not a CIN or LLPIN."], fix: null }] },
  { name: "22. A foreign company number", paste: "F06335", expect: [{ status: "wrong", says: ["This looks like a foreign company number (FCRN), not a CIN or LLPIN."] }] },
  { name: "32. Only a company name", paste: "Reliance Industries Limited", expect: [{ status: "none", text: "Reliance Industries Limited" }] },
  { name: "42. A car number, a word and a law", paste: "MH12AB1234\nCOVID19\nCompanies Act 2013", expect: [none, none, none] },

  // ---------- The whole list ----------
  { name: "33. The same number twice", paste: `${RELIANCE}\nAAA-1234\n${RELIANCE}`,
    expect: [{ sameAs: null }, { sameAs: null }, { status: "valid", sameAs: 1 }] },
  { name: "34. Nothing, or only spaces", paste: "", expect: [] },
  { name: "34. Blank lines are counted", paste: `  \n${RELIANCE}\r\n\r\nAAA-1234\n`, blankLines: 2, expect: [{ line: 2 }, { line: 4 }] },
  { name: "35. Ten thousand lines, all counted, within one second", paste: Array(10000).fill(RELIANCE).join("\n"), within: 1000,
    expect: Array(10000).fill({ status: "valid" }) },
  { name: "Thirty thousand numbers in one line", paste: Array(30000).fill("AAA-1234").join(","), within: 2000, expect: Array(30000).fill({ status: "valid" }) },
  { name: "200 KB of single letters and digits", paste: "A 1 ".repeat(50000), within: 2000, expect: [none] },
  { name: "41. Two hundred numbers in small letters", paste: Array(200).fill(RELIANCE.toLowerCase()).join("\n"),
    expect: Array(200).fill({ status: "wrong", fix: RELIANCE }) },
];

// ---------- Compare ----------

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Turns a result into the short form used in the tests above.
function shortForm(result) {
  return {
    ...result,
    says: result.mistakes.map((m) => m.text),
    marked: result.mistakes.flatMap((m) => m.marks.map(([from, to]) => result.text.slice(from, to))),
    fix: result.fix ? result.fix.replaceWith : null,
  };
}

function runTest({ paste, expect, blankLines, within }) {
  const started = Date.now();
  const answer = checkList(paste);
  const time = Date.now() - started;
  const results = answer.results.map(shortForm);
  const problems = [];

  if (results.length !== expect.length) problems.push(`Expected ${expect.length} results, got ${results.length}`);
  expect.forEach((wanted, i) => {
    for (const field of Object.keys(wanted)) {
      const got = results[i] && results[i][field];
      if (!same(got, wanted[field])) problems.push(`Result ${i + 1}, ${field}: expected ${JSON.stringify(wanted[field])}, got ${JSON.stringify(got)}`);
    }
  });
  if (blankLines !== undefined && blankLines !== answer.blankLines) problems.push(`Expected ${blankLines} blank lines, got ${answer.blankLines}`);
  if (within && time > within) problems.push(`Took ${time} ms. The limit is ${within} ms`);
  problems.push(...checkPromises(paste, answer));
  return problems;
}

// These promises must be true for every paste.
function checkPromises(paste, { results, blankLines }) {
  const problems = [];
  const lines = paste.split(/\r\n|\r|\n/);
  if (lines[lines.length - 1] === "") lines.pop();
  const linesWithResult = new Set(results.map((r) => r.line)).size;
  if (linesWithResult + blankLines !== lines.length) problems.push("A line was dropped");

  for (const r of results) {
    if (!["valid", "unusual", "wrong", "none"].includes(r.status)) problems.push("Unknown status " + r.status);
    if (r.status !== "none" && paste.slice(r.start, r.end) !== r.text) problems.push("The place in the text is wrong");
    if (r.fix && checkList(r.fix.replaceWith).results.some((again) => again.status === "wrong")) problems.push("A fix gives a wrong number");
  }
  return problems;
}

// ---------- Show ----------

if (typeof document !== "undefined") {
  let failed = 0;
  for (const test of TESTS) {
    const problems = runTest(test);
    if (problems.length > 0) failed += 1;
    const item = document.createElement("li");
    item.className = "result";
    const top = document.createElement("div");
    top.className = "result-top";
    const name = document.createElement("span");
    name.textContent = test.name;
    const verdict = document.createElement("span");
    verdict.className = problems.length > 0 ? "verdict wrong" : "verdict";
    verdict.textContent = problems.length > 0 ? "✕ Fail" : "✓ Pass";
    top.append(name, verdict);
    const paste = document.createElement("p");
    paste.className = "quiet number";
    paste.textContent = test.paste.length > 120 ? test.paste.slice(0, 120) + "…" : test.paste || "(nothing)";
    item.append(top, paste);
    for (const problem of problems) {
      const line = document.createElement("p");
      line.textContent = problem;
      item.append(line);
    }
    document.getElementById("tests").append(item);
  }
  document.getElementById("summary").textContent = failed === 0 ? `All ${TESTS.length} tests pass` : `${failed} of ${TESTS.length} tests fail`;
}
