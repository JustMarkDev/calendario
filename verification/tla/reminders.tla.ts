import { eventStart, longDate, whenText } from "../../src/lib/dates.ts";

type DateText =
  | "0000-03-01"
  | "0004-02-29"
  | "2024-02-29"
  | "2026-01-01"
  | "2026-12-31"
  | "2099-12-31";
type TimeText = "00:00" | "00:10" | "00:30" | "09:00" | "10:30" | "23:59";
type Remind = 0 | 15 | 60 | 1440;

type Probe = {
  started: boolean;
  sameDay: boolean;
  nextDay: boolean;
  clock: string;
  longText: string;
  text: string;
};

const initialProbe: Probe = {
  started: false,
  sameDay: false,
  nextDay: false,
  clock: "",
  longText: "",
  text: "",
};

let probe: Probe = initialProbe;

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const localDate = (year: number, month: number, day: number) => {
  const date = new Date(0);
  date.setFullYear(year, month, day);
  date.setHours(12, 0, 0, 0);
  return date;
};

export const probeReminder = (date: DateText, time: TimeText, remind: Remind) => {
  const start = eventStart({ date, time })!;
  const at = new Date(start.getTime() - remind * 60000);
  const next = localDate(at.getFullYear(), at.getMonth(), at.getDate() + 1);
  const sameDay =
    start.getFullYear() === at.getFullYear() &&
    start.getMonth() === at.getMonth() &&
    start.getDate() === at.getDate();
  const nextDay =
    start.getFullYear() === next.getFullYear() &&
    start.getMonth() === next.getMonth() &&
    start.getDate() === next.getDate();
  probe = {
    started: true,
    sameDay,
    nextDay,
    clock: `${pad2(start.getHours())}:${pad2(start.getMinutes())}`,
    longText: longDate(start),
    text: whenText(start, at),
  };
};

export const reminderWordingMatchesFiringDay = () =>
  !probe.started ||
  probe.text ===
    `${probe.sameDay ? "Oggi" : probe.nextDay ? "Domani" : probe.longText} alle ${probe.clock}`;
