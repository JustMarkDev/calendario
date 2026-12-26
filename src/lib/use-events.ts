import { addDatabaseChangeListener, useSQLiteContext } from "expo-sqlite";
import { useEffect, useState } from "react";

import { CalEvent, listEvents } from "./db";

export function useEvents(prefix: string) {
  const db = useSQLiteContext();
  const [events, setEvents] = useState<CalEvent[]>([]);
  useEffect(() => {
    let active = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const load = () => listEvents(db, prefix).then((rows) => active && setEvents(rows));
    void load();
    const sub = addDatabaseChangeListener(() => {
      clearTimeout(timer);
      timer = setTimeout(load, 50);
    });
    return () => {
      active = false;
      clearTimeout(timer);
      sub.remove();
    };
  }, [db, prefix]);
  return events;
}
