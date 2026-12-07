import { expect, test } from "bun:test";
import fc from "fast-check";

import {
  MONTH_COUNT,
  daysInMonth,
  eventStart,
  indexOf,
  monthAt,
  parseYmd,
  toYmd,
  whenText,
  ymd,
} from "./dates";

// Gregorian calendar rules, kept independent from the implementation under test.
const MONTH_LENGTHS = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const isLeapYear = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
const expectedDays = (year: number, month: number) =>
  month === 1 && isLeapYear(year) ? 29 : MONTH_LENGTHS[month];

const pad = (n: number) => String(n).padStart(2, "0");

const year = fc.integer({ min: 1900, max: 2100 });
const month = fc.integer({ min: 0, max: 11 });
const validDate = fc.tuple(year, month).chain(([y, m]) =>
  fc.record({
    year: fc.constant(y),
    month: fc.constant(m),
    day: fc.integer({ min: 1, max: expectedDays(y, m) }),
  }),
);
const time = fc
  .tuple(fc.integer({ min: 0, max: 23 }), fc.integer({ min: 0, max: 59 }))
  .map(([h, m]) => `${pad(h)}:${pad(m)}`);

test("daysInMonth follows Gregorian month lengths", () => {
  // Century rules are easy to get wrong, so pin the interesting years too.
  expect(daysInMonth(1900, 1)).toBe(28);
  expect(daysInMonth(2000, 1)).toBe(29);
  expect(daysInMonth(2100, 1)).toBe(28);

  fc.assert(
    fc.property(fc.integer({ min: 100, max: 9999 }), month, (y, m) => {
      expect(daysInMonth(y, m)).toBe(expectedDays(y, m));
    }),
  );
});

test("every valid calendar day round-trips through its local YYYY-MM-DD string", () => {
  fc.assert(
    fc.property(validDate, ({ year: y, month: m, day: d }) => {
      const value = ymd(y, m, d);
      expect(value).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(value.slice(5, 7)).toBe(pad(m + 1));
      expect(value.slice(8)).toBe(pad(d));

      const parsed = parseYmd(value);
      expect(parsed).not.toBeNull();
      expect([parsed!.getFullYear(), parsed!.getMonth(), parsed!.getDate()]).toEqual([y, m, d]);
      expect(toYmd(parsed!)).toBe(value);
    }),
  );
});

test("parseYmd rejects impossible days and months", () => {
  fc.assert(
    fc.property(year, month, fc.integer({ min: 1, max: 32 }), (y, m, d) => {
      if (d <= expectedDays(y, m)) return;
      expect(parseYmd(ymd(y, m, d))).toBeNull();
    }),
  );

  fc.assert(
    fc.property(
      year,
      fc.integer({ min: 12, max: 99 }),
      fc.integer({ min: 1, max: 28 }),
      (y, m, d) => {
        expect(parseYmd(ymd(y, m, d))).toBeNull();
      },
    ),
  );
});

test("YYYY-MM-DD strings sort in calendar order", () => {
  fc.assert(
    fc.property(validDate, validDate, (a, b) => {
      const key = ({ year: y, month: m, day: d }: typeof a) => ymd(y, m, d);
      const toUtc = ({ year: y, month: m, day: d }: typeof a) => Date.UTC(y, m, d);
      const order = (n: number) => (n < 0 ? -1 : n > 0 ? 1 : 0);
      expect(order(key(a) < key(b) ? -1 : key(a) > key(b) ? 1 : 0)).toBe(
        order(toUtc(a) - toUtc(b)),
      );
    }),
  );
});

test("local dates keep their day through DST shifts", () => {
  // Constructing local times in the DST gap moves the clock forward; the date must not move.
  fc.assert(
    fc.property(validDate, ({ year: y, month: m, day: d }) => {
      for (const h of [0, 1, 2, 3, 12, 23]) {
        expect(toYmd(new Date(y, m, d, h, 30))).toBe(ymd(y, m, d));
      }
    }),
  );

  // Scan real local transition days in the process time zone. This is vacuous in UTC,
  // which is why the test suite is also run under DST zones (see dates.timezone.test.ts).
  fc.assert(
    fc.property(
      fc.integer({ min: 2020, max: 2030 }),
      fc.integer({ min: 0, max: 365 }),
      (y, offset) => {
        const day = new Date(y, 0, 1 + offset);
        const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
        if (day.getTimezoneOffset() === next.getTimezoneOffset()) return;

        const key = ymd(day.getFullYear(), day.getMonth(), day.getDate());
        for (let h = 0; h < 24; h++) {
          expect(toYmd(new Date(day.getFullYear(), day.getMonth(), day.getDate(), h, 30))).toBe(
            key,
          );
        }
      },
    ),
    { numRuns: 400 },
  );
});

test("the requested time zone is active", () => {
  const expected = process.env.EXPECT_TZ;
  if (!expected) return;
  expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(expected);

  // Make sure the transition sweep above is not silently vacuous in a DST zone.
  if (expected === "UTC" || expected === "Pacific/Kiritimati") return;
  let transitions = 0;
  for (let y = 2024; y <= 2026; y++) {
    for (let d = 0; d < 366; d++) {
      const day = new Date(y, 0, 1 + d);
      const next = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1);
      if (day.getTimezoneOffset() !== next.getTimezoneOffset()) transitions++;
    }
  }
  expect(transitions).toBeGreaterThanOrEqual(2);
});

test("monthAt and indexOf agree across the whole pager", () => {
  fc.assert(
    fc.property(fc.integer({ min: 0, max: MONTH_COUNT - 1 }), (index) => {
      const { year: y, month: m } = monthAt(index);
      expect(indexOf(new Date(y, m, 15))).toBe(index);
    }),
  );

  expect(monthAt(0)).toEqual({ year: 2000, month: 0 });
  expect(monthAt(MONTH_COUNT - 1)).toEqual({ year: 2099, month: 11 });
});

test("eventStart keeps the note's local date and time", () => {
  fc.assert(
    fc.property(validDate, time, ({ year: y, month: m, day: d }, t) => {
      const event = { date: ymd(y, m, d), time: t };
      const start = eventStart(event)!;
      const [h, min] = t.split(":").map(Number);
      expect(start).not.toBeNull();
      expect(toYmd(start)).toBe(event.date);
      // A time inside a spring-forward gap normalizes the same way as `new Date`.
      expect(start.getTime()).toBe(new Date(y, m, d, h, min).getTime());
    }),
  );

  expect(eventStart({ date: "2026-10-20", time: null })).toBeNull();
  expect(eventStart({ date: "2026-02-30", time: "10:00" })).toBeNull();
});

test("whenText counts calendar days, not elapsed hours", () => {
  fc.assert(
    fc.property(validDate, time, ({ year: y, month: m, day: d }, t) => {
      const event = { date: ymd(y, m, d), time: t };
      const start = eventStart(event)!;
      const clock = `${pad(start.getHours())}:${pad(start.getMinutes())}`;
      const at = (daysBefore: number) =>
        new Date(start.getFullYear(), start.getMonth(), start.getDate() - daysBefore, 12, 0);

      expect(whenText(start, at(0))).toBe(`Oggi alle ${clock}`);
      expect(whenText(start, at(1))).toBe(`Domani alle ${clock}`);
      expect(whenText(start, at(2)).startsWith("Domani")).toBe(false);
      expect(whenText(start, at(2)).endsWith(` alle ${clock}`)).toBe(true);
    }),
  );
});
