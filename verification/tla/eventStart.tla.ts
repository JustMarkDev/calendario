import { eventStart, toYmd } from "../../src/lib/dates.ts";

type DateText =
  | "0000-02-29"
  | "0000-03-01"
  | "2024-02-29"
  | "2026-01-01"
  | "2026-12-31"
  | "2026-02-30"
  | "2026-04-31";
type TimeText = "00:00" | "09:30" | "23:59" | null;

type Probe = {
  date: DateText;
  time: string;
  started: boolean;
  back: string;
  hours: number;
  minutes: number;
};

const knownValidDate = (date: DateText) =>
  date === "0000-02-29" ||
  date === "0000-03-01" ||
  date === "2024-02-29" ||
  date === "2026-01-01" ||
  date === "2026-12-31";

const emptyProbe: Probe = {
  date: "2026-01-01",
  time: "",
  started: false,
  back: "",
  hours: 0,
  minutes: 0,
};

let probe: Probe = emptyProbe;

export const probeEventStart = (date: DateText, time: TimeText) => {
  const start = eventStart({ date, time });
  probe = start
    ? {
        date,
        time: time ?? "",
        started: true,
        back: toYmd(start),
        hours: start.getHours(),
        minutes: start.getMinutes(),
      }
    : { ...emptyProbe, date, time: time ?? "", started: false };
};

export const eventStartNeedsRealDateAndTime = () =>
  probe.started === (probe.time !== "" && knownValidDate(probe.date));

export const eventStartKeepsDateAndClock = () =>
  !probe.started ||
  (probe.back === probe.date &&
    probe.time ===
      `${probe.hours < 10 ? "0" : ""}${probe.hours}:${probe.minutes < 10 ? "0" : ""}${probe.minutes}`);
