import { eventStart, longDate, whenText } from "../../src/lib/dates.ts";
import {
  clockText,
  initialProbeBase,
  localDate,
  type ProbeBase,
  sameYmd,
  wording,
} from "./wordingProbe.ts";

type DateText = "0000-03-01" | "0004-02-29" | "2024-02-29" | "2026-01-01" | "2026-12-31";
type TimeText = "00:00" | "10:30" | "23:59";
type Offset = 0 | 1 | 2 | 400;

const WEEKDAYS_LONG = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
];
const MONTH_NAMES = [
  "gennaio",
  "febbraio",
  "marzo",
  "aprile",
  "maggio",
  "giugno",
  "luglio",
  "agosto",
  "settembre",
  "ottobre",
  "novembre",
  "dicembre",
];

type Probe = ProbeBase & {
  year: number;
  month: number;
  day: number;
  weekday: number;
};

const initialProbe: Probe = {
  ...initialProbeBase,
  year: 0,
  month: 0,
  day: 0,
  weekday: 0,
};

let probe: Probe = initialProbe;

export const probeWording = (date: DateText, time: TimeText, offsetDays: Offset) => {
  const start = eventStart({ date, time })!;
  const firesAt = localDate(
    start.getFullYear(),
    start.getMonth(),
    start.getDate() - offsetDays,
    12,
  );
  const next = localDate(firesAt.getFullYear(), firesAt.getMonth(), firesAt.getDate() + 1, 12);
  probe = {
    started: true,
    sameDay: sameYmd(start, firesAt),
    nextDay: sameYmd(start, next),
    clock: clockText(start),
    year: start.getFullYear(),
    month: start.getMonth(),
    day: start.getDate(),
    weekday: start.getDay(),
    longText: longDate(start),
    text: whenText(start, firesAt),
  };
};

export const wordingMatchesCalendar = () =>
  !probe.started ||
  probe.text ===
    wording(
      probe.sameDay
        ? "Oggi"
        : probe.nextDay
          ? "Domani"
          : `${WEEKDAYS_LONG[probe.weekday]} ${probe.day} ${MONTH_NAMES[probe.month]} ${probe.year}`,
      probe.clock,
    );

export const longDateMatchesCalendar = () =>
  !probe.started ||
  probe.longText ===
    `${WEEKDAYS_LONG[probe.weekday]} ${probe.day} ${MONTH_NAMES[probe.month]} ${probe.year}`;
