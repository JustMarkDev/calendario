# TLA-ts models

Models the pure helpers in `src/lib/dates.ts` and `src/lib/colors.ts` with [tla-ts](https://tla-ts.com) 0.0.22. Each model imports the production functions directly and stores only the fields its invariants need.

Run all models:

```sh
bun run formal
```

The script sets `TZ=UTC` because tla-ts 0.0.22 models local `Date` operations as UTC and rejects calls when the host time zone is not UTC. `TZ=UTC cmd` works through Bun's script shell on Windows and POSIX.

## Models and bounds

- `dates.tla.ts`: `ymd`, `parseYmd`, `toYmd`, `daysInMonth`, `monthAt`, `indexOf`.
  - Years `0 | 4 | 999 | 2000 | 2099 | 2100`, months `0 | 1 | 3 | 12` (0-based, 12 is out of range), days `0 | 1 | 28 | 29 | 30 | 31`, pager indexes `0 | 1 | 11 | 12 | 13 | 1198 | 1199`.
  - Invariants: `YYYY-MM-DD` format, accepted days match the Gregorian calendar, parsed fields and `toYmd` round-trip, `daysInMonth` matches Gregorian month lengths, and pager months map to 2000–2099 and round-trip through `indexOf`.
- `malformed.tla.ts`: `parseYmd` with 12 strings that do not match `YYYY-MM-DD`; all must return `null`.
- `eventStart.tla.ts`: `eventStart` over seven date strings (including `0000-02-29`, `0000-03-01` and impossible dates) and times `00:00 | 09:30 | 23:59 | null`; checks null on invalid dates or missing time and checks the date/clock round-trip.
- `reminders.tla.ts`: `eventStart`, `longDate`, `whenText` for six dates, six times and reminder offsets `0 | 15 | 60 | 1440` minutes; checks the wording against the calendar relation between the event day and the firing day.
- `wording.tla.ts`: `eventStart`, `longDate`, `whenText` with firing times 0, 1, 2 and 400 calendar days before the event, including leap days and years 0 and 4; checks `Oggi`, `Domani`, full long-date wording, and the Italian weekday/month tables.
- `colors.tla.ts`: `eventColorsFor` over ten palette accents; checks the exact retained option list, including the grey/neutral case that hides nothing and hue-neighbour cases that hide one colour.

## Result

`bun run formal` passes all six models with no violations: colors 10, dates 152, eventStart 29, malformed 12, reminders 73, wording 46 distinct states (322 total; 37,286 generated states; depth 2). Reminders and wording merge different inputs that produce the same probe state, so their distinct-state count is smaller than their input combinations.

The models found the four-digit-year bugs fixed in `src/lib/dates.ts` and covered by `src/lib/dates.test.ts`, which also pins day 0 as rejected: `ymd` did not pad years to four digits, `parseYmd` and `daysInMonth` mapped years 0–99 through 1900–1999, and `whenText`'s day numbering did the same for year 0. Pager indexes are bounded to the app's 2000–2099 domain.
