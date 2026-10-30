# Code map: folder-component

Generated: 2026-10-30T15:51:44Z | Commit: `d8f231eb13d2` | Schema: 2
Generation: `830f9e9e3f7c91c652e64ceda0298a08063ba9277a84f6fdfeb226d4bca11170`
Scope: . | Inventory: working-tree
Nodes: 54 | Edges: 179 | Flows: 0

## Coverage

- Analysis: **partial**; 34 analyzed of 35 included files.
- Configuration files: 1; omitted untracked files: 0.
- Unresolved references and analysis limits: 284.
- Static references and call paths do not prove runtime execution or test coverage.

## Modules

- `e2e/animation-compatibility.spec.ts` | module | Repository | callers: none | callees: external:javascript:@playwright/test, external:javascript:@playwright/test | tests: 0 | entry: none
- `e2e/playground.spec.ts` | module | Repository | callers: none | callees: external:javascript:@playwright/test, external:javascript:@playwright/test | tests: 0 | entry: none
- `external:javascript:@gsap/react` | external | External | callers: src/components/StyleFolder.tsx, src/components/StyleFolder.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:@playwright/test` | external | External | callers: e2e/animation-compatibility.spec.ts, e2e/animation-compatibility.spec.ts, e2e/playground.spec.ts, e2e/playground.spec.ts | callees: none | tests: 0 | entry: none
- `external:javascript:@tabler/icons-react` | external | External | callers: src/App.tsx, src/components/EngineCompare.tsx, src/components/PlaygroundControls.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:@tailwindcss/vite` | external | External | callers: vite.config.ts, vite.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:@testing-library/jest-dom` | external | External | callers: src/test/setup.ts | callees: none | tests: 1 | entry: none
- `external:javascript:@testing-library/react` | external | External | callers: src/App.test.tsx, src/App.test.tsx, src/components/PlaygroundControls.test.tsx, src/components/PlaygroundControls.test.tsx | callees: none | tests: 4 | entry: none
- `external:javascript:@testing-library/user-event` | external | External | callers: src/App.test.tsx, src/components/PlaygroundControls.test.tsx | callees: none | tests: 2 | entry: none
- `external:javascript:@vitejs/plugin-react` | external | External | callers: vite.config.ts, vite.config.ts, vitest.config.ts, vitest.config.ts | callees: none | tests: 0 | entry: none
- `external:javascript:animejs` | external | External | callers: src/animation/animeFolderEngine.ts, src/animation/animeFolderEngine.ts, src/animation/animeFolderEngine.ts | callees: none | tests: 0 | entry: none
- `external:javascript:folder-core` | external | External | callers: src/animation/engineCatalog.ts, src/animation/engineCatalog.ts, src/components/StyleFolder.test.tsx, src/components/StyleFolder.test.tsx | callees: none | tests: 1 | entry: none
- `external:javascript:gsap` | external | External | callers: src/animation/folderEngines.ts, src/components/StyleFolder.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:motion` | external | External | callers: src/animation/motionFolderEngine.ts, src/animation/motionFolderEngine.ts, src/animation/motionFolderEngine.ts | callees: none | tests: 0 | entry: none
- `external:javascript:node:fs` | external | External | callers: scripts/clean.ts, scripts/clean.ts | callees: none | tests: 0 | entry: none
- `external:javascript:node:path` | external | External | callers: scripts/clean.ts, scripts/clean.ts | callees: none | tests: 0 | entry: none
- `external:javascript:node:url` | external | External | callers: scripts/clean.ts, scripts/clean.ts | callees: none | tests: 0 | entry: none
- `external:javascript:react` | external | External | callers: src/App.tsx, src/App.tsx, src/App.tsx, src/components/EngineCompare.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:react-dom` | external | External | callers: src/main.tsx, src/main.tsx | callees: none | tests: 0 | entry: none
- `external:javascript:vite` | external | External | callers: src/App.test.tsx, src/App.test.tsx, vite.config.ts, vite.config.ts | callees: none | tests: 1 | entry: none
- Showing 20 of 54 nodes. Query `impact --module <path>` or open the HTML hierarchy for the rest.

## Edges

- `e2e/animation-compatibility.spec.ts` -> `external:javascript:@playwright/test` | calls
- `e2e/animation-compatibility.spec.ts` -> `external:javascript:@playwright/test` | imports
- `e2e/playground.spec.ts` -> `external:javascript:@playwright/test` | calls
- `e2e/playground.spec.ts` -> `external:javascript:@playwright/test` | imports
- `playwright.config.ts` -> `external:javascript:@playwright/test` | calls
- `playwright.config.ts` -> `external:javascript:@playwright/test` | imports
- `scripts/clean.ts` -> `external:javascript:node:fs` | calls
- `scripts/clean.ts` -> `external:javascript:node:fs` | imports
- `scripts/clean.ts` -> `external:javascript:node:path` | calls
- `scripts/clean.ts` -> `external:javascript:node:path` | imports
- `scripts/clean.ts` -> `external:javascript:node:url` | calls
- `scripts/clean.ts` -> `external:javascript:node:url` | imports
- `src/App.test.tsx` -> `external:javascript:@testing-library/react` | calls
- `src/App.test.tsx` -> `external:javascript:@testing-library/react` | imports
- `src/App.test.tsx` -> `external:javascript:@testing-library/user-event` | imports
- `src/App.test.tsx` -> `external:javascript:vite` | calls
- `src/App.test.tsx` -> `external:javascript:vite` | imports
- `src/App.test.tsx` -> `external:javascript:vitest` | calls
- `src/App.test.tsx` -> `external:javascript:vitest` | imports
- `src/App.test.tsx` -> `src/App.tsx` | imports
- `src/App.test.tsx` -> `src/animation/engineCatalog.ts` | calls
- `src/App.test.tsx` -> `src/animation/engineCatalog.ts` | imports
- `src/App.test.tsx` -> `src/config/playgroundCatalog.ts` | calls
- `src/App.test.tsx` -> `src/config/playgroundCatalog.ts` | imports
- `src/App.test.tsx` -> `src/data/stylesData.ts` | imports
- `src/App.test.tsx` -> `src/types.ts` | calls
- `src/App.test.tsx` -> `src/types.ts` | imports
- `src/App.tsx` -> `external:javascript:@tabler/icons-react` | imports
- `src/App.tsx` -> `external:javascript:react` | calls
- `src/App.tsx` -> `external:javascript:react` | imports
- `src/App.tsx` -> `external:javascript:react` | imports (type only)
- `src/App.tsx` -> `src/animation/engineCatalog.ts` | imports
- `src/App.tsx` -> `src/components/EngineCompare.tsx` | imports
- `src/App.tsx` -> `src/components/PlaygroundControls.tsx` | imports
- `src/App.tsx` -> `src/components/StyleFolder.tsx` | imports
- `src/App.tsx` -> `src/config/playgroundCatalog.ts` | calls
- `src/App.tsx` -> `src/config/playgroundCatalog.ts` | imports
- `src/App.tsx` -> `src/config/shareableConfig.ts` | calls
- `src/App.tsx` -> `src/config/shareableConfig.ts` | imports
- `src/App.tsx` -> `src/data/stylesData.ts` | imports
- `src/App.tsx` -> `src/types.ts` | calls
- `src/App.tsx` -> `src/types.ts` | imports
- `src/App.tsx` -> `src/types.ts` | imports (type only)
- `src/animation/animationTiming.test.ts` -> `external:javascript:vitest` | calls
- `src/animation/animationTiming.test.ts` -> `external:javascript:vitest` | imports
- `src/animation/animationTiming.test.ts` -> `src/animation/animationTiming.ts` | calls
- `src/animation/animationTiming.test.ts` -> `src/animation/animationTiming.ts` | imports
- `src/animation/animationTiming.ts` -> `src/types.ts` | imports (type only)
- `src/animation/animeFolderEngine.ts` -> `external:javascript:animejs` | calls
- `src/animation/animeFolderEngine.ts` -> `external:javascript:animejs` | imports
- Showing 50 of 179 edges; JSON contains every edge and its evidence.

## Unknown

- `e2e/animation-compatibility.spec.ts:72`: object-member-call-not-resolved (test)
- `e2e/animation-compatibility.spec.ts:74`: object-member-call-not-resolved (test)
- `e2e/animation-compatibility.spec.ts:140`: object-member-call-not-resolved (test)
- `e2e/animation-compatibility.spec.ts:171`: object-member-call-not-resolved (test)
- `e2e/animation-compatibility.spec.ts:208`: object-member-call-not-resolved (expect)
- `e2e/animation-compatibility.spec.ts:213`: object-member-call-not-resolved (expect)
- `e2e/animation-compatibility.spec.ts:254`: object-member-call-not-resolved (test)
- `e2e/animation-compatibility.spec.ts:283`: object-member-call-not-resolved (expect)
- `e2e/animation-compatibility.spec.ts:377`: object-member-call-not-resolved (expect)
- `e2e/playground.spec.ts:54`: object-member-call-not-resolved (test)
- `e2e/playground.spec.ts:56`: object-member-call-not-resolved (test)
- `e2e/playground.spec.ts:71`: object-member-call-not-resolved (expect)

## Flows

- no source-backed call path from a recognized trigger

## Architecture changes

- Nodes: +0 / -0; edges: +0 / -0.
- Boundary changes: 0; new cycles: 0.

## Read next

- Use `status` before relying on this generation.
- Use `impact --changed` for possible impact and related test evidence.
- Use `diff --before <model> --after <model>` for architecture changes.
