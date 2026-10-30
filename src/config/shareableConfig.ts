import { ENGINE_CATALOG } from "../animation/engineCatalog";
import { DEFAULT_PLAYGROUND_CONFIG, FOLDER_DEPLOYMENTS } from "../types";
import type { AnimationEngine, PaletteId, PlaygroundConfig } from "../types";
import { FOLDER_PALETTES } from "./playgroundCatalog";

/** Allowed values for every string setting: URL input is untrusted and feeds the export code. */
const CHOICES: { [Key in keyof PlaygroundConfig]?: readonly PlaygroundConfig[Key][] } = {
  animationEngine: Object.keys(ENGINE_CATALOG) as AnimationEngine[],
  deploymentMode: ["random", ...FOLDER_DEPLOYMENTS],
  orientation: ["horizontal", "vertical"],
  fanDirection: ["symmetrical", "left", "right"],
  clickBehavior: ["pulse", "toggle", "flash"],
  transitionCurve: ["spring", "tween", "bounce", "elastic"],
  folderShape: ["vertical", "square", "horizontal", "windows11"],
  cardStyle: ["classic", "folder"],
  theme: ["dark", "light"],
  tabFill: ["color", "image"],
  tabAlignment: ["left", "right"],
  visualSource: ["image", "tone"],
  paletteId: Object.keys(FOLDER_PALETTES) as PaletteId[],
};

const isFiniteNumber = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value);

function isValidSetting(key: keyof PlaygroundConfig, value: unknown) {
  const fallback = DEFAULT_PLAYGROUND_CONFIG[key];
  if (key === "springSettings") {
    return (
      typeof value === "object" &&
      value !== null &&
      Object.keys(fallback).every((field) =>
        isFiniteNumber((value as Record<string, unknown>)[field]),
      )
    );
  }
  if (key === "tabColor") return typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value);
  const choices: readonly unknown[] | undefined = CHOICES[key];
  if (choices) return choices.includes(value);
  if (typeof fallback === "number") return isFiniteNumber(value);
  return typeof value === typeof fallback;
}

/** Reads `#config=<json>` and keeps only known, valid settings. */
export function readConfigFromHash(hash: string): Partial<PlaygroundConfig> {
  const encoded = new URLSearchParams(hash.replace(/^#/, "")).get("config");
  if (!encoded) return {};
  let parsed: unknown;
  try {
    parsed = JSON.parse(encoded);
  } catch {
    return {};
  }
  if (typeof parsed !== "object" || parsed === null) return {};

  const valid: Record<string, unknown> = {};
  for (const key of Object.keys(DEFAULT_PLAYGROUND_CONFIG) as (keyof PlaygroundConfig)[]) {
    const value = (parsed as Record<string, unknown>)[key];
    if (value === undefined || !isValidSetting(key, value)) continue;
    valid[key] =
      key === "springSettings"
        ? Object.fromEntries(
            Object.keys(DEFAULT_PLAYGROUND_CONFIG.springSettings).map((field) => [
              field,
              (value as Record<string, number>)[field],
            ]),
          )
        : value;
  }
  return valid as Partial<PlaygroundConfig>;
}

/** Hash for settings that differ from the defaults, or "" when nothing differs. */
export function configToHash(config: PlaygroundConfig): string {
  const changed = Object.fromEntries(
    Object.entries(config).filter(
      ([key, value]) =>
        JSON.stringify(value) !==
        JSON.stringify(DEFAULT_PLAYGROUND_CONFIG[key as keyof PlaygroundConfig]),
    ),
  );
  return Object.keys(changed).length
    ? `#${new URLSearchParams({ config: JSON.stringify(changed) })}`
    : "";
}
