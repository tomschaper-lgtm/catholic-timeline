// scripts/orchestrator.mjs
//
// MODULE DATE: 2026-10-06 (Tuesday). Based on the orchestrator_9.mjs upload of 2026-10-06; the only change
// is registering the 'ledger-build' service (import + one SERVICE_HANDLERS line). Everything else is untouched.
//
// The one runner. Reads workLog.json, picks up queued tasks (up to MAX_TASKS_PER_RUN,
// optionally filtered to a single TASK_TYPE), dispatches each to the service handler
// registered for its `type`, and writes results back — either directly to the task (for a
// scan-type task that produces a summary) or as newly spawned tasks (e.g. one per entity a
// scan qualified).
//
// Adding a new service later means: write a new file in scripts/services/, import it below,
// add one line to SERVICE_HANDLERS. Nothing else in this file changes.
//
// THREE WAYS A TASK CAN FINISH, and they are deliberately different:
//   • done            — the work is complete and needs no further human decision.
//   • awaiting_review — the work produced something (e.g. two candidate images) that a human
//                       must pick between before it's really finished. Shows up in the app's
//                       review surfaces, not the plain done list.
//   • error           — something broke. The task stops, carries its error, and shows red.
//   • deferred        — nothing broke; the run simply ran out of budget (API tokens, rate
//                       limit, time). The task goes back to `queued` exactly as it was, and the
//                       run leaves a plain-language notice on the log. Running out of tokens is
//                       a normal operating condition when you queue 50 items and ask for 5, not
//                       a failure, and it must never look like one — otherwise the list fills
//                       with red rows that only mean "try again later".
// A handler signals deferral by returning { deferred: true, reason: '...' } or by throwing an
// error whose `deferred` property is true. A handler signals awaiting_review by returning
// { awaitingReview: true, result, summary, filesToCommit? } instead of the plain-done shape.
//
// COMMITTING CONTENT FILES (data.json, images, audio): a handler that touches any of these
// returns `filesToCommit` — the exact repo-relative paths it wrote or changed — and this file
// commits+pushes just those paths right after that one task, not once at the end of the whole
// batch. That's deliberate, not incidental: the longer a change sits uncommitted in memory, the
// more likely someone else (another run, or a person publishing from the CMS) has moved the repo
// underneath it by the time it finally commits. Per-task commits shrink that window from "the
// whole run" to "one task." If a push is rejected because the repo moved since this task started,
// the publish is resynced to the remote tip and re-applied, several times with backoff (see the
// PUBLISHING note below); only if every attempt fails is the task marked `error` (not silently
// retried and not silently dropped) with a message telling you to just rerun the orchestrator —
// the underlying work already happened, only the publish step needs redoing.
//
// workLog.json itself is committed the same way now, not once at the end of the run — twice per
// batch at minimum (once the moment the whole batch is claimed, before any handler runs, and once
// per task as its own outcome becomes known), via commitWorkLog(). This used to be a single write
// at the very end, on the theory that it's bookkeeping, not content. That theory was right about
// safety (it does merge safely on the CMS side, see saveWorkLog in index.html) but wrong about
// visibility: a single end-of-run write meant nobody watching mid-run could tell which tasks were
// actually running, or see anything change until the whole batch finished. Best-effort, not fatal
// — a failed workLog push here just costs one visibility update; orchestrator.yml's own trailing
// commit step is still the final safety net for whatever a per-task push missed.
//
// RUN NOW (2026-09-26): a task queued from the app's Review Mode buttons carries `runNow: true`.
// Such tasks go to the front of the queue, and before this run finishes it re-reads the remote
// workLog.json and also processes any runNow task queued WHILE it was running (up to
// RUN_NOW_MAX_EXTRA more, any type). That's how a button tap during a run gets picked up by the
// run already in progress instead of needing a second, overlapping run — orchestrator.yml's
// `concurrency: group: orchestrator` already guarantees only one run executes at a time.
//
// BATCH CLAIMING: the whole batch is flipped to `in_progress` and committed in ONE shot, BEFORE
// the loop below processes any of them — not one task at a time as each one's turn starts. This
// is what lets the app's Running tab show the whole batch (10 → 9 → 8… as each one actually
// finishes) rather than only ever showing whichever single task happens to be executing at that
// instant. The loop itself still runs strictly serially, exactly as before — this only changes
// WHEN each task's in_progress status becomes visible (all at once, up front) rather than
// changing how the work itself is scheduled. If a task defers partway through (budget/rate-limit
// exhausted), every task after it in the batch that hasn't been reached yet is un-claimed back to
// `queued` (see the deferredCount>0 branch below) — they were only ever tentatively claimed, and
// never got their turn.
//
// ORPHAN RECLAIM: batch-claiming a whole group up front means a run that dies mid-batch — job
// crash, manual cancel, runner timeout, anything that stops main() before it reaches the bottom —
// can strand the REST of that batch at in_progress forever, not just the one task that was
// actually executing when it died. Nothing else ever looks for that on its own; a task sitting at
// in_progress is invisible to the normal `queued` filter, so simply retrying does nothing for it.
// Every run's very first move, before it claims a batch of its own, is to sweep up any task
// already sitting at in_progress and put it back to `queued` — safe to do unconditionally because
// orchestrator.yml's `concurrency: group: orchestrator` guarantees only one orchestrator job ever
// runs at a time, so anything found in_progress at the start of THIS job can only be a leftover
// from a run that didn't finish cleanly, never a real one still active right now. See the
// `orphaned` block near the top of main().
//
// PRUNING: workLog.json only ever grows unless something trims it — every task, forever, is a
// permanent record by default. Once a task is finished (done, rejected, or error — anything that
// isn't still queued/in_progress/awaiting_review) it doesn't need to live in the live file
// indefinitely; it's history, not something the app or a person is waiting on. Every run, after
// all task processing is done, pruneCompletedTasks() keeps only the MAX_COMPLETED_KEPT
// most-recently-updated finished tasks and drops the rest — permanently, no archive file. This
// runs on every invocation (including a no-op run that found nothing queued) so the file can't
// quietly grow past the point where a phone on a flaky connection can fetch it in one piece.
//
// DATA.JSON BATCH COMMITS: a handler returning `dataDirty: true` (instead of `filesToCommit`) is
// saying "I already mutated dataJson in place, but don't commit it just yet — batch me." Right
// now that's no handler at all (its only user, the sentence-reword service, was removed 2026-12-24; the
// mechanism is kept as is) — it used to be for a branch with no
// server-side apply path; every other content-writing handler (image-generate, audio-
// generate) still uses filesToCommit and still commits immediately after its own task, exactly as
// the COMMITTING CONTENT FILES note above describes — this is a second, narrower mechanism
// alongside that one, not a replacement for it. pendingDataCommits counts how many dataDirty
// tasks have landed since the last actual commit; once it reaches DATA_COMMIT_BATCH_SIZE, the
// very next task to finish (or the run's own final flush, see the bottom of main()) commits
// data.json for the whole accumulated group in one push instead of one commit per entity. workLog
// entries for each task still commit individually, immediately, same as always — this only
// batches the data.json side, not the log. The final flush exists for exactly the reason
// tkFlushDeferredPublish does client-side (v398): a run can end with a partial group still
// pending (7 of 10, say), and without an unconditional flush after the loop, those 7 entities'
// changes would sit correctly applied in memory but never actually reach GitHub before the
// process exits — silently lost, not even an error.
//
// PUBLISHING (revised 2026-09-17, rev 2) — WHY THERE IS NO `git pull --rebase` HERE ANYMORE:
// Both commit paths below used to recover from a rejected push with a single `git pull --rebase`.
// That could never work for these two files. workLog.json and data.json are rewritten WHOLESALE
// on every write (JSON.stringify of the entire object), so replaying a local commit on top of a
// remote that also touched the file overlaps on the same lines every time — a content conflict is
// structurally guaranteed, not bad luck. The old code then called `git rebase --abort`, which
// returns the branch to exactly the diverged state it started in: nothing resolved, local still
// ahead. Every subsequent task committed on top of that broken history, hit the identical conflict
// on the identical commit, and aborted again — the "Rebasing (1/9) … (1/17)" ladder seen in the
// 2026-09-17 run, where one early divergence meant NOTHING pushed for the remaining ~16 tasks and
// every one of those commits died with the runner.
//
// The replacement never rebases. On a rejected push it resyncs to the remote tip and RE-APPLIES
// this run's changes on top of fresh state:
//   1. git fetch origin <branch>
//   2. git reset --mixed origin/<branch>   (drops our unpushed commits, leaves the working tree)
//   3. re-merge our changes into the remote's current version of each JSON file, by id — not by
//      git's line diff, which is the wrong tool for a whole-file JSON rewrite
//   4. stage, commit, push — and retry the whole cycle up to GIT_PUSH_RETRIES times with backoff
// A conflict becomes impossible by construction, because we are always writing against whatever
// is on the remote right now. This also means an outside push mid-run (the CMS publishing, a
// Cloudflare/Pages integration, a person) costs one retry instead of killing the rest of the run.
//
// A task in the pending group is marked 'done' OPTIMISTICALLY, as soon as its own patches apply
// to dataJson in memory — it does not wait for the eventual batch commit, so the app sees
// progress immediately rather than in lumps of 10. If that batch's commit then fails (git push
// rejected, network error, whatever commitFiles' own one retry couldn't recover from),
// flushDataCommitBatch() retroactively corrects every task in the failed group — except whichever
// one's own turn actually triggered the attempt, which the shared `if(!published)` handling right
// after it already covers — from 'done' back to an honest 'error', rather than leaving a stale
// task claiming success for content that never actually reached GitHub.

import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'fs';
import { snapshotData, mergeDataOntoRemote } from './lib/data-merge.mjs';
import { pruneOldFinished } from './lib/prune-tasks.mjs';
import { snapshotTop, buildOps, writePatchFiles } from './lib/patch-build.mjs';
import { dirname } from 'path';
import { execSync } from 'node:child_process';
import { runAgeBackfillScan } from './services/age-backfill.mjs';
import { runImageGenerate } from './services/image-generate.mjs';
import { runImageFinalize } from './services/image-finalize.mjs';
import { runAudioGenerate } from './services/audio-generate.mjs';
import { runArbitrate } from './services/arbitrate.mjs';
import { runFactResearch } from './services/fact-research.mjs';
import { runAudioInvocation } from './services/audio-invocation.mjs';
import { runLedgerBuild } from './services/ledger-build.mjs';
import { runArticleWrite } from './services/article-writer.mjs';
import { runJerome } from './services/source-finder.mjs';

const WORKLOG_PATH = process.env.WORKLOG_PATH || 'workLog.json';
const DATA_PATH = process.env.DATA_PATH || 'data.json';
const SUMMARY_PATH = process.env.SUMMARY_PATH || 'scripts/work-summary.txt';
const MAX_TASKS = parseInt(process.env.MAX_TASKS_PER_RUN || '5', 10);
// How many extra runNow tasks a run may pick up after its own batch (see RUN NOW above).
const RUN_NOW_MAX_EXTRA = parseInt(process.env.RUN_NOW_MAX_EXTRA || '10', 10);
const TASK_TYPE = (process.env.TASK_TYPE || '').trim(); // '' = any service
// How many dataDirty-flagged entities to accumulate before actually committing data.json — see
// the DATA.JSON BATCH COMMITS note above. Tom asked for "every 10 articles" specifically.
const DATA_COMMIT_BATCH_SIZE = parseInt(process.env.DATA_COMMIT_BATCH_SIZE || '10', 10);

// How many finished tasks to keep, and which statuses count as "finished" for that purpose.
// awaiting_review is deliberately excluded — it's still waiting on a human decision, not history.
const MAX_COMPLETED_KEPT = parseInt(process.env.MAX_COMPLETED_KEPT || '75', 10);
const FINISHED_STATUSES = new Set(['done', 'rejected', 'error']);

// How many times to resync-and-retry a rejected push before giving up on it. Each retry costs one
// fetch plus a short backoff, so this is cheap; the old code effectively used 1 and gave up.
const GIT_PUSH_RETRIES = parseInt(process.env.GIT_PUSH_RETRIES || '4', 10);
const GIT_RETRY_BASE_MS = parseInt(process.env.GIT_RETRY_BASE_MS || '1200', 10);

// Serialization of every id-bearing item in data.json as it looked when this run STARTED. This is
// what lets a retry tell "our run changed this entry" apart from "this entry is just sitting in
// the copy we happened to read at startup" — without it, re-applying our in-memory data.json onto
// a fresher remote would silently clobber anyone else's concurrent edits. Set once in main().
let DATA_BASELINE = null;
let DATA_TOP_BASELINE = null;

// SINGLE WRITER (stage 2, 2026-12-26): this script no longer rewrites data.json. What a task changed
// in its in-memory copy goes out as small field-level patch files in patches/pending/, and the
// "Apply patches" workflow is the only thing that writes data.json. ORCH_PATCHES=0 switches back to
// the old whole-file path (kept as the fallback, and used by itself when something a patch cannot
// carry changed).
const USE_PATCHES = process.env.ORCH_PATCHES !== '0';
const PATCHES_DIR = process.env.PATCHES_DIR || 'patches/pending';

// Register each service's task type -> handler function here. A handler may be async.
const SERVICE_HANDLERS = {
  'age-backfill-scan': runAgeBackfillScan,
  'image-generate': runImageGenerate,
  'image-finalize': runImageFinalize,
  'audio-generate': runAudioGenerate,
  'arbitrate': runArbitrate,
  'fact-research': runFactResearch,
  'audio-invocation': runAudioInvocation, // "Add closing prayer" to existing Saint recordings (2026-09-27)
  'source-find': runJerome, // Jerome: finds and ranks sources for an article job, logs to article-log.json (2026-10-08)
  'article-write': runArticleWrite, // Augustine: drafts one article from Jerome's saved sources, writes drafts/<id>.json (2026-10-09)
  'ledger-build': runLedgerBuild, // source-proof ledger per entry, writes ledger/<id>.json (2026-10-06)
};

function nowIso(){ return new Date().toISOString(); }

function writeSummary(text){
  mkdirSync(dirname(SUMMARY_PATH), { recursive: true });
  writeFileSync(SUMMARY_PATH, text.endsWith('\n') ? text : text + '\n');
}

// Keeps only the MAX_COMPLETED_KEPT most-recently-updated finished tasks (see FINISHED_STATUSES)
// and drops the rest from workLog.tasks outright — no archive. Tasks that aren't finished
// (queued, in_progress, awaiting_review) are never touched by this, regardless of age. Order of
// the surviving tasks is left exactly as it was; this only decides which finished tasks survive,
// not how they're arranged. Returns the number of tasks removed, purely for the run summary.
function pruneCompletedTasks(workLog){
  const finished = workLog.tasks.filter(t => FINISHED_STATUSES.has(t.status));
  if(finished.length <= MAX_COMPLETED_KEPT) return 0;

  const keepIds = new Set(
    [...finished]
      .sort((a, b) => (b.updatedAt || '').localeCompare(a.updatedAt || ''))
      .slice(0, MAX_COMPLETED_KEPT)
      .map(t => t.id)
  );

  const before = workLog.tasks.length;
  workLog.tasks = workLog.tasks.filter(t => !FINISHED_STATUSES.has(t.status) || keepIds.has(t.id));
  return before - workLog.tasks.length;
}

// ---------------------------------------------------------------------------------------------
// Git plumbing. See the PUBLISHING note in the file header for why none of this rebases.
// ---------------------------------------------------------------------------------------------

function shOut(cmd){
  return execSync(cmd, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

function currentBranch(){
  try{
    const b = shOut('git rev-parse --abbrev-ref HEAD').trim();
    return (b && b !== 'HEAD') ? b : 'main';
  }catch(_e){ return 'main'; }
}

// execSync-based sleep — every caller here is synchronous, so a promise-based delay would need
// this whole chain to become async for no real benefit.
function sleepMs(ms){
  try{ execSync('sleep ' + (Math.max(ms, 0) / 1000).toFixed(2), { stdio: 'ignore' }); }catch(_e){}
}

function isTracked(path){
  try{ execSync('git ls-files --error-unmatch -- ' + JSON.stringify(path), { stdio: 'ignore' }); return true; }
  catch(_e){ return false; }
}

// The remote's current copy of a JSON file, or null if it isn't there / isn't parseable.
function readRemoteJson(branch, path){
  try{ return JSON.parse(shOut('git show origin/' + branch + ':' + path)); }
  catch(_e){ return null; }
}

// Merge of workLog.json, done IN PLACE so that live references held by main() (the `batch` array,
// pendingDataCommitTasks) keep pointing at the same task objects. Our own task objects win for any
// id we already know about — this run is the authority on the tasks it is currently executing —
// and anything the remote has that we don't (a task queued from the app mid-run, say) is appended
// rather than dropped.
function mergeWorkLogFromRemote(workLog, remote){
  if(!remote || !Array.isArray(remote.tasks)) return;
  const ourIds = new Set(workLog.tasks.map(t => t && t.id).filter(Boolean));
  const incoming = remote.tasks.filter(t => t && t.id && !ourIds.has(t.id));
  if(incoming.length) workLog.tasks.push(...incoming);
  for(const [key, val] of Object.entries(remote)){
    if(key === 'tasks') continue;
    if(!(key in workLog)) workLog[key] = val;
  }
}

// Stage `filePaths`, commit, push — and on rejection, resync to the remote tip, re-apply this
// run's changes on top of it, and try again (GIT_PUSH_RETRIES times, with backoff). `ctx` carries
// whatever in-memory state the re-apply step needs: { workLog?, dataJson? }. Returns true if the
// change actually reached GitHub, false if it never did.
function pushWithResync(filePaths, message, ctx){
  if(!filePaths || !filePaths.length) return true;
  const branch = currentBranch();
  const wantsWorkLog = filePaths.includes(WORKLOG_PATH);
  const wantsData = filePaths.includes(DATA_PATH);

  for(let attempt = 0; attempt <= GIT_PUSH_RETRIES; attempt++){
    try{
      // A file that is neither on disk nor tracked (an old recording that an earlier run already
      // removed, say) has nothing to stage: skip it and carry on, instead of letting git's
      // "pathspec did not match" fail the whole push. Worked out again each attempt, because a
      // resync moves what is tracked.
      const addable = filePaths.filter(p => existsSync(p) || isTracked(p));
      const missing = filePaths.filter(p => !addable.includes(p));
      if(missing.length) console.log('Nothing to stage for (already gone): ' + missing.join(', '));
      const addArgs = addable.map(p => JSON.stringify(p)).join(' ');
      if(addArgs) execSync('git add ' + addArgs, { stdio: 'inherit' });
      // Nothing staged is not an error — a handler can legitimately report success without having
      // changed a tracked file's bytes, and after a resync the remote may already hold our change.
      try{ execSync('git diff --cached --quiet'); return true; }
      catch(_e){ /* there IS a staged diff — fall through and commit it */ }
      execSync('git commit -m ' + JSON.stringify(message), { stdio: 'inherit' });
      execSync('git push', { stdio: 'inherit' });
      return true;
    }catch(err){
      if(attempt >= GIT_PUSH_RETRIES){
        console.warn('Push failed after ' + (GIT_PUSH_RETRIES + 1) + ' attempts, giving up on: ' +
          message + ' — ' + err.message);
        return false;
      }
      console.warn('Push rejected (attempt ' + (attempt + 1) + ' of ' + (GIT_PUSH_RETRIES + 1) +
        '); resyncing to origin/' + branch + ' and re-applying: ' + err.message);
      try{
        // Drop our unpushed commits and re-point at the remote tip. --mixed leaves the working
        // tree alone, so generated files (images, audio) written by this run are still on disk;
        // only the index and HEAD move. Nothing is rebased, so nothing can conflict.
        execSync('git fetch origin ' + branch, { stdio: 'inherit' });
        execSync('git reset --mixed origin/' + branch, { stdio: 'inherit' });

        if(wantsWorkLog && ctx && ctx.workLog){
          mergeWorkLogFromRemote(ctx.workLog, readRemoteJson(branch, WORKLOG_PATH));
          writeFileSync(WORKLOG_PATH, JSON.stringify(ctx.workLog, null, 2) + '\n');
        }
        if(wantsData && ctx && ctx.dataJson){
          const merged = mergeDataOntoRemote(readRemoteJson(branch, DATA_PATH), ctx.dataJson, DATA_BASELINE);
          writeFileSync(DATA_PATH, JSON.stringify(merged, null, 1) + '\n');
        }
      }catch(resyncErr){
        console.warn('Resync itself failed: ' + resyncErr.message);
      }
      sleepMs(GIT_RETRY_BASE_MS * Math.pow(2, attempt));
    }
  }
  return false;
}

// Writes the in-memory dataJson to disk (if it's one of the paths) and commits exactly the given
// file paths — never a blanket `git add -A`, so a handler can only ever affect the files it
// actually named. Returns true on success, false if the change couldn't be published and the
// caller should treat this task as needing a rerun rather than as done.
function commitFiles(dataJson, filePaths, message){
  if(!filePaths || !filePaths.length) return true;
  let paths = filePaths;
  let sentPatches = false;
  if(filePaths.includes(DATA_PATH)){
    const built = USE_PATCHES ? buildOps(dataJson, DATA_BASELINE, DATA_TOP_BASELINE) : { unsupported: 'patches switched off' };
    if(built.unsupported){
      console.warn('Writing data.json the old way: ' + built.unsupported);
      writeFileSync(DATA_PATH, JSON.stringify(dataJson, null, 1) + '\n');
    }else{
      const files = writePatchFiles(built.chunks, PATCHES_DIR, message);
      paths = filePaths.filter(p => p !== DATA_PATH).concat(files);
      sentPatches = true;
      if(files.length) console.log('data.json change goes out as ' + files.length + ' patch file' + (files.length === 1 ? '' : 's') + ': ' + files.join(', '));
    }
  }
  const ok = pushWithResync(paths, message, { dataJson });
  // What was just sent is now the starting point for the next task's patch, so it only carries new changes.
  if(ok && sentPatches){ DATA_BASELINE = snapshotData(dataJson); DATA_TOP_BASELINE = snapshotTop(dataJson); }
  return ok;
}

// Same publishing path as commitFiles, but always for the one file, and best-effort rather than
// fatal: a failed workLog.json push is a lost visibility update, not lost work — the task's real
// outcome already lives in the return value the caller has in hand, and the final write at the end
// of the run (plus orchestrator.yml's trailing commit step) still captures it either way.
function commitWorkLog(workLog, message){
  writeFileSync(WORKLOG_PATH, JSON.stringify(workLog, null, 2) + '\n');
  return pushWithResync([WORKLOG_PATH], message, { workLog });
}

async function main(){
  const workLog = JSON.parse(readFileSync(WORKLOG_PATH, 'utf8'));
  let dataJson = JSON.parse(readFileSync(DATA_PATH, 'utf8'));

  // Taken BEFORE any handler runs, so a later resync-and-retry can tell which entries this run
  // actually modified and merge only those onto the remote's current copy — see DATA_BASELINE.
  DATA_BASELINE = snapshotData(dataJson);
  DATA_TOP_BASELINE = snapshotTop(dataJson);

  if(!Array.isArray(workLog.tasks)){
    throw new Error('workLog.json is missing a "tasks" array.');
  }

  // Any notice from a previous run is cleared here: it described that run's budget, and
  // leaving it up after a fresh run would misreport the current state.
  delete workLog.notice;

  // SELF-HEALING: any task still sitting at `in_progress` when a run STARTS must be an orphan
  // from an earlier run that didn't finish cleanly (crashed, got cancelled, or the job errored
  // out partway through its batch) — never a task actually being worked on right now. That's
  // guaranteed by orchestrator.yml's own `concurrency: group: orchestrator` setting, which
  // serializes runs so two orchestrator jobs can never execute at once; if THIS job is running,
  // nothing else could have claimed these moments ago. Reclaiming them back to `queued` here,
  // before this run claims its own new batch, is what stops a task from being stuck at
  // in_progress forever just because a past run died mid-batch — the very next run (any type,
  // any size) sweeps every orphan up automatically, no manual fix needed. Scoped to ALL orphans
  // regardless of TASK_TYPE, not just this run's requested type — cheap to fix them all every
  // time rather than leaving some stranded. Committed on its own, immediately, so the reclaim is
  // visible even if this run then finds nothing new to do and exits early below.
  // 2026-12-28: finished tasks (done / approved / rejected) older than a week are dropped from the list, so it
  // stays short without anyone tidying it. Errors, queued, running and review tasks are never dropped.
  const pruned = pruneOldFinished(workLog.tasks, Date.now(), 7);
  if(pruned.removed.length){
    workLog.tasks = pruned.kept;
    console.log('Dropped ' + pruned.removed.length + ' finished task(s) older than 7 days.');
  }
  const orphaned = workLog.tasks.filter(t => t.status === 'in_progress');
  let reclaimNote = '';
  if(orphaned.length){
    const reclaimedAt = nowIso();
    orphaned.forEach(t => { t.status = 'queued'; t.updatedAt = reclaimedAt; });
    reclaimNote = 'Reclaimed ' + orphaned.length + ' orphaned in_progress task' +
      (orphaned.length === 1 ? '' : 's') + ' from a previous run back to queued.';
    commitWorkLog(workLog, 'Reclaim ' + orphaned.length + ' orphaned task' + (orphaned.length === 1 ? '' : 's'));
  }
  else if(pruned.removed.length){
    commitWorkLog(workLog, 'Tidy: drop ' + pruned.removed.length + ' finished task' + (pruned.removed.length === 1 ? '' : 's') + ' older than 7 days');
  }

  const queued = workLog.tasks.filter(t =>
    t.status === 'queued' && (!TASK_TYPE || t.type === TASK_TYPE)
  );
  // RUN NOW: runNow tasks first, original order otherwise (sort is stable).
  queued.sort((a, b) => (b.runNow ? 1 : 0) - (a.runNow ? 1 : 0));
  const batch = queued.slice(0, MAX_TASKS);

  if(batch.length === 0){
    const scope = TASK_TYPE ? ' of type "' + TASK_TYPE + '"' : '';
    console.log('No queued tasks' + scope + '. Nothing to do.');
    const prunedCount = pruneCompletedTasks(workLog);
    const summaryText = 'Orchestrator run: no queued tasks' + scope + ' found.' +
      (reclaimNote ? ' ' + reclaimNote : '') +
      (prunedCount > 0 ? ' Pruned ' + prunedCount + ' completed task(s) beyond the last ' + MAX_COMPLETED_KEPT + '.' : '');
    writeSummary(summaryText);
    writeFileSync(WORKLOG_PATH, JSON.stringify(workLog, null, 2) + '\n');
    return;
  }

  const summaryLines = [
    'Orchestrator run: ' + nowIso(),
    'Requested: up to ' + MAX_TASKS + (TASK_TYPE ? ' of type "' + TASK_TYPE + '"' : ' of any type'),
    ''
  ];
  if(reclaimNote) summaryLines.push(reclaimNote, '');
  let deferredCount = 0;
  let deferredReason = '';
  // See DATA.JSON BATCH COMMITS above. Tracks live references into workLog.tasks, not just
  // names/ids — a failed batch commit needs to retroactively correct tasks this same loop
  // already marked 'done' in earlier iterations, before the commit that was supposed to cover
  // them was even attempted (see the dataDirty branch below).
  let pendingDataCommits = 0;
  let pendingDataCommitTasks = [];
  // Commits the accumulated batch and, on failure, retroactively corrects every task in it
  // (except `triggeringTask`, which the caller's own shared `if(!published)` handling covers)
  // from their optimistic 'done' back to an honest 'error' — their content was applied to
  // dataJson in memory, but the commit meant to publish it didn't land, so the change is gone
  // the moment this process exits. Always clears the pending group afterward either way: a
  // successful commit needs no further tracking, and a failed one needs re-queuing by hand, not
  // silent retrying — see the error message itself.
  function flushDataCommitBatch(triggeringTask, label){
    if(!pendingDataCommits) return true;
    const names = pendingDataCommitTasks.map(t => (t.result && t.result.name) || t.entityId || t.id);
    const msg = 'Auto-approved batch: ' + pendingDataCommits + ' entit' +
      (pendingDataCommits === 1 ? 'y' : 'ies') + ' \u2014 ' + names.join(', ');
    const ok = commitFiles(dataJson, [DATA_PATH], msg);
    if(ok){
      summaryLines.push('  \u2192 ' + label + ': published batch of ' + pendingDataCommits + ' auto-approved entit' + (pendingDataCommits === 1 ? 'y' : 'ies'));
    }else{
      const others = pendingDataCommitTasks.filter(t => t !== triggeringTask);
      others.forEach(t => {
        t.status = 'error';
        t.error = 'Applied to data.json in memory, but the batched commit covering it failed \u2014 the change was lost when this run ended. Re-queue this entity to redo it.';
        t.updatedAt = nowIso();
      });
      if(others.length) commitWorkLog(workLog, 'Batch publish failed \u2014 correcting ' + others.length + ' previously-marked-done task(s)');
      summaryLines.push('  \u2717 ' + label + ': batch publish FAILED \u2014 corrected ' + others.length + ' previously-\u201cdone\u201d task(s) to error (work not lost if re-queued, just needs redoing)');
    }
    pendingDataCommits = 0;
    pendingDataCommitTasks = [];
    return ok;
  }

  // Claim the whole batch as in_progress in one commit, before any handler runs — see BATCH
  // CLAIMING in the file-header comment. Tasks whose type has no registered handler are claimed
  // too; the loop below flips them to `error` on its first touch, same as always, just a moment
  // later than before.
  const claimedAt = nowIso();
  batch.forEach(task => { task.status = 'in_progress'; task.updatedAt = claimedAt; });
  summaryLines.push('Claimed ' + batch.length + ' task' + (batch.length === 1 ? '' : 's') + ' as in_progress.', '');
  commitWorkLog(workLog, 'Claim batch: ' + batch.length + ' task' + (batch.length === 1 ? '' : 's') +
    (TASK_TYPE ? ' (' + TASK_TYPE + ')' : ''));

  // One task, start to finish. (Was the body of the batch loop; a function now so the RUN NOW
  // pick-up below can reuse it exactly.)
  async function runOne(task){
    const handler = SERVICE_HANDLERS[task.type];

    if(!handler){
      task.status = 'error';
      task.error = 'No service registered for type "' + task.type + '"';
      task.updatedAt = nowIso();
      summaryLines.push('\u2717 ' + task.id + ' (' + task.type + '): no handler registered');
      commitWorkLog(workLog, 'No handler for ' + task.id);
      return;
    }

    // Once one task in this batch has deferred, the run's budget is gone — every task from here
    // on is un-claimed back to `queued` (it was only ever tentatively claimed by the batch-claim
    // commit above) rather than attempted and failed the same way. No commit here per task; the
    // reverted statuses ride along in the same final writeFileSync/commit every run already does
    // at the bottom of main().
    if(deferredCount > 0){
      task.status = 'queued';
      task.updatedAt = nowIso();
      deferredCount++;
      return;
    }

    // Already `in_progress` from the batch-claim commit above — no separate per-task "Start"
    // commit anymore. Each task's own commit below (Finish/Defer/error) is what flips IT OUT of
    // Running individually, one at a time, as it actually finishes; that's what makes the
    // Running count visibly step down as the batch works through.
    try{
      const out = (await handler(task, dataJson, workLog)) || {};

      if(out.deferred){
        task.status = 'queued';           // back exactly as it was — not an error
        task.updatedAt = nowIso();
        deferredCount++;
        deferredReason = out.reason || 'the service ran out of budget';
        summaryLines.push('\u23f8 ' + task.id + ' (' + task.type + '): deferred \u2014 ' + deferredReason);
        commitWorkLog(workLog, 'Defer ' + task.id);
        return;
      }

      // Publish whatever this task wrote (data.json fields, image files, audio files) BEFORE
      // marking the task finished — a task should never claim to be done/awaiting_review while
      // its actual output is still sitting uncommitted in this run's working copy.
      let published = true;
      if(out.filesToCommit && out.filesToCommit.length){
        const msg = (out.awaitingReview ? 'Generate candidates' : 'Apply') + ' — ' + task.id;
        published = commitFiles(dataJson, out.filesToCommit, msg);
      }else if(out.dataDirty){
        // Batched path — see DATA.JSON BATCH COMMITS at the top of this file. dataJson was
        // already mutated in place by the handler; this just decides WHEN to actually push it.
        pendingDataCommits++;
        pendingDataCommitTasks.push(task);
        if(pendingDataCommits >= DATA_COMMIT_BATCH_SIZE){
          published = flushDataCommitBatch(task, 'Finish ' + task.id);
        }
      }

      if(!published){
        task.status = 'error';
        task.error = 'Generated successfully but could not publish \u2014 the repo changed underneath this run. Rerun the orchestrator to retry (this will redo the generation).';
        task.updatedAt = nowIso();
        summaryLines.push('\u2717 ' + task.id + ' (' + task.type + '): generated but publish failed, see error');
        commitWorkLog(workLog, 'Publish failed for ' + task.id);
        return;
      }

      task.status = out.awaitingReview ? 'awaiting_review' : 'done';
      task.result = out.result;
      task.error = null;
      task.updatedAt = nowIso();
      summaryLines.push(
        (out.awaitingReview ? '\u23f3 ' : '\u2713 ') + task.id + ' (' + task.type + '): ' + out.summary
      );
      if(out.spawnedTasks && out.spawnedTasks.length){
        workLog.tasks.push(...out.spawnedTasks);
        summaryLines.push('  \u2192 spawned ' + out.spawnedTasks.length + ' task(s), status "proposed"');
      }
      commitWorkLog(workLog, 'Finish ' + task.id + ' (' + task.status + ')');
    }catch(err){
      if(err && err.deferred){
        task.status = 'queued';
        task.updatedAt = nowIso();
        deferredCount++;
        deferredReason = err.message || 'the service ran out of budget';
        summaryLines.push('\u23f8 ' + task.id + ' (' + task.type + '): deferred \u2014 ' + deferredReason);
        commitWorkLog(workLog, 'Defer ' + task.id);
        return;
      }
      task.status = 'error';
      task.error = String((err && err.stack) || err);
      task.updatedAt = nowIso();
      summaryLines.push('\u2717 ' + task.id + ' (' + task.type + '): ' + err.message);
      commitWorkLog(workLog, 'Error on ' + task.id);
    }
  }

  for(const task of batch){ delete task.runNow; await runOne(task); }

  // RUN NOW pick-up: before finishing, look for runNow tasks queued while this run was busy (or
  // left over past MAX_TASKS / outside TASK_TYPE), and do those too. Skipped once anything has
  // deferred (the budget is gone). Bounded by RUN_NOW_MAX_EXTRA.
  let extraDone = 0;
  while(deferredCount === 0 && extraDone < RUN_NOW_MAX_EXTRA){
    const branch = currentBranch();
    try{ execSync('git fetch origin ' + branch, { stdio: 'ignore' }); }catch(_e){ break; }
    mergeWorkLogFromRemote(workLog, readRemoteJson(branch, WORKLOG_PATH));
    const next = workLog.tasks.filter(t => t.status === 'queued' && t.runNow).slice(0, RUN_NOW_MAX_EXTRA - extraDone);
    if(!next.length) break;
    const at = nowIso();
    next.forEach(t => { t.status = 'in_progress'; t.updatedAt = at; delete t.runNow; });
    summaryLines.push('', 'Run now: picked up ' + next.length + ' task' + (next.length === 1 ? '' : 's') + ' queued during this run.');
    commitWorkLog(workLog, 'Claim run-now: ' + next.length + ' task' + (next.length === 1 ? '' : 's'));
    for(const task of next){ await runOne(task); extraDone++; }
  }

  if(deferredCount > 0){
    // Plain language, no jargon — this is read in the app by someone deciding whether to try
    // again, not by someone debugging.
    workLog.notice = deferredCount + ' task' + (deferredCount === 1 ? '' : 's') +
      ' left queued: ' + deferredReason + '. Nothing failed \u2014 run again later to pick up where this stopped.';
    summaryLines.push('', workLog.notice);
  }

  // Final flush for a partial data-commit batch (fewer than DATA_COMMIT_BATCH_SIZE when the loop
  // above ran out of tasks) — the server-side equivalent of tkFlushDeferredPublish() in index.html
  // (v398). Without this, a run that auto-approves, say, 7 entities and then has nothing left
  // queued would leave those 7 changes sitting correctly applied in dataJson (in memory) with no
  // commit ever made for them — not an error, just silently gone the moment this process exits.
  // Runs regardless of how the loop above ended (completed normally, ran out of budget mid-batch,
  // or hit MAX_TASKS) — any of those can leave a partial group pending. No single task "triggers"
  // this the way the mid-run threshold check does, so passing null as the triggering task to the
  // shared helper is deliberate: every task in the pending group gets corrected on failure, not
  // all-but-one.
  flushDataCommitBatch(null, 'Final flush');

  const prunedCount = pruneCompletedTasks(workLog);
  if(prunedCount > 0){
    summaryLines.push('', 'Pruned ' + prunedCount + ' completed task(s) (done/rejected/error) beyond the last ' + MAX_COMPLETED_KEPT + ' \u2014 not archived.');
  }

  writeFileSync(WORKLOG_PATH, JSON.stringify(workLog, null, 2) + '\n');

  const skipped = queued.length - batch.length;
  if(skipped > 0){
    summaryLines.push('', skipped + ' additional queued task(s) left for next run (max_tasks=' + MAX_TASKS + ').');
  }

  writeSummary(summaryLines.join('\n'));
  console.log(summaryLines.join('\n'));
}

main().catch(err => { console.error(err); process.exit(1); });
