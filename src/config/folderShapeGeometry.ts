import { FOLDER_HEIGHT, FOLDER_WIDTH } from "folder-core";
import type { TabAlignment } from "../types";

/**
 * Maps folder-core's 224 × 176 paths into `clipPathUnits="objectBoundingBox"`, mirrored for a
 * right tab. Outlines use folder-core's `tabTransform` on the native viewbox instead.
 */
export function getWindows11ClipTransform(alignment: TabAlignment) {
  const x = 1 / FOLDER_WIDTH;
  const y = 1 / FOLDER_HEIGHT;
  return alignment === "right" ? `matrix(${-x} 0 0 ${y} 1 0)` : `matrix(${x} 0 0 ${y} 0 0)`;
}
