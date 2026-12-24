import { requireOptionalNativeModule } from "expo";

const native = requireOptionalNativeModule<{ getColors(): Record<string, `#${string}`> | null }>(
  "MaterialYou",
);

export const getMaterialColors = () => native?.getColors() ?? null;
