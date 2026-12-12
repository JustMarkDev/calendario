import { assert, choice, host, test, type Choice } from "@anomaly/tear/mbt";

import { eventStart, longDate, parseYmd, toYmd, whenText } from "./dates";

type CalEvent = { date: string; time: string | null; remind: number | null };

const pad = (n: number) => String(n).padStart(2, "0");

type View = {
  event: CalEvent;
  start: Date | null;
  firesAt: Date | null;
};

function build(event: CalEvent): View {
  const start = eventStart(event);
  const firesAt =
    start && event.remind !== null ? new Date(start.getTime() - event.remind * 60000) : null;
  return { event, start, firesAt };
}

type Act =
  | { op: "remind"; minutes: number | null }
  | { op: "shift"; days: number }
  | { op: "time"; value: string | null };

type Snap = {
  date: string;
  time: string | null;
  remind: number | null;
  startMinutes: number | null;
  gapDays: number | null;
  longLabel: string | null;
  text: string | null;
};

const timeline = host<View, Act, null, Snap>({
  open: () => build({ date: "2026-10-20", time: "10:30", remind: 1440 }),
  act: (view, action) => {
    if (action.op === "remind") view.event.remind = action.minutes;
    if (action.op === "time") view.event.time = action.value;
    if (action.op === "shift") {
      const day = parseYmd(view.event.date)!;
      day.setDate(day.getDate() + action.days);
      view.event.date = toYmd(day);
    }
    const next = build(view.event);
    view.start = next.start;
    view.firesAt = next.firesAt;
    return null;
  },
  observe: (view) => ({
    date: view.event.date,
    time: view.event.time,
    remind: view.event.remind,
    startMinutes: view.start ? view.start.getHours() * 60 + view.start.getMinutes() : null,
    gapDays:
      view.start && view.firesAt
        ? Math.round(
            (Date.UTC(view.start.getFullYear(), view.start.getMonth(), view.start.getDate()) -
              Date.UTC(
                view.firesAt.getFullYear(),
                view.firesAt.getMonth(),
                view.firesAt.getDate(),
              )) /
              86400000,
          )
        : null,
    longLabel: view.start ? longDate(view.start) : null,
    text: view.start && view.firesAt ? whenText(view.start, view.firesAt) : null,
  }),
});

export default test<Act, undefined, { timeline: typeof timeline }>({
  id: "reminder-timeline",
  maxSteps: 10,
  hosts: { timeline },
  choices(): Choice<Act>[] {
    return [
      choice<Act>({ op: "shift", days: 1 }),
      choice<Act>({ op: "shift", days: -1 }),
      choice<Act>({ op: "time", value: "18:05" }),
      choice<Act>({ op: "time", value: "00:00" }),
      choice<Act>({ op: "remind", minutes: 0 }, 2),
      choice<Act>({ op: "remind", minutes: 60 }, 2),
      choice<Act>({ op: "remind", minutes: 1440 }, 2),
      choice<Act>({ op: "remind", minutes: null }),
    ];
  },
  act(w, action) {
    w.hosts.timeline.send(action);
  },
  check(w) {
    const snap = w.snapshots.timeline;
    assert(parseYmd(snap.date), "date-valid");
    if (snap.time === null) {
      assert(snap.startMinutes === null, "no-start-without-time");
      assert(snap.text === null, "no-text-without-time");
      return;
    }
    const [hours, minutes] = snap.time.split(":").map(Number);
    assert(snap.startMinutes === hours * 60 + minutes, "start-clock");
    if (snap.remind === null) {
      assert(snap.text === null, "no-text-without-remind");
      return;
    }
    const text = snap.text!;
    assert(text.endsWith(` alle ${pad(hours)}:${pad(minutes)}`), "text-clock");
    const gap = snap.gapDays!;
    assert(gap >= 0, "fire-not-after-start");
    const label = gap === 0 ? "Oggi" : gap === 1 ? "Domani" : snap.longLabel!;
    assert(text.startsWith(`${label} alle `), "text-day-label");
  },
});
