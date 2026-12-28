// Drops finished tasks (done / approved / rejected) that were last touched more than `days` days ago.
// Failed (error), queued, running and review tasks are never dropped. Returns { kept, removed }.
export const FINISHED = ['done', 'approved', 'rejected'];
export function pruneOldFinished(tasks, nowMs, days = 7){
  const cutoff = nowMs - days * 86400000;
  const kept = [], removed = [];
  for(const t of tasks){
    const at = Date.parse(t.updatedAt || t.createdAt || '');
    if(FINISHED.includes(t.status) && Number.isFinite(at) && at < cutoff) removed.push(t); else kept.push(t);
  }
  return { kept, removed };
}
