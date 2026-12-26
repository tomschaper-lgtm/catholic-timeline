# patches/

The one door into `data.json`. A writer (the app's Publish, the orchestrator, a script) saves a small
JSON file in `patches/pending/`. The "Apply patches" workflow applies everything waiting, one commit at a
time, and bumps `version.json`. Format and rules: `scripts/lib/patches.mjs`.

- `pending/`   patches waiting to be applied (normally empty)
- `rejected/`  patches that could not be applied, with the reason; kept 14 days, then deleted

This folder is not served on the website (see `.assetsignore`).
