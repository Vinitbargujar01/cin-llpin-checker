# CIN and LLPIN checker

**Live page:** https://vinitbargujar01.github.io/cin-llpin-checker/

Paste a list of Indian company numbers (CIN) and LLP numbers (LLPIN), one per line. The page shows what each number means, or exactly what is wrong with it.

This is an independent project made for FileSure. It is not an official FileSure page.

## What it shows

For each number: valid or not, company or LLP, listed or unlisted, state, year of incorporation and company type. Every mistake is marked at the exact place. When there is one clear correction, a button offers it. Nothing is changed until the user presses it.

**Valid means that the number is written correctly.** It does not prove that the company exists. A wrong digit in the industry code or the registration number cannot be found, because the number still looks correct.

## Privacy

The list never leaves the browser. There is no server and no analytics, and the fonts are stored here. A security setting in `index.html` makes the browser block all requests to other places. GitHub can see that someone visited the page, but not what they pasted.

## The files

| File | Job |
|---|---|
| `index.html` | The text and structure of the page |
| `styles.css` | Colours, type, spacing, phone and laptop layout |
| `codes.js` | The lists: states, company types, common wrong codes |
| `rules.js` | Is this number written correctly? |
| `find.js` | Where are the numbers in a messy paste? |
| `page.js` | Connects the page to the rules |
| `tests.html`, `tests.js` | The tests |
| `prototype/` | The first design, with made-up results |
| `PLAN.md` | The rules with their sources and doubts, and the design decisions |

There is no framework and no build step.

## Where the rules come from

I found no official public list of all CIN codes, and the guides disagree with each other. So the rules were compared with several guides and then tested on the company numbers in FileSure's public sitemap (December 2026): 2,238,387 CINs and 556,609 LLPINs. All of them are accepted. Five real numbers break the normal rules, and `codes.js` lists them one by one.

This also showed codes that some guides miss, such as `PLN` for Nidhi companies and the 2026 office codes `DC`, `UW`, `MR`, `ME` and `WR`. `PLAN.md` has the details, and says what could not be confirmed.

## Run the tests

Open `tests.html` in a browser. It should say that all tests pass.

If the page opens without its design on a Mac, the browser is not allowed to read that folder. Start a small local server in the project folder, then open http://localhost:8000:

```
python3 -m http.server 8000 --bind 127.0.0.1
```

## Change something

- **Add a state code or a company type:** add one line in `codes.js`.
- **Change a message:** search for its text in `rules.js` or `page.js`.
- **Change a colour:** edit the list at the top of `styles.css`.
- **Add a test:** copy a line in `tests.js`, then change the paste and the expected result.

## Not tested

A real screen reader. The page was tested in Chrome and Safari on a Mac, in Chrome on an Android phone, and in Safari on an iPhone.

## Credits

Built with the help of Claude Code. The fonts are Atkinson Hyperlegible Next and Mono, under the SIL Open Font License (see `fonts/`).
