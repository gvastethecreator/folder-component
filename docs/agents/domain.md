# Domain docs

How engineering skills consume this repo's domain docs when exploring.

This repository is one context: the five-engine folder playground.

## Before exploring, read these

- **`CONTEXT.md`** at the repo root, or
- **`CONTEXT-MAP.md`** at the repo root if it exists. It points at one `CONTEXT.md` per context. Read each relevant to the topic.
- **`docs/adr/`**: ADRs that touch the area you are about to work in.

If any of these files do not exist, proceed silently. Do not flag the absence or suggest creating them. `/grill-with-docs` creates them when a term or decision resolves.

## Public vs local

Tickets, task lists, and in-flight architecture spikes never live under `docs/`. Local tickets: `.scratch/folder-component/issues/`. Operator architecture: `.scratch/architecture/`. `docs/adr/` is the published decision log only. The tracker contract is `docs/agents/issue-tracker.md`.

## Use the glossary's vocabulary

When output names a domain concept, use the `CONTEXT.md` term. Do not drift to a synonym the glossary avoids.

If the concept is missing from the glossary, either avoid inventing a project term or note the gap for `/grill-with-docs`.

## Flag ADR conflicts

If output contradicts an existing ADR, surface it. Do not override it silently.
