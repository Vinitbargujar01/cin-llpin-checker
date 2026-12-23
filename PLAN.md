# Plan: CIN and LLPIN checker for FileSure

## Context

You need a public page where a CA, lawyer or business owner pastes a list of CINs and LLPINs and learns what each number means, or exactly what is wrong with it. FileSure will test it with tricky numbers. Later you must change it live on a call and explain the code simply. So the order of importance is: correct answers, clear design, simple code.

The project folder is empty, so everything is new. Nothing has been built or published.

**Your decisions from today**

| Question | Decision |
|---|---|
| Small letters, missing LLPIN hyphen, spaces inside a number | Not valid, with a one-click fix |
| Unusual pairs, such as listed + private | Valid, with a clear warning |
| LLPIN that does not start with A (`ZZZ-1234`, or an invoice number like `INV-2024`) | Not valid, with the reason |
| FileSure look | You send screenshots before the prototype |
| FileSure name | Small footer line, no logo |

---

## 1. The rules

### Where the evidence comes from

No official MCA page that I found publishes the full CIN code list. One guide (Ofin) also says that MCA has never published one. The guides disagree with each other, so I tested them against real numbers.

FileSure publishes a public list of its company pages (its [sitemap](https://www.filesure.in/sitemap.xml)), and each address contains the company's number. I read all 56 company files: **2,238,387 CINs, 556,610 LLPINs and 3,308 foreign company numbers**. I did not open the director files. This list is large but not complete, so "not in the list" does not prove that a code is wrong.

**I ran the rules below against this whole list on 23 December 2026.** They accept every number except the five odd records named below and one FileSure test page (`SIE-0001`).

### CIN: 21 characters, no spaces

Example: `L 17110 MH 1973 PLC 019786`

| Characters | Part | Rule on the page | Confidence |
|---|---|---|---|
| 1 | Listing | `L` listed, `U` unlisted | Confirmed |
| 2–6 | Industry | 5 digits. We do not judge the code itself: 279 real CINs have `00000` | Confirmed |
| 7–8 | State | One of the 47 codes below | Confirmed by data |
| 9–12 | Year | From 1850 to this year | Upper limit confirmed. Lower limit is my choice: the oldest real one is 1863 |
| 13–15 | Type | One of the 13 codes below | Confirmed by data |
| 16–21 | Registration number | 6 digits, not `000000` | Confirmed, with one odd record (see below) |

A CIN has no check digit that any source mentions. So a wrong digit in the registration number cannot be found. The page must not suggest that it can.

### State codes (47)

Most codes have hundreds or thousands of real numbers. Sikkim (SK) has only 3 in the list, but the guides also name it.

- **Usual codes:** AN, AP, AR, AS, BR, CH, CT, DL, GA, GJ, HP, HR, JH, JK, KA, KL, MH, ML, MN, MP, MZ, NL, PB, PY, RJ, SK, TN, TR, UP, WB
- **Old and new code, both correct:** OR/OD (Odisha), TG/TS (Telangana), UR/UT (Uttarakhand). The data shows the switch in 2023.
- **Extra codes for a second office in the same state:** PN (Pune, Maharashtra), TZ (Coimbatore, Tamil Nadu)
- **Small territories:** LD (Lakshadweep), LH (Ladakh), DN and DD (now one territory: Dadra and Nagar Haveli and Daman and Diu)
- **New in 2026:**

| Code | Means | 2026 numbers found |
|---|---|---|
| DC | Delhi (Delhi-II office) | 8,740 |
| UW | Uttar Pradesh (UP-II, Noida) | 13,067 |
| MR | Maharashtra (Mumbai-II, Navi Mumbai) | 10,478 |
| ME | Maharashtra (Nagpur) | 4,700 |
| WR | West Bengal (Kolkata-II) | 6,672 |

The government created these offices in [notification S.O. 4850(E)](https://ibclaw.in/establishment-of-rocs-under-companies-act-2013-mca-notification-no-so-4850e-dated-23-10-2025/). The start date moved from 1 January to 16 February 2026, [according to this law firm](https://www.sbrcllp.com/re-organisation-of-roc-jurisdictions-and-shifting-of-registered-office/). The notification does not mention CIN codes. The link between code and office comes from [Falcon eBiz](https://www.falconebiz.com/blogs/cin-number-meaning-format-and-state-codes-explained.html) and fits the data.

### Company types (13)

| Code | Shown as | Confidence |
|---|---|---|
| PTC | Private | Confirmed |
| PLC | Public | Confirmed |
| OPC | One-person company | Confirmed |
| GOI | Government (central) | Confirmed |
| SGC | Government (state) | Confirmed |
| NPL | Not-for-profit (Section 8) | Confirmed |
| FTC | Private, subsidiary of a foreign company | Confirmed |
| FLC | Public, subsidiary of a foreign company | Likely. See disagreements |
| PLN | Public, Nidhi (members' savings company) | Confirmed by data: 8,254 of 8,269 have "Nidhi" in the name. **No guide I read lists it** |
| ULL / ULT | Public / private with unlimited liability | Likely |
| GAP / GAT | Public / private, limited by guarantee or an association | Likely. Guides use different words |

GOI, SGC and NPL do not say whether the company is public or private. The page shows only what the code says and does not guess.

### LLPIN: 3 letters, a hyphen, 4 digits

- All 556,609 real ones fit this shape. (The list also has one FileSure test page, `SIE-0001`.)
- `0000` never appears in 63 series, so it is wrong.
- Every real one starts with A, so any other first letter is **not valid**. The reason is shown. This stops `INV-2024` from being called an LLPIN.
- For such a number, the facts say "Can't tell", because it may not be an LLP at all. (Added after the iPhone test.)
- The series runs from AAA to ADF so far, with a gap from ABE to ABY. Numbers starting with A in the gap, or after ADF, are **valid**. ABE to ABY gets a warning. After ADF there is no warning, because new series open every few weeks.
- An LLPIN holds **no state and no year**. The page says "Not part of an LLPIN". Listing says "Does not apply to LLPs".

### Where sources disagree

| Topic | Disagreement | What I use |
|---|---|---|
| FLC | [InstaFinancials](https://blog.instafinancials.com/2018/07/06/all-about-cin-and-its-structure/) and [Ofin](https://ofinlegal.com/tools-calculators/cin-llpin-lookup/) say "financial lease company". Falcon says foreign subsidiary | Foreign subsidiary: real FLC companies include BASF India, Jaguar Land Rover India and Huhtamaki India |
| OD, TS, UT | Ofin lists only OR, TG, UR | Both old and new. All are in real use |
| 2026 codes, LH, PN, TZ | Missing from Ofin | Accept. Thousands of real numbers (71 for LH) |
| ULT | Some guides say "trust" | Private, unlimited: the real names are private companies |
| LLPIN length | [One guide](https://razorpay.com/rize/blogs/what-is-llpin-meaning-importance) and others say 7 characters, one says 10 | 7 letters and digits plus a hyphen |

### Real numbers that break the rules

Five real records look wrong but exist: `U63010RH2012PLC040995`, `U01407LA1997PTC011730`, `U45201GJ1994NIL023650`, `U25209GJ1993NIL019235`, `U99999MH1976PLC000000`. If I accepted RH, LA or NIL for everyone, I would miss real typing mistakes. So the code keeps a short list of these five **exact numbers**: valid, with a warning, and the odd part says "Not known".

### Rules we must not add

The data shows that these "logical" checks would reject real companies:
- "One-person companies start in 2013": some have earlier years, because older companies converted.
- "2026 codes need the year 2026": older companies carry them too (UW goes back to 1963).
- "TS starts in 2014": it goes back to 1950.
- "Private companies cannot have L": 11 do. This gives a warning only.

### What I could not verify

- An official MCA list of codes, or the text of the second notification, S.O. 6112(E)
- The format of the foreign LLP number (FLLPIN). I found no example, so the page will not claim to know it.
- Whether new Ladakh companies still get LH. The newest one I found is from 2023.
- Whether the state is where the company is **today**. The page says "State in the number".

---

## 2. Tricky inputs and exact expected results

"Fix" means a button the user can press. Nothing changes by itself.

| # | Input | Expected result |
|---|---|---|
| 1 | `L17110MH1973PLC019786` | Valid. Company, listed, Maharashtra, 1973, public |
| 2 | `AAA-1234` | Valid. LLP. State and year: not part of an LLPIN |
| 3 | `U62099MR2026PTC483635` | Valid. Unlisted, Maharashtra (Navi Mumbai office), 2026, private |
| 4 | `U35201DC2026PTC476435` | Valid. Unlisted, Delhi, 2026, private |
| 5 | `U64990UT2023PLN015417` | Valid. Unlisted, Uttarakhand, 2023, public (Nidhi) |
| 6 | `L24231PN1995PTC092371` | Valid + warning: private companies are not normally listed |
| 7 | `U63010RH2012PLC040995` | Valid + warning: on record, but RH is not a known state code. State: not known |
| 8 | `U63010RH2012PLC040996` | Not valid. Characters 7–8: RH is not a state code. No fix |
| 9 | `l17110mh1973plc019786` | Not valid. Letters must be capitals. Fix: number 1 |
| 10 | `L17110 MH 1973 PLC 019786` | Not valid. Spaces inside the number. Fix: number 1 |
| 11 | `L1711OMH1973PLC019786` | Not valid. Character 6 is the letter O, needs a digit. Fix: 0 |
| 12 | `L17110MH1973PLC19786` | Not valid. Registration number has 5 digits, needs 6. No fix, because we cannot know which digit is missing |
| 13 | `L17110MH1973PLC019786123` | Not valid. Registration number has 9 digits, needs 6. No fix |
| 14 | `L17110MH2073PLC019786` | Not valid. Year 2073 is in the future. No fix |
| 15 | `U46630CG2026PTC019969` | Not valid. CG is not used in CINs. Chhattisgarh is CT. Fix: CT |
| 16 | `X17110ZZ1873ABC01978` | Not valid, **4 mistakes shown**: X, ZZ, ABC, and 5 digits at the end. 1873 is fine |
| 17 | `AAA1234` | Not valid. Hyphen missing. Fix: `AAA-1234` |
| 18 | `AAA–1234` (long dash, as Word types it) | Not valid. Wrong kind of dash. Fix: `AAA-1234` |
| 19 | `AAA-123` and `AAA-0000` | Both not valid: 3 digits, needs 4; and 0000 is never used. No fix |
| 20 | `ZZZ-1234` and `INV-2024` | Not valid. LLPINs issued so far all start with A. No fix |
| 21 | `27ABCDE1234F1Z5` and `ABCDE1234F` | Not valid. "This looks like a GSTIN" / "This looks like a PAN" |
| 22 | `F06335` | Not valid here. "This looks like a foreign company number (FCRN)" |
| 23 | `[23/12/26, 10:15 am] Ravi: L17110MH1973PLC019786` | Valid. The page shows the text it ignored |
| 24 | Excel row: `"Reliance"` tab `L17110MH1973PLC019786` tab `Mumbai` | Valid. Ignored text shown |
| 25 | `L17110MH1973PLC019786, L17110MH1973PLC01978` | **Two results** from one line: first valid, second not valid (5 digits) |
| 26 | Two CINs joined with no space | Not valid. "Two numbers are joined together." Fix: put them on two lines |
| 27 | `1.L17110MH1973PLC019786` or `• AAA-1234` | Valid. List marks are ignored |
| 28 | CIN with a Cyrillic `Н` in place of `H` | Not valid. "Looks like H but is from another alphabet." Fix: H |
| 29 | Hidden character at the end / in the middle | End: valid. Middle: not valid, "hidden character here", with a fix |
| 30 | `<script>alert(1)</script>` | Shown as plain text, never run. "No CIN or LLPIN found on this line" |
| 31 | `<td>L17110MH1973PLC019786</td>` | Valid. Ignored text shown |
| 32 | `Reliance Industries Limited` | "No CIN or LLPIN found on this line". It is counted, not dropped |
| 33 | The same number twice | Both checked. The second says "Same as line 1" |
| 34 | Empty box, or only spaces | No error. A short invitation to paste |
| 35 | 10,000 lines | Every line is checked and counted. Totals appear within 1 second on your laptop |
| 36 | `L17110MH19O3PLC019786` | Not valid. Character 11 is the letter O, needs a digit. Fix: 0. This tests the fixed places |
| 37 | `L17110M1973PLC019786` | Not valid. State code has 1 letter, needs 2. No fix |
| 38 | `ABK-1234` | Valid + warning: no LLPIN from ABE to ABY was found |
| 39 | `AAA 1234` | Not valid. Space instead of a hyphen. Fix: `AAA-1234` |
| 40 | `123456789012345678901` | Not valid. It has 21 characters, but does not follow the CIN pattern. Only digits |
| 41 | 200 CINs in small letters | 200 not valid, with one "Fix all 200" button and an Undo |
| 42 | `MH12AB1234` (a car number) or `COVID19` alone | "No CIN or LLPIN found on this line" |

**Added in step 2, text attached to a number.** Something short at the end (`AAA-1234-5678`, `AAA-1234/5`) is not valid. A longer word (`AAA-1234-Mumbai`) is valid with a warning, because it is probably a number and a word.

**Added in step 2, names of laws.** `ACT-2013` is a real LLP, so it is valid. `Companies Act-2013` and `LLP Act 2008` are only text. `COMPANIES ACT-2013` is valid with a warning, because it could be both.

**Added in step 3, never complete a number from the next cell.** `U72900KA2015PTC08123` with `4` in the next Excel cell has 5 digits. The page does not join them, because that would make a different company's number.

**Counting rule, so that nothing is lost.** Every line that is not blank gives at least one result: *valid*, *valid with a warning*, *not valid*, or *no number found*. These four always add up to the total on the screen. Blank lines are not results, but the page says how many it skipped. A test checks this sum for every input.

---

## 3. The design

**Main idea: the number explains itself.** Each number is split into its parts. A wrong part gets an underline bracket and a sentence right below it. This is the one bold element. Everything else stays quiet.

```
L17110 MH 2073 PLC 019786      ✕ Not valid
          └──┘
          Year 2073 is in the future.
```

- **Font:** Atkinson Hyperlegible Next for text and its Mono version for the numbers. It was made so that 0/O and 1/I/l look different, which is exactly our problem. It is free to use (I will check the licence file) and stored in the project.
- **Colours to start with:** white `#FFFFFF`, pale grey `#F4F7F8`, line `#D5DDE0`, dark text `#1C2B33`, one action colour `#0B5563`, one mistake colour `#B3261E`. Valid results stay dark, not green, so only mistakes stand out. I will adjust these to your screenshots.
- **Never colour alone:** every result has an icon and words.
- **Order:** results stay in the order of the list, so they are easy to compare with the user's file.

**Laptop:** paste box on the left, which stays in view. Results on the right.
**Phone:** paste box on top, results below, facts in two columns, buttons easy to press with a thumb.

| Situation | What the user sees |
|---|---|
| First visit | Title, paste box, and one example number already explained. A "Try an example" button |
| Empty | "Paste your numbers, one per line." No red |
| All valid | "12 numbers, all valid", then the facts. Calm |
| Some wrong | "12 numbers: 9 valid, 3 not valid", with buttons to show all, valid or not valid |
| All wrong | The same layout. Each mistake is explained, and there is no wall of red |
| Very long | Totals for everything at once, the first 100 results, then "Show 100 more" |

**When it checks:** at once after a paste. When someone types by hand, it waits for the "Check numbers" button, so that a half-typed number is not called wrong.

**Fixing:** each clear fix has its own button. If there are several, "Fix all 200" applies them together, and "Undo" brings the old list back. A fix changes only the number, not the rest of the line. The corrected list is in the box, ready to copy.

**Added in step 3.** "Try an example" shows only when the box is empty, so it can never replace a real list. With text in the box, "Clear" takes its place, and it can be undone. If the list is edited after a check, the page says that the results are out of date and turns the fix buttons off. On a phone, "Undo" stays at the bottom of the screen.

**Changed in step 4, after my own testing.** The box keeps each line on one row, so the line numbers match what people see. On a phone, the page moves to the results again after the keyboard has closed. After a fix, the result keeps a visible outline for people who use only the keyboard.

**Always visible near the results:** "Valid means the number is written correctly. It does not prove that the company exists." Beside the box: "Your list stays in this browser."

---

## 4. The files

| File | Job |
|---|---|
| `index.html` | The page's text and structure |
| `styles.css` | Colours, type, spacing, phone and laptop layout |
| `codes.js` | Only lists: states, types, the five exceptions. The easiest file to change on the call |
| `rules.js` | Checks one number. Knows nothing about the page |
| `find.js` | Finds the numbers in a messy paste and calls `rules.js`. (Split from `rules.js` in step 2, so each file has one job) |
| `page.js` | Reads the box, calls the rules, shows results |
| `tests.html`, `tests.js` | Runs every input from section 2 in the browser and shows pass or fail |
| `icon.svg` | The small picture in the browser tab |
| `fonts/` | Font files and their licence |
| `README.md`, `PLAN.md` | What it is, how it works, this plan |
| `chats/` | Your AI chats, unedited |
| `private/` | Your FileSure screenshots. Git ignores this folder, so it is never published |

**How checking works, in four steps:**
1. **Split** the paste into lines, and each line into possible numbers and other text.
2. **Find the parts.** A correct CIN has 21 characters, so each part has a fixed place. If some are missing or extra, we try every sensible way to cut the number and keep the one with the fewest mistakes. (Changed in step 2: cutting only where letters change to digits gave a wrong answer for `L1711OMH1973PLC019786`.)
3. **Check each part** and collect every mistake.
4. **Offer a fix** only if there is one clear answer and the fixed number passes every rule.

**What counts as "a possible number"?** Something shaped roughly like a CIN or LLPIN, even with mistakes. All other text on the line is shown under "Ignored", so if we skip something by mistake, the user can see it.

Two safety points: text is always shown as plain text, never as HTML, and a security setting in the page makes the browser block everything that is not our own files, including data requests, forms and outside images. GitHub still sees that someone visited, like any host, but not the list.

---

## 5. Build steps

I stop after each step, report, and wait for your OK.

| Step | "Done" means | How you check it |
|---|---|---|
| **1. Design prototype** (needs your screenshots) | One page with made-up results showing all six situations, on phone and laptop sizes. No real checking yet | Open the file by double-clicking. Make the window narrow. Say what feels wrong |
| **2. Rules with tests** | Every input in section 2 gives the exact result. All 2.8 million real numbers are accepted | Open `tests.html`: every row says pass. Change one expected answer and see it fail |
| **3. The page** | The approved design works with the real rules, by keyboard and on a phone size. 10,000 lines give totals within 1 second. Text contrast is at least 4.5 to 1. Tested in Chrome and Safari | Paste the section 2 inputs yourself. Turn off Wi-Fi: it still works |
| **4. Your own testing** | You tried it on your phone and laptop with your own tricky numbers. Every problem is fixed and has a new test | You keep a short list of what you tried |
| **5. Publishing** | Only after you say yes: public repository, GitHub Pages on, live link tested | Open the link in a private window and on a phone, signed out |

Node.js is not needed. I can run the tests in Chrome on this Mac. The big list of real numbers stays in a temporary folder and is not published. If the Mac clears it, I download it again (about 60 MB).

---

## 6. What you must send

- [ ] **Live link**, opened once while signed out
- [ ] **Public GitHub repository**
- [ ] **All AI chats, unedited.** Read them before publishing: they can contain your email address, your Mac user name and folder names. If something must not be public, ask FileSure how to send the chats privately, because editing them breaks the rule.
- [ ] **Video, 10 minutes or less:**

| Time | Show |
|---|---|
| 0:00–3:00 | The page working: a messy paste, a mistake, a fix, a phone view |
| 3:00–4:30 | One design decision: why valid is not green, or why this font |
| 4:30–7:30 | The code: `codes.js`, then one check in `rules.js`, then a test |
| 7:30–9:00 | One AI mistake and how **you** caught it |

For the AI mistake, keep notes from today on. It must be a real one that you found. A good place to look is where a rule sounds logical but real numbers break it.

**Practice for the live call:** add a state code, change a message, change a colour, add a test.

---

## 7. What to leave out, and why

| Left out | Why |
|---|---|
| Checking if the company exists | Needs a server, and the list would leave the browser |
| Company names, links to FileSure pages | A link would send a private number to a site |
| Industry names | Not requested. The code lists changed over time, so meanings could be wrong |
| File upload, CSV download | Paste works from Excel. Could be a later step |
| Saving the list | Client lists are private, also on a shared computer |
| Dark mode, animations, other languages | Extra testing, no better answers |
| Checking GSTIN, PAN or FCRN fully | We only name them, so that the user understands the mistake |

---

## How we verify the whole thing

1. `tests.html` shows every section 2 input as pass, and the counting rule holds for each one.
2. A private check runs all 2.8 million real numbers through `rules.js`. The only known non-company entry is `SIE-0001`, FileSure's test page.
3. A second check breaks real numbers on purpose (one character removed, swapped or added) and confirms that every wrong length, wrong character type and unknown code is caught. A changed digit in the industry or registration number cannot be caught, and the page never claims it can.
4. Screenshots at phone and laptop width for all six situations.
5. The browser's Network panel shows no request after the page has loaded.

## After you approve

1. I save this as `PLAN.md` in the project.
2. You put the FileSure screenshots in a `private/` folder in the project: home page, one company page, one phone view.
3. I do **only step 1**, the design prototype, and then wait for your OK.
