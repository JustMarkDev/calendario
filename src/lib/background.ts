import * as BackgroundTask from "expo-background-task";
import * as Notifications from "expo-notifications";
import { type Href, router } from "expo-router";
import { addDatabaseChangeListener, type SQLiteDatabase, useSQLiteContext } from "expo-sqlite";
import * as TaskManager from "expo-task-manager";
import { useEffect } from "react";
import { AppState, Platform } from "react-native";

import { updateAgendaWidget } from "@/widget/agenda";

import { openDb } from "./db";
import { scheduleReminders } from "./reminders";
import { sync } from "./sync";

const TASK = "calendario-sync";

async function refresh(db: SQLiteDatabase) {
  await scheduleReminders(db);
  if (Platform.OS === "android") await updateAgendaWidget(db);
}

TaskManager.defineTask(TASK, async () => {
  try {
    const db = await openDb();
    await sync(db);
    await refresh(db);
    return BackgroundTask.BackgroundTaskResult.Success;
  } catch {
    return BackgroundTask.BackgroundTaskResult.Failed;
  }
});

const quietly = (p: Promise<unknown>) => p.catch((e) => console.warn(e));

export function useBackgroundWork() {
  const db = useSQLiteContext();
  const response = Notifications.useLastNotificationResponse();

  useEffect(() => {
    void quietly(BackgroundTask.registerTaskAsync(TASK, { minimumInterval: 60 }));
    void quietly(sync(db));
    void quietly(refresh(db));
    const appState = AppState.addEventListener(
      "change",
      (state) => state === "active" && quietly(sync(db)),
    );
    let timer: ReturnType<typeof setTimeout> | undefined;
    const change = addDatabaseChangeListener(() => {
      clearTimeout(timer);
      timer = setTimeout(() => quietly(refresh(db)), 500);
    });
    return () => {
      appState.remove();
      change.remove();
      clearTimeout(timer);
    };
  }, [db]);

  useEffect(() => {
    const url = response?.notification.request.content.data?.url;
    if (typeof url !== "string") return;
    router.push(url as Href);
    void quietly(Notifications.clearLastNotificationResponseAsync());
  }, [response]);
}
