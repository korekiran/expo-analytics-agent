# Expo: a trust-first analytics agent for restaurants

**Every answer gets checked before it leaves the pass.**

Expo is a prototype analytics agent that lets restaurant managers ask questions about their numbers in plain English, such as *"How many covers did we do last Friday compared to the Friday before?"*, and get answers they can trust.

In a restaurant kitchen, the expediter ("expo") stands at the pass and checks every plate before it goes out. Expo does the same for data: no number reaches a manager until it has been checked.

> All restaurants, figures and data feeds in this project are generated sample data. None of it is real company data.

## The problem it solves

The risk with an internal analytics agent isn't that it can't answer. The risk is that it answers **confidently and wrong** in front of a general manager, and nobody trusts it again.

So Expo is built on one rule: **the model understands the question, and code produces the numbers.**

- The language model never writes SQL and never produces a number on its own.
- Every number comes from a certified metric with one definition and one piece of SQL.
- If the data behind an answer is late or duplicated, Expo **holds** the answer instead of guessing.
- Every number the model writes in a sentence is checked against real results before it is shown.
- A golden set of questions with known answers measures accuracy before anyone relies on it.

## What it can do

| Feature | What you see |
|---|---|
| **Agent mode** | Claude plans the question, calls certified-metric tools as many times as needed, and writes a short answer. Every tool call is shown with its SQL. |
| **Single-metric mode** | Claude picks one certified metric, location and date range; code runs it. |
| **Offline mode** | Keyword and date rules, no AI at all. Proves the trust layer is code, not the model. |
| **Held answers** | A late labor feed or a duplicate POS load holds the answer and names the exact problem. |
| **Refusals** | Questions about causes, forecasts, staff or items outside the certified set get "Not on the menu." |
| **Grounding check** | Every number in an AI-written answer or report must match a certified result, or it's flagged and held. |
| **Weekly report + tamper test** | Claude drafts a leadership summary from certified facts; a tamper button plants a wrong number to show the check blocking it. |
| **Break the data** | Toggle a late feed or a duplicate load and watch freshness, duplicate and source tie-out checks catch it. |
| **Golden set** | 16 questions scored against values computed a second, independent way. Scores 16/16 under all three data scenarios. |
| **Trend charts and data browser** | 8-week trends with the asked period shaded, and a raw table browser. |

## How it works

```mermaid
flowchart LR
    Q[Manager's question] --> M[Claude: understand and plan]
    M -->|calls tool| G[Guardrails: certified metric,<br/>real location, dates in range]
    G -->|invalid| R[Refuse: not on the menu]
    G --> C[Data checks: complete?<br/>duplicates? ties to source?]
    C -->|fails| H[Hold: name the problem]
    C --> S[Certified SQL runs<br/>against the warehouse]
    S --> A[Claude writes the answer]
    A --> V{Grounding check:<br/>every number matches?}
    V -->|no| H
    V -->|yes| OK[Checked answer with<br/>number, SQL, sources, as-of time]
```

More detail in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md). For a guided walkthrough, see [docs/TOUR.md](docs/TOUR.md).

## Certified metrics

| Metric | Definition | Sources |
|---|---|---|
| Net sales | Net sales across lunch and dinner, after discounts, before tax and tip | POS |
| Covers | Guests served, lunch plus dinner | POS |
| Average check | Net sales divided by covers | POS |
| Labor % | Labor cost as a percent of net sales | POS + Labor |
| Sales per labor hour | Net sales divided by labor hours | POS + Labor |
| RevPASH | Revenue per available seat-hour | POS |
| No-show rate | Reserved covers that didn't arrive, as a percent of booked covers | Reservations |
| Guest score | Response-weighted average survey score, out of 5 | Guest survey |

## Run it

**In a browser:** open `index.html`. Offline mode, the golden set, data checks and the template report work anywhere. Agent mode, single-metric mode and the AI-written report run when the page is opened as a Claude artifact, which supplies Claude through the signed-in user's account, so no API key is stored in the page.

**On GitHub Pages:** Settings → Pages → deploy from the `main` branch. The page opens in Offline mode.

**Tests:**

```bash
npm install
npx playwright install chromium
npm test
```

The test runs the golden set under all three data scenarios, the report grounding check and the tamper test.

## Sample data

Three fictional restaurants (Larkspur Trattoria, Halyard Oyster Bar, Ember Street Grill), Aug 31 – Oct 25, 2026, generated with a fixed seed so every number is reproducible. CSV copies are in [`data/`](data/); regenerate them with `npm run export-data`. Halyard's labor row for Oct 25 is missing on purpose, to show a late feed being caught.

## From prototype to production

| In this prototype | In production |
|---|---|
| SQLite in the browser (sql.js) | Amazon Redshift |
| Generated sample data | POS, reservations, labor and survey APIs loaded by Glue, Lambda and Airflow |
| Claude through the artifact runtime | Claude through the Anthropic API or AWS Bedrock, server-side |
| No credentials | Keys in AWS Secrets Manager or an IAM role; a read-only database role limited to certified tables |
| In-page golden set | Golden set run in CI on every prompt, model or metric change |

## Tech

JavaScript, SQL (SQLite via sql.js), Claude (tool use and structured output), inline SVG charts, Playwright for tests. Built with AI-assisted development.

## Author

Kiran Kore, Data & AI Engineer · [linkedin.com/in/kirankore-data](https://www.linkedin.com/in/kirankore-data)
