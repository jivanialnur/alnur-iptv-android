/* Alnur IPTV – tablet UI, same screens and behaviour as the iPhone app (repo alnur-iptv-iphone):
   tabs Home · Live · Movies · Series · Library, ⚙ Settings sheet, glass rows on a coloured background,
   Live = category list → channel rows, Movies/Series = category list → poster grid → detail page.
   Storage keys are the same as the old (Windows-style) tablet UI, so users, favourites and history carry over. */
'use strict';
const $ = (s, r = document) => r.querySelector(s);
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const N = window.native, A = window.AndroidNative || {};
const wait = (ms) => new Promise(r => setTimeout(r, ms));

// ---------------------------------------------------------------- icons (SF-Symbol-like)
const P = {
  home: 'M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z',
  tv: 'M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 1.99-.9 1.99-2L23 5c0-1.1-.9-2-2-2zm0 14H3V5h18v12z',
  film: 'M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V4h-4z',
  series: 'M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-8 12.5v-9l6 4.5-6 4.5z',
  lib: 'M4 6H2v14c0 1.1.9 2 2 2h14v-2H4V6zm16-4H8c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm-1 9H9V9h10v2zm-4 4H9v-2h6v2zm4-8H9V5h10v2z',
  gear: 'M19.14 12.94a7.5 7.5 0 0 0 0-1.88l2.03-1.58-1.92-3.32-2.39.96a7.03 7.03 0 0 0-1.63-.94L14.87 3.6h-3.84l-.36 2.58c-.59.24-1.13.56-1.63.94l-2.39-.96-1.92 3.32 2.03 1.58a7.5 7.5 0 0 0 0 1.88l-2.03 1.58 1.92 3.32 2.39-.96c.5.38 1.04.7 1.63.94l.36 2.58h3.84l.36-2.58c.59-.24 1.13-.56 1.63-.94l2.39.96 1.92-3.32-2.03-1.58zM12.95 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z',
  search: 'M15.5 14h-.79l-.28-.27A6.47 6.47 0 0 0 16 9.5 6.5 6.5 0 1 0 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z',
  chevR: 'M8.59 16.59 13.17 12 8.59 7.41 10 6l6 6-6 6z', chevL: 'M15.41 16.59 10.83 12l4.58-4.59L14 6l-6 6 6 6z',
  star: 'M12 17.27 18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z',
  starO: 'M22 9.24l-7.19-.62L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21 12 17.27 18.18 21l-1.63-7.03L22 9.24zM12 15.4l-3.76 2.27 1-4.28-3.32-2.88 4.38-.38L12 6.1l1.71 4.04 4.38.38-3.32 2.88 1 4.28L12 15.4z',
  play: 'M8 5v14l11-7z',
  lock: 'M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z',
  folder: 'M10 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2h-8l-2-2z',
  grid: 'M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z',
  dl: 'M5 20h14v-2H5v2zM19 9h-4V3H9v6H5l7 7 7-7z',
  x: 'M19 6.41 17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z',
  xc: 'M12 2C6.47 2 2 6.47 2 12s4.47 10 10 10 10-4.47 10-10S17.53 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z',
  clock: 'M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z',
  person: 'M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z',
  plus: 'M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z', trash: 'M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z',
  up: 'M7.41 15.41 12 10.83l4.59 4.58L18 14l-6-6-6 6z', down: 'M7.41 8.59 12 13.17l4.59-4.58L18 10l-6 6-6-6z',
  refresh: 'M17.65 6.35A7.96 7.96 0 0 0 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08A5.99 5.99 0 0 1 12 18c-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z',
  restart: 'M6 6h2v12H6zm3.5 6 8.5 6V6z', check: 'M9 16.17 4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z',
  playtv: 'M21 3H3c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h5v2h8v-2h5c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 15V7l7 4z',
};
const ic = (n, cls = 'i') => `<svg class="${cls}" viewBox="0 0 24 24"><path d="${P[n]}"/></svg>`;

// ---------------------------------------------------------------- state
const KINDS = ['live', 'movie', 'series'];
const TITLE = { live: 'Live', movie: 'Movies', series: 'Series' };
const ACCENTS = [['blue', 'Blue', '#0a84ff'], ['indigo', 'Indigo', '#5e5ce6'], ['purple', 'Purple', '#bf5af2'], ['pink', 'Pink', '#ff375f'], ['red', 'Red', '#ff453a'], ['orange', 'Orange', '#ff9f0a'], ['green', 'Green', '#30d158'], ['teal', 'Teal', '#40c8e0']];
const ADULT_RE = /adult|xxx|18\+|porn|for adults/i;
const VLC_UA = 'VLC/3.0.21 LibVLC/3.0.21';
const API_UAS = ['Mozilla/5.0 (QtEmbedded; U; Linux; C) AppleWebKit/533.3 (KHTML, like Gecko) MAG200 stbapp ver: 2 rev: 250 Safari/533.3', 'Dalvik/2.1.0 (Linux; U; Android 13; SM-A736B Build/TP1A.220624.014)', 'IPTVSmartersPro', 'okhttp/4.12.0', 'VLC/3.0.20 LibVLC/3.0.20', 'TiviMate/4.7.0 (Android 12)'];
const S = {
  users: [], user: null, info: null, offline: false,
  settings: { theme: 'auto', accent: 'blue', format: 'ts', caching: 1500, autoNext: true, tmdbKey: '', pin: '' },
  data: { live: null, movie: null, series: null }, loading: {}, errors: {}, counts: {},
  fav: {}, recent: [], cont: [], pos: {}, durs: {}, lockedCats: {}, unlocked: {},
  tab: 'home', stacks: {}, dls: new Map(),
};
const uKey = (k) => `${k}_${S.user.id}`;
const save = (k, v) => N.storeSet(k, v);
const favKey = (i) => `${i.kind}:${i.id}`;
const slim = (i) => { const { kind, id, name, logo, cat, catName, ext, url, rating, num, seriesId, seriesName, epgId, added } = i; return { kind, id, name, logo, cat, catName, ext, url, rating, num, seriesId, seriesName, epgId, added }; };

// ---------------------------------------------------------------- small UI helpers
let toastT;
function toast(msg, ms = 2600) { const t = $('#toast'); t.textContent = msg; t.classList.remove('hidden'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.add('hidden'), ms); }
function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
function img(src, cls = '') { return src ? `<img loading="lazy" decoding="async" class="${cls}" src="${esc(src)}" onerror="this.remove()">` : ''; }
/** long press (≈0.5 s) – like iOS context menus */
function longPress(el, fn) {
  let t = null, sx = 0, sy = 0, fired = false;
  el.addEventListener('pointerdown', e => { fired = false; sx = e.clientX; sy = e.clientY; clearTimeout(t); t = setTimeout(() => { fired = true; el.classList.remove('press'); navigator.vibrate && navigator.vibrate(12); fn(); }, 520); });
  const stop = () => clearTimeout(t);
  el.addEventListener('pointermove', e => { if (Math.abs(e.clientX - sx) > 10 || Math.abs(e.clientY - sy) > 10) stop(); });
  el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop);
  el.addEventListener('click', e => { if (fired) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
  el.addEventListener('contextmenu', e => e.preventDefault());
}
/** iOS action sheet */
function actionSheet(title, actions) {
  closeActions();
  const scrim = h('<div class="scrim" id="act-scrim"></div>');
  const box = h(`<div class="actions" id="actions"><div class="grp">${title ? `<div class="ah">${esc(title)}</div>` : ''}</div><div class="grp"><button class="row b">Cancel</button></div></div>`);
  const g = box.firstElementChild;
  actions.forEach(a => { const b = h(`<button class="row ${a.danger ? 'd' : ''}">${esc(a.label)}</button>`); b.onclick = () => { closeActions(); a.fn(); }; g.appendChild(b); });
  box.lastElementChild.firstElementChild.onclick = closeActions;
  scrim.onclick = closeActions;
  document.body.append(scrim, box);
}
function closeActions() { $('#actions')?.remove(); $('#act-scrim')?.remove(); }
function confirmBox(title, label, fn) { actionSheet(title, [{ label, danger: true, fn }]); }

// ---------------------------------------------------------------- theme
function applyTheme() {
  const t = S.settings.theme;
  let sys = matchMedia('(prefers-color-scheme: dark)').matches;
  try { if (A.nightMode) sys = A.nightMode(); } catch {}
  const dark = t === 'dark' || (t !== 'light' && sys);
  document.documentElement.classList.toggle('dark', dark);
  const a = (ACCENTS.find(x => x[0] === S.settings.accent) || ACCENTS[0])[2];
  const r = parseInt(a.slice(1, 3), 16), g = parseInt(a.slice(3, 5), 16), b = parseInt(a.slice(5, 7), 16);
  document.documentElement.style.setProperty('--accent', a);
  document.documentElement.style.setProperty('--accent-rgb', `${r},${g},${b}`);
  try { A.setTheme && A.setTheme(dark, a); } catch {}
}
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
window.__onNightChanged = applyTheme;   // tablet dark mode switched (MainActivity.onConfigurationChanged)

// ---------------------------------------------------------------- Xtream / M3U
function api(action = '', extra = '', u = S.user) {
  return `${u.url}/player_api.php?username=${encodeURIComponent(u.username)}&password=${encodeURIComponent(u.password)}${action ? '&action=' + action : ''}${extra}`;
}
async function getJSON(url) {
  let r = await N.get(url, false, S.user.ua);
  for (let i = 1; !r.ok && (r.status === 503 || r.status === 429) && i <= 3; i++) { await wait(3000 * i); r = await N.get(url, false, S.user.ua); }
  if (!r.ok) throw new Error(r.error || 'Request failed');
  return r.data;
}
/** try user-agents until the server answers (this server only talks to MAG / Dalvik-like players); gentle on 503 */
async function probe(u, url, asText, good) {
  const order = u.uaFixed ? [u.uaFixed] : [...new Set([u.ua, ...API_UAS].filter(Boolean))];
  let last = 'No response', n503 = 0;
  for (let i = 0; i < order.length && i < 6; i++) {
    if (i) await wait(1500);
    let r = await N.get(url, asText, order[i]);
    while (!r.ok && r.status === 503 && n503 < 2) { n503++; await wait(5000 * n503); r = await N.get(url, asText, order[i]); }
    if (r.ok && good(r.data)) { u.ua = order[i]; return r.data; }
    if (r.ok) return r.data;
    last = r.error;
    if (r.status === 503 && order[i] === u.ua) break;
  }
  if (/HTTP 503/.test(last)) throw new Error('the server is busy (HTTP 503 – too many requests). Wait 2–3 minutes and try again.');
  throw new Error(last);
}
function liveExt() { const f = S.settings.format === 'm3u8' ? 'm3u8' : 'ts'; const al = S.info && Array.isArray(S.info.allowed_output_formats) ? S.info.allowed_output_formats.map(String) : []; return al.length && !al.includes(f) ? (al.includes('ts') ? 'ts' : al[0]) : f; }
function streamUrl(i) {
  if (i.url) return i.url;
  const u = S.user, c = `${encodeURIComponent(u.username)}/${encodeURIComponent(u.password)}`;
  if (i.kind === 'live') return `${u.url}/live/${c}/${i.id}.${liveExt()}`;
  if (i.kind === 'movie') return `${u.url}/movie/${c}/${i.id}.${i.ext || 'mp4'}`;
  if (i.kind === 'episode') return `${u.url}/series/${c}/${i.id}.${i.ext || 'mp4'}`;
  return '';
}
function parseM3U(text) {
  const out = { live: [], movie: [], series: [] };
  let meta = null, n = 0;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim(); if (!line) continue;
    if (line.startsWith('#EXTINF')) {
      const at = {}; line.replace(/([\w-]+)="([^"]*)"/g, (_, k, v) => { at[k.toLowerCase()] = v; });
      const name = line.substring(line.lastIndexOf(',') + 1).trim();
      meta = { name: name || at['tvg-name'] || 'Channel', logo: at['tvg-logo'] || '', group: at['group-title'] || 'Uncategorized' };
    } else if (!line.startsWith('#') && meta) {
      const kind = /\/movie\//i.test(line) || /\.(mp4|mkv|avi|mov|wmv|flv)(\?|$)/i.test(line) ? 'movie' : 'live';
      out[kind].push({ kind, id: 'm' + (++n), name: meta.name, logo: meta.logo, cat: meta.group, catName: meta.group, url: line, num: kind === 'live' ? out.live.length + 1 : undefined });
      meta = null;
    }
  }
  const build = (items) => { const m = new Map(); items.forEach(i => m.set(i.cat, 1)); return { cats: [...m.keys()].map(k => ({ id: k, name: k })), items, at: Date.now() }; };
  return { live: build(out.live), movie: build(out.movie), series: build([]) };
}
const LIST_API = { live: ['get_live_categories', 'get_live_streams'], movie: ['get_vod_categories', 'get_vod_streams'], series: ['get_series_categories', 'get_series'] };
async function fetchList(kind) {
  const [cats, items] = [await getJSON(api(LIST_API[kind][0])), await getJSON(api(LIST_API[kind][1]))];
  const catArr = (Array.isArray(cats) ? cats : []).map(c => ({ id: String(c.category_id), name: c.category_name }));
  const cn = Object.fromEntries(catArr.map(c => [c.id, c.name]));
  const list = (Array.isArray(items) ? items : []).map(x => {
    if (kind === 'live') return { kind, id: x.stream_id, name: x.name, logo: x.stream_icon, cat: String(x.category_id), num: x.num, epgId: x.epg_channel_id };
    if (kind === 'movie') return { kind, id: x.stream_id, name: x.name, logo: x.stream_icon, cat: String(x.category_id), rating: x.rating, ext: x.container_extension, added: +x.added || 0 };
    return { kind: 'series', id: x.series_id, name: x.name, logo: x.cover, cat: String(x.category_id), rating: x.rating, plot: x.plot, added: +x.last_modified || 0 };
  });
  list.forEach(i => { i.catName = cn[i.cat] || ''; });
  return { cats: catArr, items: list, at: Date.now() };
}
const refreshingList = {};
async function ensure(kind, force = false) {
  if (S.data[kind] && !force) return S.data[kind];
  if (S.user.type !== 'xtream') return S.data[kind] || (S.data[kind] = { cats: [], items: [] });
  const user = S.user, key = uKey('list_' + kind);
  S.loading[kind] = true; delete S.errors[kind]; rerenderLists(kind);
  try {
    if (!force) {
      const c = await N.listGet(key);
      if (S.user !== user) return null;
      if (c && c.items && c.items.length) {
        S.data[kind] = c; countCats(kind);
        if (!S.offline && Date.now() - (c.at || 0) > 12 * 3600e3) refreshInBackground(kind, key, user);
        return c;
      }
    }
    const d = await fetchList(kind);
    if (S.user !== user) return null;
    N.listSet(key, d); S.data[kind] = d; countCats(kind);
    return d;
  } catch (e) { S.errors[kind] = e.message; return null; }
  finally { S.loading[kind] = false; rerenderLists(kind); }
}
async function refreshInBackground(kind, key, user) {
  if (refreshingList[key]) return; refreshingList[key] = true;
  await wait({ live: 2000, movie: 7000, series: 10000 }[kind]);
  try { const d = await fetchList(kind); if (S.user === user && d.items.length) { S.data[kind] = d; N.listSet(key, d); countCats(kind); } } catch {}
  refreshingList[key] = false;
}
function countCats(kind) { const m = {}; for (const i of S.data[kind].items) m[i.cat] = (m[i.cat] || 0) + 1; S.counts[kind] = m; S.newest = {}; }

// ---------------------------------------------------------------- parental lock (same rules as Windows / iPhone)
function isLocked(kind, cat) {
  if (S.unlocked[`${kind}:${cat}`]) return false;
  if (S.lockedCats[`${kind}:${cat}`]) return true;
  if (S.settings.pin && S.data[kind]) { const c = S.data[kind].cats.find(x => x.id === cat); if (c && ADULT_RE.test(c.name)) return true; }
  return false;
}
function lockedSet(kind) { const s = new Set(); for (const c of (S.data[kind]?.cats || [])) if (isLocked(kind, c.id)) s.add(c.id); return s; }
function items(kind, cat) {
  const d = S.data[kind]; if (!d) return [];
  if (cat != null) return d.items.filter(i => i.cat === cat);
  const L = lockedSet(kind); return L.size ? d.items.filter(i => !L.has(i.cat)) : d.items;
}
function newest(kind, n = 15) {
  S.newest = S.newest || {};
  if (!S.newest[kind] && S.data[kind]) { const L = lockedSet(kind); S.newest[kind] = S.data[kind].items.filter(i => !L.has(i.cat) && i.added).sort((a, b) => b.added - a.added).slice(0, 40); }
  return (S.newest[kind] || []).slice(0, n);
}

// ---------------------------------------------------------------- users / login
async function boot() {
  S.users = (await N.storeGet('users')) || [];
  const s = await N.storeGet('settings'); if (s) Object.assign(S.settings, s);
  if (!['auto', 'light', 'dark'].includes(S.settings.theme)) S.settings.theme = 'auto';
  applyTheme();
  const last = await N.storeGet('lastUser');
  const u = S.users.find(x => x.id === last) || S.users[0];
  if (u) { const ok = await enter(u); if (ok) return; }
  showLogin();
}
async function enter(u) {
  S.user = u; S.data = { live: null, movie: null, series: null }; S.info = null; S.offline = false; S.newest = {};
  try {
    if (u.type === 'xtream') {
      let info;
      try { info = await probe(u, api('', '', u), false, d => d && d.user_info); N.storeSet(uKey('cache_info'), info); }
      catch (e) { info = await N.storeGet(uKey('cache_info')); if (!info) throw e; S.offline = true; }
      if (!info || !info.user_info || String(info.user_info.auth) !== '1') throw new Error('wrong username or password');
      S.info = info.user_info;
    } else {
      const text = await probe(u, u.url, true, t => typeof t === 'string' && t.includes('#EXTINF'));
      if (typeof text !== 'string' || !text.includes('#EXTINF')) throw new Error('this is not an M3U playlist');
      S.data = parseM3U(text); KINDS.forEach(k => countCats(k));
    }
    const k = S.users.findIndex(x => x.id === u.id); if (k >= 0) { S.users[k] = u; save('users', S.users); }
    S.fav = (await N.storeGet(uKey('fav'))) || {};
    S.recent = (await N.storeGet(uKey('recent'))) || [];
    S.pos = (await N.storeGet(uKey('pos'))) || {};
    S.durs = (await N.storeGet(uKey('durs'))) || {};
    S.cont = (await N.storeGet(uKey('cont'))) || S.recent.filter(i => i.kind === 'movie' || i.kind === 'episode');
    S.lockedCats = (await N.storeGet(uKey('lockedCats'))) || {};
    S.unlocked = {};
    save('lastUser', u.id);
    showMain();
    if (S.offline) toast('⚠️ Server busy – showing saved lists', 5000);
    return true;
  } catch (e) { toast('Login failed: ' + e.message, 5000); return false; }
}
/** forgiving login: https→http, missing :8080, whole get.php link pasted */
async function addUser({ name, server, username, password, m3u }) {
  const clean = (v) => (v || '').replace(/\s+/g, '');
  if (m3u) {
    const link = clean(m3u);
    try {
      const L = new URL(link);
      if (/get\.php|player_api\.php/i.test(L.pathname) && L.searchParams.get('username')) {
        return addUser({ name, server: L.origin, username: L.searchParams.get('username'), password: L.searchParams.get('password') || '' });
      }
    } catch {}
    const u = { id: Date.now().toString(36), type: 'm3u', name: name || 'Playlist', url: link };
    if (!(await enter(u))) return false;
    S.users.push(u); save('users', S.users); return true;
  }
  let base = clean(server).replace(/\/+$/, ''); if (!/^https?:\/\//i.test(base)) base = 'http://' + base;
  base = base.replace(/\/(player_api\.php|get\.php).*$/i, '');
  const u = { id: Date.now().toString(36), type: 'xtream', name: name || clean(username), username: clean(username), password: (password || '').trim(), url: base };
  const tries = [base]; if (/^https:/i.test(base)) tries.push(base.replace(/^https:/i, 'http:'));
  for (const t of [...tries]) if (!/:\d+$/.test(t)) tries.push(t.replace(/^https:/i, 'http:') + ':8080');
  for (const t of [...new Set(tries)]) {
    u.url = t;
    try {
      const info = await probe(u, api('', '', u), false, d => d && d.user_info);
      if (!info || !info.user_info || String(info.user_info.auth) !== '1') throw new Error('wrong username or password');
      S.users.push(u); await save('users', S.users);
      return await enter(u);
    } catch (e) { if (!/connect|refused|timed? ?out|resolve|No response|SSL|TLS|ECONN|EOF|reset/i.test(e.message)) { toast('Login failed: ' + e.message, 5000); return false; } }
  }
  toast('Login failed: server not reachable', 5000); return false;
}
async function removeUser(u) {
  S.users = S.users.filter(x => x.id !== u.id); await save('users', S.users);
  for (const k of KINDS) N.listSet(`list_${k}_${u.id}`, null);
  if (S.user && S.user.id === u.id) { if (S.users[0]) enter(S.users[0]); else { S.user = null; showLogin(); } }
  else if ($('#settings')) openSettings();
}

// ---------------------------------------------------------------- favourites / history / play
const isFav = (i) => !!S.fav[favKey(i)];
function toggleFav(i) {
  const k = favKey(i);
  if (S.fav[k]) { delete S.fav[k]; toast('Removed from Favourites'); } else { S.fav[k] = slim(i); toast('Added to Favourites ★'); }
  save(uKey('fav'), S.fav); rerenderAll();
}
function favs(kind) { return Object.values(S.fav).filter(i => i.kind === kind); }
function moveFav(kind, from, to) {
  const list = favs(kind); const [m] = list.splice(from, 1); list.splice(to, 0, m);
  const others = Object.values(S.fav).filter(i => i.kind !== kind);
  S.fav = {}; [...others, ...list].forEach(i => { S.fav[favKey(i)] = i; });
  save(uKey('fav'), S.fav);
}
function progress(i) { const k = favKey(i), p = S.pos[k] || 0, d = S.durs[k] || 0; if (!p) return null; if (!d) return p > 30 ? 0.05 : null; return Math.min(1, p / d); }
function addRecent(i) {
  if (i.kind === 'movie' || i.kind === 'episode') { S.cont = [slim(i), ...S.cont.filter(r => favKey(r) !== favKey(i))].slice(0, 50); save(uKey('cont'), S.cont); }
  S.recent = [slim(i), ...S.recent.filter(r => favKey(r) !== favKey(i))].slice(0, 50); save(uKey('recent'), S.recent);
}
function removeCont(i) { const k = favKey(i); S.cont = S.cont.filter(x => favKey(x) !== k); delete S.pos[k]; save(uKey('cont'), S.cont); save(uKey('pos'), S.pos); rerenderAll(); }
let lastPlay = null;
function play(queue, index) {
  const it = queue[index]; if (!it) return;
  const from = Math.max(0, index - 300), to = Math.min(queue.length, index + 301), sub = queue.slice(from, to);
  const items = sub.map(x => {
    const k = favKey(x), vod = x.kind !== 'live', at = vod ? (S.pos[k] || 0) : 0, d = S.durs[k] || 0;
    const o = { name: x.name || '', num: x.num ? String(x.num) : '', kind: x.kind, url: streamUrl(x), sub: x.seriesName || x.catName || (x.kind === 'live' ? 'Live TV' : ''), key: k, start: (at > 30 && (!d || at < d - 60)) ? at : 0, fav: isFav(x) };
    if (x.kind === 'live' && S.user.type === 'xtream') o.guide = api('get_short_epg', `&stream_id=${x.id}&limit=6`);
    return o;
  });
  lastPlay = { sub };
  addRecent(it);
  markStale();
  A.play(JSON.stringify({ items, index: index - from, ua: VLC_UA, apiUa: S.user.ua || '', caching: +S.settings.caching || 1500, autoNext: it.kind === 'episode' && S.settings.autoNext !== false }));
}
/** the player closed (or went to the small window): watch progress, ★ changes, typed channel number */
window.__onPlayerResult = function (json) {
  let r; try { r = JSON.parse(json); } catch { return; }
  const L = lastPlay; if (!L) return;
  let ch = false;
  for (const p of r.progress || []) {
    const it = L.sub[p.i]; if (!it || it.kind === 'live') continue;
    const k = favKey(it); S.pos[k] = p.dur > 0 && p.pos >= p.dur - 30 ? p.dur : p.pos; if (p.dur > 0) S.durs[k] = p.dur; addRecent(it); ch = true;
  }
  if (ch) { save(uKey('pos'), S.pos); save(uKey('durs'), S.durs); }
  for (const f of r.favs || []) { const it = L.sub[f.i]; if (!it) continue; const k = favKey(it); if (f.fav) S.fav[k] = slim(it); else delete S.fav[k]; save(uKey('fav'), S.fav); }
  const last = L.sub[r.index]; if (last) addRecent(last);
  if (r.gotoNum) {
    const c = (S.data.live?.items || []).find(x => String(x.num) === String(r.gotoNum));
    if (c) { const q = items('live', c.cat); setTimeout(() => play(q, q.indexOf(c)), 300); } else toast('Channel ' + r.gotoNum + ' not found');
  }
  rerenderAll();
};
function download(i) {
  const name = (i.seriesName ? i.seriesName + ' - ' : '') + i.name + '.' + (i.ext || 'mp4');
  N.dlStart(streamUrl(i), name, VLC_UA).then(r => toast(r.ok ? '⬇ Download started – see Library' : 'Download could not start: ' + (r.error || '')));
}
N.onDl && N.onDl(d => { if (d.id > 0) S.dls.set(d.id, d); if (S.tab === 'library') rerenderTab('library'); });
window.__dlKeep = (ids) => { for (const k of [...S.dls.keys()]) if (!ids.has(k)) S.dls.delete(k); };

// ---------------------------------------------------------------- navigation: one page stack per tab
const TABS = [['home', 'Home', 'home'], ['live', 'Live', 'tv'], ['movie', 'Movies', 'film'], ['series', 'Series', 'series'], ['library', 'Library', 'lib']];
function showMain() {
  $('#app').innerHTML = ''; S.stacks = {};
  for (const [t] of TABS) { const el = h(`<div class="tab hidden" id="tab-${t}"></div>`); $('#app').appendChild(el); S.stacks[t] = []; push(t, rootPage(t), true); }
  const tb = $('#tabbar'); tb.classList.remove('hidden');
  tb.innerHTML = TABS.map(([t, l, i]) => `<button data-t="${t}">${ic(i)}<span>${l}</span></button>`).join('');
  tb.querySelectorAll('button').forEach(b => b.onclick = () => selectTab(b.dataset.t, true));
  selectTab(S.tab || 'home');
  KINDS.forEach(k => ensure(k));
}
function rootPage(t) { return t === 'home' ? { type: 'home' } : t === 'library' ? { type: 'library' } : { type: 'browse', kind: t }; }
function selectTab(t, tapped) {
  if (tapped && S.tab === t && S.stacks[t].length > 1) { while (S.stacks[t].length > 1) pop(t, true); }
  else if (tapped && S.tab === t) { const p = topOf(t); p && p.el.scrollTo({ top: 0, behavior: 'smooth' }); }
  S.tab = t;
  TABS.forEach(([x]) => $('#tab-' + x).classList.toggle('hidden', x !== t));
  $('#tabbar').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.t === t));
  const p = topOf(t); if (p && p.stale) { p.stale = false; renderPage(p); }
}
const topOf = (t = S.tab) => S.stacks[t][S.stacks[t].length - 1];
function push(t, page, root) {
  const prev = topOf(t);
  page.el = h('<div class="page"></div>');
  page.tab = t; page.prevTitle = prev ? prev.title : '';
  if (!root) page.el.classList.add('push-in');
  if (prev) prev.el.classList.add('hidden');
  $('#tab-' + t).appendChild(page.el);
  S.stacks[t].push(page);
  page.el.addEventListener('scroll', () => { const n = page.el.querySelector('.nav'); n && n.classList.toggle('scrolled', page.el.scrollTop > 8); }, { passive: true });
  renderPage(page);
}
function pop(t = S.tab, quiet) {
  if (S.stacks[t].length < 2) return false;
  const p = S.stacks[t].pop(); p.el.remove(); p.dead = true;
  const n = topOf(t); n.el.classList.remove('hidden'); if (n.stale || !quiet) { n.stale = false; renderPage(n, true); }
  return true;
}
const open = (page) => push(S.tab, page);
window.__androidBack = function () {
  if ($('#actions')) { closeActions(); return true; }
  const sh = [...document.querySelectorAll('.scrim.sheet-scrim')].pop(); if (sh) { sh._close ? sh._close() : sh.remove(); return true; }
  if (pop()) return true;
  if (S.user && S.tab !== 'home') { selectTab('home'); return true; }
  return false;
};
/** re-draw what is on screen (others are marked stale and redrawn when shown) */
function rerenderAll() { for (const [t] of TABS) for (const p of S.stacks[t] || []) { if (t === S.tab && p === topOf(t)) renderPage(p, true); else p.stale = true; } }
function markStale() { for (const [t] of TABS) for (const p of S.stacks[t] || []) if (!(t === S.tab && p === topOf(t))) p.stale = true; }
function rerenderTab(t) { const p = topOf(t); if (p) { if (S.tab === t) renderPage(p, true); else p.stale = true; } }
function rerenderLists(kind) { for (const [t] of TABS) for (const p of S.stacks[t] || []) if (p.type === 'home' || p.kind === kind) { if (t === S.tab && p === topOf(t)) renderPage(p, true); else p.stale = true; } }
function renderPage(p, keepScroll) {
  const y = p.el.scrollTop;
  ({ home: renderHome, browse: renderBrowse, cat: renderCat, detail: renderDetail, library: renderLibrary }[p.type])(p);
  if (keepScroll) p.el.scrollTop = y;
}
function navBar(p, { title = '', big = '', tools = '' } = {}) {
  p.title = big || title;
  const back = S.stacks[p.tab].indexOf(p) > 0 ? `<button class="back" data-back>${ic('chevL')}<span>${esc(p.prevTitle || 'Back')}</span></button>` : '';
  return `<div class="nav">${back}${title ? `<div class="ttl">${esc(title)}</div>` : '<div style="flex:1"></div>'}<div class="tools">${tools}</div></div>${big ? `<div class="bigtitle">${esc(big)}</div>` : ''}`;
}
function wireNav(p) { const b = p.el.querySelector('[data-back]'); if (b) b.onclick = () => pop(p.tab); }
function searchBox(p, prompt, onInput) {
  const v = p.q || '';
  const el = h(`<div class="search glass ${v ? 'has' : ''}">${ic('search')}<input type="search" placeholder="${esc(prompt)}" value="${esc(v)}" autocapitalize="none" autocomplete="off" spellcheck="false"><button class="clr" aria-label="Clear">${ic('xc')}</button></div>`);
  const inp = el.querySelector('input');
  let t;
  inp.oninput = () => { el.classList.toggle('has', !!inp.value); clearTimeout(t); t = setTimeout(() => { p.q = inp.value; onInput(); }, 250); };
  el.querySelector('.clr').onclick = () => { inp.value = ''; p.q = ''; el.classList.remove('has'); onInput(); };
  return el;
}
/** long lists are drawn in pieces while scrolling (14 000 channels must not freeze the tablet) */
function lazyList(box, list, rowFn, chunk = 80) {
  let n = 0;
  const more = () => { const end = Math.min(list.length, n + chunk); const frag = document.createDocumentFragment(); for (; n < end; n++) frag.appendChild(rowFn(list[n], n)); box.appendChild(frag); if (n < list.length) io.observe(sentinel()); };
  let s = null; const sentinel = () => { if (s) s.remove(); s = h('<div style="height:1px;grid-column:1/-1"></div>'); box.appendChild(s); return s; };
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); s && s.remove(); s = null; more(); } }, { rootMargin: '1200px' });
  more();
}

// ---------------------------------------------------------------- rows / cards
function catRow(kind, c, count, onOpen) {
  const locked = c.id !== '__all' && isLocked(kind, c.id);
  const el = h(`<button class="row"><span class="ico ${locked ? 'gray' : ''}">${ic(locked ? 'lock' : c.id === '__all' ? 'grid' : 'folder')}</span><span class="grow"><span class="t">${esc(c.name)}</span></span>${count != null ? `<span class="cnt">${count}</span>` : ''}${ic('chevR', 'i chev')}</button>`);
  el.onclick = async () => { if (locked && !(await askPin('Enter PIN to open ' + c.name))) return; if (locked) S.unlocked[`${kind}:${c.id}`] = true; onOpen(); };
  if (c.id !== '__all') longPress(el, () => {
    const manual = S.lockedCats[`${kind}:${c.id}`];
    actionSheet(c.name, [manual ? { label: 'Remove PIN lock', fn: async () => { if (await askPin('Enter PIN')) { delete S.lockedCats[`${kind}:${c.id}`]; save(uKey('lockedCats'), S.lockedCats); S.newest = {}; rerenderAll(); } } }
      : { label: 'Lock with PIN', fn: async () => { if (!(await ensurePin())) return; S.lockedCats[`${kind}:${c.id}`] = true; delete S.unlocked[`${kind}:${c.id}`]; save(uKey('lockedCats'), S.lockedCats); S.newest = {}; toast('🔒 ' + c.name + ' locked'); rerenderAll(); } }]);
  });
  return el;
}
function itemRow(it, queue, index) {
  const live = it.kind === 'live', p = progress(it);
  const pic = live ? `<span class="logo">${img(it.logo) || ic('tv')}</span>` : `<span class="thumb">${img(it.logo) || ic('film')}</span>`;
  const el = h(`<button class="row">${pic}<span class="grow"><span class="t ${live ? 'ch-name' : ''}">${esc(it.name)}</span>
    <span style="display:flex;gap:6px;align-items:center;margin-top:4px">${live && it.num ? `<span class="ch">CH ${esc(it.num)}</span>` : ''}${it.rating && it.rating !== '0' ? `<span class="rating">★ ${esc(it.rating)}</span>` : ''}</span>
    ${p != null ? `<span class="pbar" style="display:block"><i style="width:${(p * 100).toFixed(1)}%"></i></span>` : ''}</span>
    ${isFav(it) ? ic('star', 'i star') : ''}${!live && it.kind !== 'episode' ? ic('chevR', 'i chev') : ''}</button>`);
  el.onclick = () => { if (live || it.kind === 'episode') play(queue, index); else open({ type: 'detail', item: it }); };
  longPress(el, () => itemMenu(it, queue, index));
  return el;
}
function itemMenu(it, queue, index) {
  const a = [{ label: isFav(it) ? 'Remove from Favourites' : 'Add to Favourites', fn: () => toggleFav(it) }];
  if (it.kind !== 'series') a.push({ label: 'Play', fn: () => play(queue, index) });
  if (it.kind === 'movie' || it.kind === 'episode') a.push({ label: 'Download', fn: () => download(it) });
  actionSheet(it.name, a);
}
function posterCell(it, opts = {}) {
  const p = opts.progress !== undefined ? opts.progress : progress(it);
  const el = h(`<button class="poster"><div class="pic">${ic('film', 'i ph')}${img(it.logo)}
    ${it.rating && it.rating !== '0' && !opts.noRating ? `<span class="badge">★ ${esc(it.rating)}</span>` : ''}${isFav(it) ? ic('star', 'i fav') : ''}
    ${p != null ? `<span class="pp"><i style="width:${(p * 100).toFixed(1)}%"></i></span>` : ''}</div><div class="n">${esc(it.seriesName && it.kind === 'episode' ? it.seriesName + ' · ' + it.name : it.name)}</div></button>`);
  el.onclick = () => { if (it.kind === 'episode' || (opts.playIt)) play([it], 0); else open({ type: 'detail', item: it }); };
  longPress(el, () => itemMenu(it, [it], 0));
  return el;
}
function channelTile(it, queue, i) {
  const el = h(`<button class="tile"><span class="logo">${img(it.logo) || ic('tv')}</span><span class="n">${esc(it.name)}</span></button>`);
  el.onclick = () => play(queue, i); longPress(el, () => itemMenu(it, queue, i));
  return el;
}
function stateBox(kind) {
  if (S.data[kind]) return '';
  if (S.errors[kind]) return `<div class="empty">${ic('xc')}${esc(S.errors[kind])}<br><br><button class="btn small" data-retry="${kind}">Try again</button></div>`;
  return `<div class="empty"><div class="spin"></div>Loading ${TITLE[kind].toLowerCase()}…<br>(the first time takes a while)</div>`;
}
function wireRetry(p) { p.el.querySelectorAll('[data-retry]').forEach(b => b.onclick = () => ensure(b.dataset.retry, true)); }

// ---------------------------------------------------------------- Home ("For you")
function renderHome(p) {
  p.el.innerHTML = navBar(p, { big: 'For you', tools: `<button class="tbtn glass" data-set aria-label="Settings">${ic('gear')}</button>` });
  wireNav(p); p.el.querySelector('[data-set]').onclick = openSettings;
  const body = h('<div></div>'); p.el.appendChild(body);
  const cont = S.cont;
  if (cont.length) {
    const it = cont[0], pr = progress(it);
    const hero = h(`<button class="hero">${img(it.logo)}<div class="in"><div><small>Continue watching</small><b>${esc(it.seriesName ? it.seriesName + ' · ' + it.name : it.name)}</b>${pr != null ? `<div class="hp"><i style="width:${pr * 100}%"></i></div>` : ''}</div><span class="pl">${ic('play')}</span></div></button>`);
    hero.onclick = () => play([it], 0); body.appendChild(hero);
  } else {
    const ch = S.recent.find(x => x.kind === 'live');
    if (ch) { const a = h(`<button class="again glass"><span class="logo">${img(ch.logo) || ic('tv')}</span><span><small style="color:var(--text2);font-weight:600;font-size:13px">Watch again</small><br><b>${esc(ch.name)}</b></span><span class="pl">${ic('play')}</span></button>`); a.onclick = () => play([ch], 0); body.appendChild(a); }
  }
  const row = (title, list, fn) => { if (!list.length) return; const r = h(`<div class="hrow"><h3>${esc(title)}</h3><div class="hscroll"></div></div>`); list.forEach((x, i) => r.lastElementChild.appendChild(fn(x, i))); body.appendChild(r); };
  row('Continue watching', cont.slice(1, 16), it => posterCell(it, { playIt: true, noRating: true }));
  const fc = favs('live'); row('Favourite channels', fc, (it, i) => channelTile(it, fc, i));
  const lc = S.recent.filter(x => x.kind === 'live').slice(0, 12); row('Last watched channels', lc, (it, i) => channelTile(it, lc, i));
  row('Recently added movies', newest('movie'), it => posterCell(it));
  row('Recently added series', newest('series'), it => posterCell(it));
  if (!body.children.length) body.appendChild(h(`<div class="empty">${KINDS.some(k => S.loading[k]) ? '<div class="spin"></div>Loading your lists…' : 'Nothing here yet – open Live, Movies or Series.'}</div>`));
}

// ---------------------------------------------------------------- Live / Movies / Series: categories (+ search)
function renderBrowse(p) {
  const kind = p.kind;
  p.el.innerHTML = navBar(p, { big: TITLE[kind] });
  wireNav(p);
  p.el.appendChild(searchBox(p, `Search category / ${TITLE[kind].toLowerCase()}`, () => drawBody()));
  const body = h('<div></div>'); p.el.appendChild(body);
  function drawBody() {
    body.innerHTML = stateBox(kind); wireRetry(p);
    const d = S.data[kind]; if (!d) return;
    const q = (p.q || '').trim().toLowerCase();
    const counts = S.counts[kind] || {};
    if (q) {
      const cats = d.cats.filter(c => c.name.toLowerCase().includes(q) && counts[c.id] && !isLocked(kind, c.id));
      const num = /^\d+$/.test(q) ? q : null, found = [];
      for (const it of items(kind)) { if (it.name.toLowerCase().includes(q) || (num && String(it.num) === num)) { found.push(it); if (found.length >= 300) break; } }
      if (!cats.length && !found.length) { body.innerHTML = '<div class="empty">No results</div>'; return; }
      if (cats.length) { const s = h(`<div class="sec"><div class="sec-h">Categories (${cats.length})</div><div class="grp"></div></div>`); cats.forEach(c => s.lastElementChild.appendChild(catRow(kind, c, counts[c.id], () => open({ type: 'cat', kind, cat: c.id, name: c.name })))); body.appendChild(s); }
      if (found.length) {
        const word = kind === 'live' ? 'Channels' : TITLE[kind];
        const s = h(`<div class="sec"><div class="sec-h">${word} (${found.length >= 300 ? '300+' : found.length})</div><div class="grp ${kind === 'live' ? 'cols' : ''}"></div></div>`);
        lazyList(s.lastElementChild, found, (it, i) => itemRow(it, found, i)); body.appendChild(s);
      }
      return;
    }
    if (kind === 'live') { const last = S.recent.find(x => x.kind === 'live'); if (last) { const s = h('<div class="sec"><div class="sec-h">Last watched</div><div class="grp"></div></div>'); s.lastElementChild.appendChild(itemRow(last, [last], 0)); body.appendChild(s); } }
    const s = h('<div class="sec"><div class="grp"></div></div>'), g = s.lastElementChild;
    g.appendChild(catRow(kind, { id: '__all', name: 'All' }, items(kind).length, () => open({ type: 'cat', kind, cat: null, name: 'All ' + TITLE[kind].toLowerCase() })));
    lazyList(g, d.cats.filter(c => counts[c.id] > 0), c => catRow(kind, c, counts[c.id], () => open({ type: 'cat', kind, cat: c.id, name: c.name })), 120);
    body.appendChild(s);
  }
  drawBody();
}
function renderCat(p) {
  const kind = p.kind;
  p.el.innerHTML = navBar(p, { title: p.name, tools: kind !== 'live' ? `<button class="tbtn" data-sort aria-label="Newest first">${ic('clock')}</button>` : '' });
  wireNav(p);
  const sb = p.el.querySelector('[data-sort]'); if (sb) { sb.style.opacity = p.sortNew ? 1 : .55; sb.onclick = () => { p.sortNew = !p.sortNew; renderPage(p); }; }
  p.el.appendChild(searchBox(p, `Search in ${p.name}`, () => draw()));
  const body = h('<div></div>'); p.el.appendChild(body);
  function draw() {
    body.innerHTML = stateBox(kind); wireRetry(p);
    if (!S.data[kind]) return;
    let list = items(kind, p.cat); const q = (p.q || '').trim().toLowerCase();
    if (q) list = list.filter(i => i.name.toLowerCase().includes(q) || String(i.num) === q);
    if (p.sortNew) list = [...list].sort((a, b) => (b.added || 0) - (a.added || 0));
    if (!list.length) { body.innerHTML = '<div class="empty">Empty</div>'; return; }
    if (kind === 'live') { const s = h('<div class="sec"><div class="grp cols"></div></div>'); lazyList(s.firstElementChild, list, (it, i) => itemRow(it, list, i)); body.appendChild(s); }
    else { const g = h('<div class="posters"></div>'); lazyList(g, list, it => posterCell(it), 60); body.appendChild(g); }
  }
  draw();
}

// ---------------------------------------------------------------- detail pages (movie / series)
async function tmdbFor(it, type) {
  const key = S.settings.tmdbKey; if (!key) return null;
  const m = String(it.name).replace(/\[.*?\]|\(.*?\)/g, ' ').replace(/^[A-Z]{2,4}\s*[|:-]\s*/, '').trim(); const y = (String(it.name).match(/\b(19|20)\d{2}\b/) || [])[0];
  const r = await N.tmdb(`search/${type}?query=${encodeURIComponent(m.replace(/\b(19|20)\d{2}\b/, '').trim())}${y ? (type === 'movie' ? '&year=' : '&first_air_date_year=') + y : ''}`, key);
  const hit = r && r.data && r.data.results && r.data.results[0]; if (!hit) return null;
  const [rec, cred] = await Promise.all([N.tmdb(`${type}/${hit.id}/recommendations`, key), N.tmdb(`${type}/${hit.id}/credits`, key)]);
  return { backdrop: hit.backdrop_path ? 'https://image.tmdb.org/t/p/w1280' + hit.backdrop_path : '', recs: (rec.data?.results || []).map(x => x.title || x.name), cast: (cred.data?.cast || []).slice(0, 15) };
}
function renderDetail(p) {
  const it = p.item, series = it.kind === 'series';
  p.el.innerHTML = navBar(p, { title: '', tools: `<button class="tbtn glass" data-fav aria-label="Favourite">${ic(isFav(it) ? 'star' : 'starO')}</button>` });
  wireNav(p);
  p.el.querySelector('[data-fav]').onclick = () => toggleFav(it);
  p.el.querySelector('.nav').classList.add('onhero');
  if (!p.info && !p.loading && S.user.type === 'xtream' && !it.url) {
    p.loading = true;
    getJSON(api(series ? 'get_series_info' : 'get_vod_info', series ? `&series_id=${it.id}` : `&vod_id=${it.id}`)).then(d => { p.info = d || {}; }).catch(e => { p.info = { error: e.message }; }).finally(() => { p.loading = false; if (!p.dead) renderPage(p, true); });
    tmdbFor(it, series ? 'tv' : 'movie').then(t => { p.tmdb = t; if (t && !p.dead) renderPage(p, true); }).catch(() => {});
  }
  const d = p.info || {}, inf = d.info || {};
  if (!series && d.movie_data && d.movie_data.container_extension) it.ext = d.movie_data.container_extension;
  const cover = inf.movie_image || inf.cover || inf.cover_big || it.logo;
  const bd = (p.tmdb && p.tmdb.backdrop) || (Array.isArray(inf.backdrop_path) ? inf.backdrop_path[0] : '');
  const seasons = series ? Object.keys(d.episodes || {}).sort((a, b) => +a - +b) : [];
  const chips = [inf.releasedate || inf.releaseDate || inf.release_date, inf.genre, series ? (seasons.length ? seasons.length + ' season(s)' : '') : inf.duration, (inf.rating || it.rating) && (inf.rating || it.rating) !== '0' ? '★ ' + (inf.rating || it.rating) : ''].filter(Boolean);
  const hero = h(`<div class="dhero">${bd ? img(bd, 'bd') : (cover ? img(cover, 'bd blur') : '')}<div class="in">${cover ? `<img class="cov" src="${esc(cover)}" onerror="this.remove()">` : ''}<div><h1>${esc(inf.name || it.name)}</h1><div class="chips">${chips.map(c => `<span>${esc(c)}</span>`).join('')}</div></div></div></div>`);
  p.el.appendChild(hero);
  const body = h('<div></div>'); p.el.appendChild(body);
  if (p.loading && !p.info) body.appendChild(h('<div class="empty"><div class="spin"></div>Loading…</div>'));
  if (d.error) body.appendChild(h(`<div class="msg-err">${esc(d.error)}</div>`));
  // episodes as items
  let eps = [];
  if (series) {
    p.season = p.season && seasons.includes(p.season) ? p.season : seasons[0];
    for (const s of seasons) for (const e of d.episodes[s] || []) eps.push({ kind: 'episode', id: e.id, name: e.title || ('Episode ' + e.episode_num), ext: e.container_extension, logo: (e.info && e.info.movie_image) || cover, seriesName: it.name, seriesId: it.id, season: s, ep: +e.episode_num || 0, plot: e.info && e.info.plot, dur: e.info && e.info.duration });
  }
  const btns = h('<div class="btns"></div>');
  if (series) {
    if (eps.length) {
      // next up = last started episode (or the one after a finished one), else the first
      let nx = eps[0];
      const started = eps.filter(e => S.pos[favKey(e)]); if (started.length) { const l = started[started.length - 1], pr = progress(l); nx = pr != null && pr > 0.95 ? (eps[eps.indexOf(l) + 1] || l) : l; }
      const b = h(`<button class="btn pri">${ic('play')}${S.pos[favKey(nx)] ? 'Resume' : 'Play'} S${esc(nx.season)} E${nx.ep || ''}</button>`); b.onclick = () => play(eps, eps.indexOf(nx)); btns.appendChild(b);
    }
  } else {
    const pos = S.pos[favKey(it)];
    const b = h(`<button class="btn pri">${ic('play')}${pos > 30 ? 'Resume (' + fmtT(pos) + ')' : 'Play'}</button>`); b.onclick = () => play([it], 0); btns.appendChild(b);
    if (pos > 30) { const r = h(`<button class="btn">${ic('restart')}Play from start</button>`); r.onclick = () => { removeCont(it); play([it], 0); }; btns.appendChild(r); }
    const dl = h(`<button class="btn">${ic('dl')}Download</button>`); dl.onclick = () => download(it); btns.appendChild(dl);
  }
  const fv = h(`<button class="btn">${ic(isFav(it) ? 'star' : 'starO')}${isFav(it) ? 'Remove from Favourites' : 'Add to Favourites'}</button>`); fv.onclick = () => toggleFav(it); btns.appendChild(fv);
  body.appendChild(btns);
  const plot = inf.plot || inf.description || it.plot;
  const sec = (title, html) => body.appendChild(h(`<div class="sec"><div class="sec-h">${esc(title)}</div><div class="grp">${html}</div></div>`));
  if (plot) sec('Story', `<div class="para">${esc(plot)}</div>`);
  if (p.tmdb && p.tmdb.cast.length) sec('Cast', `<div class="cast">${p.tmdb.cast.map(c => `<div>${c.profile_path ? `<img loading="lazy" src="https://image.tmdb.org/t/p/w185${esc(c.profile_path)}">` : '<span></span>'}${esc(c.name)}</div>`).join('')}</div>`);
  else if (inf.cast || inf.actors) sec('Cast', `<div class="para">${esc(inf.cast || inf.actors)}</div>`);
  if (inf.director) sec('Director', `<div class="para">${esc(inf.director)}</div>`);
  if (series && seasons.length) {
    const box = h(`<div class="sec"><div class="sec-h"><span>Episodes</span></div>${seasons.length > 1 ? '<div class="seg" style="margin:0 0 10px"></div>' : ''}<div class="grp"></div></div>`);
    const seg = box.querySelector('.seg');
    if (seg) seasons.forEach(s => { const b = h(`<button class="${s === p.season ? 'on' : ''}">Season ${esc(s)}</button>`); b.onclick = () => { p.season = s; renderPage(p, true); }; seg.appendChild(b); });
    const g = box.querySelector('.grp');
    eps.filter(e => e.season === p.season).forEach(e => {
      const pr = progress(e);
      const r = h(`<div class="row ep"><span class="thumb" style="width:96px;height:56px">${img(e.logo)}</span><button class="grow" style="text-align:left"><span class="t">E${e.ep} · ${esc(e.name)}</span>${e.dur ? `<span class="s">${esc(e.dur)}</span>` : ''}${pr != null ? `<span class="pbar" style="display:block"><i style="width:${pr * 100}%"></i></span>` : ''}</button><button class="dl" aria-label="Download">${ic('dl')}</button></div>`);
      r.querySelector('.grow').onclick = () => play(eps, eps.indexOf(e));
      r.querySelector('.dl').onclick = () => download(e);
      g.appendChild(r);
    });
    body.appendChild(box);
  }
  // More like this: TMDB suggestions that exist on the server, else same category
  const pool = S.data[series ? 'series' : 'movie']?.items || [];
  let more = [];
  if (p.tmdb && p.tmdb.recs.length) { const names = p.tmdb.recs.map(n => n.toLowerCase()); more = pool.filter(x => names.some(n => x.name.toLowerCase().includes(n))).slice(0, 15); }
  if (!more.length) more = pool.filter(x => x.cat === it.cat && x.id !== it.id).slice(0, 15);
  if (more.length) { const r = h('<div class="hrow"><h3>More like this</h3><div class="hscroll"></div></div>'); more.forEach(x => r.lastElementChild.appendChild(posterCell(x))); body.appendChild(r); }
}
function fmtT(s) { s = Math.floor(s); const hh = Math.floor(s / 3600), mm = Math.floor(s % 3600 / 60), ss = s % 60; return hh ? `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}` : `${mm}:${String(ss).padStart(2, '0')}`; }

// ---------------------------------------------------------------- Library
function renderLibrary(p) {
  p.el.innerHTML = navBar(p, { big: 'Library', tools: `${Object.keys(S.fav).length ? `<button class="tbtn" data-edit>${p.edit ? 'Done' : 'Edit'}</button>` : ''}<button class="tbtn glass" data-set aria-label="Settings">${ic('gear')}</button>` });
  wireNav(p); p.el.querySelector('[data-set]').onclick = openSettings;
  const eb = p.el.querySelector('[data-edit]'); if (eb) eb.onclick = () => { p.edit = !p.edit; renderPage(p, true); };
  const body = h('<div></div>'); p.el.appendChild(body);
  const sec = (title) => { const s = h(`<div class="sec"><div class="sec-h">${esc(title)}</div><div class="grp"></div></div>`); body.appendChild(s); return s.lastElementChild; };
  const dls = [...S.dls.values()];
  if (dls.length) {
    const g = sec('Downloads');
    dls.forEach(d => {
      const pct = d.total ? Math.round(d.got / d.total * 100) : 0;
      const st = d.state === 'done' ? 'Downloaded · ' + mb(d.total || d.got) : d.state === 'error' ? '⚠️ ' + (d.error || 'failed') : d.state === 'waiting' ? 'Waiting for a free connection…' : `${pct}% · ${mb(d.got)} of ${d.total ? mb(d.total) : '?'}${d.speed ? ' · ' + (d.speed / 1048576).toFixed(1) + ' MB/s' : ''}`;
      const r = h(`<div class="row dlrow"><span class="ico">${ic(d.state === 'done' ? 'play' : 'dl')}</span><button class="grow" style="text-align:left"><span class="t">${esc(d.name)}</span><span class="s">${esc(st)}</span>${d.state !== 'done' && d.state !== 'error' ? `<div class="bar"><i style="width:${pct}%"></i></div>` : ''}</button><button class="rm" aria-label="Delete">${ic('trash')}</button></div>`);
      r.querySelector('.grow').onclick = () => { if (d.state === 'done') N.dlShow(d.file || d.id); };
      r.querySelector('.rm').onclick = () => confirmBox(d.state === 'done' ? 'Delete this download?' : 'Stop this download?', 'Delete', () => { N.dlCancel(d.id); S.dls.delete(d.id); renderPage(p, true); });
      g.appendChild(r);
    });
  }
  let recs = [];
  try { recs = A.recList ? JSON.parse(A.recList()) : []; } catch {}
  if (recs.length) {
    const g = sec('Recordings');
    recs.forEach(rc => {
      const r = h(`<div class="row dlrow"><span class="ico">${ic('play')}</span><button class="grow" style="text-align:left"><span class="t">${esc(rc.name)}</span><span class="s">${esc(mb(rc.size) + ' · ' + new Date(rc.time).toLocaleString())}</span></button><button class="rm" aria-label="Delete">${ic('trash')}</button></div>`);
      r.querySelector('.grow').onclick = () => A.recPlay(rc.path, rc.name);
      r.querySelector('.rm').onclick = () => confirmBox('Delete this recording?', 'Delete', () => { A.recDelete(rc.path); renderPage(p, true); });
      g.appendChild(r);
    });
  }
  if (S.cont.length) {
    const g = sec('Continue Watching');
    S.cont.forEach(it => { const r = itemRow(it, [it], 0); r.onclick = () => play([it], 0); if (p.edit) r.appendChild(rmBtn(() => removeCont(it))); g.appendChild(r); });
  }
  for (const k of KINDS) {
    const f = favs(k); if (!f.length) continue;
    const g = sec('Favourite ' + TITLE[k].toLowerCase());
    f.forEach((it, i) => {
      const r = itemRow(it, f, i);
      if (p.edit) {
        const ctl = h(`<span class="reorder"><button aria-label="Move up">${ic('up')}</button><button aria-label="Move down">${ic('down')}</button></span>`);
        ctl.children[0].onclick = (e) => { e.stopPropagation(); if (i > 0) { moveFav(k, i, i - 1); renderPage(p, true); } };
        ctl.children[1].onclick = (e) => { e.stopPropagation(); if (i < f.length - 1) { moveFav(k, i, i + 1); renderPage(p, true); } };
        r.appendChild(ctl); r.appendChild(rmBtn(() => toggleFav(it)));
      }
      g.appendChild(r);
    });
  }
  if (S.recent.length) {
    const g = sec('Recently Watched');
    S.recent.slice(0, 30).forEach(it => { const r = itemRow(it, [it], 0); if (it.kind === 'movie' || it.kind === 'episode' || it.kind === 'live') r.onclick = () => play([it], 0); g.appendChild(r); });
    const c = h('<div class="sec"><div class="grp"><button class="row" style="justify-content:center;color:var(--danger)">Clear history</button></div></div>');
    c.querySelector('button').onclick = () => confirmBox('Clear continue watching, recently watched and resume points?', 'Clear', () => { S.cont = []; S.recent = []; S.pos = {}; ['cont', 'recent', 'pos'].forEach(k => save(uKey(k), S[k])); rerenderAll(); });
    body.appendChild(c);
  }
  if (!body.children.length) body.innerHTML = `<div class="empty">${ic('starO')}Nothing here yet.<br>Long-press a channel / movie to add a ★ favourite.</div>`;
}
const mb = (b) => b >= 1073741824 ? (b / 1073741824).toFixed(2) + ' GB' : (b / 1048576).toFixed(0) + ' MB';
function rmBtn(fn) { const b = h(`<button class="rm" aria-label="Remove">${ic('xc')}</button>`); b.onclick = (e) => { e.stopPropagation(); fn(); }; return b; }

// ---------------------------------------------------------------- sheets: Settings, PIN, Login
function sheet(id, title, { done = 'Done', onClose } = {}) {
  document.getElementById(id)?.remove();
  const sc = h(`<div class="scrim sheet-scrim" id="${id}"><div class="sheet"><div class="bgb"><i></i><i></i><i></i></div><div class="nav"><div style="width:70px"></div><div class="ttl">${esc(title)}</div><button class="tbtn" style="font-weight:600" data-done>${esc(done)}</button></div><div class="sbody"></div></div></div>`);
  const close = () => { sc.remove(); onClose && onClose(); };
  sc._close = close;
  sc.querySelector('[data-done]').onclick = close;
  sc.onclick = (e) => { if (e.target === sc) close(); };
  document.body.appendChild(sc);
  return { body: sc.querySelector('.sbody'), close, el: sc };
}
function askPin(title) {
  if (!S.settings.pin) return Promise.resolve(true);
  return new Promise(res => {
    const s = sheet('pin', title, { done: 'Cancel', onClose: () => res(false) });
    s.body.innerHTML = '<div class="sec" style="margin-top:20px"><div class="grp"><div class="field"><input type="password" inputmode="numeric" maxlength="8" placeholder="PIN" style="text-align:center;font-size:26px;letter-spacing:10px"></div></div><div class="sec-f" style="text-align:center">Enter the parental PIN</div></div>';
    const inp = s.body.querySelector('input'); setTimeout(() => inp.focus(), 100);
    inp.oninput = () => { if (inp.value.length >= S.settings.pin.length) { if (inp.value === S.settings.pin) { s.el.remove(); res(true); } else { inp.value = ''; toast('Wrong PIN'); } } };
  });
}
function ensurePin() {
  if (S.settings.pin) return askPin('Enter PIN');
  return new Promise(res => {
    const s = sheet('pin', 'Create PIN', { done: 'Cancel', onClose: () => res(false) });
    s.body.innerHTML = '<div class="sec" style="margin-top:20px"><div class="grp"><div class="field"><label>New PIN</label><input type="password" inputmode="numeric" maxlength="8" placeholder="4–8 digits"></div><div class="field"><label>Repeat</label><input type="password" inputmode="numeric" maxlength="8"></div></div><div class="btns"><button class="btn pri">Save PIN</button></div></div>';
    const [a, b] = s.body.querySelectorAll('input');
    s.body.querySelector('.btn').onclick = () => {
      if (!/^\d{4,8}$/.test(a.value)) return toast('PIN must be 4–8 digits');
      if (a.value !== b.value) return toast('PINs do not match');
      S.settings.pin = a.value; save('settings', S.settings); s.el.remove(); toast('🔒 Parental PIN set'); res(true);
    };
  });
}
function loginForm(adding) {
  let m3u = false;
  const f = h('<div></div>');
  const draw = () => {
    f.innerHTML = `<div class="login-head">${ic('playtv')}<h1>Alnur IPTV</h1><p>${m3u ? 'Log in with an M3U playlist link' : 'Log in with your Xtream Codes account'}</p></div>
      <div class="sec"><div class="seg full"><button class="${m3u ? '' : 'on'}" data-m="0">Xtream Codes</button><button class="${m3u ? 'on' : ''}" data-m="1">M3U link</button></div></div>
      <div class="sec"><div class="sec-h">Account</div><div class="grp">
      <div class="field"><input name="name" placeholder="Name (e.g. Home, Brother) – optional" autocapitalize="none" autocomplete="off"></div>
      ${m3u ? '<div class="field"><input name="m3u" type="url" inputmode="url" placeholder="M3U link (http://…)" autocapitalize="none" autocomplete="off" spellcheck="false"></div>'
        : '<div class="field"><input name="server" type="url" inputmode="url" placeholder="Server URL" autocapitalize="none" autocomplete="off" spellcheck="false"></div><div class="field"><input name="username" placeholder="Username" autocapitalize="none" autocomplete="off" spellcheck="false"></div><div class="field"><input name="password" type="password" placeholder="Password"></div>'}
      </div>${m3u ? '<div class="sec-f">Paste the playlist link from your provider. An Xtream link (…/get.php?username=…&password=…) gives all features; other playlists give channels and movies.</div>' : ''}</div>
      <div class="sec"><div class="grp"><button class="row" data-go style="justify-content:center;color:var(--accent);font-weight:600">Login</button></div></div>`;
    f.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { m3u = b.dataset.m === '1'; draw(); });
    const go = f.querySelector('[data-go]');
    go.onclick = async () => {
      const v = Object.fromEntries([...f.querySelectorAll('input')].map(i => [i.name, i.value]));
      if (m3u ? !v.m3u : (!v.server || !v.username || !v.password)) return toast('Please fill in all fields');
      go.innerHTML = '<span class="spin" style="width:20px;height:20px;margin:0 8px 0 0;display:inline-block"></span>Connecting…'; go.disabled = true;
      const ok = await addUser(v);
      if (ok && adding) document.getElementById('adduser')?.remove();
      if (!ok) { go.textContent = 'Login'; go.disabled = false; }
    };
  };
  draw();
  return f;
}
function showLogin() {
  $('#tabbar').classList.add('hidden');
  $('#app').innerHTML = '<div class="page" style="padding-bottom:40px"><div class="wrap" style="max-width:640px"></div></div>';
  $('#app .wrap').appendChild(loginForm(false));
}
function openSettings() {
  const s = sheet('settings', 'Settings');
  const draw = () => {
    const b = s.body; b.innerHTML = '';
    const sec = (title, footer) => { const x = h(`<div class="sec">${title ? `<div class="sec-h">${esc(title)}</div>` : ''}<div class="grp"></div>${footer ? `<div class="sec-f">${esc(footer)}</div>` : ''}</div>`); b.appendChild(x); return x.querySelector('.grp'); };
    // users
    let g = sec('Users', 'Tap a user to switch. Each user has their own favourites and continue watching. Long-press to remove.');
    S.users.forEach(u => {
      const cur = S.user && u.id === S.user.id;
      const r = h(`<button class="row"><span class="ico ${cur ? '' : 'gray'}">${ic('person')}</span><span class="grow"><span class="t">${esc(u.name || u.username)}</span><span class="s">${esc(u.type === 'm3u' ? 'M3U playlist' : u.username + ' · ' + (u.url || '').replace(/^https?:\/\//, ''))}</span></span>${cur ? ic('check', 'i') : ''}</button>`);
      r.onclick = () => { if (!cur) { s.close(); enter(u); } };
      longPress(r, () => confirmBox(`Remove ${u.name || u.username}? Its saved lists are deleted.`, 'Remove', () => removeUser(u)));
      g.appendChild(r);
    });
    const add = h(`<button class="row" style="color:var(--accent)"><span class="ico">${ic('plus')}</span>Add user</button>`);
    add.onclick = () => { const a = sheet('adduser', 'New user', { done: 'Cancel' }); a.body.appendChild(loginForm(true)); };
    g.appendChild(add);
    // appearance
    g = sec('Appearance');
    const th = h(`<div class="row" style="display:block;padding:12px 16px"><div class="seg full">${['auto', 'light', 'dark'].map(t => `<button data-th="${t}" class="${S.settings.theme === t ? 'on' : ''}">${t[0].toUpperCase() + t.slice(1)}</button>`).join('')}</div><div style="margin:14px 0 4px">Accent colour</div><div class="swatches">${ACCENTS.map(a => `<button class="sw ${S.settings.accent === a[0] ? 'on' : ''}" data-ac="${a[0]}" aria-label="${a[1]}"><i style="background:${a[2]}"></i></button>`).join('')}</div></div>`);
    th.querySelectorAll('[data-th]').forEach(x => x.onclick = () => { S.settings.theme = x.dataset.th; save('settings', S.settings); applyTheme(); draw(); });
    th.querySelectorAll('[data-ac]').forEach(x => x.onclick = () => { S.settings.accent = x.dataset.ac; save('settings', S.settings); applyTheme(); draw(); });
    g.appendChild(th);
    // parental
    g = sec('Parental control', 'Long-press a category → Lock with PIN. Adult categories lock themselves while a PIN is set.');
    if (S.settings.pin) {
      const r = h('<button class="row" style="color:var(--danger)">Remove PIN</button>');
      r.onclick = async () => { if (await askPin('Enter PIN')) { S.settings.pin = ''; save('settings', S.settings); S.newest = {}; draw(); rerenderAll(); } };
      g.appendChild(r);
    } else { const r = h('<button class="row" style="color:var(--accent)">Set a PIN</button>'); r.onclick = async () => { if (await ensurePin()) { S.newest = {}; draw(); rerenderAll(); } }; g.appendChild(r); }
    // account
    if (S.info) {
      g = sec('Account');
      const kv = (k, v) => g.appendChild(h(`<div class="row"><span class="grow">${esc(k)}</span><span class="val">${esc(v)}</span></div>`));
      kv('Server', (S.user.url || '').replace(/^https?:\/\//, '')); kv('Username', S.user.username);
      kv('Status', (S.info.status || '') + (S.offline ? ' (offline)' : ''));
      if (S.info.exp_date) kv('Expiry', new Date(S.info.exp_date * 1000).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }));
      if (S.info.max_connections) kv('Connections', `${S.info.active_cons || 0} / ${S.info.max_connections}`);
    }
    // player
    g = sec('Player', 'Buffer = how much video is loaded before it starts. 1 s: channels open faster. 3–5 s: fewer stops on slow internet. The server allows only one connection – if the PC / iPhone is playing, the tablet cannot stream.');
    const pick = (label, key, opts) => { const r = h(`<div class="row"><span class="grow">${label}</span><select style="border:0;background:transparent;color:var(--text2);font-size:16px;text-align:right">${opts.map(o => `<option value="${o[0]}" ${String(S.settings[key]) === String(o[0]) ? 'selected' : ''}>${o[1]}</option>`).join('')}</select></div>`); r.querySelector('select').onchange = (e) => { S.settings[key] = isNaN(+e.target.value) ? e.target.value : +e.target.value; save('settings', S.settings); }; g.appendChild(r); };
    pick('Live format', 'format', [['ts', 'TS (best)'], ['m3u8', 'HLS (m3u8)']]);
    pick('Buffer', 'caching', [[1000, '1 sec (fast zapping)'], [1500, '1.5 sec'], [3000, '3 sec'], [5000, '5 sec (slow internet)']]);
    const sw = (label, on, fn) => { const r = h(`<div class="row"><span class="grow">${label}</span><button class="switch ${on ? 'on' : ''}" role="switch" aria-checked="${on}"></button></div>`); r.querySelector('.switch').onclick = (e) => { e.currentTarget.classList.toggle('on'); fn(e.currentTarget.classList.contains('on')); }; g.appendChild(r); };
    sw('Next episode automatic', S.settings.autoNext !== false, v => { S.settings.autoNext = v; save('settings', S.settings); });
    // sound
    g = sec('Sound', 'Boost makes quiet sound louder (up to 200 %); a limiter keeps loud parts from clipping. In the player: swipe up on the right side – it stops at 100 %, swipe again for the boost. Your volume buttons keep working.');
    let snd = { boost: 100 }; try { snd = JSON.parse(A.soundGet()); } catch {}
    const sr = h(`<div class="row" style="display:block;padding:12px 16px"><div style="display:flex;justify-content:space-between"><span>Volume boost</span><b data-v>${snd.boost}%</b></div><input type="range" min="100" max="200" step="5" value="${snd.boost}"><div class="warn ${snd.boost > 150 ? '' : 'hidden'}" data-w>⚠️ Above 150% the sound may distort</div><button class="btn small" style="margin-top:8px" data-r>Reset to default</button></div>`);
    const rg = sr.querySelector('input');
    const setB = (v) => { sr.querySelector('[data-v]').textContent = v + '%'; sr.querySelector('[data-w]').classList.toggle('hidden', v <= 150); try { A.soundSet(v, false); } catch {} };
    rg.oninput = () => setB(+rg.value); sr.querySelector('[data-r]').onclick = () => { rg.value = 100; setB(100); };
    g.appendChild(sr);
    // online services
    g = sec('Online services', 'TMDB key (free at themoviedb.org) adds backdrops, cast photos and "More like this" to movie / series pages.');
    const tk = h(`<div class="field"><label>TMDB key</label><input placeholder="optional" value="${esc(S.settings.tmdbKey || '')}" autocapitalize="none" spellcheck="false"></div>`);
    tk.querySelector('input').onchange = (e) => { S.settings.tmdbKey = e.target.value.trim(); save('settings', S.settings); };
    g.appendChild(tk);
    // lists
    if (S.user && S.user.type === 'xtream') {
      g = sec('Lists');
      KINDS.forEach(k => g.appendChild(h(`<div class="row"><span class="grow">${TITLE[k]}</span><span class="val">${S.data[k] ? S.data[k].items.length.toLocaleString() : '–'}</span></div>`)));
      const r = h(`<button class="row" style="color:var(--accent)">Refresh all lists</button>`);
      r.onclick = async () => { r.innerHTML = '<span class="spin" style="width:20px;height:20px;margin:0"></span>&nbsp; Refreshing…'; for (const k of KINDS) await ensure(k, true); toast('Lists updated ✅'); draw(); };
      g.appendChild(r);
    }
    g = sec('');
    const lo = h('<button class="row" style="justify-content:center;color:var(--danger)">Logout</button>');
    lo.onclick = () => confirmBox('Log out? Saved lists are removed (favourites stay).', 'Logout', () => { s.close(); removeUser(S.user); });
    if (S.user) g.appendChild(lo);
    g = sec('');
    g.appendChild(h(`<div class="row"><span class="grow">Version</span><span class="val">${esc(A.version ? A.version() : '')}</span></div>`));
  };
  draw();
}

// ---------------------------------------------------------------- start
document.addEventListener('visibilitychange', () => { if (!document.hidden && S.user) rerenderAll(); });
window.__test = { S, play, open, selectTab, openSettings };
boot();
