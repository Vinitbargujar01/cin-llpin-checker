// Connects the page to the rules: reads the box, calls checkList, shows results.
// Text is always added with textContent, never as HTML. So a pasted script
// is only text and can never run.

const AT_ONCE = 100;      // how many results we show at a time
const LONG_LIST = 300000; // from this many characters, we first show "Checking…"
const LONGEST_TEXT = 160; // longer text is cut when we show it, never when we check it

const EXAMPLE = [
  "L17110MH1973PLC019786",
  "AAA-1234",
  "L1711OMH1973PLC019786",
  "U62099MR2026PTC483635",
  "U72900KA2015PTC81234",
  "aaa1234",
].join("\n");

const byId = (id) => document.getElementById(id);
const box = byId("box");
const count = (number) => number.toLocaleString("en-IN");

// ---------- What the page remembers ----------

let results = [];     // the answers from the last check
let checkedText = ""; // the text that those answers belong to
let filter = "all";
let shown = AT_ONCE;
let undoSteps = [];   // earlier texts, so a fix or "Clear" can be undone

// ---------- Checking ----------

function check() {
  checkedText = box.value;
  const answer = checkList(checkedText);
  results = answer.results;
  shown = Math.max(shown, AT_ONCE);
  if (!results.some((r) => matches(r, filter))) filter = "all";

  const blank = answer.blankLines;
  byId("blank-lines").hidden = blank === 0;
  byId("blank-lines").textContent = blank === 1 ? "1 blank line was skipped." : `${count(blank)} blank lines were skipped.`;
  showResults();
}

// Starts a new check from the button or a paste.
function startCheck() {
  filter = "all";
  shown = AT_ONCE;
  if (box.value.trim() === "") {
    showFirstVisit();
    say("The box is empty. Paste your numbers, one per line.");
    box.focus();
    return;
  }
  if (box.value.length < LONG_LIST) {
    say("");
    check();
    announce();
    goToResults();
    return;
  }
  // A very long list takes a moment. Let the browser draw the message first.
  say("Checking…");
  setTimeout(() => {
    check();
    say("");
    announce();
    goToResults();
  }, 50);
}

// Screen readers read this aloud. It is not visible.
function announce() {
  byId("announcement").textContent = byId("totals").textContent;
}

// On a phone the results are below the box, so we move there.
function goToResults() {
  if (byId("results").hidden) return;
  const oneColumn = byId("results").offsetTop > box.offsetTop + box.offsetHeight;
  if (!oneColumn) return;
  byId("totals").focus({ preventScroll: true }); // this also closes the phone's keyboard

  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const move = () => byId("totals").scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  move();
  // The closing keyboard can stop the movement halfway. So we move once more
  // when it is closed, unless the user has already touched the page.
  const again = setTimeout(move, 500);
  document.addEventListener("pointerdown", () => clearTimeout(again), { once: true });
}

// ---------- Fixing ----------

// Puts the corrected numbers into the text. We work from the end to the start,
// so the places of the other numbers do not move.
function applyFixes(list) {
  let text = checkedText;
  for (const r of [...list].reverse()) {
    text = text.slice(0, r.start) + r.fix.replaceWith + text.slice(r.end);
  }
  changeText(text);
}

// Changes the text in the box and remembers the old text for "Undo".
function changeText(text) {
  undoSteps.push(box.value);
  box.value = text;
  afterChange();
}

function afterChange() {
  if (box.value.trim() === "") showFirstVisit();
  else check();
  showBoxButtons();
}

function fixOne(result) {
  const place = results.filter((r) => matches(r, filter)).indexOf(result);
  applyFixes([result]);
  say(`1 number on line ${count(result.line)} is fixed.`);
  // The button is gone now, so move the keyboard focus to the same place in the list.
  const next = byId("list").children[place] || byId("totals");
  next.focus({ preventScroll: true });
}

function fixAll() {
  const list = results.filter((r) => r.fix);
  applyFixes(list);
  say(list.length === 1 ? "1 number is fixed." : `${count(list.length)} numbers are fixed.`);
  byId("totals").focus({ preventScroll: true });
}

function undo() {
  box.value = undoSteps.pop();
  afterChange();
  say("Your list is back as it was.");
  (undoSteps.length > 0 ? byId("undo") : box).focus({ preventScroll: true });
}

// ---------- Messages and buttons beside the box ----------

function say(text) {
  byId("message-text").textContent = text;
  byId("undo").hidden = undoSteps.length === 0;
  byId("message").classList.toggle("can-undo", undoSteps.length > 0);
}

function showBoxButtons() {
  const empty = box.value === "";
  byId("example").hidden = !empty;
  byId("clear").hidden = empty;
}

function showFirstVisit() {
  results = [];
  checkedText = "";
  byId("results").hidden = true;
  byId("explain").hidden = false;
}

// ---------- Totals and filters ----------

const FILTERS = [
  { id: "all", name: "All" },
  { id: "valid", name: "Valid" },
  { id: "unusual", name: "Valid but unusual" },
  { id: "wrong", name: "Not valid" },
  { id: "none", name: "No number" },
];
const matches = (result, id) => id === "all" || result.status === id;

function totalsText() {
  const all = results.length;
  const valid = results.filter((r) => r.status === "valid" || r.status === "unusual").length;
  if (results.every((r) => r.status === "none")) return "No CIN or LLPIN found";
  if (all === 1) return valid === 1 ? "This number is valid" : "This number is not valid";
  if (valid === all) return `All ${count(all)} are valid`;
  if (valid === 0) return `None of the ${count(all)} are valid`;
  return `${count(valid)} of ${count(all)} are valid`;
}

function showResults() {
  byId("explain").hidden = true;
  byId("results").hidden = false;
  byId("totals").textContent = totalsText();
  showOutdated(false);

  const used = FILTERS.map((f) => ({ ...f, size: results.filter((r) => matches(r, f.id)).length })).filter((f) => f.size > 0);
  byId("filters").hidden = used.length <= 2; // "All" and one other would show the same list
  byId("filters").replaceChildren(...used.map((f) => {
    const button = make("button", "", `${f.name} ${count(f.size)}`);
    button.type = "button";
    button.setAttribute("aria-pressed", f.id === filter);
    button.addEventListener("click", () => {
      filter = f.id;
      shown = AT_ONCE;
      for (const other of byId("filters").children) other.setAttribute("aria-pressed", other === button);
      showList();
    });
    return button;
  }));

  const fixes = results.filter((r) => r.fix).length;
  byId("fix-all").hidden = fixes < 2;
  byId("fix-all").textContent = `Apply ${count(fixes)} fixes`;
  showList();
}

function showList() {
  const list = results.filter((r) => matches(r, filter));
  byId("list").replaceChildren(...list.slice(0, shown).map(makeResult));
  showMoreButton(list.length);
}

function showMore() {
  const list = results.filter((r) => matches(r, filter));
  const firstNew = shown;
  shown += AT_ONCE;
  byId("list").append(...list.slice(firstNew, shown).map(makeResult));
  showMoreButton(list.length);
  byId("list").children[firstNew].focus({ preventScroll: true });
}

function showMoreButton(all) {
  byId("more").hidden = shown >= all;
  byId("show-more").textContent = `Show ${count(Math.min(AT_ONCE, all - shown))} more`;
  byId("showing").textContent = `Showing ${count(Math.min(shown, all))} of ${count(all)}`;
}

// The list was edited after the check. The results may not fit it any more.
function showOutdated(isOutdated) {
  byId("outdated").hidden = !isOutdated;
  byId("fix-all").disabled = isOutdated;
  for (const button of byId("list").querySelectorAll("button")) button.disabled = isOutdated;
}

// ---------- One result ----------

function make(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

const shorten = (text) => (text.length > LONGEST_TEXT ? text.slice(0, LONGEST_TEXT) + "…" : text);

const VERDICTS = {
  valid: { words: "Valid", icon: "M4 10.5 8.2 14.5 16 6" },
  unusual: { words: "Valid, but unusual", icon: "M10 3 18 17H2Z M10 8v4 M10 14.4v.2" },
  wrong: { words: "Not valid", icon: "M5 5 15 15 M15 5 5 15" },
  none: { words: "No number found", icon: "M5 10h10" },
};

function makeVerdict(status) {
  const { words, icon } = VERDICTS[status];
  const verdict = make("span", "verdict " + status);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 20 20");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", icon);
  svg.append(path);
  verdict.append(svg, words);
  return verdict;
}

// Draws the number. The wrong characters get a bracket, and a small number
// if there are several mistakes.
function makeNumber({ text, cuts, mistakes }) {
  const end = Math.min(text.length, LONGEST_TEXT);
  const marks = mistakes.flatMap((m, i) => m.marks.map(([from, to]) => ({ from, to, name: i + 1 })));

  // Cut the text wherever a part, a mark or the text itself starts or ends.
  const places = new Set([0, end, ...cuts, ...marks.flatMap((m) => [m.from, m.to])]);
  const edges = [...places].filter((place) => place <= end).sort((a, b) => a - b);

  const number = make("span", "number");
  number.translate = false;
  let piece = null;
  edges.forEach((from, i) => {
    if (!piece || cuts.includes(from)) {
      piece = make("span", "piece");
      number.append(piece);
    }
    const missing = marks.filter((m) => m.from === from && m.to === from);
    if (missing.length > 0) piece.append(makeBracket("\u00A0", missing, mistakes)); // an empty space

    const to = edges[i + 1];
    if (to === undefined) return;
    const covering = marks.filter((m) => m.from <= from && m.to >= to && m.to > m.from);
    const part = text.slice(from, to);
    piece.append(covering.length > 0 ? makeBracket(part, covering, mistakes) : part);
  });
  if (text.length > end) number.append("…");
  return number;
}

function makeBracket(text, marks, mistakes) {
  const visible = /^[^\s\p{Cf}]+$/u.test(text);
  const bracket = make("span", visible ? "bad" : "bad gap", text);
  if (mistakes.length > 1) bracket.dataset.mark = [...new Set(marks.map((m) => m.name))].join(", ");
  return bracket;
}

function makeResult(result) {
  const { status, mistakes, warnings, facts, fix, ignored, line, sameAs } = result;
  const item = make("li", "result");
  item.tabIndex = -1;

  const top = make("div", "result-top");
  const side = make("span", "result-side");
  side.append(make("span", "line-name", "Line " + count(line)), makeVerdict(status));
  top.append(status === "none" ? make("span", "other-text", shorten(result.text)) : makeNumber(result), side);
  item.append(top);

  if (status === "none") item.append(make("p", "quiet", "There is no CIN or LLPIN on this line."));

  if (mistakes.length > 0) {
    const list = make("ul", "mistakes");
    mistakes.forEach((m, i) => {
      const row = make("li");
      if (mistakes.length > 1) row.append(make("span", "mark", i + 1));
      row.append(make("span", "", m.text));
      list.append(row);
    });
    item.append(list);
  }
  for (const warning of warnings) item.append(make("p", "note", warning));

  if (fix) {
    const row = make("div", "fix");
    const button = make("button", "button", "Use this");
    button.type = "button";
    button.setAttribute("aria-label", `Use ${shorten(fix.show)} on line ${line}`);
    button.addEventListener("click", () => fixOne(result));
    const suggestion = make("span", "number", shorten(fix.show));
    suggestion.translate = false;
    row.append(make("span", "", "Did you mean"), suggestion, button);
    item.append(row);
  }
  if (facts) item.append(makeFacts(facts));

  if (sameAs) item.append(make("p", "quiet", sameAs === line ? "The same number is already on this line." : `Same as line ${count(sameAs)}.`));
  if (ignored) item.append(make("p", "quiet", "Ignored on this line: " + shorten(ignored)));
  return item;
}

const FACTS = { kind: "Kind", listing: "Listing", state: "State", year: "Year", type: "Type" };
const NO_FACT = [CANNOT_TELL, NOT_KNOWN, NOT_STATED, DOES_NOT_APPLY]; // shown in a softer colour

function makeFacts(facts) {
  const list = make("dl", "facts");
  for (const [id, name] of Object.entries(FACTS)) {
    const group = make("div", id);
    group.append(make("dt", "", name), make("dd", NO_FACT.includes(facts[id]) ? "unknown" : "", facts[id]));
    list.append(group);
  }
  return list;
}

// ---------- What the user does ----------

byId("check").addEventListener("click", startCheck);
byId("undo").addEventListener("click", undo);
byId("fix-all").addEventListener("click", fixAll);
byId("show-more").addEventListener("click", showMore);

byId("example").addEventListener("click", () => {
  box.value = EXAMPLE;
  showBoxButtons();
  startCheck();
});

byId("clear").addEventListener("click", () => {
  changeText("");
  say("The list is cleared.");
  box.focus();
});

// A paste or a drop is checked at once. The text arrives just after the event.
for (const event of ["paste", "drop"]) box.addEventListener(event, () => setTimeout(startCheck, 0));

// Typing is not checked at once, so a half-typed number is not called wrong.
box.addEventListener("input", () => {
  undoSteps = []; // "Undo" would throw away what the user just typed
  say("");
  showBoxButtons();
  if (box.value === "") showFirstVisit();
  else if (!byId("results").hidden) showOutdated(box.value !== checkedText);
});

box.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
    event.preventDefault();
    startCheck();
  }
});

showBoxButtons();
