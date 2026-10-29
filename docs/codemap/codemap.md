# Code map · folder-component

generated: 2026-08-28T05:36:06Z
commit: a3c4321d8438
scope: .

counts: 11 nodes · 21 edges · 0 flows · 0 unknown

## Modules

- `external-dependencies` · `playwright.config.ts` · external · External
  callers: playwright-config (imports), src (imports), src-animation (imports), src-components (imports), src-config (imports), src-data (imports), vite-config (imports), vitest-config (imports)
  callees: (none)
  tests: (none)
  entry: playwright.config.ts:@playwright/test

- `playwright-config` · `playwright.config.ts` · module · Playwright.Config
  callers: (none)
  callees: external-dependencies (imports)
  tests: (none)
  entry: playwright.config.ts:port

- `repository` · `package.json` · module · Repository
  callers: (none)
  callees: scripts (calls)
  tests: (none)
  entry: package.json:{

- `scripts` · `scripts` · service · Scripts
  callers: repository (calls)
  callees: (none)
  tests: (none)
  entry: scripts/clean.ts:root

- `src` · `src` · module · Src
  callers: src-animation (imports), src-components (imports), src-config (imports), src-data (imports)
  callees: external-dependencies (imports), src-animation (imports), src-components (imports), src-config (imports), src-data (imports)
  tests: src/App.test.tsx, src/animation/folderGeometry.test.ts, src/components/PlaygroundControls.test.tsx, src/components/StyleFolder.test.tsx
  entry: src/App.tsx:DesignPresetId

- `src-animation` · `src/animation` · module · Src
  callers: src (imports), src-components (imports)
  callees: external-dependencies (imports), src (imports), src-config (imports)
  tests: src/App.test.tsx, src/animation/animationTiming.test.ts, src/animation/folderGeometry.test.ts
  entry: src/animation/animationTiming.ts:getMotionDuration

- `src-components` · `src/components` · interface · Src
  callers: src (imports)
  callees: external-dependencies (imports), src (imports), src-animation (imports), src-config (imports), src-data (imports)
  tests: src/components/PlaygroundControls.test.tsx, src/components/StyleFolder.test.tsx
  entry: src/components/ImageWithFallback.tsx:neutralTone

- `src-config` · `src/config` · module · Src
  callers: src (imports), src-animation (imports), src-components (imports)
  callees: external-dependencies (imports), src (imports)
  tests: src/App.test.tsx, src/components/StyleFolder.test.tsx, src/config/folderShapeGeometry.test.ts
  entry: src/config/folderShapeGeometry.ts:getWindows11FolderPaths

- `src-data` · `src/data` · module · Src
  callers: src (imports), src-components (imports)
  callees: external-dependencies (imports), src (imports)
  tests: src/App.test.tsx, src/components/StyleFolder.test.tsx, src/data/stylesData.test.ts
  entry: src/data/stylesData.ts:pexels

- `vite-config` · `vite.config.ts` · module · Vite.Config
  callers: (none)
  callees: external-dependencies (imports)
  tests: (none)
  entry: vite.config.ts:import tailwindcss from "@tailwindcss/vite";

- `vitest-config` · `vitest.config.ts` · module · Vitest.Config
  callers: (none)
  callees: external-dependencies (imports)
  tests: (none)
  entry: vitest.config.ts:import { defineConfig } from "vitest/config";

## Edges

- playwright-config -> external-dependencies · imports
- repository -> scripts · calls
- src -> external-dependencies · imports
- src -> src-animation · imports
- src -> src-components · imports
- src -> src-config · imports
- src -> src-data · imports
- src-animation -> external-dependencies · imports
- src-animation -> src · imports
- src-animation -> src-config · imports
- src-components -> external-dependencies · imports
- src-components -> src · imports
- src-components -> src-animation · imports
- src-components -> src-config · imports
- src-components -> src-data · imports
- src-config -> external-dependencies · imports
- src-config -> src · imports
- src-data -> external-dependencies · imports
- src-data -> src · imports
- vite-config -> external-dependencies · imports
- vitest-config -> external-dependencies · imports

## Unknown

- none

## Flows

- none
