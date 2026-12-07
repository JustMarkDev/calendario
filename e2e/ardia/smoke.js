/*
 * Ardia smoke test for the Calendario Expo web UI.
 *
 * Runs through `bun run test:e2e` (see e2e/ardia/run.mjs), which starts
 * `bun run web` on http://127.0.0.1:8081, then calls:
 *   ardia browse open http://127.0.0.1:8081
 *   ardia browse script < e2e/ardia/smoke.js
 */
/* global page, log */

const BASE_URL = "http://127.0.0.1:8081";
const MONTHS = [
  "Gennaio",
  "Febbraio",
  "Marzo",
  "Aprile",
  "Maggio",
  "Giugno",
  "Luglio",
  "Agosto",
  "Settembre",
  "Ottobre",
  "Novembre",
  "Dicembre",
];

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};
const excerpt = (text) => text.replace(/\s+/g, " ").trim().slice(0, 300) || "(empty page text)";

await page.goto(BASE_URL);

const now = new Date();
const heading = `${MONTHS[now.getMonth()]} ${now.getFullYear()}`;
await page.wait({ text: heading });

const calendar = await page.text("body");
assert(calendar.includes(heading), `missing month heading "${heading}": ${excerpt(calendar)}`);
for (const weekday of ["Do", "Lu", "Ma", "Me", "Gi", "Ve", "Sa"]) {
  assert(calendar.includes(weekday), `missing weekday label "${weekday}": ${excerpt(calendar)}`);
}
assert(/\b1\b/.test(calendar), `missing day 1 in the month grid: ${excerpt(calendar)}`);
log(`calendar renders ${heading}`);

await page.click('[aria-label="Impostazioni"]');
await page.wait({ text: "Aspetto" });

const settings = await page.text("body");
for (const text of ["Aspetto", "Sistema", "Chiaro", "Scuro"]) {
  assert(settings.includes(text), `settings page is missing "${text}": ${excerpt(settings)}`);
}
log("settings page renders theme controls");

return { heading, calendar: "ok", settings: "ok" };
