import { useEffect, useRef, useState } from "react";
import type { ReactNode, RefObject } from "react";
import { IconPlayerPlay, IconPlayerStop } from "@tabler/icons-react";
import { ENGINE_CATALOG_LIST } from "../animation/engineCatalog";
import type { AnimationEngine } from "../types";

interface SettleResult {
  open: boolean;
  /** Milliseconds until each engine's card and cover transforms stop changing. */
  settle: Partial<Record<AnimationEngine, number>>;
  /** Longest frame gap during the run. All engines share one main thread. */
  worstFrame: number;
}

const STABLE_FRAMES = 12;
const MAX_RUN_MS = 3000;

/** Samples computed transforms each frame after an open/close change, until every folder is still. */
function useSettleTimes(row: RefObject<HTMLDivElement | null>, open: boolean) {
  const [result, setResult] = useState<SettleResult | null>(null);
  const measuredOpen = useRef(open);

  useEffect(() => {
    // Time only real open/close changes, not the mount.
    if (measuredOpen.current === open) return;
    measuredOpen.current = open;
    const cells = [...(row.current?.querySelectorAll<HTMLElement>("[data-compare-engine]") ?? [])];
    const read = (cell: HTMLElement) =>
      [...cell.querySelectorAll<HTMLElement>(".file-card, [id^='folder-front-']")]
        .map((element) => getComputedStyle(element).transform)
        .join("|");
    const start = performance.now();
    const last = new Map(cells.map((cell) => [cell, read(cell)]));
    const changedAt = new Map<HTMLElement, number>();
    let previous = start;
    let worstFrame = 0;
    let stableFrames = 0;
    let frame = 0;

    const tick = (now: number) => {
      worstFrame = Math.max(worstFrame, now - previous);
      previous = now;
      let changed = false;
      for (const cell of cells) {
        const value = read(cell);
        if (value === last.get(cell)) continue;
        last.set(cell, value);
        changedAt.set(cell, now);
        changed = true;
      }
      stableFrames = changed ? 0 : stableFrames + 1;
      if (stableFrames < STABLE_FRAMES && now - start < MAX_RUN_MS) {
        frame = requestAnimationFrame(tick);
        return;
      }
      if (changedAt.size === 0) return;
      setResult({
        open,
        worstFrame: Math.round(worstFrame),
        settle: Object.fromEntries(
          cells.map((cell) => [
            cell.dataset.compareEngine,
            Math.round((changedAt.get(cell) ?? start) - start),
          ]),
        ),
      });
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [row, open]);

  return result;
}

interface EngineCompareProps {
  /** Renders the current folder with one engine, opened by the compare row when `open` is set. */
  renderFolder: (engine: AnimationEngine, open: boolean) => ReactNode;
}

/** The same folder and settings in all five engines, opened together and timed side by side. */
export default function EngineCompare({ renderFolder }: EngineCompareProps) {
  const [pinned, setPinned] = useState(false);
  const [hovered, setHovered] = useState(false);
  const rowRef = useRef<HTMLDivElement>(null);
  const open = pinned || hovered;
  const result = useSettleTimes(rowRef, open);

  const slowest = Math.max(1, ...Object.values(result?.settle ?? {}));

  return (
    <div className="engine-compare">
      <div className="engine-compare-toolbar">
        <button type="button" aria-pressed={pinned} onClick={() => setPinned((value) => !value)}>
          {pinned ? (
            <IconPlayerStop size={14} stroke={1.7} aria-hidden="true" />
          ) : (
            <IconPlayerPlay size={14} stroke={1.7} aria-hidden="true" />
          )}
          {pinned ? "Close all" : "Open all"}
        </button>
        <p>
          {result
            ? `Last run: ${result.open ? "open" : "close"}, timed until every card stopped moving.`
            : "Hover the row or press Open all to run every engine at once."}
        </p>
        <output aria-label="Worst frame">
          {result ? `Worst frame ${result.worstFrame} ms` : "Worst frame —"}
        </output>
      </div>
      <div
        ref={rowRef}
        className="engine-compare-row"
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => setHovered(false)}
      >
        {ENGINE_CATALOG_LIST.map((engine) => {
          const settle = result?.settle[engine.id];
          return (
            <figure key={engine.id} className="engine-compare-cell" data-compare-engine={engine.id}>
              <figcaption className="engine-compare-head">
                <strong>{engine.label}</strong>
                <span>
                  {engine.springMode === "native" ? "Native spring" : "Spring approximation"}
                </span>
              </figcaption>
              <div className="engine-compare-stage">{renderFolder(engine.id, open)}</div>
              <div className="engine-compare-meter">
                <span>Settle</span>
                <output aria-label={`${engine.label} settle time`}>
                  {settle === undefined ? "—" : `${settle} ms`}
                </output>
                <i aria-hidden="true">
                  <b style={{ width: `${((settle ?? 0) / slowest) * 100}%` }} />
                </i>
              </div>
            </figure>
          );
        })}
      </div>
    </div>
  );
}
