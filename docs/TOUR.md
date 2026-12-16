# A three-minute tour

1. **Ask a multi-step question in Agent mode:** "Which location had the biggest week-over-week drop in covers last week, and how did its labor % move?" Open the agent trace to see each tool call and its SQL. Green highlights mean each number matches a certified result.
2. **Ask "Labor % at Halyard yesterday."** The answer is **Held**: Halyard's labor feed for Oct 25 hasn't loaded, so showing a number would understate it.
3. **Ask "Why did sales drop on Tuesday?"** Expo refuses. It reports certified numbers; it doesn't invent causes.
4. **Ask for data it doesn't have,** such as the last 12 weeks. Expo says the data window is Aug 31 – Oct 25 instead of guessing.
5. **Open Data & checks and turn on the duplicate POS load.** The tie-out shows the warehouse total at double the source, and affected answers are held.
6. **Draft last week's report, then press the tamper test.** One number is changed by 7%, and the report is blocked.
7. **Run the golden set.** 16/16, with expectations that follow the data scenario.
