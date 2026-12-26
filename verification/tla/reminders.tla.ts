import { eventStart, longDate, whenText } from "../../src/lib/dates.ts";
import {
  clockText,
  initialProbeBase,
  localDate,
  type ProbeBase,
  sameYmd,
  wording,
} from "./wordingProbe.ts";

type DateText =
  | "0000-03-01"
  | "0004-02-29"
  | "2024-02-29"
  | "2026-01-01"
  | "2026-12-31"
  | "2099-12-31";
type TimeText = "00:00" | "00:10" | "00:30" | "09:00" | "10:30" | "23:59";
type Remind = 0 | 15 | 60 | 1440;

let probe: ProbeBase = initialProbeBase;

export const probeReminder = (date: DateText, time: TimeText, remind: Remind) => {
  const start = eventStart({ date, time })!;
  const at = new Date(start.getTime() - remind * 60000);
  const next = localDate(at.getFullYear(), at.getMonth(), at.getDate() + 1);
  probe = {
    started: true,
    sameDay: sameYmd(start, at),
    nextDay: sameYmd(start, next),
    clock: clockText(start),
    longText: longDate(start),
    text: whenText(start, at),
  };
};

export const reminderWordingMatchesFiringDay = () =>
  !probe.started ||
  probe.text ===
    wording(probe.sameDay ? "Oggi" : probe.nextDay ? "Domani" : probe.longText, probe.clock);
