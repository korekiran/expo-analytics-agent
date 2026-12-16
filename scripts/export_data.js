// Regenerates data/*.csv from the same seeded generator the page uses,
// so the CSVs always match what Expo shows.
const fs = require("fs");
const path = require("path");
const html = fs.readFileSync(path.join(__dirname, "..", "index.html"), "utf8");
const a = html.indexOf("/* ================= Calendar");
const b = html.indexOf("/* ================= Sources & certified metrics");
const D = new Function(html.slice(a, b) + ";return {POS,LAB_ALL,RES,SRV,LOCS,currentLAB};")();
const csv = (rows, cols) => [cols.join(","), ...rows.map(r => cols.map(c => r[c]).join(","))].join("\n") + "\n";
const out = path.join(__dirname, "..", "data");
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, "locations.csv"), csv(D.LOCS.map(l => ({ location_id: l.id, name: l.name, seats: l.seats, open_hours: l.hours })), ["location_id", "name", "seats", "open_hours"]));
fs.writeFileSync(path.join(out, "pos_daily.csv"), csv(D.POS, ["biz_date", "location_id", "daypart", "covers", "net_sales", "checks"]));
fs.writeFileSync(path.join(out, "labor_daily.csv"), csv(D.currentLAB(), ["biz_date", "location_id", "labor_cost", "labor_hours"]));
fs.writeFileSync(path.join(out, "reservations.csv"), csv(D.RES, ["biz_date", "location_id", "booked_covers", "no_shows"]));
fs.writeFileSync(path.join(out, "guest_survey.csv"), csv(D.SRV, ["biz_date", "location_id", "responses", "avg_score"]));
console.log("Wrote data/*.csv");
