import { describe, expect, it } from "vitest";
import { getWindows11ClipTransform } from "./folderShapeGeometry";

describe("Windows 11 clip transform", () => {
  it("maps the 224 by 176 viewbox to the unit box and mirrors right-aligned tabs", () => {
    expect(getWindows11ClipTransform("left")).toBe(`matrix(${1 / 224} 0 0 ${1 / 176} 0 0)`);
    expect(getWindows11ClipTransform("right")).toBe(`matrix(${-1 / 224} 0 0 ${1 / 176} 1 0)`);
  });
});
