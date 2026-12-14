// Android tablet: the same screens as the iPhone app (alnur-iptv-iphone)
//   bottom tab bar Home · Live · Movies · Series · Library, ⚙ Settings button,
//   Home = big "Continue watching" card + rows, Live = channel list (logo tile + "CH n"), Movies/Series = poster grid,
//   Library = Favourites (drag to sort) · History · Downloads · Recordings, Settings → Appearance (Auto/Light/Dark + 8 colours).
// Android-only file (sync-web.sh keeps it): only wraps functions of the shared app.js, never edits it.
(function () {
  if (!document.documentElement.classList.contains('is-android')) return;
  document.documentElement.classList.add('is-ios');
  const N = window.AndroidNative || {};
  const $1 = (s, r = document) => r.querySelector(s);
  const ic = (d) => `<svg viewBox="0 0 24 24"><path d="${d}"/></svg>`;
  const ICONS = {
    home: 'M12 3 2 11.5h3V21h5.5v-6h3v6H19v-9.5h3z',
    live: 'M21 6h-7.59l3.29-3.29L16 2l-4 4-4-4-.71.71L10.59 6H3a2 2 0 0 0-2 2v11a2 2 0 0 0 2 2h18a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2zm0 13H3V8h18z',
    movie: 'M18 4l2 4h-3l-2-4h-2l2 4h-3l-2-4H8l2 4H7L5 4H4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V4z',
    series: 'M4 6H2v14a2 2 0 0 0 2 2h14v-2H4zm16-4H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-8 12.5v-9l6 4.5z',
    lib: 'M4 6H2v14a2 2 0 0 0 2 2h14v-2H4zm16-4H8a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2zm-1 9h-4v4h-2v-4H9V9h4V5h2v4h4z',
    gear: 'M19.14 12.94a7.5 7.5 0 0 0 0-1.88l2.03-1.58-1.92-3.32-2.39.96a7.03 7.03 0 0 0-1.63-.94L14.87 3.6h-3.84l-.36 2.58c-.59.24-1.13.56-1.63.94l-2.39-.96-1.92 3.32 2.03 1.58a7.5 7.5 0 0 0 0 1.88l-2.03 1.58 1.92 3.32 2.39-.96c.5.38 1.04.7 1.63.94l.36 2.58h3.84l.36-2.58c.59-.24 1.13-.56 1.63-.94l2.39.96 1.92-3.32-2.03-1.58zM12.95 15.6a3.6 3.6 0 1 1 0-7.2 3.6 3.6 0 0 1 0 7.2z',
  };

  // ------------------------------------------------------------ Appearance (like iPhone Settings → Appearance)
  const ACCENTS = [['Blue', '#0a84ff'], ['Indigo', '#5e5ce6'], ['Purple', '#bf5af2'], ['Pink', '#ff375f'], ['Red', '#ff453a'], ['Orange', '#ff9f0a'], ['Green', '#30d158'], ['Teal', '#40c8e0']];
  const night = () => { try { return !!(N.nightMode && N.nightMode()); } catch { return false; } };
  const appearance = () => S.settings.appearance || (S.settings.theme === 'dark' ? 'dark' : 'auto');
  const origApply = window.applyTheme;
  window.applyTheme = function () {
    const a = appearance();
    S.settings.theme = (a === 'auto' ? night() : a === 'dark') ? 'dark' : 'light';
    origApply();
    const c = S.settings.accent || '#0a84ff';
    document.body.style.setProperty('--accent', c);
    document.body.style.setProperty('--accent-soft', c + '26');
    document.documentElement.style.setProperty('--accent', c);
  };
  window.__onNightChanged = () => { if (appearance() === 'auto') applyTheme(); };
  applyTheme();

  function appearanceSection() {
    const anchor = $1('#settings .modal-body h2');
    if (!anchor || $1('#ios-appear')) return;
    const box = document.createElement('div');
    box.className = 'set-sec'; box.id = 'ios-appear';
    box.innerHTML = '<b>🎨 Appearance</b><div class="seg" id="ap-mode">' +
      ['auto', 'light', 'dark'].map(m => `<button data-ap="${m}">${m[0].toUpperCase() + m.slice(1)}</button>`).join('') + '</div>' +
      '<div class="ap-colors" id="ap-colors">' + ACCENTS.map(([n, c]) => `<button data-ac="${c}" title="${n}" style="background:${c}"></button>`).join('') + '</div>';
    anchor.insertAdjacentElement('afterend', box);
    const paint = () => {
      box.querySelectorAll('[data-ap]').forEach(b => b.classList.toggle('on', b.dataset.ap === appearance()));
      box.querySelectorAll('[data-ac]').forEach(b => b.classList.toggle('on', b.dataset.ac === (S.settings.accent || '#0a84ff')));
    };
    box.onclick = (e) => {
      const m = e.target.closest('[data-ap]'), c = e.target.closest('[data-ac]');
      if (m) S.settings.appearance = m.dataset.ap;
      else if (c) S.settings.accent = c.dataset.ac;
      else return;
      applyTheme(); save('settings', S.settings); paint();
    };
    paint();
    new MutationObserver(paint).observe($1('#settings'), { attributes: true, attributeFilter: ['class'] });
  }
  appearanceSection();

  // ------------------------------------------------------------ bottom tab bar + ⚙ button
  const tabs = document.createElement('nav');
  tabs.id = 'tabbar';
  tabs.innerHTML = [['dash', 'Home', 'home'], ['live', 'Live', 'live'], ['movie', 'Movies', 'movie'], ['series', 'Series', 'series'], ['lib', 'Library', 'lib']]
    .map(([v, n, i]) => `<button data-tab="${v}">${ic(ICONS[i])}<span>${n}</span></button>`).join('');
  $1('#screen-main').appendChild(tabs);
  tabs.onclick = (e) => {
    const b = e.target.closest('[data-tab]'); if (!b) return;
    const v = b.dataset.tab;
    if (v === 'dash') goHome(); else if (v === 'lib') openLibrary(); else openBrowse(v);
  };
  const markTab = (v) => tabs.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === v));
  const gear = document.createElement('button');
  gear.className = 'tool-btn'; gear.id = 'btn-gear'; gear.title = 'Settings'; gear.innerHTML = ic(ICONS.gear);
  gear.onclick = () => openSettings();
  $1('.topbar2 .tools').appendChild(gear);

  // every screen change goes through these: hide the Library, light the right tab
  const lib = document.createElement('div');
  lib.id = 'libview'; lib.className = 'dash hidden';
  $1('#screen-main .main').appendChild(lib);
  const hideLib = () => lib.classList.add('hidden');
  const wrap = (name, after) => {
    const f = window[name]; if (typeof f !== 'function') return;
    window[name] = function (...a) { hideLib(); const r = f.apply(this, a); after && after(...a); return r; };
  };
  wrap('goHome', () => { markTab('dash'); $1('#crumb').textContent = 'Home'; renderHome(); });
  wrap('openBrowse', (v) => markTab(['live', 'movie', 'series'].includes(v) ? v : 'lib'));
  wrap('openGuide'); wrap('openRecordings');

  // Live = list (logo tile + "CH n"), Movies / Series = poster grid – like the iPhone
  const origRenderList = window.renderList;
  window.renderList = function (keep) {
    const vm = S.settings.viewMode;
    S.settings.viewMode = S.view === 'live' ? 'list' : (S.view === 'fav' || S.view === 'recent') ? vm : 'grid';
    try { origRenderList(keep); } finally { S.settings.viewMode = vm; }
    $1('#browse').classList.toggle('live-list', S.view === 'live');
  };

  // ------------------------------------------------------------ Home
  const host = document.createElement('div');
  host.id = 'ahome';
  $1('#dash').prepend(host);
  const pct = (i) => Math.round(progressOf(i) * 100);
  const img = (src, cls) => src ? `<img class="${cls || ''}" loading="lazy" src="${esc(src)}" onerror="this.remove()">` : '';
  const card = (i, k, key) => {
    if (i.kind === 'live') return `<button class="hc ch" data-h="${key}:${k}"><div class="tile">${img(i.logo) || '<span class="ph">▶</span>'}</div><div class="nm">${esc(i.name)}</div>${i.num ? `<small>CH ${esc(i.num)}</small>` : ''}</button>`;
    const p = pct(i);
    return `<button class="hc pc" data-h="${key}:${k}"><div class="pst">${img(i.logo) || '<span class="ph">🎬</span>'}${p > 0 && p < 100 ? `<div class="ipbar"><div style="width:${p}%"></div></div>` : ''}</div><div class="nm">${esc(i.name)}</div>${i.seriesName ? `<small>${esc(i.seriesName)}</small>` : ''}</button>`;
  };
  const H = {};
  function renderHome() {
    const cont = S.cont.filter(i => progressOf(i) > 0.01 && progressOf(i) < 0.92).slice(0, 20);
    const favCh = Object.values(S.fav).filter(i => i.kind === 'live');
    const lastCh = S.recent.filter(i => i.kind === 'live').slice(0, 20);
    const newest = (k) => S.data[k] ? S.data[k].items.filter(i => !ADULT_RE.test(i.catName || '')).slice().sort((a, b) => (b.added || 0) - (a.added || 0)).slice(0, 20) : [];
    H.cont = cont; H.fav = favCh; H.last = lastCh; H.mov = newest('movie'); H.ser = newest('series');
    const hero = cont[0];
    let html = '';
    if (hero) {
      html += `<div class="hero" data-h="cont:0">${hero.logo ? `<div class="hero-bg" style="background-image:url('${esc(hero.logo).replace(/'/g, '%27')}')"></div>` : ''}
        <div class="hero-in">${img(hero.logo, 'hero-pst')}<div class="hero-tx"><small>CONTINUE WATCHING</small><h1>${esc(hero.seriesName || hero.name)}</h1>
        ${hero.seriesName ? `<p>${esc(hero.name)}</p>` : ''}<div class="ipbar big"><div style="width:${pct(hero)}%"></div></div>
        <span class="hero-btn">▶ Continue</span></div></div></div>`;
    } else {
      html += `<div class="hero empty-hero"><div class="hero-in"><div class="hero-tx"><small>${esc(S.user ? S.user.name : '')}</small><h1>Welcome 👋</h1><p>Pick a channel, movie or series below.</p>
        <div class="hero-go"><button data-go2="live">Live TV</button><button data-go2="movie">Movies</button><button data-go2="series">Series</button></div></div></div></div>`;
    }
    const row = (title, key, list, more) => list.length ? `<section class="hrow"><h3>${title}${more ? `<button class="h-more" data-go2="${more}">See all ›</button>` : ''}</h3><div class="hscroll">${list.map((i, k) => card(i, k, key)).join('')}</div></section>` : '';
    html += row('Continue watching', 'cont', cont);
    html += row('Favourite channels', 'fav', favCh, 'lib');
    html += row('Last watched channels', 'last', lastCh);
    html += row('Recently added movies', 'mov', H.mov, 'movie');
    html += row('Recently added series', 'ser', H.ser, 'series');
    const a = S.account;
    if (a) {
      const exp = a.exp_date && a.exp_date !== 'null' ? new Date(+a.exp_date * 1000).toLocaleDateString() : 'Unlimited';
      html += `<p class="h-acc">${esc(S.user.name)} · ${esc(a.username)} · Expiry ${esc(exp)}</p>`;
    }
    host.innerHTML = html;
  }
  host.addEventListener('click', (e) => {
    const g = e.target.closest('[data-go2]');
    if (g) { const v = g.dataset.go2; return v === 'lib' ? openLibrary('fav') : openBrowse(v); }
    const el = e.target.closest('[data-h]'); if (!el) return;
    const [key, k] = el.dataset.h.split(':'); const list = H[key], item = list && list[+k]; if (!item) return;
    if (item.kind === 'live') playFull(item, list, +k);
    else if (item.kind === 'episode' || key === 'cont') playFull(item);
    else openDetails(item);
  });
  // movie / series lists that were saved before arrive a bit later: refresh the rows then
  setTimeout(() => { if (S.view === 'dash' && !$1('#dash').classList.contains('hidden')) renderHome(); }, 2500);

  // ------------------------------------------------------------ Library
  let libTab = 'fav', editing = false;
  function openLibrary(tab) {
    if (tab) libTab = tab;
    stopAll(); show('#screen-main');
    S.view = 'lib'; setNav('');
    ['#side', '#browse', '#dash', '#recview', '#guideview'].forEach(s => $1(s) && $1(s).classList.add('hidden'));
    lib.classList.remove('hidden');
    $1('#crumb').textContent = 'Library';
    markTab('lib');
    renderLib();
  }
  window.openLibrary = openLibrary;
  const kindName = { live: 'Live TV', movie: 'Movies', series: 'Series', episode: 'Episodes' };
  function libRow(i, k, extra) {
    const p = i.kind === 'live' ? 0 : pct(i);
    return `<div class="lrow" data-l="${k}">${editing && libTab === 'fav' ? '<span class="grip">☰</span>' : ''}
      <div class="ltile ${i.kind === 'live' ? '' : 'pst'}">${img(i.logo) || '<span class="ph">' + (i.kind === 'live' ? '▶' : '🎬') + '</span>'}</div>
      <div class="ltx"><b>${esc(i.name)}</b><small>${i.kind === 'live' && i.num ? 'CH ' + esc(i.num) + ' · ' : ''}${esc(i.seriesName || kindName[i.kind] || '')}${p > 0 && p < 100 ? ' · ' + p + '%' : ''}</small>
      ${p > 0 && p < 100 ? `<div class="ipbar"><div style="width:${p}%"></div></div>` : ''}</div>${extra || ''}</div>`;
  }
  let L = [];
  function renderLib() {
    const segs = [['fav', 'Favourites'], ['hist', 'History'], ['dl', 'Downloads'], ['rec', 'Recordings']];
    let body = '', tools = '';
    if (libTab === 'fav') {
      L = Object.values(S.fav);
      tools = L.length > 1 ? `<button class="btn small ${editing ? 'primary' : 'ghost'}" id="lib-edit">${editing ? 'Done' : 'Edit'}</button>` : '';
      body = L.length ? L.map((i, k) => libRow(i, k, editing ? `<button class="lx" data-unfav="${k}" title="Remove">✕</button>` : `<button class="lstar" data-unfav="${k}" title="Remove from favourites">★</button>`)).join('')
        : '<div class="empty">No favourites yet.<br><small>Tap ★ on a channel, movie or series.</small></div>';
    } else if (libTab === 'hist') {
      L = S.recent.slice();
      tools = L.length ? '<button class="btn small ghost" id="lib-clear">Clear</button>' : '';
      body = L.length ? L.map((i, k) => libRow(i, k, `<button class="lx" data-unrec="${k}" title="Remove">✕</button>`)).join('') : '<div class="empty">Nothing watched yet.</div>';
    } else if (libTab === 'dl') {
      let d = []; try { d = JSON.parse(N.dlList ? N.dlList() : '[]'); } catch { }
      L = d;
      const mb = (b) => (b / 1048576).toFixed(b > 1073741824 ? 0 : 1) + ' MB';
      body = d.length ? d.map((x, k) => {
        const p = x.total ? Math.round(x.got * 100 / x.total) : 0, run = ['starting', 'downloading', 'waiting'].includes(x.state);
        return `<div class="lrow" data-dl="${k}"><div class="ltile pst"><span class="ph">⬇</span></div><div class="ltx"><b>${esc(x.name)}</b>
          <small>${x.state === 'done' ? '✓ Downloaded · ' + mb(x.total || x.got) : x.state === 'error' ? '⚠ ' + esc(x.error || 'Failed') : (x.state === 'waiting' ? 'Waiting… ' : '') + mb(x.got) + (x.total ? ' / ' + mb(x.total) : '')}</small>
          ${run ? `<div class="ipbar"><div style="width:${p}%"></div></div>` : ''}</div>
          ${x.state === 'done' ? `<button class="btn small" data-dlopen="${k}">▶ Open</button>` : ''}<button class="lx" data-dlx="${k}" title="${run ? 'Cancel' : 'Remove'}">✕</button></div>`;
      }).join('') : '<div class="empty">No downloads.<br><small>Use ⬇ on a movie or an episode.</small></div>';
      if (d.some(x => ['starting', 'downloading', 'waiting'].includes(x.state))) { clearTimeout(renderLib.t); renderLib.t = setTimeout(() => { if (!lib.classList.contains('hidden') && libTab === 'dl') renderLib(); }, 1000); }
    } else {
      let r = []; try { r = JSON.parse(N.recList ? N.recList() : '[]'); } catch { }
      L = r;
      body = r.length ? r.map((x, k) => `<div class="lrow" data-recp="${k}"><div class="ltile pst"><span class="ph rec">⏺</span></div><div class="ltx"><b>${esc(x.name)}</b>
          <small>${new Date(x.time).toLocaleString([], { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })} · ${(x.size / 1048576).toFixed(0)} MB</small></div>
          <button class="lx" data-recx="${k}" title="Delete">🗑</button></div>`).join('')
        : '<div class="empty">No recordings.<br><small>Press ⏺ Rec in the player while watching a channel.</small></div>';
    }
    lib.innerHTML = `<div class="lib-head"><h1>Library</h1>${tools}</div>
      <div class="seg lib-seg">${segs.map(([k, n]) => `<button data-seg="${k}" class="${k === libTab ? 'on' : ''}">${n}</button>`).join('')}</div>
      <div class="lib-list ${editing && libTab === 'fav' ? 'editing' : ''}" id="lib-list">${body}</div>`;
  }
  async function saveFavOrder(arr) {
    S.fav = Object.fromEntries(arr.map(i => [favKey(i), i]));
    await save(pKey('fav'), S.fav);
  }
  lib.addEventListener('click', async (e) => {
    const t = e.target;
    const seg = t.closest('[data-seg]'); if (seg) { libTab = seg.dataset.seg; editing = false; return renderLib(); }
    if (t.closest('#lib-edit')) { editing = !editing; return renderLib(); }
    if (t.closest('#lib-clear')) { if (confirm('Clear the watch history?')) { S.recent = []; await save(pKey('recent'), []); renderLib(); } return; }
    const uf = t.closest('[data-unfav]'); if (uf) { const i = L[+uf.dataset.unfav]; delete S.fav[favKey(i)]; await save(pKey('fav'), S.fav); toast('Removed from favourites'); return renderLib(); }
    const ur = t.closest('[data-unrec]'); if (ur) { await removeRecent([L[+ur.dataset.unrec]]); return renderLib(); }
    const dx = t.closest('[data-dlx]'); if (dx) { const d = L[+dx.dataset.dlx]; if (['starting', 'downloading', 'waiting'].includes(d.state) && !confirm('Cancel this download?')) return; N.dlCancel(String(d.id)); return setTimeout(renderLib, 300); }
    const dop = t.closest('[data-dlopen]'); if (dop) { N.dlShow(String(L[+dop.dataset.dlopen].id)); return; }
    const rx = t.closest('[data-recx]'); if (rx) { const r = L[+rx.dataset.recx]; if (confirm('Delete "' + r.name + '"?')) { N.recDelete(r.path); renderLib(); } return; }
    const rp = t.closest('[data-recp]'); if (rp) { const r = L[+rp.dataset.recp]; S.androidPlay = null; N.recPlay(r.path, r.name); return; }
    if (editing) return;
    const row = t.closest('[data-l]'); if (!row) return;
    const item = L[+row.dataset.l]; if (!item) return;
    if (item.kind === 'live') { const ch = L.filter(i => i.kind === 'live'); playFull(item, ch, ch.indexOf(item)); }
    else if (item.kind === 'episode') playFull(item);
    else openDetails(item);
  });
  // drag ☰ to sort favourites (like the iPhone's Edit mode)
  let drag = null;
  lib.addEventListener('pointerdown', (e) => {
    const g = e.target.closest('.grip'); if (!g) return;
    const row = g.closest('.lrow'); e.preventDefault();
    drag = { row, from: +row.dataset.l, y: e.clientY, h: row.offsetHeight + 8 };
    row.classList.add('dragging'); row.setPointerCapture(e.pointerId);
  });
  lib.addEventListener('pointermove', (e) => {
    if (!drag) return;
    const dy = e.clientY - drag.y; drag.row.style.transform = `translateY(${dy}px)`;
    drag.to = Math.max(0, Math.min(L.length - 1, drag.from + Math.round(dy / drag.h)));
    lib.querySelectorAll('.lrow').forEach((r, k) => {
      if (r === drag.row) return;
      const shift = drag.to > drag.from ? (k > drag.from && k <= drag.to ? -drag.h : 0) : (k < drag.from && k >= drag.to ? drag.h : 0);
      r.style.transform = shift ? `translateY(${shift}px)` : '';
    });
  });
  const endDrag = async () => {
    if (!drag) return;
    const { from, to } = drag; drag = null;
    if (to != null && to !== from) { const a = L.slice(); const [m] = a.splice(from, 1); a.splice(to, 0, m); await saveFavOrder(a); }
    renderLib();
  };
  lib.addEventListener('pointerup', endDrag); lib.addEventListener('pointercancel', endDrag);

  // back button inside the Library goes Home
  const origBack = window.__androidBack;
  window.__androidBack = function () {
    if (S.view === 'lib' && !lib.classList.contains('hidden') && !document.querySelector('.modal:not(.hidden)')) { if (editing) { editing = false; renderLib(); return true; } goHome(); return true; }
    return origBack ? origBack() : false;
  };
  // after the player closes: Home / Library show the new progress
  const origRes = window.__onPlayerResult;
  window.__onPlayerResult = function (j) {
    const r = origRes && origRes(j);
    if (S.view === 'lib' && !lib.classList.contains('hidden')) renderLib();
    else if (S.view === 'dash') renderHome();
    return r;
  };
  window.__recChanged = () => { if (S.view === 'lib' && libTab === 'rec') renderLib(); };

  if (S.view === 'dash' && S.user) { markTab('dash'); renderHome(); }
})();
