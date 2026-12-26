import { useEffect, useState } from "react";
import { AppState } from "react-native";

import { toYmd } from "./dates";

const untilMidnight = () => {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime() - now.getTime();
};

export function useToday() {
  const [today, setToday] = useState(() => toYmd(new Date()));

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const refresh = () => {
      setToday(toYmd(new Date()));
      clearTimeout(timer);
      timer = setTimeout(refresh, untilMidnight());
    };
    timer = setTimeout(refresh, untilMidnight());
    const sub = AppState.addEventListener("change", (state) => state === "active" && refresh());
    return () => {
      clearTimeout(timer);
      sub.remove();
    };
  }, []);

  return today;
}
