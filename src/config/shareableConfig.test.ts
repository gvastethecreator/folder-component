import { describe, expect, it } from "vitest";
import { configToHash, readConfigFromHash } from "./shareableConfig";
import { createDefaultPlaygroundConfig } from "../types";

describe("shareable config hash", () => {
  it("round-trips only the settings that differ from the defaults", () => {
    const config = {
      ...createDefaultPlaygroundConfig(),
      animationEngine: "waapi" as const,
      fanAngle: 14,
      springSettings: { stiffness: 220, damping: 10, mass: 1.4 },
    };
    const hash = configToHash(config);

    expect(configToHash(createDefaultPlaygroundConfig())).toBe("");
    expect(JSON.parse(new URLSearchParams(hash.slice(1)).get("config")!)).toEqual({
      animationEngine: "waapi",
      fanAngle: 14,
      springSettings: { stiffness: 220, damping: 10, mass: 1.4 },
    });
    expect(readConfigFromHash(hash)).toEqual({
      animationEngine: "waapi",
      fanAngle: 14,
      springSettings: { stiffness: 220, damping: 10, mass: 1.4 },
    });
  });

  it("drops unknown keys, wrong types, unknown choices and unsafe colors", () => {
    const hash = `#${new URLSearchParams({
      config: JSON.stringify({
        animationEngine: "flash",
        paletteId: "__proto__",
        fanAngle: "12",
        labelVisible: false,
        tabColor: "#fff`;alert(1)//",
        springSettings: { stiffness: 200, damping: null, mass: 1 },
        extra: true,
      }),
    })}`;

    expect(readConfigFromHash(hash)).toEqual({ labelVisible: false });
    expect(readConfigFromHash("#config=%7Bbroken")).toEqual({});
    expect(readConfigFromHash("")).toEqual({});
  });
});
