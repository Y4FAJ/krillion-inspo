# Fathom

[Play Fathom on GitHub Pages](https://y4faj.github.io/krillion-inspo/)

A single-player trivia game about finding a less obvious answer. Pick a category answer before time runs out and see how far your submarine can go. There’s no daily limit, account, server-side code, or API key.

<img src="assets/sub.svg" width="190" alt="Yellow pixel submarine">

## Play

- Press **Start dive**. Each dive has seven questions on different topics.
- Read each prompt for three seconds. Then type an answer and press Enter or the arrow within 25 seconds. A miss leaves the clock running. Submit a suggested correction again to accept it.
- The first accepted answer locks in. Watch the submarine descend as the gems light up at each rarity threshold. Every point adds 10 metres, up to 7,000 metres per dive. A skip or timeout leaves the sub at its current depth.
- Choose **Skip animation** to go straight to the result. The game also respects your device’s reduced-motion preference. Open **See all answers** to compare your answer with the list.
- The pause button and Escape pause both the clock and the submarine. After seven questions, choose **See results** to return to the surface. The chart traces your cumulative depth. Select a row to review a question, copy your score, or dive again.

| Rarity | Points | Descent |
| --- | ---: | ---: |
| Plankton | 10 | 100 m |
| Too Clever | 15 | 150 m |
| Schooler | 30 | 300 m |
| Rare | 60 | 600 m |
| Deep Cut | 85 | 850 m |
| One in a Krillion | 100 | 1,000 m |

Inspired by [Krillion's solo rules](https://krillion.to/en/how-to-play). Fathom is an independent game with its own artwork, question bank and answer rankings. Tiers come from each question's ordered answer list. Some correct answers or aliases may be absent. The game stores recent question IDs, sound preference and completed-dive stats in this browser.

## Run locally

Serve the repository root over HTTP. For example, if Python 3 is installed, run `python -m http.server 8000`, then open [localhost](http://localhost:8000). The site is plain HTML, CSS, SVG and JavaScript modules with no build step. All asset paths are relative for GitHub Pages.

With Node.js 22 or newer, run `node --test` to check answer matching, source lists, scoring and replay. No package installation is needed.

## How the deck works

The game mixes original standalone questions with prompts generated from factual lists. Each dive uses seven different topics and limits spelling filters to two questions. The pool is finite and prompts return over time. Replay is unlimited.

- Add a standalone question in `data/collections.js`, `data/more.js` or `data/extra.js`. Use a unique topic key for a new section. Each line has a question, a pipe, and at least six comma-separated answers from familiar to obscure. Add alternative spellings with `~`.
- The filters and topic lists are in `bank.js`. The six tiers, timer constants, deck mixing, and spelling rules are in `engine.js`.
- The browser state, locally synthesized sounds and interactions are in `app.js`. The animation clock and results chart live in `dive.js`, and `ocean.js` draws the scrolling underwater scenery. The controls and scenes are styled in `style.css`, `play.css` and `dive.css`.

See [data and artwork credits](SOURCES.md).
