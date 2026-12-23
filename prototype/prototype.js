// DESIGN PROTOTYPE. Every result below is written by hand. Nothing is checked.

// ---------- Made-up results ----------
// "pieces" is the number cut into parts. What is inside [ ] is wrong. An empty [] means something is missing.

const reliance = { pieces: "L 17110 MH 1973 PLC 019786", facts: ["Company", "Listed", "Maharashtra", "1973", "Public"] };
const navi     = { pieces: "U 62099 MR 2026 PTC 483635", facts: ["Company", "Unlisted", "Maharashtra (Navi Mumbai office)", "2026", "Private"] };
const nidhi    = { pieces: "U 64990 UT 2023 PLN 015417", facts: ["Company", "Unlisted", "Uttarakhand", "2023", "Public, Nidhi (members’ savings company)"] };
const opc      = { pieces: "U 79110 LD 2026 OPC 024427", facts: ["Company", "Unlisted", "Lakshadweep", "2026", "One-person company"] };
const gov      = { pieces: "L 10102 OR 1992 GOI 003038", facts: ["Company", "Listed", "Odisha", "1992", "Government (central)"] };
const foreign  = { pieces: "U 74999 TN 2021 FTC 142227", facts: ["Company", "Unlisted", "Tamil Nadu", "2021", "Private, subsidiary of a foreign company"] };
const llp      = { pieces: "AAA-1234", facts: ["LLP", "Does not apply", "Not stated", "Not stated", "LLP"], unknown: [1, 2, 3] };

const unusual = { pieces: "L 24231 PN 1995 PTC 092371", facts: ["Company", "Listed", "Maharashtra (Pune office)", "1995", "Private"],
  warning: "Unusual: private companies are not normally listed. Check the first letter." };

const letterO = { pieces: "L 1711[O] MH 1973 PLC 019786", facts: ["Company", "Listed", "Maharashtra", "1973", "Public"],
  mistakes: ["Character 6 is the letter O. It must be a digit."], fix: "L17110MH1973PLC019786" };
const short = { pieces: "L 17110 MH 1973 PLC [19786]", facts: ["Company", "Listed", "Maharashtra", "1973", "Public"],
  mistakes: ["The registration number has 5 digits. It needs 6."] };
const future = { pieces: "L 17110 MH [2073] PLC 019786", facts: ["Company", "Listed", "Maharashtra", "Can’t tell", "Public"], unknown: [3],
  mistakes: ["The year 2073 is in the future."] };
const four = { pieces: "[X] 17110 [ZZ] 1873 [ABC] [01978]", facts: ["Company", "Can’t tell", "Can’t tell", "1873", "Can’t tell"], unknown: [1, 2, 4],
  mistakes: ["The first letter must be L (listed) or U (unlisted).", "ZZ is not a state code.", "ABC is not a company type.", "The registration number has 5 digits. It needs 6."] };
const small = { pieces: "[l] 17110 [mh] 1973 [plc] 019786", facts: ["Company", "Listed", "Maharashtra", "1973", "Public"],
  mistakes: ["The letters must be capitals."], fix: "L17110MH1973PLC019786" };
const hyphen = { pieces: "AAA[]1234", facts: ["LLP", "Does not apply", "Not stated", "Not stated", "LLP"], unknown: [1, 2, 3],
  mistakes: ["The hyphen is missing after the three letters."], fix: "AAA-1234" };
const gstin = { pieces: "[27ABCDE1234F1Z5]", mistakes: ["This looks like a GSTIN, not a CIN or LLPIN."] };
const noNumber = { text: "Reliance Industries Limited" };

const chat = { ...reliance, ignored: "[23/12/26, 10:15 am] Ravi:" };

const manyRows = Array.from({ length: 100 }, (_, i) => [reliance, navi, llp, short, foreign, opc, nidhi, letterO, gov, llp][i % 10]);

const situations = {
  "First visit": {},
  "Empty": { empty: true },
  "All valid": { totals: "All 7 are valid", filters: ["All 7"], rows: [reliance, navi, llp, nidhi, opc, gov, foreign] },
  "Some wrong": { totals: "4 of 9 are valid", fixAll: "Apply 2 fixes",
    filters: ["All 9", "Valid 3", "Valid but unusual 1", "Not valid 4", "No number 1"], rows: [chat, letterO, llp, short, unusual, small, navi, gstin, noNumber] },
  "All wrong": { totals: "None of the 6 are valid", fixAll: "Apply 3 fixes", filters: ["All 6"], rows: [four, letterO, short, future, small, hyphen] },
  "Very long": { totals: "8,000 of 10,000 are valid", fixAll: "Apply 1,000 fixes",
    filters: ["All 10,000", "Valid 8,000", "Not valid 2,000"], rows: manyRows, more: true },
};

// ---------- Drawing ----------

const byId = (id) => document.getElementById(id);

// Makes one element. Text is always added as plain text, never as HTML.
function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

const icons = {
  valid: "M4 10.5 8.2 14.5 16 6",
  warning: "M10 3 18 17H2Z M10 8v4 M10 14.4v.2",
  wrong: "M5 5 15 15 M15 5 5 15",
  none: "M5 10h10",
};
const words = { valid: "Valid", warning: "Valid, but unusual", wrong: "Not valid", none: "No number found" };

function makeVerdict(kind) {
  const verdict = make("span", "verdict " + kind);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("aria-hidden", "true");
  path.setAttribute("d", icons[kind]);
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.append(path);
  verdict.append(svg, words[kind]);
  return verdict;
}

function makeNumber(row) {
  const number = make("span", "number");
  const showMarks = row.mistakes && row.mistakes.length > 1;
  let mark = 0;
  for (const piece of row.pieces.split(" ")) {
    const span = make("span", "piece");
    // "1711[O]" becomes "1711" and a marked "O".
    for (const text of piece.match(/\[[^\]]*\]|[^\[]+/g)) {
      if (!text.startsWith("[")) { span.append(text); continue; }
      const wrong = text.slice(1, -1);
      const bad = make("span", wrong ? "bad" : "bad gap", wrong);
      if (showMarks) bad.dataset.mark = ++mark;
      span.append(bad);
    }
    number.append(span);
  }
  return number;
}

function makeResult(row, index) {
  const item = make("li", "result");
  const top = make("div", "result-top");
  const kind = row.text ? "none" : row.mistakes ? "wrong" : row.warning ? "warning" : "valid";
  const side = make("span", "result-side");
  side.append(make("span", "line-name", "Line " + (index + 1)), makeVerdict(kind));
  top.append(row.text ? make("span", "", row.text) : makeNumber(row), side);
  item.append(top);

  if (row.text) item.append(make("p", "quiet", "There is no CIN or LLPIN on this line."));
  if (row.mistakes) {
    const list = make("ul", "mistakes");
    row.mistakes.forEach((text, i) => {
      const li = make("li");
      if (row.mistakes.length > 1) li.append(make("span", "mark", i + 1));
      li.append(make("span", "", text));
      list.append(li);
    });
    item.append(list);
  }
  if (row.warning) item.append(make("p", "note", row.warning));
  if (row.fix) {
    const fix = make("div", "fix");
    fix.append(make("span", "", "Did you mean"), make("span", "number", row.fix), make("button", "button", "Use this"));
    item.append(fix);
  }
  if (row.facts) {
    const facts = make("dl", "facts");
    ["Kind", "Listing", "State", "Year", "Type"].forEach((name, i) => {
      const group = make("div", name.toLowerCase());
      group.append(make("dt", "", name), make("dd", (row.unknown || []).includes(i) ? "unknown" : "", row.facts[i]));
      facts.append(group);
    });
    item.append(facts);
  }
  if (row.ignored) item.append(make("p", "quiet", "Ignored on this line: " + row.ignored));
  return item;
}

function show(name) {
  const s = situations[name];
  const rows = s.rows || [];
  for (const button of byId("situations").children) button.setAttribute("aria-pressed", button.textContent === name);

  byId("message").hidden = !s.empty;
  byId("explain").hidden = rows.length > 0;
  byId("results").hidden = rows.length === 0;
  byId("more").hidden = !s.more;
  byId("fix-all").hidden = !s.fixAll;
  byId("fix-all").textContent = s.fixAll || "";
  byId("totals").textContent = s.totals || "";
  byId("box").value = rows.map((r) => r.text || (r.ignored ? r.ignored + " " : "") + r.pieces.replace(/[\[\] ]/g, "")).join("\n");

  byId("filters").hidden = (s.filters || []).length < 2;
  byId("filters").replaceChildren(...(s.filters || []).map((text, i) => {
    const button = make("button", "", text);
    button.setAttribute("aria-pressed", i === 0);
    return button;
  }));
  byId("list").replaceChildren(...rows.map(makeResult));
}

for (const name of Object.keys(situations)) {
  const button = make("button", "", name);
  button.addEventListener("click", () => { location.hash = encodeURIComponent(name); });
  byId("situations").append(button);
}

// The address remembers the situation, for example index.html#All%20wrong
function showFromAddress() {
  const name = decodeURIComponent(location.hash.slice(1));
  show(situations[name] ? name : "First visit");
}
window.addEventListener("hashchange", showFromAddress);
showFromAddress();
