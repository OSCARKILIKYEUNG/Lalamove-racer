/**
 * LALAMOVE: TOY EXPRESS — Cloud Leaderboard & Ghost Challenge Driver
 * Supports zero-SDK REST backends (100% compatible with single-HTML GitHub Pages):
 *   1. Firebase Realtime Database REST API (just set `firebaseDbUrl`)
 *   2. Supabase PostgREST API (set `supabaseUrl` + `supabaseAnonKey`)
 *   3. Automatic LocalStorage + URL Challenge Code fallback when cloud URL is not set yet.
 *
 * Also packs/unpacks 5 Hz 4-lap Ghost Car trajectories into compact Base64 Int16 buffers (~3–5 KB).
 */

export const CLOUD_CONFIG = {
  // === Option 1 (Recommended — 2 min free setup): Firebase Realtime Database URL ===
  firebaseDbUrl: 'https://lalamove-racer-default-rtdb.asia-southeast1.firebasedatabase.app',

  // === Option 2: Supabase Project URL + Publishable Anon Key (table: `records`) ===
  supabaseUrl: '',
  supabaseAnonKey: '',
};

const LOCAL_RECORDS_KEY = 'lalamove_toy_express_records_v6';
const LOCAL_NAME_KEY = 'lalamove_toy_express_player_name_v6';
const LOCAL_CLOUD_CFG_KEY = 'lalamove_toy_express_cloud_cfg_v6';
const LOCAL_PB_KEY = 'lalamove_toy_express_pb_ghost_v12';

export function getSavedPersonalBest(trackId = 'delivery') {
  try {
    const raw = localStorage.getItem(`${LOCAL_PB_KEY}_${trackId}`);
    return raw ? normalizeRecord(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

export function savePersonalBestIfFaster(rec, trackId = 'delivery') {
  try {
    const norm = normalizeRecord(rec);
    if (!norm) return null;
    const prev = getSavedPersonalBest(trackId);
    if (!prev || norm.totalTime < prev.totalTime) {
      localStorage.setItem(`${LOCAL_PB_KEY}_${trackId}`, JSON.stringify(norm));
      return norm;
    }
    return prev;
  } catch {
    return null;
  }
}

export function getSavedPlayerName() {
  try {
    return localStorage.getItem(LOCAL_NAME_KEY) || '';
  } catch {
    return '';
  }
}

export function savePlayerName(name) {
  try {
    const clean = String(name || '').trim().slice(0, 18);
    if (clean) localStorage.setItem(LOCAL_NAME_KEY, clean);
  } catch {
    // Ignore storage restriction
  }
}

export function getEffectiveCloudConfig() {
  let override = {};
  try {
    const raw = localStorage.getItem(LOCAL_CLOUD_CFG_KEY);
    if (raw) override = JSON.parse(raw) || {};
  } catch {
    override = {};
  }

  // Also allow quick testing via URL query ?fb=https://...
  try {
    const params = new URLSearchParams(window.location.search);
    const fbParam = params.get('fb');
    if (fbParam && fbParam.startsWith('https://')) {
      override.firebaseDbUrl = fbParam.replace(/\/+$/, '');
    }
  } catch {
    // Ignore URL parsing errors
  }

  return {
    firebaseDbUrl: (CLOUD_CONFIG.firebaseDbUrl || override.firebaseDbUrl || '').trim().replace(/\/+$/, ''),
    supabaseUrl: (CLOUD_CONFIG.supabaseUrl || override.supabaseUrl || '').trim().replace(/\/+$/, ''),
    supabaseAnonKey: (CLOUD_CONFIG.supabaseAnonKey || override.supabaseAnonKey || '').trim(),
  };
}

export function saveCloudOverride(cfg) {
  try {
    localStorage.setItem(LOCAL_CLOUD_CFG_KEY, JSON.stringify({
      firebaseDbUrl: (cfg.firebaseDbUrl || '').trim().replace(/\/+$/, ''),
      supabaseUrl: (cfg.supabaseUrl || '').trim().replace(/\/+$/, ''),
      supabaseAnonKey: (cfg.supabaseAnonKey || '').trim(),
    }));
  } catch {
    // Ignore storage restriction
  }
}

export function getCloudMode(courseId = '') {
  const cfg = getEffectiveCloudConfig();
  if (cfg.firebaseDbUrl) return 'firebase';
  if (!courseId && cfg.supabaseUrl && cfg.supabaseAnonKey) return 'supabase';
  return 'local';
}

// =========================================================================
// COMPACT 5-HZ GHOST REPLAY PACKER (5 x Int16 = 10 bytes per sample)
// Sample: { x, y, z, yaw, p } where p = totalProgress in [0, 4.0]
// =========================================================================
export const MAX_GHOST_SAMPLES = 650;
const GHOST_TWO_CM_PREFIX = '2cm:';

export function encodeGhostSamples(samples) {
  if (!Array.isArray(samples) || samples.length < 2) return '';
  let list = samples;
  if (samples.length > MAX_GHOST_SAMPLES) {
    const step = (samples.length - 1) / (MAX_GHOST_SAMPLES - 1);
    list = Array.from({ length: MAX_GHOST_SAMPLES }, (_, i) => samples[Math.round(i * step)]);
  }

  // The full-size airport exceeds a signed Int16 at centimetre precision.
  const wideCoordinates = list.some(s => Math.max(Math.abs(s.x), Math.abs(s.y), Math.abs(s.z)) > 327.67);
  const coordinateScale = wideCoordinates ? 50 : 100;
  const i16 = new Int16Array(list.length * 5);
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    const base = i * 5;
    // Normalize yaw into [-PI, PI]
    let yw = ((s.yaw + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
    i16[base]     = Math.max(-32767, Math.min(32767, Math.round(s.x * coordinateScale)));
    i16[base + 1] = Math.max(-32767, Math.min(32767, Math.round(s.y * coordinateScale)));
    i16[base + 2] = Math.max(-32767, Math.min(32767, Math.round(s.z * coordinateScale)));
    i16[base + 3] = Math.max(-32767, Math.min(32767, Math.round(yw * 1000)));
    i16[base + 4] = Math.max(0, Math.min(32767, Math.round(s.p * 4000)));
  }

  const u8 = new Uint8Array(i16.buffer);
  let bin = '';
  const chunk = 8192;
  for (let i = 0; i < u8.length; i += chunk) {
    bin += String.fromCharCode(...u8.subarray(i, i + chunk));
  }
  return (wideCoordinates ? GHOST_TWO_CM_PREFIX : '') + btoa(bin);
}

export function decodeGhostSamples(b64) {
  if (!b64 || typeof b64 !== 'string') return [];
  try {
    const wideCoordinates = b64.startsWith(GHOST_TWO_CM_PREFIX);
    const coordinateScale = wideCoordinates ? 50 : 100;
    const bin = atob(wideCoordinates ? b64.slice(GHOST_TWO_CM_PREFIX.length) : b64);
    const u8 = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i);
    const i16 = new Int16Array(u8.buffer, u8.byteOffset, Math.floor(u8.byteLength / 2));
    const count = Math.floor(i16.length / 5);
    const out = new Array(count);
    for (let i = 0; i < count; i++) {
      const base = i * 5;
      out[i] = {
        x: i16[base] / coordinateScale,
        y: i16[base + 1] / coordinateScale,
        z: i16[base + 2] / coordinateScale,
        yaw: i16[base + 3] / 1000,
        p: i16[base + 4] / 4000,
      };
    }
    return out;
  } catch {
    return [];
  }
}

/**
 * Sample ghost pose at race elapsed time `t` (assuming `interval` seconds per sample).
 */
export function sampleGhostAtTime(samples, t, interval = 0.2) {
  if (!samples || samples.length === 0) return null;
  if (t <= 0) return samples[0];
  const fIdx = t / interval;
  const idx0 = Math.floor(fIdx);
  if (idx0 >= samples.length - 1) return samples[samples.length - 1];
  const frac = fIdx - idx0;
  const a = samples[idx0];
  const b = samples[idx0 + 1];

  // Shortest-arc angle lerp
  let dy = b.yaw - a.yaw;
  while (dy > Math.PI) dy -= Math.PI * 2;
  while (dy < -Math.PI) dy += Math.PI * 2;

  return {
    x: a.x + (b.x - a.x) * frac,
    y: a.y + (b.y - a.y) * frac,
    z: a.z + (b.z - a.z) * frac,
    yaw: a.yaw + dy * frac,
    p: a.p + (b.p - a.p) * frac,
  };
}

/**
 * Compute live time delta (seconds) between player and ghost at the player's current totalProgress.
 * Negative => player is AHEAD of opponent; Positive => player is BEHIND opponent.
 */
export function computeChallengeDelta(ghostSamples, playerTime, playerTotalProgress, targetTotalTime, interval = 0.2, finishProgress = 4) {
  if (ghostSamples && ghostSamples.length >= 2) {
    // Linear/binary scan for first sample with p >= playerTotalProgress
    let lo = 0;
    let hi = ghostSamples.length - 1;
    if (playerTotalProgress <= ghostSamples[0].p) {
      return playerTime;
    }
    if (playerTotalProgress >= ghostSamples[hi].p) {
      return playerTime - targetTotalTime;
    }
    while (lo < hi - 1) {
      const mid = (lo + hi) >> 1;
      if (ghostSamples[mid].p < playerTotalProgress) lo = mid;
      else hi = mid;
    }
    const a = ghostSamples[lo];
    const b = ghostSamples[hi];
    const span = Math.max(0.0001, b.p - a.p);
    const frac = Math.max(0, Math.min(1, (playerTotalProgress - a.p) / span));
    const oppTimeAtProgress = (lo + frac) * interval;
    return playerTime - oppTimeAtProgress;
  }

  // Fallback when opponent record has no ghost trace: compare against average pace
  const expectedOppTime = (playerTotalProgress / finishProgress) * targetTotalTime;
  return playerTime - expectedOppTime;
}

// =========================================================================
// URL CHALLENGE LINK ENCODER / PARSER (Bonus quick-share alongside cloud!)
// =========================================================================
export function buildChallengeShareUrl(record) {
  const payload = {
    n: String(record.name || 'RACER').slice(0, 18),
    t: Number(record.totalTime.toFixed(3)),
    b: record.bestLap ? Number(record.bestLap.toFixed(3)) : null,
    l: Array.isArray(record.lapTimes) ? record.lapTimes.map((v) => Number(v.toFixed(2))) : [],
    id: record.id || '',
    c: record.courseId || '',
  };
  const b64 = btoa(unescape(encodeURIComponent(JSON.stringify(payload))));
  const base = window.location.origin + window.location.pathname;
  return `${base}?c=${encodeURIComponent(b64)}`;
}

export function parseChallengeFromUrl() {
  try {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get('c');
    if (!raw) return null;
    const obj = JSON.parse(decodeURIComponent(escape(atob(raw))));
    if (!obj || typeof obj.t !== 'number' || obj.t < 10) return null;
    return {
      id: obj.id || `url_${Date.now()}`,
      name: String(obj.n || 'CHALLENGER').slice(0, 18),
      courseId: typeof obj.c === 'string' ? obj.c : '',
      totalTime: obj.t,
      bestLap: obj.b || null,
      lapTimes: Array.isArray(obj.l) ? obj.l : [],
      ghost: '',
      source: 'url',
    };
  } catch {
    return null;
  }
}

// =========================================================================
// LOCAL STORAGE FALLBACK & SANITIZER
// =========================================================================
function normalizeRecord(raw, fallbackId = '') {
  if (!raw || typeof raw !== 'object') return null;
  const totalTime = Number(raw.totalTime ?? raw.total_time);
  if (!Number.isFinite(totalTime) || totalTime < 15 || totalTime > 1800) return null;
  const name = String(raw.name || 'RACER').trim().slice(0, 18) || 'RACER';
  const bestLap = Number(raw.bestLap ?? raw.best_lap);
  const lapTimes = Array.isArray(raw.lapTimes ?? raw.lap_times)
    ? (raw.lapTimes ?? raw.lap_times).map(Number).filter(Number.isFinite).slice(0, 4)
    : [];
  return {
    id: String(raw.id || fallbackId || `rec_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
    name,
    courseId: typeof raw.courseId === 'string' ? raw.courseId : '',
    totalTime,
    bestLap: Number.isFinite(bestLap) && bestLap > 3 ? bestLap : (lapTimes.length ? Math.min(...lapTimes) : null),
    lapTimes,
    ghost: typeof raw.ghost === 'string' ? raw.ghost : '',
    ghostInterval: Number(raw.ghostInterval ?? raw.ghost_interval) || 0.2,
    device: raw.device === 'mobile' ? 'mobile' : 'desktop',
    createdAt: Number(raw.createdAt ?? raw.created_at) || Date.now(),
    ...(raw.isBot === true ? { isBot: true } : {}),
  };
}

function recordsKey(courseId) {
  return courseId ? `${LOCAL_RECORDS_KEY}_${courseId}` : LOCAL_RECORDS_KEY;
}

function loadLocalRecords(courseId) {
  try {
    const raw = localStorage.getItem(recordsKey(courseId));
    if (!raw) return [];
    const arr = JSON.parse(raw);
    if (!Array.isArray(arr)) return [];
    return arr.map((r) => normalizeRecord(r)).filter(Boolean);
  } catch {
    return [];
  }
}

function saveLocalRecords(list, courseId) {
  try {
    const trimmed = list.slice(0, 40);
    localStorage.setItem(recordsKey(courseId), JSON.stringify(trimmed));
  } catch {
    // Ignore quota errors
  }
}

// =========================================================================
// UNIFIED CLOUD + LOCAL LEADERBOARD API
// =========================================================================
function topPlayerRecords(records, limit) {
  const fastest = records
    .filter(record => !record.isBot && record.id !== 'house_pro_bot' && record.name.toUpperCase() !== 'LALAMOVE PRO')
    .sort((a, b) => a.totalTime - b.totalTime || a.name.localeCompare(b.name, 'en'));
  const players = new Set();
  return fastest.filter(record => {
    const player = record.name.toLowerCase();
    if (players.has(player)) return false;
    players.add(player);
    return true;
  }).slice(0, limit);
}

export async function fetchLeaderboard(limit = 50, courseId = '') {
  const cfg = getEffectiveCloudConfig();
  const mode = getCloudMode(courseId);

  if (mode === 'firebase') {
    const resp = await fetch(`${cfg.firebaseDbUrl}/records.json`, { cache: 'no-store' });
    if (!resp.ok) throw new Error(`Firebase HTTP ${resp.status}`);
    const data = await resp.json();
    const list = [];
    if (data && typeof data === 'object') {
      for (const [key, val] of Object.entries(data)) {
        const rec = normalizeRecord(val, key);
        if (rec?.courseId === courseId) list.push(rec);
      }
    }
    return { mode: 'firebase', records: topPlayerRecords(list, limit) };
  }

  if (mode === 'supabase') {
    const list = [];
    const pageSize = 50;
    for (let offset = 0; ; offset += pageSize) {
      const url = `${cfg.supabaseUrl}/rest/v1/records?select=*&order=total_time.asc,name.asc,id.asc&limit=${pageSize}&offset=${offset}`;
      const resp = await fetch(url, {
        headers: {
          apikey: cfg.supabaseAnonKey,
          Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        },
        cache: 'no-store',
      });
      if (!resp.ok) throw new Error(`Supabase HTTP ${resp.status}`);
      const rows = await resp.json();
      if (Array.isArray(rows)) list.push(...rows.map(r => normalizeRecord(r, r?.id)).filter(Boolean));
      const records = topPlayerRecords(list, limit);
      if (!Array.isArray(rows) || rows.length < pageSize || records.length >= limit) {
        return { mode: 'supabase', records };
      }
    }
  }

  // Local fallback
  const local = loadLocalRecords(courseId);
  return { mode: 'local', records: topPlayerRecords(local, limit) };
}

export async function submitRecord(rawRecord) {
  const rec = normalizeRecord(rawRecord);
  if (!rec) throw new Error('Invalid race record');
  savePlayerName(rec.name);

  // Always cache locally so the user immediately sees their record even offline
  const local = loadLocalRecords(rec.courseId);
  local.push(rec);
  local.sort((a, b) => a.totalTime - b.totalTime);
  saveLocalRecords(local, rec.courseId);

  const cfg = getEffectiveCloudConfig();
  const mode = getCloudMode(rec.courseId);

  if (mode === 'firebase') {
    const resp = await fetch(`${cfg.firebaseDbUrl}/records.json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(rec),
    });
    if (!resp.ok) throw new Error(`Firebase write failed (HTTP ${resp.status})`);
    const res = await resp.json();
    if (res && res.name) rec.id = res.name;
    return { mode: 'firebase', record: rec };
  }

  if (mode === 'supabase') {
    const resp = await fetch(`${cfg.supabaseUrl}/rest/v1/records`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        apikey: cfg.supabaseAnonKey,
        Authorization: `Bearer ${cfg.supabaseAnonKey}`,
        Prefer: 'return=representation',
      },
      body: JSON.stringify({
        name: rec.name,
        total_time: rec.totalTime,
        best_lap: rec.bestLap,
        lap_times: rec.lapTimes,
        ghost: rec.ghost,
        ghost_interval: rec.ghostInterval,
        device: rec.device,
        created_at: rec.createdAt,
      }),
    });
    if (!resp.ok) throw new Error(`Supabase write failed (HTTP ${resp.status})`);
    const rows = await resp.json();
    if (Array.isArray(rows) && rows[0]?.id) rec.id = String(rows[0].id);
    return { mode: 'supabase', record: rec };
  }

  return { mode: 'local', record: rec };
}
