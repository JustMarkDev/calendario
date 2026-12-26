export type ProbeBase = {
  started: boolean;
  sameDay: boolean;
  nextDay: boolean;
  clock: string;
  longText: string;
  text: string;
};

export const initialProbeBase: ProbeBase = {
  started: false,
  sameDay: false,
  nextDay: false,
  clock: "",
  longText: "",
  text: "",
};

const pad2 = (n: number) => (n < 10 ? `0${n}` : `${n}`);

export const localDate = (year: number, month: number, day: number, hours = 12) => {
  const date = new Date(0);
  date.setFullYear(year, month, day);
  date.setHours(hours, 0, 0, 0);
  return date;
};

export const sameYmd = (a: Date, b: Date) =>
  a.getFullYear() === b.getFullYear() &&
  a.getMonth() === b.getMonth() &&
  a.getDate() === b.getDate();

export const clockText = (date: Date) => `${pad2(date.getHours())}:${pad2(date.getMinutes())}`;

export const wording = (day: string, clock: string) => `${day} alle ${clock}`;
