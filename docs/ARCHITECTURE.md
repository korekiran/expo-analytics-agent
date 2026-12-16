# Architecture

Expo is a single page. Everything below runs in the browser.

## 1. Sample data

A seeded random generator (`mulberry32`, seed `20261026`) builds eight weeks of data for three restaurants: POS by day and daypart, labor, reservations and guest surveys. The same seed always produces the same numbers, which is what lets the golden set check exact values.

Two data problems can be switched on in **Data & checks**:

- **Late labor feed:** Halyard's labor row for Oct 25 is not loaded (on by default).
- **Duplicate POS load:** Ember Street's Oct 24 POS file is loaded twice.

## 2. Warehouse

The data is loaded into SQLite in the browser (sql.js), in five tables: `locations`, `pos_daily`, `labor_daily`, `reservations`, `guest_survey`. In production this would be Redshift.

## 3. Certified metrics

Each metric has one definition and one SQL template. The SQL aggregates each source to one row per location in a CTE, joins the CTEs on `location_id`, and computes the metric. The SQL shown in an answer is exactly the SQL that ran.

## 4. Routing: three modes

- **Agent:** Claude receives the question, the calendar and the metric catalog, plus two tools:
  - `get_metric(metric, location, start, end, group_by, compare)` returns display-ready values, or `held` / `refused` with a reason.
  - `check_data_freshness()` lists late or duplicated feeds.
  Claude may call tools several times, then writes 2–4 sentences.
- **Single metric:** Claude returns one JSON plan (metric, location, dates, grouping, comparison). Code validates and runs it.
- **Offline:** regular expressions map words and dates to a plan. No AI.

## 5. Guardrails, in order

1. **Plan validation:** the metric must be certified, the location real, the dates valid and inside the data window. Otherwise the answer is refused.
2. **Integrity checks:** for every source table the metric uses, every location-day in range must be present exactly once. Missing or duplicated rows hold the answer and name the problem.
3. **Certified SQL:** the metric's SQL runs; nothing else touches the warehouse.
4. **Grounding check:** every number in the model's text is extracted (dates removed first) and must match, after rounding, a value a tool returned. Small counts up to 10 are allowed. Any unmatched number marks the answer **Held**.

## 6. Weekly report

Code computes every metric for last week and the week before, for the group and each location. Claude writes the summary from those facts only. The grounding check then verifies every number. The tamper test changes one number by 7% to show the report being blocked.

## 7. Golden set

Sixteen questions with expected plans and outcomes. With the default data, that is eleven answers, one hold (the late labor feed) and four refusals. Expected values are computed directly from the source arrays in plain JavaScript, not through the SQL, so the two methods check each other. Expected outcomes adjust to the data scenario. `npm test` runs it under all three scenarios.

## 8. Data checks after each load

- **Freshness:** each location's latest date in each feed.
- **Duplicates:** rows sharing a natural key.
- **Tie-out:** warehouse totals per location-day compared with the source system's control totals.
