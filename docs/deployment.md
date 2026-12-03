# Deployment

The live playground is a GitHub Project Page:

<https://gvastethecreator.github.io/folder-component/>

## GitHub Pages

`.github/workflows/ci.yml` runs on pushes to `main`, pull requests, and manual starts. Pull requests stop after verification. A push to `main` continues to GitHub Pages:

1. `verify` installs the pnpm-locked dependencies, audits them, and runs `pnpm run check`.
2. `browser (Chromium)` runs the Playwright suite.
3. `build static site` builds with the Vite base path `/folder-component/` and uploads `dist/`.
4. `deploy` publishes that artifact through the `github-pages` environment.

Third-party Actions are pinned to full commit SHAs. The release tag stays as an inline comment so updates remain reviewable without mutable major-version tags.

GitHub Pages must use **GitHub Actions** as its publishing source. A `gh-pages` branch is not required.

The workflow installs pnpm 12.26.0 to match `packageManager`.

## Local production checks

Build the root-hosted app:

```sh
pnpm run build
pnpm run preview
```

Build the exact GitHub Pages artifact:

```sh
pnpm run build:pages
```

The Pages artifact must reference assets below `/folder-component/assets/`. The local development server stays at `http://localhost:22777/`.
