import { expect, test } from "bun:test";

import { eventColorsFor } from "./colors";

const names = (accent: string) => eventColorsFor(accent).map((c) => c.name);

test("event colors close to the accent are hidden", () => {
  expect(names("#8a6a00")).toEqual(["Nessun colore", "Rosso", "Verde", "Blu", "Viola"]);
  expect(names("#3f5f90")).not.toContain("Blu");
  expect(names("#9c4146")).not.toContain("Rosso");
  expect(names("#777777")).toHaveLength(5);
});
