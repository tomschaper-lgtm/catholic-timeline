# patches/

The one door into `data.json`. A writer (the app's Publish, the orchestrator, a script) saves a small
JSON file in `patches/pending/`. The "Apply patches" workflow applies everything waiting, one commit at a
time, and bumps `version.json`. Format and rules: `scripts/lib/patches.mjs`.

- `pending/`   patches waiting to be applied (normally empty)
- `rejected/`  patches that could not be applied, with the reason; kept 14 days, then deleted

This folder is not served on the website (see `.assetsignore`).

Who writes here now: the app's Publish (since v790) and the orchestrator (since 2026-12-26: each task's
data.json change goes out as a patch file; `scripts/lib/patch-build.mjs`). The orchestrator's last step starts
"Apply patches" itself, because a push made with a workflow's own token does not start other workflows.
Set `ORCH_PATCHES=0` for the orchestrator to write data.json directly again.
