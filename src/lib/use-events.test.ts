import { afterEach, beforeEach, expect, jest, mock, test } from "bun:test";

type Change = { tableName: string };

const listeners = new Set<(change: Change) => void>();
const cleanups: (() => void)[] = [];
const getAllAsync = mock(async (_sql: string, _params: string[]) => []);
const db = { getAllAsync };

void mock.module("expo-sqlite", () => ({
  openDatabaseAsync: async () => db,
  useSQLiteContext: () => db,
  addDatabaseChangeListener: (listener: (change: Change) => void) => {
    listeners.add(listener);
    return { remove: () => listeners.delete(listener) };
  },
}));
void mock.module("react", () => ({
  useState: (initial: unknown) => [initial, () => {}],
  useEffect: (effect: () => () => void) => {
    cleanups.push(effect());
  },
}));

const { useEvents } = await import("./use-events");

const change = (tableName: string) => listeners.forEach((listener) => listener({ tableName }));
const loaded = () => getAllAsync.mock.calls.map(([, params]) => params[0]);

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  cleanups.splice(0).forEach((cleanup) => cleanup());
  getAllAsync.mockClear();
  jest.useRealTimers();
});

test("the first load is immediate", () => {
  useEvents("2030-01");
  expect(loaded()).toEqual(["2030-01%"]);
  jest.advanceTimersByTime(1000);
  expect(loaded()).toHaveLength(1);
});

test("100 quick changes trigger one reload per mounted hook", () => {
  const months = ["2030-01", "2030-02", "2030-03"];
  months.forEach((month) => useEvents(month));
  getAllAsync.mockClear();
  for (let i = 0; i < 100; i++) {
    change("events");
    jest.advanceTimersByTime(10);
  }
  jest.advanceTimersByTime(39);
  expect(loaded()).toEqual([]);
  jest.advanceTimersByTime(1);
  expect(loaded()).toEqual(months.map((month) => `${month}%`));
  jest.advanceTimersByTime(1000);
  expect(loaded()).toHaveLength(3);
});

test("a meta-only change triggers one reload", () => {
  useEvents("2030-01");
  getAllAsync.mockClear();
  change("meta");
  jest.advanceTimersByTime(50);
  expect(loaded()).toEqual(["2030-01%"]);
});

test("unmounting with a pending timer causes no reload", () => {
  useEvents("2030-01");
  getAllAsync.mockClear();
  change("events");
  cleanups.splice(0).forEach((cleanup) => cleanup());
  jest.advanceTimersByTime(1000);
  expect(loaded()).toEqual([]);
  expect(listeners.size).toBe(0);
});
