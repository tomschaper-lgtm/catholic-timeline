// Shared data.json merge helpers (extracted from orchestrator.mjs so they can be tested).

// Snapshot of every id-bearing item in each top-level array, keyed by array name then id. Used to
// work out which items THIS run actually changed — see DATA_BASELINE.
export function snapshotData(dataJson){
  const snap = {};
  for(const [key, val] of Object.entries(dataJson || {})){
    if(!Array.isArray(val)) continue;
    const m = new Map();
    for(const item of val){
      if(item && item.id != null) m.set(String(item.id), JSON.stringify(item));
    }
    snap[key] = m;
  }
  return snap;
}

// Three-way merge of data.json: start from the REMOTE's current version, then lay only the items
// this run actually changed (compared against DATA_BASELINE) on top, by id. An item we never
// touched keeps the remote's version, so a concurrent edit from the CMS or another process
// survives instead of being overwritten by the stale copy we read at startup. Deletions are
// deliberately not propagated — this runner never removes entries, so a missing item means "the
// remote knows about something we don't," not "we deleted it."
export function mergeDataOntoRemote(remote, dataJson, baseline){
  if(!remote || typeof remote !== 'object' || Array.isArray(remote)) return dataJson;
  const out = { ...remote };
  for(const [key, ourVal] of Object.entries(dataJson || {})){
    if(!Array.isArray(ourVal)){
      if(!(key in out)) out[key] = ourVal;
      continue;
    }
    if(!Array.isArray(remote[key])){ out[key] = ourVal; continue; }

    const base = (baseline && baseline[key]) || new Map();
    const byId = new Map();
    const order = [];
    for(const item of remote[key]){
      const id = item && item.id != null ? String(item.id) : null;
      if(id === null){ continue; }
      if(!byId.has(id)) order.push(id);
      byId.set(id, item);
    }
    for(const item of ourVal){
      if(!item || item.id == null) continue;
      const id = String(item.id);
      const baseStr = base.get(id);
      const changedByThisRun = baseStr !== JSON.stringify(item);
      if(!changedByThisRun) continue;
      const remoteItem = byId.get(id);
      if(!byId.has(id)) order.push(id);
      // Field level (single-writer phase 1): when the remote already has this item and we know how
      // it looked when this run started, lay over ONLY the fields this run changed. A story whose
      // audio we just recorded keeps an article someone edited meanwhile, and the reverse.
      if(remoteItem && baseStr !== undefined && typeof remoteItem === 'object'){
        let baseObj = null;
        try{ baseObj = JSON.parse(baseStr); }catch(_e){ baseObj = null; }
        if(baseObj && typeof baseObj === 'object'){
          const merged = { ...remoteItem };
          const keys = new Set([...Object.keys(item), ...Object.keys(baseObj)]);
          for(const k of keys){
            const nowStr = (k in item) ? JSON.stringify(item[k]) : undefined;
            const wasStr = (k in baseObj) ? JSON.stringify(baseObj[k]) : undefined;
            if(nowStr === wasStr) continue;
            if(k in item) merged[k] = item[k]; else delete merged[k];
          }
          byId.set(id, merged);
          continue;
        }
      }
      byId.set(id, item);
    }
    out[key] = order.map(id => byId.get(id)).filter(Boolean);
  }
  return out;
}

