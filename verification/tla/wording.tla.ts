import { eventStart, longDate, whenText } from "../../src/lib/dates.ts";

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

type Probe = {
  started: boolean;
  sameDay: boolean;
  nextDay: boolean;
  clock: string;
  year: number;
  month: number;
  day: number;
  weekday: number;
  longText: string;
  text: string;
};

const initialProbe: Probe = {
  started: false,
  sameDay: false,
  nextDay: false,
  clock: "",
  year: 0,
  month: 0,
  day: 0,
  weekday: 0,
  longText: "",
  text: "",
};

let probe: Probe = initialProbe;

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const localDate = (year: number, month: number, day: number, hours: number) => {
  const date = new Date(0);
  date.setFullYear(year, month, day);
  date.setHours(hours, 0, 0, 0);
  return date;
};

export const probeWording = (date: DateText, time: TimeText, offsetDays: Offset) => {
  const start = eventStart({ date, time })!;
  const firesAt = localDate(
    start.getFullYear(),
    start.getMonth(),
    start.getDate() - offsetDays,
    12,
  );
  const next = localDate(firesAt.getFullYear(), firesAt.getMonth(), firesAt.getDate() + 1, 12);
  const sameDay =
    start.getFullYear() === firesAt.getFullYear() &&
    start.getMonth() === firesAt.getMonth() &&
    start.getDate() === firesAt.getDate();
  const nextDay =
    start.getFullYear() === next.getFullYear() &&
    start.getMonth() === next.getMonth() &&
    start.getDate() === next.getDate();
  probe = {
    started: true,
    sameDay,
    nextDay,
    clock: `${pad2(start.getHours())}:${pad2(start.getMinutes())}`,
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
    `${probe.sameDay ? "Oggi" : probe.nextDay ? "Domani" : `${WEEKDAYS_LONG[probe.weekday]} ${probe.day} ${MONTH_NAMES[probe.month]} ${probe.year}`} alle ${probe.clock}`;

export const longDateMatchesCalendar = () =>
  !probe.started ||
  probe.longText ===
    `${WEEKDAYS_LONG[probe.weekday]} ${probe.day} ${MONTH_NAMES[probe.month]} ${probe.year}`;
