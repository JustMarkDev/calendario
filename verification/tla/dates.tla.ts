import { daysInMonth, indexOf, monthAt, parseYmd, toYmd, ymd } from "../../src/lib/dates.ts";

type Year = 0 | 4 | 999 | 2000 | 2099 | 2100;
type Month = 0 | 1 | 3 | 12;
type Day = 0 | 1 | 28 | 29 | 30 | 31;
type PagerIndex = 0 | 1 | 11 | 12 | 13 | 1198 | 1199;

type ProbeKind = "init" | "day" | "month";
type Probe = {
  kind: ProbeKind;
  y: number;
  m: number;
  d: number;
  text: string;
  parsed: boolean;
  py: number;
  pm: number;
  pd: number;
  back: string;
  days: number;
  index: number;
  iy: number;
  im: number;
  roundtrip: number;
};

const emptyProbe: Probe = {
  kind: "init",
  y: 0,
  m: 0,
  d: 0,
  text: "",
  parsed: false,
  py: 0,
  pm: 0,
  pd: 0,
  back: "",
  days: 0,
  index: 0,
  iy: 0,
  im: 0,
  roundtrip: 0,
};

let probe: Probe = emptyProbe;

const isLeapYear = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;

const expectedDays = (y: number, m: number) =>
  m === 1 ? (isLeapYear(y) ? 29 : 28) : m === 3 || m === 5 || m === 8 || m === 10 ? 30 : 31;

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);
const pad4 = (n: number) => (n < 10 ? `000${n}` : n < 100 ? `00${n}` : n < 1000 ? `0${n}` : `${n}`);

const expectedYmd = (y: number, m: number, d: number) => `${pad4(y)}-${pad2(m + 1)}-${pad2(d)}`;

export const probeDay = (y: Year, m: Month, d: Day) => {
  const text = ymd(y, m, d);
  const parsed = parseYmd(text);
  probe = {
    ...emptyProbe,
    kind: "day",
    y,
    m,
    d,
    text,
    parsed: parsed !== null,
    py: parsed ? parsed.getFullYear() : -1,
    pm: parsed ? parsed.getMonth() : -1,
    pd: parsed ? parsed.getDate() : -1,
    back: parsed ? toYmd(parsed) : "",
    days: m >= 0 && m <= 11 ? daysInMonth(y, m) : 0,
  };
};

export const probeMonth = (index: PagerIndex) => {
  const at = monthAt(index);
  const date = parseYmd(ymd(at.year, at.month, 15));
  probe = {
    ...emptyProbe,
    kind: "month",
    index,
    iy: at.year,
    im: at.month,
    roundtrip: date ? indexOf(date) : -1,
    back: date ? toYmd(date) : "",
  };
};

export const ymdHasFourDigitYear = () =>
  probe.kind !== "day" || probe.text === expectedYmd(probe.y, probe.m, probe.d);

export const parseAcceptsOnlyRealDays = () =>
  probe.kind !== "day" ||
  probe.parsed ===
    (probe.m >= 0 && probe.m <= 11 && probe.d >= 1 && probe.d <= expectedDays(probe.y, probe.m));

export const parseRoundTrips = () =>
  probe.kind !== "day" ||
  (probe.parsed
    ? probe.py === probe.y &&
      probe.pm === probe.m &&
      probe.pd === probe.d &&
      probe.back === probe.text
    : probe.py === -1 && probe.pm === -1 && probe.pd === -1 && probe.back === "");

export const daysInMonthMatchesCalendar = () =>
  probe.kind !== "day" ||
  probe.m < 0 ||
  probe.m > 11 ||
  probe.days === expectedDays(probe.y, probe.m);

export const monthAtMatchesIndex = () =>
  probe.kind !== "month" ||
  (probe.iy === 2000 + Math.floor(probe.index / 12) && probe.im === probe.index % 12);

export const pagerDateRoundTrips = () =>
  probe.kind !== "month" ||
  (probe.roundtrip === probe.index && probe.back === expectedYmd(probe.iy, probe.im, 15));
