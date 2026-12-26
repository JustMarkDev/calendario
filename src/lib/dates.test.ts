import { expect, test } from "bun:test";

import { daysInMonth, eventStart, indexOf, monthAt, parseYmd, toYmd, whenText, ymd } from "./dates";

test("month helpers", () => {
  expect(daysInMonth(2024, 1)).toBe(29);
  expect(daysInMonth(2026, 1)).toBe(28);
  expect(monthAt(indexOf(new Date(2026, 9, 16)))).toEqual({ year: 2026, month: 9 });
  expect(ymd(2026, 0, 5)).toBe("2026-01-05");
});

test("parseYmd rejects bad input", () => {
  expect(parseYmd("2026-02-30")).toBeNull();
  expect(parseYmd("2026-01-00")).toBeNull();
  expect(parseYmd("nope")).toBeNull();
  expect(parseYmd("2026-10-16")?.getDate()).toBe(16);
});

test("years before 1000 keep four digits and real calendar dates", () => {
  expect(ymd(4, 1, 29)).toBe("0004-02-29");
  expect(ymd(999, 0, 5)).toBe("0999-01-05");

  const parsed = parseYmd("0004-02-29");
  expect(parsed).not.toBeNull();
  expect([parsed!.getFullYear(), parsed!.getMonth(), parsed!.getDate()]).toEqual([4, 1, 29]);
  expect(toYmd(parsed!)).toBe("0004-02-29");
  expect(parseYmd("0000-02-29")?.getDate()).toBe(29);
  expect(parseYmd("0000-02-30")).toBeNull();
  expect(daysInMonth(0, 1)).toBe(29);

  const start = eventStart({ date: "0000-03-01", time: "10:30" })!;
  expect([start.getFullYear(), start.getHours(), start.getMinutes()]).toEqual([0, 10, 30]);
  const reminder = eventStart({ date: "0000-02-29", time: "12:00" })!;
  expect(whenText(start, reminder)).toBe("Domani alle 10:30");
});

test("reminder text", () => {
  const start = eventStart({ date: "2026-10-20", time: "10:30" })!;
  expect(start.getHours()).toBe(10);
  expect(eventStart({ date: "2026-10-20", time: null })).toBeNull();
  expect(whenText(start, new Date(2026, 9, 20, 9, 30))).toBe("Oggi alle 10:30");
  expect(whenText(start, new Date(2026, 9, 19, 10, 30))).toBe("Domani alle 10:30");
  expect(whenText(start, new Date(2026, 9, 13, 10, 30))).toBe("Martedì 20 ottobre 2026 alle 10:30");
});
