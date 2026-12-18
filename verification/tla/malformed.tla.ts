import { parseYmd } from "../../src/lib/dates.ts";

type BadFormat =
  | ""
  | "2026-1-05"
  | "2026-01-5"
  | "2026-01-05 "
  | "2026/01/05"
  | "20260105"
  | "2026-01-05T00:00"
  | "abcd-ef-gh"
  | "99999-01-05"
  | "-2026-01-05"
  | "2026-01-005"
  | "2026-01-05\n";

type Probe = { text: string; parsed: boolean };
let probe: Probe = { text: "", parsed: false };

export const probeFormat = (value: BadFormat) => {
  probe = { text: value, parsed: parseYmd(value) !== null };
};

export const malformedDatesAreRejected = () => !probe.parsed;
