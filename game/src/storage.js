// Career persistence in localStorage; harmless when storage is unavailable.
const KEY = 'low-ledger-career-v4';
export function saveCareer(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify({
      banked: state.banked, pot: state.pot, campaign: state.campaign,
      stats: state.stats, seen: [...state.seen], modeId: state.modeId,
      lastDefeat: state.lastDefeat,
    }));
  } catch (e) { /* private mode: play on without saving */ }
}
export function loadCareer(state) {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const data = JSON.parse(raw);
    state.banked = data.banked || 0; state.pot = data.pot || 0;
    state.campaign = data.campaign || state.campaign;
    state.stats = { ...state.stats, ...(data.stats || {}) };
    state.seen = new Set(data.seen || []);
    state.modeId = data.modeId || 'duel';
    state.lastDefeat = data.lastDefeat || null;
    return true;
  } catch (e) { return false; }
}
