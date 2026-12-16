// Runs Expo's golden set in a headless browser under all three data scenarios,
// plus the report grounding check and the tamper test. Uses the offline router,
// so it needs no AI access. Requires: npm install, and Playwright with Chromium.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "index.html"), "utf8")
  .replace("https://cdn.jsdelivr.net/npm/sql.js@1.8.0/dist/sql-asm.js", "../node_modules/sql.js/dist/sql-asm.js");
const page = path.join(__dirname, ".test-page.html");
fs.writeFileSync(page, `<!doctype html><html><head><meta charset="utf-8"></head><body>${html}</body></html>`);

(async () => {
  const browser = await chromium.launch();
  const p = await browser.newPage();
  const errors = [];
  p.on("pageerror", e => errors.push(e.message));
  await p.goto("file://" + page);
  await p.waitForSelector(".stamp.ok", { timeout: 20000 });
  let failed = 0;

  async function golden(label) {
    await p.click("#t-golden");
    await p.click("#rungolden");
    await p.waitForFunction(() => document.querySelector("#goldenout .score"), null, { timeout: 30000 });
    const score = await p.$eval("#goldenout .score .big", e => e.textContent);
    const ok = score === "16/16";
    if (!ok) failed++;
    console.log(`${ok ? "PASS" : "FAIL"}  golden set, ${label}: ${score}`);
  }
  async function scenario(late, dup) {
    await p.click("#t-data");
    await p.setChecked("#sc-late", late);
    await p.setChecked("#sc-dup", dup);
    await p.waitForTimeout(300);
  }

  await golden("default data (late labor feed)");
  await scenario(true, true);  await golden("late feed + duplicate POS load");
  await scenario(false, false); await golden("clean data");
  await scenario(true, false);

  await p.click("#reportbtn");
  await p.waitForSelector("#tamperbtn");
  const passed = await p.$eval("#out .callout", e => e.textContent.startsWith("Grounding check passed"));
  console.log(`${passed ? "PASS" : "FAIL"}  weekly report grounding check`); if (!passed) failed++;
  await p.click("#tamperbtn");
  await p.waitForTimeout(200);
  const blocked = await p.$eval("#out .callout", e => e.textContent.startsWith("Blocked"));
  console.log(`${blocked ? "PASS" : "FAIL"}  tamper test blocks a planted number`); if (!blocked) failed++;

  if (errors.length) { console.log("Page errors:", errors); failed++; }
  await browser.close();
  fs.unlinkSync(page);
  console.log(failed ? `\n${failed} check(s) failed` : "\nAll checks passed");
  process.exit(failed ? 1 : 0);
})();
