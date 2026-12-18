import { eventColorsFor } from "../../src/lib/colors.ts";

type Accent =
  | "#8a6a00"
  | "#e8c547"
  | "#3f5f90"
  | "#9c4146"
  | "#777777"
  | "#ffffff"
  | "#000000"
  | "#00ff00"
  | "#ff0000"
  | "#1a7a3c";

type Probe = { accent: Accent; count: number; names: string };

const ALL = "Nessun colore|Rosso|Verde|Blu|Viola";
const WITHOUT_BLUE = "Nessun colore|Rosso|Verde|Viola";
const WITHOUT_GREEN = "Nessun colore|Rosso|Blu|Viola";
const WITHOUT_RED = "Nessun colore|Verde|Blu|Viola";

const expectedNames = (accent: Accent) =>
  accent === "#3f5f90"
    ? WITHOUT_BLUE
    : accent === "#00ff00" || accent === "#1a7a3c"
      ? WITHOUT_GREEN
      : accent === "#9c4146" || accent === "#ff0000"
        ? WITHOUT_RED
        : ALL;

const expectedCount = (accent: Accent) =>
  accent === "#3f5f90" ||
  accent === "#00ff00" ||
  accent === "#1a7a3c" ||
  accent === "#9c4146" ||
  accent === "#ff0000"
    ? 4
    : 5;

let probe: Probe = { accent: "#8a6a00", count: 5, names: ALL };

export const probeAccent = (accent: Accent) => {
  const choices = eventColorsFor(accent);
  probe = {
    accent,
    count: choices.length,
    names: choices.map((choice) => choice.name).join("|"),
  };
};

export const colorsMatchAccent = () =>
  probe.names === expectedNames(probe.accent) && probe.count === expectedCount(probe.accent);
