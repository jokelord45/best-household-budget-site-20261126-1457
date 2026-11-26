# HomeLedger — Make the best household budget site

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/jokelord45/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/jokelord45/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457)

HomeLedger is a household budget site for one family — the Alvarez household,
two adults and two kids, on $4,820 a month. It runs entirely from static files
in your browser: no build step, no network requests, and your entries are saved
on your own device only.

## What it does

- **Dashboard** — November income vs spending, money left over, savings rate,
  a donut of spending by category, recent transactions, and a budget watch that
  flags categories near their limit.
- **Transactions** — the full ledger with add, edit and delete, filtered by
  month, category or search. Every edit updates the Dashboard, Budgets and
  Reports at once.
- **Budgets** — a monthly limit per category with progress bars and over/under
  status. Change any limit and the bars follow.
- **Goals** — savings goals (emergency fund, family vacation, car down
  payment) with progress, months-to-go, add-funds, and a form to start a new goal.
- **Reports** — a six-month income-vs-spending bar chart, a month picker, a
  spent-vs-budget breakdown per category, and a plain-English read of the month.

All figures are real seed data for November 2026 (and October for comparison);
nothing is a placeholder.

## Run it

```sh
node serve.ts        # serves app/ at http://localhost:8080
```

Open http://localhost:8080 in a desktop browser or on a phone (the layout
reflows down to 390 px). No install step: `app/` is plain HTML, CSS and ES
modules, and the charts are hand-rolled SVG.

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `app/` and `screenshots/` to the output directory and writes
`dossier.json` with the vendored make.fun library (`vendor/makefun-frontend.ts`).

## Layout

- `app/index.html` — page shell, navigation, footer
- `app/style.css` — the whole look: warm paper, pine green, amber
- `app/data.js` — the seed ledger: categories, budgets, transactions, goals
- `app/charts.js` — hand-rolled SVG donut and bar charts
- `app/views.js` — one render function per page
- `app/main.js` — state (localStorage), hash routing, event wiring
- `screenshots/` — real renders of the site in a headless browser
- `shots.json` — which view each screenshot was taken of

MIT licensed. Built as an entry for the make.fun bounty
“Make the best household budget site”.
