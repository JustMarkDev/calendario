import * as Notifications from "expo-notifications";
import type { SQLiteDatabase } from "expo-sqlite";

import { eventStart, toYmd, whenText } from "./dates";
import type { CalEvent } from "./db";

const CHANNEL = "promemoria";
const MAX_SCHEDULED = 50;

export const REMIND_OPTIONS = [
  { value: null, label: "Nessun promemoria" },
  { value: 0, label: "All'ora" },
  { value: 15, label: "15 min prima" },
  { value: 60, label: "1 ora prima" },
  { value: 24 * 60, label: "Il giorno prima" },
];

export const remindLabel = (minutes: number) => {
  const option = REMIND_OPTIONS.find((o) => o.value === minutes);
  if (option) return option.label;
  if (minutes % 1440 === 0) return `${minutes / 1440} giorni prima`;
  if (minutes % 60 === 0) return `${minutes / 60} ore prima`;
  return `${minutes} min prima`;
};

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const createChannel = () =>
  Notifications.setNotificationChannelAsync(CHANNEL, {
    name: "Promemoria",
    importance: Notifications.AndroidImportance.HIGH,
  });

export async function askPermission() {
  await createChannel();
  return (await Notifications.requestPermissionsAsync()).granted;
}

export async function scheduleReminders(db: SQLiteDatabase) {
  if (!(await Notifications.getPermissionsAsync()).granted) return;
  await createChannel();
  const rows = await db.getAllAsync<CalEvent>(
    "SELECT id, date, time, title, color, remind FROM events WHERE deleted = 0 AND time IS NOT NULL AND remind IS NOT NULL AND date >= ?",
    [toYmd(new Date())],
  );
  const now = Date.now();
  const upcoming = rows
    .map((e) => {
      const start = eventStart(e)!;
      return { e, start, at: new Date(start.getTime() - e.remind! * 60000) };
    })
    .filter(({ at }) => at.getTime() > now)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, MAX_SCHEDULED);

  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const { e, start, at } of upcoming) {
    await Notifications.scheduleNotificationAsync({
      identifier: e.id,
      content: { title: e.title, body: whenText(start, at), data: { url: `/day/${e.date}` } },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: at,
        channelId: CHANNEL,
      },
    });
  }
}
