/* ==========================================================================
   NOVA Draw · 星核之夜  —— 互动逻辑
   纯原生 JavaScript，无构建步骤、无外部依赖。
   ========================================================================== */
(function () {
  'use strict';

  const NovaData = window.NovaData;
  const PRIZE_COLORS = NovaData.PRIZE_COLORS;
  const COLOR_KEYS = NovaData.PRIZE_COLOR_KEYS;
  const LIMITS = NovaData.LIMITS;
  const STORAGE_KEY = 'nova-gala-draw-v1';
  const TABS = ['prizes', 'roster', 'history', 'settings'];
  const REDUCED = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ------------------------------------------------------------------------
     Icons
     ------------------------------------------------------------------------ */

  const ICON = {
    play: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M8 5.3v13.4L19 12 8 5.3Z"/></svg>',
    spark: '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true"><path d="M12 2.7c.55 4.5 2.65 6.6 7.15 7.15-4.5.55-6.6 2.65-7.15 7.15-.55-4.5-2.65-6.6-7.15-7.15C9.35 9.3 11.45 7.2 12 2.7Z"/><path opacity=".55" d="M19.1 15.2c.2 1.8.95 2.55 2.75 2.75-1.8.2-2.55.95-2.75 2.75-.2-1.8-.95-2.55-2.75-2.75 1.8-.2 2.55-.95 2.75-2.75Z"/></svg>',
    arrowRight: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
    list: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3.6 6h.01M3.6 12h.01M3.6 18h.01" stroke-width="2.6"/></svg>',
    plus: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    users: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M16 19v-1.6a3.4 3.4 0 0 0-3.4-3.4H6.4A3.4 3.4 0 0 0 3 17.4V19"/><circle cx="9.5" cy="7.5" r="3.2"/><path d="M21 19v-1.4a3.4 3.4 0 0 0-2.5-3.3M15.8 4.5a3.2 3.2 0 0 1 0 6.2"/></svg>',
    sliders: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h7M15 7h5M4 17h5M13 17h7"/><circle cx="13" cy="7" r="2"/><circle cx="11" cy="17" r="2"/></svg>',
    settings: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h7M15 7h5M4 17h5M13 17h7"/><circle cx="13" cy="7" r="2"/><circle cx="11" cy="17" r="2"/></svg>',
    undo: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 7 4 12l5 5M4 12h9a6 6 0 0 1 6 6"/></svg>',
    volumeOn: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3l4 3.2V6.3L7 9.5H4Z" fill="currentColor" stroke="none"/><path d="M15 8.5a5 5 0 0 1 0 7M17.8 6a8.5 8.5 0 0 1 0 12"/></svg>',
    volumeOff: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3l4 3.2V6.3L7 9.5H4Z" fill="currentColor" stroke="none"/><path d="m16 9 5 6M21 9l-5 6"/></svg>',
    download: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m0 0 4.5-4.5M12 15l-4.5-4.5M4 20h16"/></svg>',
    upload: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 20h16"/></svg>',
    trash: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3M6.5 7l1 13h9l1-13M10 11v5M14 11v5"/></svg>',
    chevUp: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>',
    chevDown: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
    x: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    search: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>'
  };

  /* ------------------------------------------------------------------------
     Small utilities
     ------------------------------------------------------------------------ */

  const ESC_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const TAU = Math.PI * 2;

  function byId(id) { return document.getElementById(id); }
  function qs(selector, root) { return (root || document).querySelector(selector); }
  function qsa(selector, root) { return Array.prototype.slice.call((root || document).querySelectorAll(selector)); }
  function esc(value) { return String(value == null ? '' : value).replace(/[&<>"']/g, function (ch) { return ESC_MAP[ch]; }); }
  function pad2(value) { return String(Math.max(0, parseInt(value, 10) || 0)).padStart(2, '0'); }
  function clamp(value, min, max) { return Math.max(min, Math.min(max, value)); }
  function clampInt(value, fallback, min, max) {
    const n = parseInt(value, 10);
    if (!Number.isFinite(n)) return fallback;
    return clamp(n, min, max);
  }
  function uid(prefix) { return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 8); }
  function debounce(fn, wait) {
    let timer = null;
    return function () {
      const context = this;
      const args = arguments;
      clearTimeout(timer);
      timer = setTimeout(function () { fn.apply(context, args); }, wait);
    };
  }
  function cleanText(value, fallback, maxLength) {
    if (value == null) return fallback;
    const s = String(value).replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim();
    if (!s) return fallback;
    return s.slice(0, maxLength);
  }
  function randomInt(max) {
    if (max <= 0) return 0;
    const cryptoObj = window.crypto || window.msCrypto;
    if (cryptoObj && cryptoObj.getRandomValues) {
      const limit = Math.floor(0x100000000 / max) * max;
      const buffer = new Uint32Array(1);
      let value = 0;
      do { cryptoObj.getRandomValues(buffer); value = buffer[0]; } while (value >= limit);
      return value % max;
    }
    return Math.floor(Math.random() * max);
  }
  function sampleUnique(items, count) {
    const copy = items.slice();
    const take = Math.min(count, copy.length);
    for (let i = 0; i < take; i += 1) {
      const j = i + randomInt(copy.length - i);
      const temp = copy[i];
      copy[i] = copy[j];
      copy[j] = temp;
    }
    return copy.slice(0, take);
  }
  function normalizeDate(value) {
    if (typeof value === 'string' || typeof value === 'number') {
      const d = new Date(value);
      if (!Number.isNaN(d.getTime())) return d.toISOString();
    }
    return new Date().toISOString();
  }
  function formatDateTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return String(d.getMonth() + 1).padStart(2, '0') + '月' + String(d.getDate()).padStart(2, '0') + '日 ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function formatClock(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '—';
    return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
  }
  function formatCsvTime(iso) {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const h = String(d.getHours()).padStart(2, '0');
    const mi = String(d.getMinutes()).padStart(2, '0');
    const s = String(d.getSeconds()).padStart(2, '0');
    return y + '-' + m + '-' + day + ' ' + h + ':' + mi + ':' + s;
  }
  function dateStamp(date) {
    const d = date || new Date();
    return d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + String(d.getHours()).padStart(2, '0') + String(d.getMinutes()).padStart(2, '0');
  }
  function colorOf(key) { return PRIZE_COLORS[key] || PRIZE_COLORS.mint; }
  function getAccentKey() {
    if (state && state.ui && state.ui.mode === 'finale') return 'gold';
    const prize = state ? getActivePrize() : null;
    return prize && PRIZE_COLORS[prize.color] ? prize.color : 'mint';
  }

  /* ------------------------------------------------------------------------
     Runtime state
     ------------------------------------------------------------------------ */

  let appEl = null;
  let state = null;
  let rollState = null;
  let tickTimer = null;
  let drawerOpen = false;
  let drawerTab = 'prizes';
  let drawerPrevFocus = null;
  let modalOpen = false;
  let modalCtx = null;
  let modalPrevFocus = null;
  let rosterQuery = '';
  let volumeSaveTimer = null;
  let storageUnavailable = false;
  let storageWarned = false;
  let restoredBadState = false;
  let toastSeq = 0;
  const sound = new window.NovaSoundEngine();

  let starCanvas = null, starCtx = null, starW = 0, starH = 0, starDpr = 1, stars = [], shooters = [], starRaf = 0, starLast = 0;
  let fxCanvas = null, fxCtx = null, fxW = 0, fxH = 0, fxDpr = 1, confetti = [], fxRaf = 0, fxLast = 0;

  /* ------------------------------------------------------------------------
     State helpers
     ------------------------------------------------------------------------ */

  function getActivePrize() {
    if (!state) return null;
    return state.prizes.find(function (prize) { return prize.id === state.activePrizeId; }) || null;
  }
  function prizeDrawn(prizeId) {
    if (!state) return 0;
    let count = 0;
    for (let i = 0; i < state.history.length; i += 1) {
      if (state.history[i].prizeId === prizeId) count += state.history[i].winners.length;
    }
    return count;
  }
  function totalDrawn() {
    if (!state) return 0;
    let count = 0;
    for (let i = 0; i < state.history.length; i += 1) count += state.history[i].winners.length;
    return count;
  }
  function totalSlots() {
    if (!state) return 0;
    return state.prizes.reduce(function (sum, prize) { return sum + prize.total; }, 0);
  }
  function plannedRounds() {
    if (!state) return 0;
    return state.prizes.reduce(function (sum, prize) { return sum + Math.max(1, Math.ceil(prize.total / prize.batch)); }, 0);
  }
  function allDone() {
    return !!(state && state.prizes.length && state.prizes.every(function (prize) { return prizeDrawn(prize.id) >= prize.total; }));
  }
  function winnerIdSet() {
    const ids = new Set();
    if (!state) return ids;
    state.history.forEach(function (round) {
      round.winners.forEach(function (winner) { if (winner.id) ids.add(winner.id); });
    });
    return ids;
  }
  function getEligible() {
    if (!state) return [];
    if (state.settings.allowRepeat) return state.participants.slice();
    const won = winnerIdSet();
    return state.participants.filter(function (person) { return !won.has(person.id); });
  }
  function getNextAvailablePrize(afterId) {
    if (!state || !state.prizes.length) return null;
    let start = state.prizes.findIndex(function (prize) { return prize.id === afterId; });
    if (start < 0) start = state.prizes.length - 1;
    for (let step = 1; step <= state.prizes.length; step += 1) {
      const prize = state.prizes[(start + step) % state.prizes.length];
      if (prizeDrawn(prize.id) < prize.total) return prize;
    }
    return null;
  }
  function getLastRevealRound() {
    if (!state || !state.ui || !state.ui.lastRoundId) return null;
    return state.history.find(function (round) { return round.id === state.ui.lastRoundId; }) || null;
  }
  function getRoundInfo() {
    if (!state) return { no: 1, total: 1 };
    const planned = Math.max(plannedRounds(), state.history.length, 1);
    const mode = state.ui.mode;
    if (mode === 'finale') return { no: planned, total: planned };
    if (mode === 'rolling') {
      const no = state.history.length + 1;
      return { no: no, total: Math.max(planned, no) };
    }
    if (mode === 'revealed') {
      const last = getLastRevealRound();
      if (last) {
        const no = last.roundNo || state.history.length;
        return { no: no, total: Math.max(planned, no) };
      }
    }
    const no = Math.min(state.history.length + 1, planned);
    return { no: no, total: planned };
  }
  function getUpcomingCount(prize) {
    if (!prize) return 0;
    const remaining = Math.max(0, prize.total - prizeDrawn(prize.id));
    return Math.max(0, Math.min(prize.batch, remaining, getEligible().length));
  }
  function getIntensity(prize) {
    if (!prize) return 0;
    if (prize.total <= 1) return 2;
    if (prize.total <= 2) return 1;
    const index = state.prizes.findIndex(function (item) { return item.id === prize.id; });
    return index >= state.prizes.length - 2 ? 1 : 0;
  }

  function reconcileState(options) {
    const opts = options || {};
    if (!state) return;
    if (!state.prizes.length) {
      state.activePrizeId = null;
      state.ui.mode = 'idle';
      state.ui.lastRoundId = null;
      return;
    }
    if (!state.prizes.some(function (prize) { return prize.id === state.activePrizeId; })) {
      const pending = state.prizes.find(function (prize) { return prizeDrawn(prize.id) < prize.total; });
      state.activePrizeId = (pending || state.prizes[0]).id;
    }
    if (state.ui.mode === 'rolling') return;

    const all = allDone();
    const last = state.history.find(function (round) { return round.id === state.ui.lastRoundId; }) || null;
    const lastRoundValid = !!(last && state.prizes.some(function (prize) { return prize.id === last.prizeId; }));

    if (state.ui.mode === 'revealed') {
      if (lastRoundValid) state.activePrizeId = last.prizeId;
      else { state.ui.mode = 'idle'; state.ui.lastRoundId = null; }
    }
    if (state.ui.mode === 'finale' && !all) state.ui.mode = 'idle';
    if (state.ui.mode === 'idle') {
      state.ui.lastRoundId = null;
      if (all) {
        state.ui.mode = 'finale';
      } else if (!opts.keepActive) {
        const active = getActivePrize();
        if (active && prizeDrawn(active.id) >= active.total) {
          const next = getNextAvailablePrize(active.id);
          if (next) state.activePrizeId = next.id;
        }
      }
    }
    if (state.ui.mode === 'finale') state.ui.lastRoundId = null;
  }

  function normalizeState(raw) {
    if (!raw || typeof raw !== 'object') throw new Error('Invalid state');
    const event = {
      title: cleanText(raw.event && raw.event.title, '星核之夜', LIMITS.eventTitleLength) || '星核之夜',
      edition: cleanText(raw.event && raw.event.edition, '2026 ANNUAL GALA', LIMITS.eventEditionLength) || '2026 ANNUAL GALA'
    };

    const participants = [];
    const participantIds = new Set();
    if (Array.isArray(raw.participants)) {
      for (let i = 0; i < raw.participants.length; i += 1) {
        if (participants.length >= LIMITS.participants) break;
        const p = raw.participants[i];
        if (!p) continue;
        const name = cleanText(p.name, '', LIMITS.nameLength);
        if (!name) continue;
        let id = typeof p.id === 'string' && p.id ? p.id : uid('p');
        while (participantIds.has(id)) id = uid('p');
        participantIds.add(id);
        participants.push({
          id: id,
          no: cleanText(p.no, '', LIMITS.noLength),
          name: name,
          dept: cleanText(p.dept, '', LIMITS.deptLength)
        });
      }
    }

    const prizes = [];
    const prizeIds = new Set();
    if (Array.isArray(raw.prizes)) {
      for (let i = 0; i < raw.prizes.length; i += 1) {
        if (prizes.length >= LIMITS.prizes) break;
        const p = raw.prizes[i];
        if (!p) continue;
        const name = cleanText(p.name, '', LIMITS.prizeNameLength);
        if (!name) continue;
        let id = typeof p.id === 'string' && p.id ? p.id : uid('prize');
        while (prizeIds.has(id)) id = uid('prize');
        prizeIds.add(id);
        let total = clampInt(p.total, 1, 1, LIMITS.maxPrizeTotal);
        let batch = clampInt(p.batch, Math.min(total, 5), 1, Math.min(LIMITS.maxBatch, total));
        const color = COLOR_KEYS.indexOf(p.color) >= 0 ? p.color : COLOR_KEYS[prizes.length % COLOR_KEYS.length];
        prizes.push({ id: id, name: name, total: total, batch: batch, color: color });
      }
    }

    const history = [];
    if (Array.isArray(raw.history)) {
      for (let i = 0; i < raw.history.length && history.length < 500; i += 1) {
        const r = raw.history[i];
        if (!r || !Array.isArray(r.winners)) continue;
        const winners = [];
        const seen = new Set();
        for (let j = 0; j < r.winners.length && winners.length < 500; j += 1) {
          const w = r.winners[j];
          if (!w) continue;
          const name = cleanText(w.name, '', LIMITS.nameLength);
          if (!name) continue;
          const key = [w.id || '', name, w.dept || '', w.no || ''].join('\u241F');
          if (seen.has(key)) continue;
          seen.add(key);
          winners.push({
            id: typeof w.id === 'string' ? w.id : '',
            name: name,
            dept: cleanText(w.dept, '', LIMITS.deptLength),
            no: cleanText(w.no, '', LIMITS.noLength)
          });
        }
        if (!winners.length) continue;
        let roundId = typeof r.id === 'string' && r.id ? r.id : uid('round');
        while (history.some(function (item) { return item.id === roundId; })) roundId = uid('round');
        const prizeId = typeof r.prizeId === 'string' ? r.prizeId : '';
        const knownPrize = prizes.find(function (prize) { return prize.id === prizeId; }) || null;
        const prizeName = cleanText(r.prizeName, knownPrize ? knownPrize.name : '奖项', LIMITS.prizeNameLength) || '奖项';
        const prizeColor = COLOR_KEYS.indexOf(r.prizeColor) >= 0 ? r.prizeColor : (knownPrize ? knownPrize.color : 'mint');
        history.push({
          id: roundId,
          prizeId: prizeId,
          prizeName: prizeName,
          prizeColor: prizeColor,
          roundNo: clampInt(r.roundNo, history.length + 1, 1, 99999),
          winners: winners,
          at: normalizeDate(r.at)
        });
      }
    }

    const drawnMap = new Map();
    history.forEach(function (round) {
      drawnMap.set(round.prizeId, (drawnMap.get(round.prizeId) || 0) + round.winners.length);
    });
    prizes.forEach(function (prize) {
      const drawn = drawnMap.get(prize.id) || 0;
      if (drawn > prize.total) prize.total = drawn;
      if (prize.batch > prize.total) prize.batch = Math.max(1, prize.total);
      if (prize.batch > LIMITS.maxBatch) prize.batch = LIMITS.maxBatch;
    });
    const prizeMap = new Map(prizes.map(function (prize) { return [prize.id, prize]; }));
    history.forEach(function (round) {
      const prize = prizeMap.get(round.prizeId);
      if (prize) {
        round.prizeName = prize.name;
        round.prizeColor = prize.color;
      }
    });
    /* 轮次始终连续编号：删除奖项或导入备份后不会出现重复的 ROUND 编号。 */
    history.forEach(function (round, index) { round.roundNo = index + 1; });

    const settings = {
      sound: !(raw.settings && raw.settings.sound === false),
      ambient: !!(raw.settings && raw.settings.ambient === true),
      volume: clampInt(raw.settings && raw.settings.volume, 70, 0, 100),
      allowRepeat: !!(raw.settings && raw.settings.allowRepeat === true),
      hostMode: !(raw.settings && raw.settings.hostMode === false)
    };

    let activePrizeId = prizes.some(function (prize) { return prize.id === raw.activePrizeId; }) ? raw.activePrizeId : null;
    let mode = raw.ui && ['idle', 'revealed', 'finale'].indexOf(raw.ui.mode) >= 0 ? raw.ui.mode : 'idle';
    let lastRoundId = raw.ui && typeof raw.ui.lastRoundId === 'string' ? raw.ui.lastRoundId : null;
    const all = prizes.length > 0 && prizes.every(function (prize) { return (drawnMap.get(prize.id) || 0) >= prize.total; });

    if (mode === 'revealed') {
      const last = history.find(function (round) { return round.id === lastRoundId; }) || null;
      if (!last || !prizeMap.has(last.prizeId)) {
        mode = 'idle';
        lastRoundId = null;
      } else {
        activePrizeId = last.prizeId;
      }
    }
    if (mode === 'finale' && !all) mode = 'idle';
    if (mode === 'idle' && all) mode = 'finale';
    if (!prizes.length) { mode = 'idle'; lastRoundId = null; activePrizeId = null; }
    if (mode !== 'revealed') lastRoundId = null;

    if (!activePrizeId) {
      const pending = prizes.find(function (prize) { return (drawnMap.get(prize.id) || 0) < prize.total; }) || prizes[0];
      activePrizeId = pending ? pending.id : null;
    }
    if (mode === 'idle' && activePrizeId) {
      const current = prizeMap.get(activePrizeId);
      if (current && (drawnMap.get(current.id) || 0) >= current.total) {
        const start = prizes.findIndex(function (prize) { return prize.id === current.id; });
        for (let step = 1; step <= prizes.length; step += 1) {
          const candidate = prizes[(start + step) % prizes.length];
          if ((drawnMap.get(candidate.id) || 0) < candidate.total) { activePrizeId = candidate.id; break; }
        }
      }
    }

    return {
      version: 1,
      event: event,
      participants: participants,
      prizes: prizes,
      history: history,
      activePrizeId: activePrizeId,
      settings: settings,
      ui: { mode: mode, lastRoundId: lastRoundId }
    };
  }

  function loadState() {
    let raw = null;
    try {
      raw = window.localStorage.getItem(STORAGE_KEY);
    } catch (error) {
      storageUnavailable = true;
    }
    if (raw) {
      try {
        return normalizeState(JSON.parse(raw));
      } catch (error) {
        restoredBadState = true;
      }
    }
    return normalizeState(NovaData.buildDefaultState());
  }

  function saveState() {
    if (storageUnavailable || !state) return;
    try {
      const snapshot = Object.assign({}, state, {
        ui: Object.assign({}, state.ui, { mode: state.ui.mode === 'rolling' ? 'idle' : state.ui.mode })
      });
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch (error) {
      storageUnavailable = true;
      if (!storageWarned) {
        storageWarned = true;
        showToast('浏览器本地存储不可用，刷新页面后数据可能丢失', 3600);
      }
    }
  }

  function soundCall(method) {
    const args = Array.prototype.slice.call(arguments, 1);
    try {
      if (sound && typeof sound[method] === 'function') return sound[method].apply(sound, args);
    } catch (error) {
      console.warn('[NOVA] Sound error:', error);
    }
    return undefined;
  }

  function getPrimaryInfo() {
    if (!state) return { action: 'none', label: '准备中', hint: '', icon: 'spark' };
    if (state.ui.mode === 'rolling') {
      return { action: 'reveal', label: '立即揭晓', hint: '再按空格，锁定本轮幸运星', icon: 'spark' };
    }
    if (state.ui.mode === 'finale') {
      return { action: 'view-winners', label: '查看获奖名单', hint: '全部奖项已完美收官', icon: 'list' };
    }
    if (!state.prizes.length) {
      return { action: 'add-prize', label: '新增奖项', hint: '先设置一个奖项再开始', icon: 'plus' };
    }
    if (allDone()) {
      return {
        action: 'finale',
        label: '圆满收官',
        hint: '最后一轮已揭晓，按空格点亮终章',
        icon: 'spark'
      };
    }

    const prize = getActivePrize();
    if (!prize) {
      const next = getNextAvailablePrize(null);
      return next
        ? { action: 'next-prize', label: '下一奖项 · ' + next.name, hint: '按空格键切换奖项', icon: 'arrowRight', nextId: next.id }
        : { action: 'add-prize', label: '新增奖项', hint: '先设置一个奖项再开始', icon: 'plus' };
    }

    const remaining = prize.total - prizeDrawn(prize.id);
    if (remaining <= 0) {
      const next = getNextAvailablePrize(prize.id);
      if (next) {
        return { action: 'next-prize', label: '下一奖项 · ' + next.name, hint: '按空格键切换奖项', icon: 'arrowRight', nextId: next.id };
      }
      return { action: 'finale', label: '圆满收官', hint: '全部奖项已抽完，按空格点亮终章', icon: 'spark' };
    }

    const eligible = getEligible();
    if (!eligible.length) {
      if (!state.participants.length) {
        return { action: 'open-roster', label: '添加候选人', hint: '候选池为空，先录入名单', icon: 'users' };
      }
      return { action: 'open-settings', label: '候选池已空', hint: '开启「允许重复中奖」或补充名单', icon: 'settings' };
    }

    const count = Math.min(prize.batch, remaining, eligible.length);
    return {
      action: 'start',
      label: state.ui.mode === 'revealed' ? '继续抽奖' : '开始抽奖',
      hint: '本轮 ' + count + ' 位 · ' + eligible.length + ' 位候选',
      icon: 'play'
    };
  }

  /* ------------------------------------------------------------------------
     Canvas · background stars & foreground confetti
     ------------------------------------------------------------------------ */

  function resizeCanvases() {
    const width = Math.max(1, window.innerWidth);
    const height = Math.max(1, window.innerHeight);
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    starW = width; starH = height; starDpr = dpr;
    fxW = width; fxH = height; fxDpr = dpr;

    if (starCanvas && starCtx) {
      starCanvas.width = Math.round(width * dpr);
      starCanvas.height = Math.round(height * dpr);
      starCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeStars();
      if (REDUCED) drawStars(0);
    }
    if (fxCanvas && fxCtx) {
      fxCanvas.width = Math.round(width * dpr);
      fxCanvas.height = Math.round(height * dpr);
      fxCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
  }

  function makeStars() {
    const count = clamp(Math.round((starW * starH) / 9000), 70, 250);
    stars = [];
    for (let i = 0; i < count; i += 1) {
      stars.push({
        x: Math.random() * starW,
        y: Math.random() * starH,
        r: 0.35 + Math.random() * 1.25,
        base: 0.16 + Math.random() * 0.52,
        phase: Math.random() * TAU,
        speed: 0.0007 + Math.random() * 0.0014,
        driftX: (Math.random() - 0.5) * 0.018,
        driftY: 0.006 + Math.random() * 0.024
      });
    }
    shooters = [];
  }

  function drawStars(dt) {
    if (!starCtx) return;
    starCtx.clearRect(0, 0, starW, starH);
    const step = dt || 0;

    for (let i = 0; i < stars.length; i += 1) {
      const s = stars[i];
      s.phase += s.speed * step;
      s.x += s.driftX * step;
      s.y += s.driftY * step;
      if (s.x < -4) s.x = starW + 4;
      if (s.x > starW + 4) s.x = -4;
      if (s.y > starH + 4) s.y = -4;

      const twinkle = 0.55 + 0.45 * Math.sin(s.phase);
      const alpha = s.base * twinkle;
      starCtx.beginPath();
      starCtx.arc(s.x, s.y, s.r, 0, TAU);
      starCtx.fillStyle = 'rgba(191, 222, 255, ' + alpha.toFixed(3) + ')';
      starCtx.fill();

      if (s.r > 1.38) {
        starCtx.beginPath();
        starCtx.arc(s.x, s.y, s.r * 2.6, 0, TAU);
        starCtx.fillStyle = 'rgba(137, 194, 255, ' + (alpha * 0.1).toFixed(3) + ')';
        starCtx.fill();
      }
    }

    if (step > 0) {
      if (Math.random() < 0.0005 * step && shooters.length < 2) {
        shooters.push({
          x: Math.random() * starW * 0.8,
          y: Math.random() * starH * 0.32,
          vx: 6.8 + Math.random() * 5,
          vy: 2.4 + Math.random() * 1.4,
          life: 1,
          len: 70 + Math.random() * 80
        });
      }
      for (let j = shooters.length - 1; j >= 0; j -= 1) {
        const sh = shooters[j];
        sh.x += sh.vx * step;
        sh.y += sh.vy * step;
        sh.life -= 0.014 * step;
        if (sh.life <= 0) { shooters.splice(j, 1); continue; }
        const tailX = sh.x - sh.vx * sh.len / 7;
        const tailY = sh.y - sh.vy * sh.len / 7;
        const grad = starCtx.createLinearGradient(sh.x, sh.y, tailX, tailY);
        grad.addColorStop(0, 'rgba(214, 239, 255, ' + (0.5 * sh.life).toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(155, 204, 255, 0)');
        starCtx.beginPath();
        starCtx.moveTo(sh.x, sh.y);
        starCtx.lineTo(tailX, tailY);
        starCtx.strokeStyle = grad;
        starCtx.lineWidth = 1.3;
        starCtx.lineCap = 'round';
        starCtx.stroke();
      }
    }
  }

  function starFrame(ts) {
    if (!starCtx) return;
    if (!starLast) starLast = ts;
    const dt = clamp((ts - starLast) / 16.667, 0.2, 2.6);
    starLast = ts;
    drawStars(dt);
    starRaf = window.requestAnimationFrame(starFrame);
  }

  function addBurst(x, y, angle, spread, count, power, colors) {
    for (let i = 0; i < count; i += 1) {
      const a = angle + (Math.random() - 0.5) * spread;
      const velocity = power * (0.35 + Math.random() * 0.95);
      const shapeRoll = Math.random();
      confetti.push({
        x: x,
        y: y,
        vx: Math.cos(a) * velocity,
        vy: Math.sin(a) * velocity,
        gravity: 0.105 + Math.random() * 0.05,
        drag: 0.984 + Math.random() * 0.006,
        life: 0,
        ttl: 95 + Math.random() * 85,
        w: 3.5 + Math.random() * 5.5,
        h: 6 + Math.random() * 9,
        color: colors[Math.floor(Math.random() * colors.length)],
        rot: Math.random() * TAU,
        vr: (Math.random() - 0.5) * 0.24,
        wobble: Math.random() * TAU,
        shape: shapeRoll < 0.24 ? 'circle' : (shapeRoll < 0.4 ? 'strip' : 'rect')
      });
    }
    if (!fxRaf && fxCtx) {
      fxLast = performance.now();
      fxRaf = window.requestAnimationFrame(fxFrame);
    }
  }

  function fxFrame(ts) {
    if (!fxCtx) { fxRaf = 0; return; }
    let dt = (ts - fxLast) / 16.667;
    fxLast = ts;
    if (!Number.isFinite(dt) || dt <= 0) dt = 1;
    dt = Math.min(2.4, dt);
    fxCtx.clearRect(0, 0, fxW, fxH);

    for (let i = 0; i < confetti.length; i += 1) {
      const p = confetti[i];
      p.life += dt;
      p.vx *= Math.pow(p.drag, dt);
      p.vy = p.vy * Math.pow(p.drag, dt) + p.gravity * dt;
      p.x += (p.vx + Math.sin(p.life * 0.085 + p.wobble) * 0.35) * dt;
      p.y += p.vy * dt;
      p.rot += p.vr * dt;

      const fade = p.life < p.ttl - 26 ? 1 : Math.max(0, (p.ttl - p.life) / 26);
      fxCtx.save();
      fxCtx.translate(p.x, p.y);
      fxCtx.rotate(p.rot);
      fxCtx.globalAlpha = fade;
      fxCtx.fillStyle = p.color;
      if (p.shape === 'circle') {
        fxCtx.beginPath();
        fxCtx.arc(0, 0, p.w * 0.55, 0, TAU);
        fxCtx.fill();
      } else if (p.shape === 'strip') {
        fxCtx.fillRect(-p.w * 0.35, -p.h * 0.5, p.w * 0.7, p.h * 1.5);
      } else {
        fxCtx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      }
      fxCtx.restore();
    }

    confetti = confetti.filter(function (p) { return p.life < p.ttl && p.y < fxH + 70 && p.x > -80 && p.x < fxW + 80; });
    if (confetti.length && !REDUCED) {
      fxRaf = window.requestAnimationFrame(fxFrame);
    } else {
      fxCtx.clearRect(0, 0, fxW, fxH);
      confetti = [];
      fxRaf = 0;
    }
  }

  function celebrateRound(count, intensity) {
    if (REDUCED || !fxCtx) return;
    const accent = colorOf(getAccentKey());
    const colors = [accent.hex, accent.second, '#ffffff', '#ffd46b', '#7bb8ff'];
    addBurst(fxW * 0.035, fxH * 0.82, -Math.PI / 3.05, 0.52, 42 + Math.min(28, count * 2), 19, colors);
    addBurst(fxW * 0.965, fxH * 0.82, -Math.PI * 1.95 / 3, 0.52, 42 + Math.min(28, count * 2), 19, colors);
    if (intensity >= 1) {
      addBurst(fxW * 0.5, fxH * 0.97, -Math.PI / 2, 1.05, 42, 23, colors);
    }
  }

  function celebrateFinale() {
    if (REDUCED || !fxCtx) return;
    const colors = ['#FFD46B', '#FFF1BC', '#ffffff', '#5eead4', '#7bb8ff', '#ff9db3'];
    addBurst(-20, fxH * 0.76, -Math.PI / 3, 0.42, 38, 25, colors);
    addBurst(fxW + 20, fxH * 0.76, -Math.PI * 2 / 3, 0.42, 38, 25, colors);
    addBurst(fxW * 0.36, fxH * 0.99, -Math.PI / 2, 0.92, 28, 24, colors);
    addBurst(fxW * 0.64, fxH * 0.99, -Math.PI / 2, 0.92, 28, 24, colors);
    addBurst(fxW * 0.5, fxH * 0.96, -Math.PI / 2, 1.25, 46, 29, colors);
    addBurst(fxW * 0.2, -10, Math.PI / 2, 1.3, 9, 9, colors);
    addBurst(fxW * 0.5, -10, Math.PI / 2, 1.4, 11, 9, colors);
    addBurst(fxW * 0.8, -10, Math.PI / 2, 1.3, 9, 9, colors);
  }

  function initCanvas() {
    starCanvas = byId('starCanvas');
    fxCanvas = byId('fxCanvas');
    if (starCanvas && starCanvas.getContext) starCtx = starCanvas.getContext('2d');
    if (fxCanvas && fxCanvas.getContext) fxCtx = fxCanvas.getContext('2d');
    resizeCanvases();
    if (starCtx && !REDUCED) {
      starLast = performance.now();
      starRaf = window.requestAnimationFrame(starFrame);
    } else if (starCtx) {
      drawStars(0);
    }
  }

  /* ------------------------------------------------------------------------
     Toast & screen-reader announcements
     ------------------------------------------------------------------------ */

  function showToast(message, duration) {
    const stack = byId('toastStack');
    if (!stack) return;
    while (stack.children.length >= 3) stack.removeChild(stack.firstElementChild);
    const item = document.createElement('div');
    item.className = 'toast';
    item.id = 'toast-' + (toastSeq += 1);
    item.textContent = message;
    stack.appendChild(item);
    const ttl = duration || 2500;
    window.setTimeout(function () {
      item.classList.add('is-leaving');
      window.setTimeout(function () {
        if (item.parentNode) item.parentNode.removeChild(item);
      }, 240);
    }, ttl);
  }

  function announce(message) {
    const live = byId('globalLive');
    if (!live) return;
    live.textContent = '';
    window.setTimeout(function () {
      const target = byId('globalLive');
      if (target) target.textContent = message;
    }, 40);
  }

  /* ------------------------------------------------------------------------
     Chrome, top bar & stage
     ------------------------------------------------------------------------ */

  function applyAccent() {
    if (!appEl || !state) return;
    const c = colorOf(getAccentKey());
    appEl.style.setProperty('--accent', c.hex);
    appEl.style.setProperty('--accent-2', c.second);
    appEl.style.setProperty('--accent-rgb', c.rgb);
  }

  function applyChrome() {
    if (!appEl || !state) return;
    appEl.dataset.mode = state.ui.mode;
    appEl.classList.toggle('host-mode', !!state.settings.hostMode);
    appEl.classList.toggle('drawer-open', !!drawerOpen);
    applyAccent();
    const title = state.event.title || '星核之夜';
    document.title = title + ' · 年会抽奖';
  }

  function renderTopbar() {
    if (!state) return;
    byId('brandEvent').textContent = state.event.title || '星核之夜';
    byId('editionText').textContent = state.event.edition || '2026 ANNUAL GALA';
    byId('poolCount').textContent = String(getEligible().length);
    byId('winnerCount').textContent = String(totalDrawn());
    const hostMode = !!state.settings.hostMode;
    const toggle = byId('hostToggle');
    const label = byId('hostToggleLabel');
    if (label) label.textContent = hostMode ? '主持中 · 退出' : '主持台';
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(hostMode));
      toggle.setAttribute('aria-label', hostMode ? '退出主持模式（H）' : '进入主持模式（H）');
      toggle.title = '切换主持模式（H）';
    }
  }

  function stageHeadHtml(prize) {
    const mode = state.ui.mode;
    if (!prize) {
      return '<header class="stage-head">' +
        '<div class="sh-left">' +
        '<div class="over-line"><span class="signal"><i></i>WAITING FOR PRIZES</span></div>' +
        '<div class="prize-heading"><h1>待设奖项</h1></div>' +
        '</div>' +
        '</header>';
    }

    const round = getRoundInfo();
    const drawn = prizeDrawn(prize.id);
    const remaining = Math.max(0, prize.total - drawn);
    const pct = prize.total > 0 ? Math.min(100, Math.round((drawn / prize.total) * 100)) : 0;
    const prizeIndex = state.prizes.findIndex(function (item) { return item.id === prize.id; }) + 1;
    let roundCount = getUpcomingCount(prize);
    if (mode === 'rolling' && rollState) roundCount = rollState.count;
    if (mode === 'revealed') {
      const last = getLastRevealRound();
      if (last) roundCount = last.winners.length;
    }

    let status = 'READY TO DRAW';
    if (mode === 'rolling') status = 'SIGNAL SCANNING';
    else if (mode === 'revealed') status = allDone() ? 'FINAL ROUND COMPLETE' : (drawn >= prize.total ? 'PRIZE COMPLETE' : 'LUCKY SIGNAL LOCKED');
    else if (drawn >= prize.total) status = 'PRIZE COMPLETE';

    const countText = roundCount > 0 ? pad2(roundCount) : '—';
    const countUnit = roundCount > 0 ? '位' : '待定';

    return '<header class="stage-head">' +
      '<div class="sh-left">' +
        '<div class="over-line">' +
          '<span class="signal"><i></i>' + status + '</span>' +
          '<span class="over-sep">/</span>' +
          '<span>ROUND ' + pad2(round.no) + ' <span class="over-total">OF ' + pad2(round.total) + '</span></span>' +
          '<span class="over-sep">/</span>' +
          '<span class="over-prize">PRIZE ' + pad2(prizeIndex) + ' / ' + pad2(state.prizes.length) + '</span>' +
        '</div>' +
        '<div class="prize-heading">' +
          '<h1>' + esc(prize.name) + '</h1>' +
          '<span class="round-chip">本轮抽取 <b>' + countText + '</b><span>' + countUnit + '</span></span>' +
        '</div>' +
      '</div>' +
      '<div class="sh-right">' +
        '<div class="prize-stat"><span class="stat-k">已揭晓 / DRAWN</span><strong>' + pad2(drawn) + '<small> / ' + pad2(prize.total) + '</small></strong></div>' +
        '<div class="prize-progress" role="progressbar" aria-label="' + esc(prize.name) + ' 抽奖进度" aria-valuemin="0" aria-valuemax="' + prize.total + '" aria-valuenow="' + Math.min(drawn, prize.total) + '"><i style="width:' + pct + '%"></i></div>' +
        '<div class="prize-left">余下 <b>' + remaining + '</b> 席</div>' +
      '</div>' +
    '</header>';
  }

  function coreHtml(countText, unit, label, caption) {
    return '<div class="core-wrap">' +
      '<div class="core" aria-hidden="true">' +
        '<span class="core-bloom"></span>' +
        '<span class="core-ring ring-ticks"></span>' +
        '<span class="core-ring ring-a"></span>' +
        '<span class="core-ring ring-b"></span>' +
        '<span class="core-ring ring-c"></span>' +
        '<span class="orbit-dot orbit-dot--one"></span>' +
        '<span class="orbit-dot orbit-dot--two"></span>' +
        '<span class="orbit-label orbit-label--a">LUCK IN ORBIT</span>' +
        '<span class="orbit-label orbit-label--b">NOVA · GALA SYSTEM</span>' +
        '<div class="core-sphere">' +
          '<span class="core-count">' + esc(countText) + '</span>' +
          '<span class="core-unit">' + esc(unit) + '</span>' +
          '<span class="core-label">' + esc(label) + '</span>' +
        '</div>' +
      '</div>' +
      '<div class="core-caption"><span class="pulse-dot"></span><span>' + esc(caption) + '</span></div>' +
    '</div>';
  }

  function idleHtml(prize) {
    const eligibleCount = getEligible().length;
    const drawnCount = totalDrawn();
    const pendingPrizes = state.prizes.filter(function (item) { return prizeDrawn(item.id) < item.total; }).length;
    const firstRound = state.history.length === 0;
    const titleFirst = firstRound ? '让幸运，' : '下一份幸运，';
    const titleSecond = firstRound ? '此刻发生。' : '即将发生。';

    let desc;
    let kickerEn = 'LUCKY SIGNAL READY';
    let kickerZh = '幸运即将发生';
    if (!state.prizes.length) {
      kickerEn = 'WAITING FOR PRIZES';
      kickerZh = '待设奖项';
      desc = '还没有设置奖项。请主持人在控制台新增一个奖项，然后开启第一轮抽奖。';
    } else if (eligibleCount === 0 && state.participants.length === 0) {
      kickerEn = 'AWAITING CANDIDATES';
      kickerZh = '等待候选人';
      desc = '候选名单还是空的。主持人可以在控制台导入名单，让第一位追光者入场。';
    } else if (eligibleCount === 0) {
      kickerEn = 'AWAITING SIGNAL';
      kickerZh = '等待新的星光';
      desc = '当前没有可抽取的候选人。主持人可开启「允许重复中奖」，或补充新的名单，让星光继续流动。';
    } else if (firstRound) {
      desc = '星光已就位。' + state.event.title + ' 的每一位追光者，都在等待与好运相遇。';
    } else {
      desc = '新的幸运正在候场。' + state.event.title + ' 的每一位追光者，都在等待与好运相遇。';
    }

    let caption = 'LUCKY SIGNAL READY · 幸运信号已就绪';
    if (!state.prizes.length) caption = 'WAITING FOR PRIZES · 等待奖项设置';
    else if (!eligibleCount) caption = 'AWAITING CANDIDATES · 等待新的星光';

    return '<div class="idle-view">' +
      '<div class="hero-copy">' +
        '<div class="hero-kicker"><span class="kicker-dot"></span><span>' + esc(kickerEn) + '</span><span class="kicker-text">/ ' + esc(kickerZh) + '</span></div>' +
        '<h2>' + titleFirst + '<br><span class="title-accent">' + titleSecond + '</span></h2>' +
        '<p>' + esc(desc) + '</p>' +
        '<div class="hero-stats">' +
          '<div class="hero-stat"><strong>' + pad2(eligibleCount) + '</strong><span>此刻候选</span></div>' +
          '<div class="hero-stat"><strong>' + pad2(pendingPrizes) + '</strong><span>待揭奖项</span></div>' +
          '<div class="hero-stat"><strong>' + pad2(drawnCount) + '</strong><span>已加冕</span></div>' +
        '</div>' +
      '</div>' +
      coreHtml(pad2(eligibleCount), '位候选', 'LUCKY CANDIDATES', caption) +
    '</div>';
  }

  function finaleHtml() {
    const totalWinners = totalDrawn();
    const rounds = state.history.length;
    const pills = state.prizes.map(function (prize) {
      const c = colorOf(prize.color);
      return '<span class="finale-pill" style="--pill-color:' + c.hex + '"><i></i>' + esc(prize.name) + ' <b>× ' + prizeDrawn(prize.id) + '</b></span>';
    }).join('');
    const desc = '从 ' + state.participants.length + ' 位追光者中，' + totalWinners + ' 位幸运星已全部诞生。' +
      state.event.title + ' 因你们而闪耀，愿今夜的星光，照亮新一年的每一程。';
    return '<div class="idle-view finale-view">' +
      '<div class="hero-copy">' +
        '<div class="hero-kicker"><span class="kicker-dot"></span><span>THE NIGHT IS YOURS</span><span class="kicker-text">/ 荣耀收官</span></div>' +
        '<h2>星光满载，<br><span class="title-accent">圆满收官。</span></h2>' +
        '<p>' + esc(desc) + '</p>' +
        '<div class="hero-stats">' +
          '<div class="hero-stat"><strong>' + pad2(totalWinners) + '</strong><span>幸运星</span></div>' +
          '<div class="hero-stat"><strong>' + pad2(rounds) + '</strong><span>心跳轮次</span></div>' +
          '<div class="hero-stat"><strong>' + pad2(state.prizes.length) + '</strong><span>奖项</span></div>' +
        '</div>' +
        '<div class="finale-prizes" aria-label="各奖项中奖概览">' + pills + '</div>' +
      '</div>' +
      coreHtml(pad2(totalWinners), '位幸运星', 'LUCKY STARS', 'THE NIGHT IS YOURS · 圆满收官') +
    '</div>';
  }

  function countLayout(count) {
    if (count <= 1) return { cls: 'one', cols: 1 };
    if (count === 2) return { cls: 'two', cols: 2 };
    if (count === 3) return { cls: 'trio', cols: 3 };
    if (count === 4) return { cls: 'four', cols: 2 };
    if (count === 5) return { cls: 'five', cols: 6 };
    if (count <= 6) return { cls: 'six', cols: 3 };
    if (count <= 12) return { cls: 'twelve', cols: 4 };
    return { cls: 'twenty', cols: 5 };
  }

  function nameSizeClass(name) {
    const length = Array.from(String(name || '')).length;
    if (length > 6) return ' is-xlong';
    if (length > 4) return ' is-long';
    return '';
  }

  function drawHtml(mode, count, roundEntry) {
    const isRolling = mode === 'rolling';
    const safeCount = Math.max(1, count || 1);
    const layout = countLayout(safeCount);
    const pool = isRolling ? getEligible() : [];
    const items = [];

    if (isRolling) {
      for (let i = 0; i < safeCount; i += 1) {
        items.push(pool.length ? pool[Math.floor(Math.random() * pool.length)] : { name: '等待中', dept: '' });
      }
    } else if (roundEntry && Array.isArray(roundEntry.winners)) {
      for (let i = 0; i < roundEntry.winners.length; i += 1) items.push(roundEntry.winners[i]);
    }

    const cards = items.map(function (person, index) {
      const name = person && person.name ? person.name : '—';
      const dept = person && person.dept ? person.dept : 'NOVA GUEST';
      return '<article class="ticket ' + (isRolling ? 'ticket--rolling' : 'is-winner') + '" style="--i:' + index + '" role="' + (isRolling ? 'presentation' : 'listitem') + '">' +
        '<span class="ticket-no">' + pad2(index + 1) + '</span>' +
        '<span class="ticket-seal" aria-hidden="true">' + ICON.spark + '</span>' +
        '<span class="ticket-name' + nameSizeClass(name) + '"' + (isRolling ? ' data-roll-name' : '') + '>' + esc(name) + '</span>' +
        '<span class="ticket-dept"><span class="ticket-dept-text"' + (isRolling ? ' data-roll-dept' : '') + '>' + esc(dept) + '</span></span>' +
      '</article>';
    }).join('');

    const status = isRolling ? 'SIGNAL SCANNING' : 'LUCKY SIGNAL LOCKED';
    const caption = isRolling
      ? '正在从 ' + getEligible().length + ' 位候选中捕捉幸运信号…'
      : '本轮 ' + safeCount + ' 位幸运星已就位 <span class="caption-sep">·</span> ' + esc(formatClock(roundEntry ? roundEntry.at : new Date().toISOString()));

    return '<div class="draw-view" data-mode="' + mode + '" data-count-class="' + layout.cls + '" style="--cols:' + layout.cols + '">' +
      '<div class="ticket-grid" id="ticketGrid" ' + (isRolling ? 'aria-hidden="true"' : 'role="list" aria-label="本轮中奖名单"') + '>' + cards + '</div>' +
      '<div class="draw-caption">' +
        '<div class="caption-status"><span class="caption-indicator"></span><span>' + status + '</span></div>' +
        '<div class="caption-text">' + caption + '</div>' +
      '</div>' +
    '</div>';
  }

  function stageFootHtml() {
    const info = getPrimaryInfo();
    return '<div class="foot-left"><span class="foot-dot"></span>NOVA DRAW ENGINE <span class="foot-sep">/</span> SYSTEM ONLINE</div>' +
      '<div class="foot-hint host-only"><kbd>SPACE</kbd><span>' + esc(info.label) + '</span></div>' +
      '<div class="foot-right">' + esc(state.event.edition) + ' <span class="foot-sep">/</span> ' + esc(state.event.title) + '</div>';
  }

  function renderStage() {
    applyAccent();
    const head = byId('stageHead');
    const display = byId('stageDisplay');
    const foot = byId('stageFoot');
    if (!display) return;
    const mode = state.ui.mode;
    const prize = getActivePrize();

    if (mode === 'finale') {
      head.innerHTML = '';
      display.innerHTML = finaleHtml();
    } else {
      head.innerHTML = stageHeadHtml(prize);
      if (mode === 'rolling' && rollState) {
        display.innerHTML = drawHtml('rolling', rollState.count, null);
      } else if (mode === 'revealed') {
        const last = getLastRevealRound();
        display.innerHTML = last ? drawHtml('revealed', last.winners.length, last) : idleHtml(prize);
      } else {
        display.innerHTML = idleHtml(prize);
      }
    }
    foot.innerHTML = stageFootHtml();
  }

  function renderDock() {
    const dock = byId('hostDock');
    if (!dock || !state) return;
    const info = getPrimaryInfo();
    const canSelect = state.prizes.length > 0 && state.ui.mode !== 'rolling' && !allDone();
    const finale = state.ui.mode === 'finale';
    let options;
    if (!state.prizes.length) {
      options = '<option value="">暂无奖项</option>';
    } else if (finale) {
      options = '<option value="">全部奖项 · 已收官</option>';
    } else {
      options = state.prizes.map(function (prize) {
        const done = prizeDrawn(prize.id) >= prize.total;
        const selected = prize.id === state.activePrizeId ? ' selected' : '';
        const disabled = done && prize.id !== state.activePrizeId ? ' disabled' : '';
        return '<option value="' + esc(prize.id) + '"' + selected + disabled + '>' +
          esc(prize.name) + ' · ' + (done ? '已抽完' : '余 ' + Math.max(0, prize.total - prizeDrawn(prize.id))) +
          '</option>';
      }).join('');
    }
    const undoDisabled = state.ui.mode === 'rolling' || state.history.length === 0;
    const soundOn = !!state.settings.sound;
    const primaryIcon = ICON[info.icon] || ICON.spark;
    const primaryDisabled = info.disabled ? ' disabled' : '';

    dock.innerHTML =
      '<div class="dock-prize">' +
        '<span class="dock-prize-label">' + (finale ? '抽奖已收官 <em>· ALL DRAWN</em>' : '当前奖项 <em>· CURRENT PRIZE</em>') + '</span>' +
        '<div class="dock-prize-select">' +
          '<span class="dock-prize-dot" aria-hidden="true"></span>' +
          '<select id="dockPrizeSelect" aria-label="切换当前奖项"' + (canSelect ? '' : ' disabled') + '>' + options + '</select>' +
          '<span class="dock-prize-chevron" aria-hidden="true">' + ICON.chevDown + '</span>' +
        '</div>' +
      '</div>' +
      '<button class="primary-btn" id="primaryBtn" type="button" data-action="primary" title="' + esc(info.hint) + '"' + primaryDisabled + '>' +
        '<span class="primary-icon" aria-hidden="true">' + primaryIcon + '</span>' +
        '<span class="primary-copy"><strong>' + esc(info.label) + '</strong><small>' + esc(info.hint) + '</small></span>' +
        '<kbd>SPACE</kbd>' +
      '</button>' +
      '<div class="dock-tools">' +
        '<button class="dock-tool" type="button" data-action="open-drawer" aria-label="打开主持控制台" title="主持控制台">' + ICON.sliders + '<span>控制台</span></button>' +
        '<button class="dock-tool" type="button" data-action="undo" aria-label="撤销上一轮" title="撤销上一轮"' + (undoDisabled ? ' disabled' : '') + '>' + ICON.undo + '<span>撤销</span></button>' +
        '<button class="dock-tool' + (soundOn ? ' is-on' : '') + '" type="button" data-action="toggle-sound" aria-pressed="' + soundOn + '" aria-label="' + (soundOn ? '关闭抽奖音效（M）' : '开启抽奖音效（M）') + '" title="' + (soundOn ? '关闭抽奖音效（M）' : '开启抽奖音效（M）') + '">' +
          (soundOn ? ICON.volumeOn : ICON.volumeOff) + '<span>' + (soundOn ? '音效' : '静音') + '</span>' +
        '</button>' +
      '</div>';
  }

  function refreshChrome() {
    if (!state) return;
    applyChrome();
    renderTopbar();
    renderStage();
    renderDock();
  }

  function renderAll(drawerOptions) {
    if (!state) return;
    applyChrome();
    renderTopbar();
    renderStage();
    renderDock();
    if (drawerOpen) renderDrawer(drawerOptions || {});
  }

  /* ------------------------------------------------------------------------
     Host console drawer
     ------------------------------------------------------------------------ */

  function drawerTabsHtml() {
    const labels = { prizes: '奖项', roster: '名单', history: '记录', settings: '设置' };
    const counts = { roster: state.participants.length, history: state.history.length };
    return TABS.map(function (id) {
      const active = drawerTab === id;
      return '<button class="drawer-tab" id="tab-' + id + '" type="button" role="tab" aria-selected="' + active + '" aria-controls="drawerBody" data-action="switch-tab" data-tab="' + id + '" tabindex="' + (active ? '0' : '-1') + '">' +
        labels[id] + (counts[id] != null ? '<span class="tab-count">' + counts[id] + '</span>' : '') +
        '</button>';
    }).join('');
  }

  function prizesTabHtml() {
    const active = getActivePrize();
    const all = allDone();
    const items = state.prizes.map(function (prize, index) {
      const c = colorOf(prize.color);
      const drawn = prizeDrawn(prize.id);
      const remaining = Math.max(0, prize.total - drawn);
      const pct = prize.total > 0 ? Math.min(100, Math.round((drawn / prize.total) * 100)) : 0;
      const isActive = !!(active && active.id === prize.id);
      let stateText;
      if (isActive) stateText = remaining > 0 ? '当前奖项 · 余 ' + remaining + ' 席' : '当前奖项 · 已抽完';
      else stateText = remaining > 0 ? '余 ' + remaining + ' 席' : '已抽完';
      const selectButton = !isActive && remaining > 0 && !all
        ? '<button class="text-link" type="button" data-action="select-prize" data-id="' + esc(prize.id) + '">设为当前 ' + ICON.arrowRight + '</button>'
        : '';

      return '<article class="prize-item' + (isActive ? ' is-active' : '') + '" data-prize-id="' + esc(prize.id) + '" style="--item-color:' + c.hex + ';--item-rgb:' + c.rgb + '">' +
        '<div class="prize-item-head">' +
          '<span class="prize-index">' + pad2(index + 1) + '</span>' +
          '<div class="prize-item-info">' +
            '<div class="prize-name-row"><span class="prize-dot"></span><strong class="prize-name-text">' + esc(prize.name) + '</strong>' + (isActive ? '<span class="mini-tag">当前</span>' : '') + '</div>' +
            '<span class="prize-meta">已抽 ' + drawn + ' / ' + prize.total + ' · 每轮 ' + prize.batch + ' 人</span>' +
          '</div>' +
          '<div class="prize-item-tools">' +
            '<button class="mini-icon" type="button" data-action="move-prize" data-id="' + esc(prize.id) + '" data-dir="up" aria-label="上移 ' + esc(prize.name) + '" title="上移"' + (index === 0 ? ' disabled' : '') + '>' + ICON.chevUp + '</button>' +
            '<button class="mini-icon" type="button" data-action="move-prize" data-id="' + esc(prize.id) + '" data-dir="down" aria-label="下移 ' + esc(prize.name) + '" title="下移"' + (index === state.prizes.length - 1 ? ' disabled' : '') + '>' + ICON.chevDown + '</button>' +
            '<button class="mini-icon mini-danger" type="button" data-action="delete-prize" data-id="' + esc(prize.id) + '" aria-label="删除 ' + esc(prize.name) + '" title="删除">' + ICON.trash + '</button>' +
          '</div>' +
        '</div>' +
        '<div class="prize-progress" aria-hidden="true"><i style="width:' + pct + '%"></i></div>' +
        '<div class="prize-item-foot">' +
          '<span class="prize-state">' + stateText + '</span>' +
          selectButton +
        '</div>' +
      '</article>';
    }).join('');

    let editor = '<div class="empty-state is-small"><strong>还没有奖项</strong><p>新增一个奖项，再设置名额和每轮抽取人数。</p></div>';
    if (active) {
      const activeDrawn = prizeDrawn(active.id);
      const colors = COLOR_KEYS.map(function (key) {
        const c = PRIZE_COLORS[key];
        const selected = active.color === key;
        return '<button class="color-chip' + (selected ? ' is-selected' : '') + '" type="button" data-action="select-prize-color" data-color="' + key + '" style="--chip:' + c.hex + '" aria-label="' + esc(c.label) + '" aria-pressed="' + selected + '" title="' + esc(c.label) + '"><span></span></button>';
      }).join('');

      editor = '<section class="editor-card">' +
        '<div class="section-heading"><div><div class="eyebrow">ACTIVE PRIZE</div><h3>编辑当前奖项</h3></div><span class="section-hint">修改即时生效</span></div>' +
        '<label class="field"><span>奖项名称</span><input type="text" data-prize-field="name" value="' + esc(active.name) + '" maxlength="' + LIMITS.prizeNameLength + '" autocomplete="off"></label>' +
        '<div class="field-grid">' +
          '<label class="field"><span>奖项名额</span><input type="number" data-prize-field="total" value="' + active.total + '" min="' + Math.max(1, activeDrawn) + '" max="' + LIMITS.maxPrizeTotal + '" inputmode="numeric"></label>' +
          '<label class="field"><span>每轮抽取 <em>1–20 人</em></span><input type="number" data-prize-field="batch" value="' + active.batch + '" min="1" max="' + Math.min(LIMITS.maxBatch, active.total) + '" inputmode="numeric"></label>' +
        '</div>' +
        '<div class="field color-field"><span>奖项主题色</span><div class="color-options" role="group" aria-label="奖项主题色">' + colors + '</div></div>' +
        '<p class="field-help">名额不可低于已抽人数。每轮人数只影响单次上台人数，不会改变奖项总名额。</p>' +
      '</section>';
    }

    const limitReached = state.prizes.length >= LIMITS.prizes;
    return '<div class="tab-intro"><div><div class="eyebrow">AWARD QUEUE / 出场顺序</div><h3>奖项与席位</h3></div><span class="section-hint">' + state.prizes.length + ' 个奖项<br>共 ' + totalSlots() + ' 席</span></div>' +
      (items ? '<div class="prize-list">' + items + '</div>' : '') +
      '<button class="btn btn-ghost btn-block add-prize-btn" type="button" data-action="add-prize"' + (limitReached ? ' disabled' : '') + '>' + ICON.plus + '新增奖项</button>' +
      editor;
  }

  function rosterTabHtml() {
    const eligible = getEligible();
    return '<div class="tab-intro">' +
        '<div><div class="eyebrow">GUEST ROSTER</div><h3>来宾名单</h3></div>' +
        '<button class="btn btn-ghost btn-small" type="button" data-action="bulk-roster">' + ICON.upload + '批量编辑 / 导入</button>' +
      '</div>' +
      '<div class="stat-strip">' +
        '<div><strong>' + state.participants.length + '</strong><span>名单总数</span></div>' +
        '<div><strong class="is-accent">' + eligible.length + '</strong><span>当前可抽</span></div>' +
        '<div><strong>' + totalDrawn() + '</strong><span>已中奖人次</span></div>' +
      '</div>' +
      '<div class="roster-toolbar">' +
        '<label class="search-box">' + ICON.search + '<input id="rosterSearch" type="search" placeholder="搜索姓名 / 部门 / 工号" value="' + esc(rosterQuery) + '" autocomplete="off" aria-label="搜索名单"></label>' +
      '</div>' +
      '<form class="quick-add" id="quickAddForm" autocomplete="off">' +
        '<input id="quickName" name="quickName" type="text" maxlength="' + LIMITS.nameLength + '" placeholder="来宾姓名" aria-label="来宾姓名" required>' +
        '<input id="quickDept" name="quickDept" type="text" maxlength="' + LIMITS.deptLength + '" placeholder="部门（选填）" aria-label="部门">' +
        '<button class="btn btn-accent btn-small" type="submit">' + ICON.plus + '添加</button>' +
      '</form>' +
      '<div class="roster-summary"><span id="rosterCount"></span><span>' + (state.settings.allowRepeat ? '允许重复中奖' : '每人仅限中奖一次') + '</span></div>' +
      '<div class="roster-list" id="rosterList"></div>';
  }

  function renderRosterList() {
    const list = byId('rosterList');
    if (!list) return;
    const countEl = byId('rosterCount');
    const query = rosterQuery.trim().toLowerCase();
    const won = winnerIdSet();
    let filtered = state.participants;
    if (query) {
      filtered = state.participants.filter(function (person) {
        return [person.name, person.dept, person.no].some(function (value) {
          return String(value || '').toLowerCase().indexOf(query) >= 0;
        });
      });
    }
    if (countEl) countEl.textContent = query ? '找到 ' + filtered.length + ' 位来宾' : '共 ' + state.participants.length + ' 位来宾';

    if (!state.participants.length) {
      list.innerHTML = '<div class="empty-state is-small">' + ICON.users + '<strong>名单还是空的</strong><p>点击「批量编辑 / 导入」一次录入，或在上方逐位添加。</p></div>';
      return;
    }
    if (!filtered.length) {
      list.innerHTML = '<div class="empty-state is-small">' + ICON.search + '<strong>没有找到匹配的来宾</strong><p>换个关键词试试，或清空搜索查看全部名单。</p></div>';
      return;
    }

    const limit = 300;
    const shown = filtered.slice(0, limit);
    let html = shown.map(function (person) {
      const initial = Array.from(person.name).slice(0, 1)[0] || '?';
      const isWinner = won.has(person.id);
      const info = [person.no, person.dept].filter(Boolean).join(' · ') || '未填写部门';
      return '<div class="roster-row' + (isWinner ? ' is-winner' : '') + '">' +
        '<span class="roster-avatar" aria-hidden="true">' + esc(initial) + '</span>' +
        '<div class="roster-who"><strong>' + esc(person.name) + '</strong><span>' + esc(info) + '</span></div>' +
        (isWinner ? '<span class="winner-badge">已中奖</span>' : '') +
        '<button class="mini-icon mini-danger" type="button" data-action="remove-participant" data-id="' + esc(person.id) + '" aria-label="移除 ' + esc(person.name) + '" title="' + (isWinner ? '移除（中奖记录将保留）' : '移除') + '">' + ICON.trash + '</button>' +
      '</div>';
    }).join('');

    if (filtered.length > limit) {
      html += '<div class="empty-state is-small"><strong>还有 ' + (filtered.length - limit) + ' 位来宾</strong><p>当前仅展示前 ' + limit + ' 位，请用搜索缩小范围。</p></div>';
    }
    list.innerHTML = html;
  }

  function historyTabHtml() {
    const latest = state.history.length ? state.history[state.history.length - 1] : null;
    let content;
    if (!state.history.length) {
      content = '<div class="empty-state">' + ICON.spark + '<strong>等待第一颗幸运星</strong><p>在舞台上按空格键或点击「开始抽奖」，第一轮惊喜即将发生。</p></div>';
    } else {
      const rows = state.history.slice().reverse().map(function (round) {
        const c = colorOf(round.prizeColor);
        return '<article class="history-item">' +
          '<header><div class="history-title"><span class="prize-dot" style="background:' + c.hex + ';box-shadow:0 0 8px ' + c.hex + '"></span><strong>' + esc(round.prizeName) + '</strong><span class="history-round">ROUND ' + pad2(round.roundNo) + '</span></div><time datetime="' + esc(round.at) + '">' + esc(formatDateTime(round.at)) + '</time></header>' +
          '<div class="history-winners">' + round.winners.map(function (winner) {
            return '<span class="winner-chip">' + esc(winner.name) + (winner.dept ? '<small>' + esc(winner.dept) + '</small>' : '') + '</span>';
          }).join('') + '</div>' +
          (latest && round.id === latest.id ? '<button class="text-link history-undo" type="button" data-action="undo">' + ICON.undo + '撤销本轮</button>' : '') +
        '</article>';
      }).join('');
      content = '<div class="history-summary"><span>共 <b>' + state.history.length + '</b> 轮</span><span>已加冕 <b>' + totalDrawn() + '</b> 人次</span>' + (state.settings.allowRepeat ? '<span>允许重复中奖</span>' : '') + '</div>' +
        '<div class="history-list">' + rows + '</div>';
    }
    return '<div class="tab-intro">' +
        '<div><div class="eyebrow">WINNER ARCHIVE</div><h3>中奖记录</h3></div>' +
        '<button class="btn btn-ghost btn-small" type="button" data-action="export-csv"' + (state.history.length ? '' : ' disabled') + '>' + ICON.download + '导出 CSV</button>' +
      '</div>' + content;
  }

  function settingsTabHtml() {
    const volume = clamp(Number(state.settings.volume) || 0, 0, 100);
    return '<section class="settings-section">' +
        '<div class="eyebrow">EVENT IDENTITY</div><h3>现场信息</h3>' +
        '<label class="field"><span>活动名称</span><input type="text" data-setting="title" value="' + esc(state.event.title) + '" maxlength="' + LIMITS.eventTitleLength + '" autocomplete="off"></label>' +
        '<label class="field"><span>年度标识</span><input type="text" data-setting="edition" value="' + esc(state.event.edition) + '" maxlength="' + LIMITS.eventEditionLength + '" autocomplete="off"></label>' +
      '</section>' +
      '<section class="settings-section">' +
        '<div class="eyebrow">DRAW RULES</div><h3>抽奖规则</h3>' +
        '<label class="switch-row"><div><strong>允许重复中奖</strong><small>开启后，已中奖的来宾可再次进入候选池</small></div><input type="checkbox" data-setting="allowRepeat"' + (state.settings.allowRepeat ? ' checked' : '') + '><span class="switch-ui" aria-hidden="true"></span></label>' +
        '<p class="field-help">修改规则不会改变已经产生的中奖记录。</p>' +
      '</section>' +
      '<section class="settings-section">' +
        '<div class="eyebrow">SOUND DESIGN</div><h3>声音</h3>' +
        '<label class="switch-row"><div><strong>抽奖音效</strong><small>开始、滚动与揭晓时的合成音效</small></div><input type="checkbox" data-setting="sound"' + (state.settings.sound ? ' checked' : '') + '><span class="switch-ui" aria-hidden="true"></span></label>' +
        '<label class="switch-row"><div><strong>氛围配乐</strong><small>低音量的空灵合成背景乐</small></div><input type="checkbox" data-setting="ambient"' + (state.settings.ambient ? ' checked' : '') + '><span class="switch-ui" aria-hidden="true"></span></label>' +
        '<label class="range-field"><div class="range-head"><span>音量</span><output id="volumeOutput">' + volume + '%</output></div><input id="volumeRange" type="range" min="0" max="100" step="1" value="' + volume + '" data-volume="1" aria-label="音量"></label>' +
      '</section>' +
      '<section class="settings-section">' +
        '<div class="eyebrow">DATA & RESET</div><h3>数据与重置</h3>' +
        '<div class="danger-grid">' +
          '<button class="btn" type="button" data-action="export-csv"' + (state.history.length ? '' : ' disabled') + '>' + ICON.download + '中奖名单 CSV</button>' +
          '<button class="btn" type="button" data-action="export-backup">' + ICON.download + '活动备份 JSON</button>' +
          '<button class="btn" type="button" data-action="import-backup">' + ICON.upload + '导入活动备份</button>' +
          '<button class="btn" type="button" data-action="clear-history"' + (state.history.length ? '' : ' disabled') + '>' + ICON.undo + '清空中奖记录</button>' +
          '<button class="btn btn-danger-ghost btn-wide" type="button" data-action="reset-demo">恢复演示数据</button>' +
        '</div>' +
        '<p class="field-help">数据仅保存在本机浏览器。活动前建议导出备份，活动后及时导出中奖名单。</p>' +
      '</section>' +
      '<section class="settings-section">' +
        '<div class="eyebrow">SHORTCUTS</div><h3>快捷键</h3>' +
        '<div class="shortcut-grid">' +
          '<div><kbd>SPACE</kbd><span>开始 / 揭晓 / 下一奖项</span></div>' +
          '<div><kbd>H</kbd><span>切换主持模式</span></div>' +
          '<div><kbd>F</kbd><span>切换全屏</span></div>' +
          '<div><kbd>M</kbd><span>开关抽奖音效</span></div>' +
          '<div><kbd>ESC</kbd><span>关闭控制台 / 对话框</span></div>' +
        '</div>' +
      '</section>' +
      '<p class="field-help" style="text-align:center;margin-top:18px">NOVA DRAW ENGINE · v1.0 · 单机离线运行</p>';
  }

  function renderDrawer(options) {
    if (!drawerOpen) return;
    const opts = options || {};
    if (TABS.indexOf(drawerTab) < 0) drawerTab = 'prizes';
    const body = byId('drawerBody');
    if (!body) return;
    const scrollBefore = body.scrollTop;
    byId('drawerTabs').innerHTML = drawerTabsHtml();
    body.setAttribute('role', 'tabpanel');
    body.setAttribute('aria-labelledby', 'tab-' + drawerTab);

    let html = '';
    if (drawerTab === 'prizes') html = prizesTabHtml();
    else if (drawerTab === 'roster') html = rosterTabHtml();
    else if (drawerTab === 'history') html = historyTabHtml();
    else html = settingsTabHtml();

    body.innerHTML = html;
    body.scrollTop = opts.resetScroll ? 0 : scrollBefore;
    if (drawerTab === 'roster') renderRosterList();
  }

  /* ------------------------------------------------------------------------
     Modal
     ------------------------------------------------------------------------ */

  function renderModal() {
    const modal = byId('modal');
    if (!modal || !modalCtx) return;
    modal.classList.toggle('modal--wide', modalCtx.type === 'roster');

    if (modalCtx.type === 'confirm') {
      modal.innerHTML =
        '<div class="modal-top"><span class="modal-eyebrow">' + esc(modalCtx.eyebrow || 'PLEASE CONFIRM') + '</span>' +
          '<button class="icon-btn modal-x" type="button" data-action="close-modal" aria-label="关闭">' + ICON.x + '</button></div>' +
        '<h2 id="modalTitle">' + esc(modalCtx.title || '请确认') + '</h2>' +
        '<p class="modal-copy">' + esc(modalCtx.message || '') + '</p>' +
        '<div class="modal-actions">' +
          '<button class="btn modal-cancel" type="button" data-action="close-modal">' + esc(modalCtx.cancelLabel || '取消') + '</button>' +
          '<button class="btn ' + (modalCtx.danger ? 'btn-danger' : 'btn-accent') + '" type="button" data-action="modal-confirm">' + esc(modalCtx.confirmLabel || '确认') + '</button>' +
        '</div>';
      return;
    }

    if (modalCtx.type === 'roster') {
      const hasHistory = state.history.length > 0;
      const parsed = parseRosterText(modalCtx.text || '');
      const preview = rosterPreviewText(parsed);
      const applyDisabled = !parsed.items.length || hasHistory;
      modal.innerHTML =
        '<div class="modal-top"><span class="modal-eyebrow">ROSTER / BULK EDIT</span>' +
          '<button class="icon-btn modal-x" type="button" data-action="close-modal" aria-label="关闭">' + ICON.x + '</button></div>' +
        '<h2 id="modalTitle">批量编辑名单</h2>' +
        '<p class="modal-copy">每行一位来宾，支持 <code>姓名,部门</code> 或 <code>工号,姓名,部门</code>，逗号或 Tab 分隔均可；表头会自动跳过，完全相同的条目会自动去重。</p>' +
        '<div class="modal-tools">' +
          '<button class="btn btn-ghost btn-small" type="button" data-action="roster-file">' + ICON.upload + '从 CSV / TXT 文件读取</button>' +
          '<span>也可以直接粘贴表格内容</span>' +
        '</div>' +
        '<textarea id="rosterTextarea" class="modal-textarea" spellcheck="false" aria-label="批量名单">' + esc(modalCtx.text || '') + '</textarea>' +
        '<div class="modal-meta"><span id="rosterPreview">' + esc(preview) + '</span><span>最多 ' + LIMITS.participants + ' 位来宾</span></div>' +
        (hasHistory
          ? '<div class="modal-warning">应用新名单会清空现有的 ' + state.history.length + ' 轮中奖记录，待抽名额将全部恢复。</div>' +
            '<label class="check-row"><input type="checkbox" id="rosterConfirmClear"><span>我确认清空 ' + state.history.length + ' 轮中奖记录并应用新名单</span></label>'
          : '') +
        '<div class="modal-actions">' +
          '<button class="btn modal-cancel" type="button" data-action="close-modal">取消</button>' +
          '<button class="btn btn-accent" id="rosterApplyBtn" type="button" data-action="apply-roster"' + (applyDisabled ? ' disabled' : '') + '>应用新名单</button>' +
        '</div>';
    }
  }

  /* ------------------------------------------------------------------------
     Drawer & modal visibility
     ------------------------------------------------------------------------ */

  function setDrawerInert(inert) {
    const drawer = byId('drawer');
    if (!drawer) return;
    drawer.inert = !!inert;
    if (inert) drawer.setAttribute('aria-hidden', 'true');
    else drawer.removeAttribute('aria-hidden');
  }

  function focusDrawerTab() {
    window.requestAnimationFrame(function () {
      const tab = qs('.drawer-tab[aria-selected="true"]', byId('drawerTabs'));
      if (tab) tab.focus({ preventScroll: true });
    });
  }

  function openDrawer(tab) {
    if (!state) return;
    if (state.ui.mode === 'rolling') {
      showToast('抽奖进行中，请先揭晓本轮');
      return;
    }
    if (tab && TABS.indexOf(tab) >= 0) {
      if (drawerOpen) {
        drawerTab = tab;
        renderDrawer({ resetScroll: true });
        focusDrawerTab();
        return;
      }
      drawerTab = tab;
    }
    if (drawerOpen) return;
    if (TABS.indexOf(drawerTab) < 0) drawerTab = 'prizes';
    drawerPrevFocus = document.activeElement;
    drawerOpen = true;
    appEl.classList.add('drawer-open');
    setDrawerInert(false);
    renderDrawer({ resetScroll: true });
    window.requestAnimationFrame(function () {
      const close = byId('drawerClose');
      if (close) close.focus({ preventScroll: true });
    });
  }

  function closeDrawer(options) {
    if (!drawerOpen) return;
    const opts = options || {};
    drawerOpen = false;
    appEl.classList.remove('drawer-open');
    setDrawerInert(true);
    const previous = drawerPrevFocus;
    drawerPrevFocus = null;
    if (opts.restoreFocus === false) return;
    if (previous && document.contains(previous) && !previous.closest('[inert]') && previous.getClientRects().length) {
      previous.focus({ preventScroll: true });
    } else if (state.settings.hostMode) {
      const primary = byId('primaryBtn');
      if (primary) primary.focus({ preventScroll: true });
    }
  }

  function showModal(context) {
    const firstOpen = !modalOpen;
    if (firstOpen) {
      modalPrevFocus = document.activeElement;
      modalOpen = true;
      byId('modalOverlay').hidden = false;
      if (drawerOpen) byId('drawer').inert = true;
    }
    modalCtx = context;
    renderModal();
    window.requestAnimationFrame(function () {
      if (!modalOpen || !modalCtx) return;
      if (modalCtx.type === 'roster') {
        const textarea = byId('rosterTextarea');
        if (textarea) {
          textarea.focus({ preventScroll: true });
          try { textarea.setSelectionRange(textarea.value.length, textarea.value.length); } catch (error) { /* ignore */ }
        }
      } else {
        const cancel = qs('.modal-cancel', byId('modal')) || qs('[data-action="close-modal"]', byId('modal'));
        if (cancel) cancel.focus({ preventScroll: true });
        else byId('modal').focus({ preventScroll: true });
      }
    });
  }

  function openConfirm(options) {
    const opts = options || {};
    showModal({
      type: 'confirm',
      eyebrow: opts.eyebrow || 'PLEASE CONFIRM',
      title: opts.title || '请确认',
      message: opts.message || '',
      confirmLabel: opts.confirmLabel || '确认',
      cancelLabel: opts.cancelLabel || '取消',
      danger: opts.danger !== false,
      onConfirm: opts.onConfirm
    });
  }

  function closeModal(options) {
    if (!modalOpen) return;
    const opts = options || {};
    const previous = modalPrevFocus;
    modalOpen = false;
    modalCtx = null;
    modalPrevFocus = null;
    byId('modalOverlay').hidden = true;
    const modal = byId('modal');
    if (modal) {
      modal.innerHTML = '';
      modal.classList.remove('modal--wide');
    }
    if (drawerOpen) byId('drawer').inert = false;
    if (opts.restoreFocus === false) return;
    if (previous && document.contains(previous) && !previous.closest('[inert]') && previous.getClientRects().length) {
      previous.focus({ preventScroll: true });
    } else if (drawerOpen) {
      const close = byId('drawerClose');
      if (close) close.focus({ preventScroll: true });
    } else if (state && state.settings.hostMode) {
      const primary = byId('primaryBtn');
      if (primary) primary.focus({ preventScroll: true });
    }
  }

  function trapFocus(event) {
    const root = modalOpen ? byId('modal') : (drawerOpen ? byId('drawer') : null);
    if (!root) return;
    const focusable = qsa('button:not([disabled]), a[href], input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])', root)
      .filter(function (element) { return !element.closest('[inert]') && element.getClientRects().length > 0; });
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    const active = document.activeElement;
    if (event.shiftKey) {
      if (active === first || !root.contains(active)) {
        event.preventDefault();
        last.focus({ preventScroll: true });
      }
    } else if (active === last || !root.contains(active)) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }

  /* ------------------------------------------------------------------------
     Round flow
     ------------------------------------------------------------------------ */

  function clearTickTimer() {
    if (tickTimer) {
      window.clearInterval(tickTimer);
      tickTimer = null;
    }
  }

  function applyNameSize(element, name) {
    if (!element) return;
    const length = Array.from(String(name || '')).length;
    element.classList.toggle('is-long', length > 4 && length <= 6);
    element.classList.toggle('is-xlong', length > 6);
  }

  function updateRollingTiles() {
    if (!rollState || state.ui.mode !== 'rolling') return;
    const grid = byId('ticketGrid');
    if (!grid) return;
    const names = qsa('[data-roll-name]', grid);
    const depts = qsa('[data-roll-dept]', grid);
    const pool = getEligible();
    if (!pool.length) return;
    for (let i = 0; i < names.length; i += 1) {
      let pick = pool[Math.floor(Math.random() * pool.length)];
      let guard = 0;
      while (pool.length > 1 && names[i].textContent === pick.name && guard < 5) {
        pick = pool[Math.floor(Math.random() * pool.length)];
        guard += 1;
      }
      names[i].textContent = pick.name;
      applyNameSize(names[i], pick.name);
      if (depts[i]) depts[i].textContent = pick.dept || 'NOVA GUEST';
    }
  }

  function startRound() {
    if (!state || state.ui.mode === 'rolling' || state.ui.mode === 'finale') return;
    const prize = getActivePrize();
    if (!prize) return;
    const eligible = getEligible();
    const remaining = Math.max(0, prize.total - prizeDrawn(prize.id));
    const count = Math.min(prize.batch, remaining, eligible.length);
    if (count <= 0) {
      showToast(getPrimaryInfo().hint || '当前无法开始抽奖');
      soundCall('error');
      return;
    }

    rollState = { prizeId: prize.id, count: count, startedAt: performance.now() };
    state.ui.mode = 'rolling';
    state.ui.lastRoundId = null;
    renderAll();
    soundCall('unlock');
    soundCall('start');
    clearTickTimer();
    if (!REDUCED) {
      tickTimer = window.setInterval(function () {
        if (state.ui.mode !== 'rolling') { clearTickTimer(); return; }
        updateRollingTiles();
        soundCall('tick');
      }, 85);
      updateRollingTiles();
    }
    saveState();
    announce('抽奖开始，请稍候。');
  }

  function revealRound() {
    if (!state || state.ui.mode !== 'rolling' || !rollState) return;
    if (performance.now() - rollState.startedAt < 520) {
      showToast('让名字再飞一会儿…', 1100);
      return;
    }
    const eligible = getEligible();
    if (!eligible.length) {
      clearTickTimer();
      rollState = null;
      state.ui.mode = 'idle';
      renderAll();
      saveState();
      showToast('候选池已空，暂时无法揭晓');
      return;
    }

    const prize = state.prizes.find(function (item) { return item.id === rollState.prizeId; }) || getActivePrize();
    if (!prize) return;
    const remaining = Math.max(0, prize.total - prizeDrawn(prize.id));
    const count = Math.min(rollState.count, remaining, eligible.length);
    const winners = sampleUnique(eligible, count);
    if (!winners.length) return;

    const entry = {
      id: uid('round'),
      prizeId: prize.id,
      prizeName: prize.name,
      prizeColor: prize.color,
      roundNo: state.history.length + 1,
      winners: winners.map(function (person) {
        return { id: person.id, name: person.name, dept: person.dept || '', no: person.no || '' };
      }),
      at: new Date().toISOString()
    };

    clearTickTimer();
    rollState = null;
    state.history.push(entry);
    state.activePrizeId = prize.id;
    state.ui.mode = 'revealed';
    state.ui.lastRoundId = entry.id;
    renderAll();
    const intensity = getIntensity(prize);
    soundCall('reveal', count, intensity);
    if (!REDUCED) {
      window.setTimeout(function () { celebrateRound(count, intensity); }, 110);
    }
    saveState();
    announce(prize.name + '本轮中奖者：' + entry.winners.map(function (winner) { return winner.name; }).join('、') + '。');
  }

  function enterFinale() {
    if (!state || !allDone()) return;
    state.ui.mode = 'finale';
    state.ui.lastRoundId = null;
    clearTickTimer();
    rollState = null;
    renderAll();
    soundCall('finale');
    if (!REDUCED) {
      window.setTimeout(function () { celebrateFinale(); }, 140);
    }
    saveState();
    announce('全部奖项已抽完，活动圆满收官。');
  }

  function selectPrize(id, options) {
    if (!state || !id) return;
    const opts = options || {};
    if (state.ui.mode === 'rolling') {
      showToast('抽奖进行中，请先揭晓本轮');
      return;
    }
    const prize = state.prizes.find(function (item) { return item.id === id; });
    if (!prize) return;
    if (allDone()) {
      if (drawerOpen) {
        drawerTab = 'history';
        renderDrawer({ resetScroll: true });
      }
      return;
    }
    if (id === state.activePrizeId) {
      if (opts.closeDrawer) closeDrawer({ restoreFocus: false });
      return;
    }
    if (prizeDrawn(prize.id) >= prize.total) {
      showToast('「' + prize.name + '」已抽完，请选择其他奖项');
      if (drawerOpen) renderDrawer({ resetScroll: false });
      return;
    }

    state.activePrizeId = prize.id;
    state.ui.mode = 'idle';
    state.ui.lastRoundId = null;
    rollState = null;
    if (opts.closeDrawer) closeDrawer({ restoreFocus: false });
    refreshChrome();
    saveState();
    if (!opts.fromDrawer) soundCall('click');
    if (opts.fromDrawer || opts.closeDrawer) {
      showToast('已切换至「' + prize.name + '」', 1800);
    }
  }

  function handlePrimary() {
    if (!state || modalOpen || drawerOpen) return;
    const info = getPrimaryInfo();
    switch (info.action) {
      case 'start': startRound(); break;
      case 'reveal': revealRound(); break;
      case 'finale': enterFinale(); break;
      case 'next-prize':
        if (info.nextId) selectPrize(info.nextId);
        break;
      case 'view-winners':
        openDrawer('history');
        break;
      case 'open-roster':
        openDrawer('roster');
        break;
      case 'open-settings':
        openDrawer('settings');
        break;
      case 'add-prize':
        openDrawer('prizes');
        addPrize();
        break;
      default:
        break;
    }
  }

  /* ------------------------------------------------------------------------
     Prize management
     ------------------------------------------------------------------------ */

  function selectPrizeColor(colorKey) {
    if (!state || !PRIZE_COLORS[colorKey]) return;
    if (state.ui.mode === 'rolling') {
      showToast('抽奖进行中，请先揭晓本轮');
      return;
    }
    const prize = getActivePrize();
    if (!prize || prize.color === colorKey) return;
    prize.color = colorKey;
    state.history.forEach(function (round) {
      if (round.prizeId === prize.id) round.prizeColor = colorKey;
    });
    refreshChrome();
    if (drawerOpen) renderDrawer({ resetScroll: false });
    saveState();
  }

  function addPrize() {
    if (!state) return;
    if (state.prizes.length >= LIMITS.prizes) {
      showToast('最多可设置 ' + LIMITS.prizes + ' 个奖项');
      return;
    }
    const existingNames = new Set(state.prizes.map(function (prize) { return prize.name; }));
    let name = '新奖项';
    let suffix = 2;
    while (existingNames.has(name)) {
      name = '新奖项 ' + suffix;
      suffix += 1;
    }
    const usedColors = new Set(state.prizes.map(function (prize) { return prize.color; }));
    const color = COLOR_KEYS.find(function (key) { return !usedColors.has(key); }) || COLOR_KEYS[state.prizes.length % COLOR_KEYS.length];
    state.prizes.push({ id: uid('prize'), name: name, total: 1, batch: 1, color: color });
    reconcileState();
    refreshChrome();
    if (drawerOpen) renderDrawer({ resetScroll: false });
    saveState();
    showToast('已新增「' + name + '」，可在下方编辑', 1800);
  }

  function movePrize(id, direction) {
    if (!state) return;
    if (state.ui.mode === 'rolling') return;
    const index = state.prizes.findIndex(function (prize) { return prize.id === id; });
    if (index < 0) return;
    const target = index + (direction === 'up' ? -1 : 1);
    if (target < 0 || target >= state.prizes.length) return;
    const temp = state.prizes[index];
    state.prizes[index] = state.prizes[target];
    state.prizes[target] = temp;
    refreshChrome();
    if (drawerOpen) renderDrawer({ resetScroll: false });
    saveState();
  }

  function deletePrize(id) {
    const index = state.prizes.findIndex(function (prize) { return prize.id === id; });
    if (index < 0) return;
    const removed = state.prizes[index];
    state.prizes.splice(index, 1);
    state.history = state.history.filter(function (round) { return round.prizeId !== id; });
    state.history.forEach(function (round, roundIndex) { round.roundNo = roundIndex + 1; });
    if (state.activePrizeId === id) state.activePrizeId = null;
    reconcileState();
    refreshChrome();
    if (drawerOpen) renderDrawer({ resetScroll: false });
    saveState();
    showToast('已删除奖项「' + removed.name + '」', 1900);
  }

  function requestDeletePrize(id) {
    if (!state) return;
    if (state.ui.mode === 'rolling') {
      showToast('抽奖进行中，请先揭晓本轮');
      return;
    }
    const prize = state.prizes.find(function (item) { return item.id === id; });
    if (!prize) return;
    const drawn = prizeDrawn(id);
    openConfirm({
      eyebrow: 'DELETE PRIZE',
      title: '删除「' + prize.name + '」？',
      message: drawn > 0
        ? '这个奖项已有 ' + drawn + ' 人次中奖。删除后，对应的中奖记录也会从名单中移除，且无法恢复。'
        : '删除后，该奖项会从出场顺序中移除。',
      confirmLabel: '删除奖项',
      danger: true,
      onConfirm: function () { deletePrize(id); }
    });
  }

  function handlePrizeFieldChange(input) {
    const field = input.dataset.prizeField;
    const prize = getActivePrize();
    if (!prize || !field) return;

    if (field === 'name') {
      const name = cleanText(input.value, '', LIMITS.prizeNameLength);
      if (!name) {
        input.value = prize.name;
        return;
      }
      prize.name = name;
      input.value = name;
      state.history.forEach(function (round) {
        if (round.prizeId === prize.id) round.prizeName = name;
      });
    } else if (field === 'total') {
      const drawn = prizeDrawn(prize.id);
      const value = clampInt(input.value, prize.total, Math.max(1, drawn), LIMITS.maxPrizeTotal);
      prize.total = value;
      if (prize.batch > value) prize.batch = Math.min(LIMITS.maxBatch, value);
      input.value = String(value);
    } else if (field === 'batch') {
      const value = clampInt(input.value, prize.batch, 1, Math.min(LIMITS.maxBatch, prize.total));
      prize.batch = value;
      input.value = String(value);
    } else {
      return;
    }

    reconcileState({ keepActive: true });
    refreshChrome();
    if (drawerOpen && drawerTab === 'prizes') syncPrizeEditorDom(prize);
    saveState();
  }

  function syncPrizeEditorDom(prize) {
    const body = byId('drawerBody');
    if (!body) return;
    const row = qs('.prize-item.is-active', body);
    if (!row) return;
    const drawn = prizeDrawn(prize.id);
    const remaining = Math.max(0, prize.total - drawn);
    const pct = prize.total > 0 ? Math.min(100, Math.round((drawn / prize.total) * 100)) : 0;
    const nameEl = qs('.prize-name-text', row);
    if (nameEl) nameEl.textContent = prize.name;
    const metaEl = qs('.prize-meta', row);
    if (metaEl) metaEl.textContent = '已抽 ' + drawn + ' / ' + prize.total + ' · 每轮 ' + prize.batch + ' 人';
    const bar = qs('.prize-progress i', row);
    if (bar) bar.style.width = pct + '%';
    const stateEl = qs('.prize-state', row);
    if (stateEl) stateEl.textContent = remaining > 0 ? '当前奖项 · 余 ' + remaining + ' 席' : '当前奖项 · 已抽完';
    const totalInput = qs('[data-prize-field="total"]', body);
    if (totalInput) {
      totalInput.min = String(Math.max(1, drawn));
      totalInput.value = String(prize.total);
    }
    const batchInput = qs('[data-prize-field="batch"]', body);
    if (batchInput) {
      batchInput.max = String(Math.min(LIMITS.maxBatch, prize.total));
      batchInput.value = String(prize.batch);
    }
    const summary = qs('.tab-intro .section-hint', body);
    if (summary) summary.innerHTML = state.prizes.length + ' 个奖项<br>共 ' + totalSlots() + ' 席';
  }

  /* ------------------------------------------------------------------------
     Undo, clear & reset
     ------------------------------------------------------------------------ */

  function undoLastRound() {
    if (!state || !state.history.length) return;
    const removed = state.history.pop();
    clearTickTimer();
    rollState = null;
    if (removed.prizeId && state.prizes.some(function (prize) { return prize.id === removed.prizeId; })) {
      state.activePrizeId = removed.prizeId;
    }
    state.ui.mode = 'idle';
    state.ui.lastRoundId = null;
    reconcileState();
    refreshChrome();
    if (drawerOpen) renderDrawer({ resetScroll: false });
    saveState();
    soundCall('undo');
    showToast('已撤销「' + removed.prizeName + '」上一轮，' + removed.winners.length + ' 位来宾已回到候选池', 2500);
  }

  function requestUndo() {
    if (!state) return;
    if (state.ui.mode === 'rolling') {
      showToast('抽奖进行中，请先揭晓本轮');
      return;
    }
    if (!state.history.length) {
      showToast('还没有可以撤销的轮次');
      return;
    }
    const last = state.history[state.history.length - 1];
    openConfirm({
      eyebrow: 'UNDO LAST ROUND',
      title: '撤销上一轮？',
      message: '「' + last.prizeName + '」上一轮的 ' + last.winners.length + ' 位中奖者将回到候选池，该轮记录也会从名单中移除。',
      confirmLabel: '撤销本轮',
      danger: true,
      onConfirm: undoLastRound
    });
  }

  function clearHistoryConfirmed() {
    if (!state || !state.history.length) return;
    clearTickTimer();
    rollState = null;
    state.history = [];
    state.ui = { mode: 'idle', lastRoundId: null };
    const pending = state.prizes.find(function (prize) { return prizeDrawn(prize.id) < prize.total; }) || state.prizes[0];
    state.activePrizeId = pending ? pending.id : null;
    reconcileState();
    refreshChrome();
    if (drawerOpen) renderDrawer({ resetScroll: false });
    saveState();
    showToast('中奖记录已清空，抽奖回到起点', 2200);
  }

  function requestClearHistory() {
    if (!state || !state.history.length) {
      showToast('还没有中奖记录');
      return;
    }
    openConfirm({
      eyebrow: 'CLEAR HISTORY',
      title: '清空全部中奖记录？',
      message: '将清空 ' + state.history.length + ' 轮中奖记录（共 ' + totalDrawn() + ' 人次），名单和奖项设置会保留，抽奖进度回到起点。',
      confirmLabel: '清空中奖记录',
      danger: true,
      onConfirm: clearHistoryConfirmed
    });
  }

  function syncSoundFromState(initialize) {
    if (!sound || !state) return;
    sound.enabled = !!state.settings.sound;
    sound.volume = clamp(Number(state.settings.volume) / 100, 0, 1);
    sound.ambientOn = !!state.settings.ambient;
    if (initialize) {
      soundCall('applyVolume');
      return;
    }
    soundCall('stopAmbient');
    soundCall('applyVolume');
    if (sound.enabled) {
      const attempt = soundCall('unlock');
      if (attempt && typeof attempt.then === 'function') {
        attempt.then(function () {
          if (sound.ambientOn) soundCall('startAmbient');
        }).catch(function () { /* ignore */ });
      }
    }
  }

  function resetToDemo() {
    clearTickTimer();
    rollState = null;
    state = normalizeState(NovaData.buildDefaultState());
    drawerOpen = false;
    appEl.classList.remove('drawer-open');
    setDrawerInert(true);
    drawerTab = 'prizes';
    drawerPrevFocus = null;
    rosterQuery = '';
    modalOpen = false;
    modalCtx = null;
    modalPrevFocus = null;
    const overlay = byId('modalOverlay');
    if (overlay) overlay.hidden = true;
    const modal = byId('modal');
    if (modal) modal.innerHTML = '';
    syncSoundFromState(false);
    renderAll();
    saveState();
    showToast('已恢复为演示数据', 2200);
  }

  function requestResetDemo() {
    openConfirm({
      eyebrow: 'RESET DEMO',
      title: '恢复演示数据？',
      message: '将恢复 88 位演示来宾、5 个默认奖项，并清空所有中奖记录、名单修改和活动设置。',
      confirmLabel: '恢复演示数据',
      danger: true,
      onConfirm: resetToDemo
    });
  }

  /* ------------------------------------------------------------------------
     Roster management
     ------------------------------------------------------------------------ */

  function rosterToText(participants) {
    return participants.map(function (person) {
      if (person.no) return person.no + ',' + person.name + ',' + (person.dept || '');
      if (person.dept) return person.name + ',' + person.dept;
      return person.name;
    }).join('\n');
  }

  function parseRosterText(text) {
    const items = [];
    const seen = new Set();
    let duplicates = 0;
    let skipped = 0;
    let sawData = false;
    const lines = String(text == null ? '' : text).replace(/^\uFEFF/, '').split(/\r?\n/);
    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i].trim();
      if (!line || line.charAt(0) === '#') continue;
      const parts = line.split(/\t|,|，|;|；/).map(function (part) { return part.trim(); });
      if (!sawData) {
        const probe = parts.join(' ').toLowerCase();
        const hasName = /姓名|名字|name/.test(probe);
        const hasMeta = /部门|工号|编号|dept|department|id/.test(probe);
        if ((parts.length === 1 && /^(姓名|名字|name)$/i.test(parts[0])) || (hasName && hasMeta)) {
          skipped += 1;
          sawData = true;
          continue;
        }
        sawData = true;
      }
      let no = '';
      let name = '';
      let dept = '';
      if (parts.length >= 3) {
        no = parts[0];
        name = parts[1];
        dept = parts.slice(2).join(' ').trim();
      } else if (parts.length === 2) {
        name = parts[0];
        dept = parts[1];
      } else {
        name = parts[0];
      }
      no = cleanText(no, '', LIMITS.noLength);
      name = cleanText(name, '', LIMITS.nameLength);
      dept = cleanText(dept, '', LIMITS.deptLength);
      if (!name) { skipped += 1; continue; }
      const key = [no, name, dept].join('\u241F');
      if (seen.has(key)) { duplicates += 1; continue; }
      seen.add(key);
      if (items.length >= LIMITS.participants) { skipped += 1; continue; }
      items.push({ no: no, name: name, dept: dept });
    }
    return { items: items, duplicates: duplicates, skipped: skipped };
  }

  function rosterPreviewText(parsed) {
    if (!parsed || !parsed.items.length) {
      return parsed && parsed.skipped ? '未识别到姓名 · 跳过 ' + parsed.skipped + ' 行' : '尚未识别到有效名单';
    }
    let text = '已识别 ' + parsed.items.length + ' 位来宾';
    if (parsed.duplicates) text += ' · 合并 ' + parsed.duplicates + ' 条重复';
    if (parsed.skipped) text += ' · 跳过 ' + parsed.skipped + ' 行';
    return text;
  }

  function openRosterModal() {
    if (!state) return;
    if (state.ui.mode === 'rolling') {
      showToast('抽奖进行中，请先揭晓本轮');
      return;
    }
    showModal({ type: 'roster', text: rosterToText(state.participants) });
  }

  function updateRosterPreview() {
    if (!modalCtx || modalCtx.type !== 'roster') return;
    const textarea = byId('rosterTextarea');
    const preview = byId('rosterPreview');
    const button = byId('rosterApplyBtn');
    if (!textarea) return;
    const parsed = parseRosterText(textarea.value);
    if (preview) preview.textContent = rosterPreviewText(parsed);
    if (button) {
      const check = byId('rosterConfirmClear');
      const hasHistory = state.history.length > 0;
      button.disabled = !parsed.items.length || (hasHistory && !(check && check.checked));
    }
  }

  function applyRosterFromModal() {
    if (!modalCtx || modalCtx.type !== 'roster') return;
    const textarea = byId('rosterTextarea');
    if (!textarea) return;
    const parsed = parseRosterText(textarea.value);
    if (!parsed.items.length) {
      showToast('请至少输入一位来宾，例如：沈星遥,产品中心');
      soundCall('error');
      return;
    }
    if (state.history.length) {
      const check = byId('rosterConfirmClear');
      if (!check || !check.checked) {
        showToast('请先勾选确认清空现有中奖记录');
        return;
      }
    }
    closeModal({ restoreFocus: false });
    applyRoster(parsed.items);
  }

  function applyRoster(items) {
    clearTickTimer();
    rollState = null;
    state.participants = items.map(function (person) {
      return { id: uid('p'), no: person.no || '', name: person.name, dept: person.dept || '' };
    });
    state.history = [];
    state.ui = { mode: 'idle', lastRoundId: null };
    rosterQuery = '';
    const pending = state.prizes.find(function (prize) { return prizeDrawn(prize.id) < prize.total; }) || state.prizes[0];
    state.activePrizeId = pending ? pending.id : null;
    reconcileState();
    refreshChrome();
    if (drawerOpen) {
      drawerTab = 'roster';
      renderDrawer({ resetScroll: false });
    }
    saveState();
    showToast('新名单已生效：共 ' + state.participants.length + ' 位来宾', 2400);
  }

  function addFromQuickForm() {
    if (!state || state.ui.mode === 'rolling') return;
    const nameInput = byId('quickName');
    const deptInput = byId('quickDept');
    if (!nameInput) return;
    const name = cleanText(nameInput.value, '', LIMITS.nameLength);
    const dept = cleanText(deptInput ? deptInput.value : '', '', LIMITS.deptLength);
    if (!name) {
      showToast('请输入来宾姓名');
      nameInput.focus();
      return;
    }
    const duplicate = state.participants.some(function (person) {
      return person.name.toLowerCase() === name.toLowerCase() && String(person.dept || '').toLowerCase() === dept.toLowerCase();
    });
    if (duplicate) {
      showToast('名单中已存在同名同部门的来宾');
      nameInput.focus();
      nameInput.select();
      return;
    }
    state.participants.push({ id: uid('p'), no: '', name: name, dept: dept });
    rosterQuery = '';
    refreshChrome();
    if (drawerOpen) renderDrawer({ resetScroll: false });
    saveState();
    showToast('已添加来宾「' + name + '」', 1800);
    window.requestAnimationFrame(function () {
      const input = byId('quickName');
      if (input) input.focus({ preventScroll: true });
    });
  }

  function removeParticipant(id) {
    const person = state.participants.find(function (item) { return item.id === id; });
    if (!person) return;
    state.participants = state.participants.filter(function (item) { return item.id !== id; });
    reconcileState();
    refreshChrome();
    if (drawerOpen) renderDrawer({ resetScroll: false });
    saveState();
    showToast('已移除「' + person.name + '」', 1800);
  }

  function requestRemoveParticipant(id) {
    const person = state.participants.find(function (item) { return item.id === id; });
    if (!person) return;
    const won = winnerIdSet().has(id);
    openConfirm({
      eyebrow: 'REMOVE GUEST',
      title: '移除「' + person.name + '」？',
      message: '这位来宾将从名单中移除。' + (won ? '已经产生的中奖记录会保留。' : ''),
      confirmLabel: '移除来宾',
      danger: true,
      onConfirm: function () { removeParticipant(id); }
    });
  }

  /* ------------------------------------------------------------------------
     Settings, sound, host mode & fullscreen
     ------------------------------------------------------------------------ */

  function handleSettingChange(target) {
    const key = target.dataset.setting;
    if (!key) return;

    if (key === 'title' || key === 'edition') {
      const isTitle = key === 'title';
      const fallback = isTitle ? '星核之夜' : '2026 ANNUAL GALA';
      const value = cleanText(target.value, fallback, isTitle ? LIMITS.eventTitleLength : LIMITS.eventEditionLength) || fallback;
      state.event[key] = value;
      target.value = value;
      refreshChrome();
      saveState();
      return;
    }

    if (key === 'allowRepeat') {
      state.settings.allowRepeat = !!target.checked;
      reconcileState();
      refreshChrome();
      saveState();
      showToast(state.settings.allowRepeat ? '已允许重复中奖' : '已恢复每人仅限中奖一次', 1800);
      return;
    }

    if (key === 'sound') {
      applySoundEnabled(!!target.checked);
      return;
    }

    if (key === 'ambient') {
      state.settings.ambient = !!target.checked;
      soundCall('setAmbient', state.settings.ambient);
      saveState();
      showToast(state.settings.ambient ? '氛围配乐已开启' : '氛围配乐已关闭', 1600);
    }
  }

  function applySoundEnabled(enabled) {
    state.settings.sound = !!enabled;
    sound.enabled = state.settings.sound;
    sound.ambientOn = !!state.settings.ambient;
    soundCall('setEnabled', state.settings.sound);
    if (sound.enabled) {
      if (state.settings.ambient) soundCall('setAmbient', true);
      soundCall('click');
    }
    renderDock();
    saveState();
  }

  function toggleSound() {
    if (!state) return;
    applySoundEnabled(!state.settings.sound);
    showToast(state.settings.sound ? '抽奖音效已开启' : '已静音 · 按 M 可重新开启', 1800);
  }

  function toggleHostMode() {
    if (!state) return;
    if (state.ui.mode === 'rolling') {
      showToast('抽奖进行中，请先揭晓本轮再切换视角');
      return;
    }
    state.settings.hostMode = !state.settings.hostMode;
    appEl.classList.toggle('host-mode', !!state.settings.hostMode);
    renderTopbar();
    renderDock();
    saveState();
    soundCall('click');
    showToast(state.settings.hostMode ? '已开启主持模式' : '观众视角已就绪 · 按 H 可唤回主持台', 2000);
  }

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      } else {
        showToast('当前浏览器不支持全屏，请使用浏览器菜单');
      }
    } catch (error) {
      showToast('全屏请求未成功，请使用浏览器菜单进入全屏');
    }
  }

  function onFullscreenChange() {
    const button = byId('fullscreenBtn');
    if (!button) return;
    const active = !!document.fullscreenElement;
    button.setAttribute('aria-label', active ? '退出全屏（F）' : '切换全屏（F）');
    button.title = active ? '退出全屏（F）' : '切换全屏（F）';
  }

  /* ------------------------------------------------------------------------
     Export / import
     ------------------------------------------------------------------------ */

  function csvEscape(value) {
    const text = String(value == null ? '' : value);
    return /[",\r\n]/.test(text) ? '"' + text.replace(/"/g, '""') + '"' : text;
  }

  function downloadFile(content, filename, mime) {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    window.setTimeout(function () {
      if (link.parentNode) link.parentNode.removeChild(link);
      URL.revokeObjectURL(url);
    }, 500);
  }

  function exportCsv() {
    if (!state || !state.history.length) {
      showToast('还没有中奖记录可导出');
      return;
    }
    const rows = [['序号', '奖项', '轮次', '姓名', '部门', '工号', '中奖时间']];
    let sequence = 0;
    state.history.forEach(function (round) {
      round.winners.forEach(function (winner) {
        sequence += 1;
        rows.push([sequence, round.prizeName, round.roundNo, winner.name, winner.dept || '', winner.no || '', formatCsvTime(round.at)]);
      });
    });
    const csv = '\uFEFF' + rows.map(function (row) { return row.map(csvEscape).join(','); }).join('\r\n');
    const safeTitle = (state.event.title || 'NOVA').replace(/[\\/:*?"<>|]/g, '').slice(0, 24) || 'NOVA';
    downloadFile(csv, safeTitle + '-中奖名单-' + dateStamp() + '.csv', 'text/csv;charset=utf-8');
    showToast('中奖名单已导出，共 ' + sequence + ' 人次', 2300);
  }

  function exportBackup() {
    if (!state) return;
    const payload = { app: 'NOVA Draw', version: 1, exportedAt: new Date().toISOString(), state: state };
    downloadFile(JSON.stringify(payload, null, 2), 'nova-draw-backup-' + dateStamp() + '.json', 'application/json');
    showToast('活动备份已导出', 2000);
  }

  async function readTextSmart(file) {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    if (bytes.length >= 2 && bytes[0] === 0xFF && bytes[1] === 0xFE) return new TextDecoder('utf-16le').decode(buffer);
    if (bytes.length >= 2 && bytes[0] === 0xFE && bytes[1] === 0xFF) return new TextDecoder('utf-16be').decode(buffer);
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
    } catch (error) {
      try { return new TextDecoder('gb18030').decode(buffer); }
      catch (error2) { return new TextDecoder('utf-8').decode(buffer); }
    }
  }

  async function handleRosterFile(file) {
    if (!file) return;
    const input = byId('rosterFileInput');
    try {
      if (file.size > 8 * 1024 * 1024) throw new Error('Roster file too large');
      const text = await readTextSmart(file);
      const textarea = byId('rosterTextarea');
      if (!textarea) {
        showToast('请先打开「批量编辑名单」再读取文件');
        return;
      }
      textarea.value = text;
      updateRosterPreview();
      showToast('已读取「' + file.name + '」，请确认名单后应用', 2400);
    } catch (error) {
      console.warn('[NOVA] Roster file error:', error);
      showToast('名单文件读取失败，请确认文件编码和格式');
    } finally {
      if (input) input.value = '';
    }
  }

  function applyImportedState(imported) {
    clearTickTimer();
    rollState = null;
    state = normalizeState(imported);
    drawerOpen = false;
    appEl.classList.remove('drawer-open');
    setDrawerInert(true);
    drawerTab = 'prizes';
    drawerPrevFocus = null;
    rosterQuery = '';
    syncSoundFromState(false);
    renderAll();
    saveState();
    showToast('活动备份已导入，已恢复至上次保存的现场', 2600);
  }

  async function handleImportFile(file) {
    if (!file) return;
    const input = byId('importFileInput');
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('File too large');
      const text = await file.text();
      const parsed = JSON.parse(text);
      const raw = parsed && parsed.state ? parsed.state : parsed;
      if (!raw || typeof raw !== 'object' || !Array.isArray(raw.participants) || !Array.isArray(raw.prizes)) {
        throw new Error('Not a NOVA backup');
      }
      const imported = normalizeState(raw);
      openConfirm({
        eyebrow: 'IMPORT BACKUP',
        title: '导入活动备份？',
        message: '备份中有 ' + imported.participants.length + ' 位来宾、' + imported.prizes.length + ' 个奖项、' + imported.history.length + ' 轮中奖记录。导入会覆盖当前活动，请确认。',
        confirmLabel: '导入并覆盖',
        danger: true,
        onConfirm: function () { applyImportedState(imported); }
      });
    } catch (error) {
      console.warn('[NOVA] Import error:', error);
      showToast('这个文件不是有效的 NOVA 活动备份', 2600);
    } finally {
      if (input) input.value = '';
    }
  }

  /* ------------------------------------------------------------------------
     Input events
     ------------------------------------------------------------------------ */

  function onClick(event) {
    if (!state) return;
    if (modalOpen && event.target === byId('modalOverlay')) {
      closeModal();
      return;
    }
    const rawTarget = event.target instanceof Element ? event.target : null;
    const target = rawTarget ? rawTarget.closest('[data-action]') : null;
    if (!target) return;
    const action = target.dataset.action;
    if (!action || target.hasAttribute('disabled')) return;

    if (action !== 'primary' && action !== 'modal-confirm') soundCall('click');

    switch (action) {
      case 'primary':
        handlePrimary();
        break;
      case 'toggle-host':
        toggleHostMode();
        break;
      case 'toggle-fullscreen':
        toggleFullscreen();
        break;
      case 'open-drawer':
        openDrawer(target.dataset.tab || undefined);
        break;
      case 'close-drawer':
        closeDrawer();
        break;
      case 'switch-tab': {
        const tab = target.dataset.tab;
        if (TABS.indexOf(tab) < 0) break;
        if (state.ui.mode === 'rolling') { showToast('抽奖进行中，请先揭晓本轮'); break; }
        drawerTab = tab;
        renderDrawer({ resetScroll: true });
        focusDrawerTab();
        break;
      }
      case 'close-modal':
        closeModal();
        break;
      case 'modal-confirm': {
        if (!modalCtx || modalCtx.type !== 'confirm') break;
        const callback = modalCtx.onConfirm;
        closeModal({ restoreFocus: false });
        if (typeof callback === 'function') {
          try { callback(); } catch (error) {
            console.error('[NOVA] Confirm action failed:', error);
            showToast('操作未完成，请重试');
          }
        }
        window.requestAnimationFrame(function () {
          if (modalOpen || !state) return;
          if (drawerOpen) {
            const close = byId('drawerClose');
            if (close) close.focus({ preventScroll: true });
          } else if (state.settings.hostMode) {
            const primary = byId('primaryBtn');
            if (primary) primary.focus({ preventScroll: true });
          }
        });
        break;
      }
      case 'undo':
        requestUndo();
        break;
      case 'toggle-sound':
        toggleSound();
        break;
      case 'add-prize':
        addPrize();
        break;
      case 'move-prize':
        movePrize(target.dataset.id, target.dataset.dir);
        break;
      case 'delete-prize':
        requestDeletePrize(target.dataset.id);
        break;
      case 'select-prize':
        selectPrize(target.dataset.id, { closeDrawer: true, fromDrawer: true });
        break;
      case 'select-prize-color':
        selectPrizeColor(target.dataset.color);
        break;
      case 'bulk-roster':
        openRosterModal();
        break;
      case 'remove-participant':
        requestRemoveParticipant(target.dataset.id);
        break;
      case 'export-csv':
        exportCsv();
        break;
      case 'clear-history':
        requestClearHistory();
        break;
      case 'reset-demo':
        requestResetDemo();
        break;
      case 'export-backup':
        exportBackup();
        break;
      case 'import-backup':
        byId('importFileInput').click();
        break;
      case 'roster-file':
        byId('rosterFileInput').click();
        break;
      case 'apply-roster':
        applyRosterFromModal();
        break;
      default:
        break;
    }

    if (event.detail > 0 && action !== 'primary' && action !== 'close-modal' && action !== 'modal-confirm' && action !== 'close-drawer') {
      window.requestAnimationFrame(function () {
        if (target.isConnected && document.activeElement === target) {
          try { target.blur(); } catch (error) { /* ignore */ }
        }
      });
    }
  }

  function onChange(event) {
    const target = event.target;
    if (!target) return;
    if (target.id === 'dockPrizeSelect') {
      selectPrize(target.value);
      target.blur();
      return;
    }
    if (target.id === 'importFileInput') {
      const file = target.files && target.files[0];
      handleImportFile(file);
      return;
    }
    if (target.id === 'rosterFileInput') {
      const file = target.files && target.files[0];
      handleRosterFile(file);
      return;
    }
    if (target.id === 'rosterConfirmClear') {
      updateRosterPreview();
      return;
    }
    if (target.dataset) {
      if (target.dataset.volume) {
        saveState();
        return;
      }
      if (target.dataset.prizeField) {
        handlePrizeFieldChange(target);
        return;
      }
      if (target.dataset.setting) {
        handleSettingChange(target);
        return;
      }
    }
  }

  function onInput(event) {
    const target = event.target;
    if (!target) return;
    if (target.id === 'rosterSearch') {
      rosterQuery = target.value || '';
      renderRosterList();
      return;
    }
    if (target.id === 'rosterTextarea') {
      updateRosterPreview();
      return;
    }
    if (target.dataset && target.dataset.volume) {
      const value = clampInt(target.value, 70, 0, 100);
      state.settings.volume = value;
      const output = byId('volumeOutput');
      if (output) output.textContent = value + '%';
      soundCall('setVolume', value / 100);
      if (volumeSaveTimer) window.clearTimeout(volumeSaveTimer);
      volumeSaveTimer = window.setTimeout(saveState, 180);
    }
  }

  function onSubmit(event) {
    if (event.target && event.target.id === 'quickAddForm') {
      event.preventDefault();
      addFromQuickForm();
    }
  }

  function onKeyDown(event) {
    const key = event.key;
    const target = event.target instanceof Element ? event.target : null;

    if (key === 'Escape') {
      if (modalOpen) {
        event.preventDefault();
        closeModal();
        return;
      }
      if (drawerOpen) {
        event.preventDefault();
        closeDrawer();
        return;
      }
    }

    if (modalOpen) {
      if (key === 'Tab') trapFocus(event);
      return;
    }

    if (drawerOpen) {
      if (key === 'Tab') {
        trapFocus(event);
        return;
      }
      if ((key === 'ArrowLeft' || key === 'ArrowRight') && target && target.closest('.drawer-tab')) {
        event.preventDefault();
        const current = Math.max(0, TABS.indexOf(drawerTab));
        const next = (current + (key === 'ArrowRight' ? 1 : TABS.length - 1)) % TABS.length;
        drawerTab = TABS[next];
        renderDrawer({ resetScroll: true });
        focusDrawerTab();
      }
      return;
    }

    if (!state) return;
    const editing = target && (target.matches('input, textarea, select') || target.isContentEditable);
    if (editing) return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;

    if (event.code === 'Space' || key === ' ') {
      const nativeControl = target && target.closest('button, a[href], [role="button"], summary');
      if (nativeControl) return;
      if (event.repeat) {
        event.preventDefault();
        return;
      }
      if (!state.settings.hostMode) return;
      event.preventDefault();
      handlePrimary();
      return;
    }

    if (event.repeat) return;
    const lower = key.length === 1 ? key.toLowerCase() : key;
    if (lower === 'h') {
      event.preventDefault();
      toggleHostMode();
    } else if (lower === 'f') {
      event.preventDefault();
      toggleFullscreen();
    } else if (lower === 'm') {
      event.preventDefault();
      toggleSound();
    }
  }

  function unlockAudio() {
    if (state && state.settings.sound) soundCall('unlock');
  }

  function bindEvents() {
    document.addEventListener('click', onClick);
    document.addEventListener('change', onChange);
    document.addEventListener('input', onInput);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('keydown', unlockAudio, true);
    window.addEventListener('pointerdown', unlockAudio, { capture: true, passive: true });
    window.addEventListener('resize', debounce(resizeCanvases, 120));
    document.addEventListener('fullscreenchange', onFullscreenChange);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden && state) saveState();
    });
    window.addEventListener('pagehide', function () {
      if (state) saveState();
    });
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */

  function init() {
    appEl = byId('app');
    if (!appEl) return;

    state = loadState();
    if (state.ui.mode === 'rolling') state.ui.mode = 'idle';
    reconcileState();
    syncSoundFromState(true);
    initCanvas();
    bindEvents();
    renderAll();
    saveState();
    onFullscreenChange();

    if (restoredBadState) showToast('上次保存的数据无法读取，已载入演示数据', 2800);
    if (storageUnavailable) showToast('当前浏览器无法使用本地存储，刷新后数据将丢失', 3400);

    window.__novaDebug = {
      getState: function () { return JSON.parse(JSON.stringify(state)); },
      getPrimaryInfo: getPrimaryInfo,
      sound: sound
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
