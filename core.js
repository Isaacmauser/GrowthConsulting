/* Expansion Guide — core: saved state, routing, navigation, search, plan model and shared UI.
   Plain JavaScript, no build step. Page modules register with EG.page / EG.prefix / EG.act. */
(() => {
  'use strict';
  const C = window.EGCalc, K = window.EGContent, CO = window.EGCoach, G = window.EGGrowth, H = window.EGHub, FX = window.EGFX;
  const { money, pct, one, num, rate, monthsLabel } = C.fmt;
  const n = C.n;

  // ---------- helpers ----------
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const esc = (s) => String(s === null || s === undefined ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = (x) => String(x).padStart(2, '0');
  const isoOf = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  const today = () => isoOf(new Date());
  const plusDays = (k) => { const d = new Date(); d.setDate(d.getDate() + (k || 0)); return isoOf(d); };
  const niceDate = (s) => { if (!s) return ''; const p = String(s).split('-').map(Number); if (p.length !== 3 || p.some(x => !Number.isFinite(x))) return ''; return new Date(p[0], p[1] - 1, p[2]).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); };
  const longDate = () => new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const debounce = (f, ms) => { let t; return function () { clearTimeout(t); const a = arguments; t = setTimeout(() => f.apply(null, a), ms); }; };
  const signed = (x) => (x >= 0 ? '+' : '−') + money(Math.abs(x));
  const compact = (x) => { const a = Math.abs(x); const s = x < 0 ? '−' : ''; if (a >= 1e6) return s + '$' + (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M'; if (a >= 1e4) return s + '$' + Math.round(a / 1e3) + 'K'; if (a >= 1e3) return s + '$' + (a / 1e3).toFixed(1).replace(/\.0$/, '') + 'K'; return s + '$' + Math.round(a); };
  const F = { money: (v) => money(v), signed, compact, pct: (v) => pct(v), pct0: (v) => pct(v, 0), one: (v) => one(v), num: (v) => num(Math.round(v)), x: (v) => one(v) + '×', mo: (v) => one(v) + ' mo' };
  const fmtInputVal = (v) => { if (v === null || v === undefined || v === '') return ''; const x = Number(v); return Number.isFinite(x) ? x.toLocaleString('en-US', { maximumFractionDigits: 2 }) : String(v); };
  const I = FX.icon, IP = FX.iconPlain;

  const EG = window.EG = { C, K, CO, G, H, FX, $, $$, esc, uid, pad, today, plusDays, niceDate, longDate, clone, clamp, debounce, signed, compact, F, fmtInputVal, money, pct, one, num, rate, monthsLabel, n, I, IP };

  // ---------- tiny event bus ----------
  const bus = {};
  EG.on = (e, f) => { (bus[e] = bus[e] || []).push(f); };
  EG.emit = (e, d) => { (bus[e] || []).forEach(f => { try { f(d); } catch (x) { console.error(x); } }); };

  // ---------- runtime ----------
  const RT = { single: window.EG_BUILD === 'single', artifact: !!(window.claude && typeof window.claude.use === 'function') };
  RT.site = !RT.single && !RT.artifact && /^https?:$/.test(location.protocol);
  RT.canEmbed = RT.site;
  RT.canPrint = !RT.artifact;
  const AI = { mode: 'local', sample: null, tools: false };
  EG.RT = RT; EG.AI = AI;
  let downloadsCap = null;

  // ---------- saved state (same key and shape as before; new fields are added, nothing removed) ----------
  const KEY = 'expansionGuide.v1';
  let storageOK = true;
  function readStore() {
    try { localStorage.setItem(KEY + '.probe', '1'); localStorage.removeItem(KEY + '.probe'); const raw = localStorage.getItem(KEY); return raw ? JSON.parse(raw) : null; }
    catch (e) { storageOK = false; return null; }
  }
  function blank() { return { v: 1, active: null, ws: {}, share: { business: true, calculators: true, plan: false }, videos: {}, videoLen: {}, progress: {}, ob: null, recent: [], watch: {}, assess: null, dash: { period: 'month', hidden: [] }, toured: false }; }
  const S = Object.assign(blank(), readStore() || {});
  const blankProfile = () => ({ name: '', type: null, decision: null, values: {}, estimates: {} });
  function normWs(w) {
    if (!w || typeof w !== 'object') return null;
    if (!w.profile || typeof w.profile !== 'object') w.profile = blankProfile();
    if (!w.profile.values || typeof w.profile.values !== 'object') w.profile.values = {};
    if (!w.profile.estimates || typeof w.profile.estimates !== 'object') w.profile.estimates = {};
    if (!w.plan || !Array.isArray(w.plan.items)) w.plan = { items: [] };
    if (!w.calcs || typeof w.calcs !== 'object') w.calcs = {};
    if (!Array.isArray(w.chat)) w.chat = [];
    if (!w.roadmap || typeof w.roadmap !== 'object') w.roadmap = {};
    if (!Array.isArray(w.revenueLog)) w.revenueLog = [];
    if (!w.mini || typeof w.mini !== 'object') w.mini = {};
    return w;
  }
  (function migrate() {
    if (!S.ws || typeof S.ws !== 'object') S.ws = {};
    if (!S.share || typeof S.share !== 'object') S.share = { business: true, calculators: true, plan: false };
    ['videos', 'videoLen', 'progress', 'watch'].forEach(k => { if (!S[k] || typeof S[k] !== 'object') S[k] = {}; });
    if (!Array.isArray(S.recent)) S.recent = [];
    if (!S.dash || typeof S.dash !== 'object') S.dash = { period: 'month', hidden: [] };
    if (!Array.isArray(S.dash.hidden)) S.dash.hidden = [];
    Object.keys(S.ws).forEach(k => { if (!normWs(S.ws[k])) delete S.ws[k]; });
    if (S.active && !S.ws[S.active]) S.active = null;
    S.v = 1;
  })();
  EG.S = S;
  let saveTimer = null;
  function save(now) {
    clearTimeout(saveTimer);
    const run = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); storageOK = true; } catch (e) { storageOK = false; } storeNote(); };
    if (now) run(); else saveTimer = setTimeout(run, 200);
  }
  EG.save = save;
  EG.storageOK = () => storageOK;
  function storeNote() {
    const f = $('#foot-store');
    if (f) f.textContent = storageOK ? 'Saved in this browser, on this device only.' : 'This browser isn’t letting the site save. Download your plan to keep it.';
    const b = $('#banner-root');
    if (b) b.innerHTML = storageOK ? '' : '<div class="banner">' + IP('info') + '<span>This browser isn’t allowing the site to save (private mode or storage turned off). Your work disappears when you close this tab. Use <b>My Plan → Download</b> to keep a copy.</span></div>';
  }
  window.addEventListener('pagehide', () => save(true));

  // ---------- workspaces ----------
  const sampleDef = (id) => K.SAMPLES.find(s => s.id === id);
  const newWs = (profile) => normWs({ profile, calcs: {}, plan: { items: [] }, chat: [], createdAt: Date.now() });
  function W() { return S.active && S.ws[S.active] ? S.ws[S.active] : null; }
  function P() { const w = W(); return w ? w.profile : null; }
  function isSample() { return !!(S.active && S.active.indexOf('sample:') === 0); }
  function hasProfile(p) { return !!(p && p.type && p.decision); }
  function ensureActive() {
    if (!W()) { if (!S.ws.own) S.ws.own = newWs(blankProfile()); S.active = 'own'; save(); }
    return W();
  }
  function openSample(id) {
    const key = 'sample:' + id;
    if (!S.ws[key]) { const sd = sampleDef(id); S.ws[key] = newWs({ name: sd.name, type: sd.type, decision: sd.decision, values: clone(sd.values), estimates: {}, sample: id }); }
    S.active = key; save();
    EG.emit('ws');
  }
  function wsLabel(key) { const w = S.ws[key]; if (!w) return ''; return (w.profile.name || 'My business') + (key.indexOf('sample:') === 0 ? ' (sample)' : ''); }
  Object.assign(EG, { W, P, isSample, hasProfile, ensureActive, openSample, wsLabel, newWs, blankProfile, sampleDef, normWs });

  // ---------- toast, dialogs, drawer ----------
  let toastTimer = null;
  function toast(msg) { const t = $('#toast'); t.style.pointerEvents = ''; t.textContent = msg; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove('on'), 2600); }
  function toastAction(msg, label, act) { const t = $('#toast'); t.innerHTML = esc(msg) + ' <button class="toast-btn" data-act="' + act + '">' + esc(label) + '</button>'; t.style.pointerEvents = 'auto'; t.classList.add('on'); clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.classList.remove('on'); t.style.pointerEvents = ''; }, 5000); }
  let lastFocus = null, dlgOnClose = null;
  function dialog(html, onMount, opts) {
    const o = opts || {};
    if (!$('#dialog-root').innerHTML) lastFocus = document.activeElement;
    const root = $('#dialog-root');
    const cls = o.cls || 'dlg';
    root.innerHTML = '<div class="dlg-wrap ' + (o.wrap || '') + '" data-act="dlg-scrim"><div class="' + cls + '" role="dialog" aria-modal="true" tabindex="-1"' + (o.label ? ' aria-label="' + esc(o.label) + '"' : '') + '>' + html + '</div></div>';
    document.body.classList.add('modal-open');
    const d = $('.' + cls.split(' ')[0], root);
    dlgOnClose = o.onClose || null;
    if (onMount) onMount(d);
    requestAnimationFrame(() => root.firstChild && root.firstChild.classList.add('in'));
    const f = o.focus ? $(o.focus, d) : $('input:not([type=checkbox]),textarea,select,button.gold,button', d);
    (f || d).focus({ preventScroll: true });
    FX.animateArcs(d);
    return d;
  }
  function closeDialog() {
    const root = $('#dialog-root');
    if (!root.innerHTML) return;
    root.innerHTML = '';
    document.body.classList.remove('modal-open');
    const cb = dlgOnClose; dlgOnClose = null; if (cb) try { cb(); } catch (e) { /* ignore */ }
    if (lastFocus && lastFocus.focus && document.contains(lastFocus)) lastFocus.focus({ preventScroll: true });
  }
  const dialogOpen = () => !!$('#dialog-root').innerHTML;
  function drawer(title, html, onMount) {
    return dialog('<div class="drawer-head"><h2>' + esc(title) + '</h2><button class="icon-btn" data-act="dlg-close" aria-label="Close">' + IP('close') + '</button></div><div class="drawer-body">' + html + '</div>', onMount, { cls: 'drawer glass', wrap: 'right', label: title, focus: '.drawer-head .icon-btn' });
  }
  function copyText(text, label) {
    const fallback = () => dialog('<h2>Copy ' + esc(label || 'text') + '</h2><p class="muted">Select all and copy (Ctrl+C or ⌘C).</p><textarea readonly id="copy-ta">' + esc(text) + '</textarea><div class="row end"><button class="btn gold" data-act="dlg-close">Done</button></div>', (d) => { const ta = $('#copy-ta', d); ta.focus(); ta.select(); });
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(() => toast((label ? label.charAt(0).toUpperCase() + label.slice(1) : 'Text') + ' copied'), fallback);
      else fallback();
    } catch (e) { fallback(); }
  }
  function noDownload(filename, data) {
    dialog('<h2>Copy instead of downloading</h2><p class="muted">Downloads aren’t available in this view. Copy <b>' + esc(filename) + '</b> and paste it into a document, a spreadsheet or an email.</p><textarea readonly id="copy-ta">' + esc(data) + '</textarea><div class="row end"><button class="btn ghost" data-act="dlg-close">Close</button><button class="btn gold" id="copy-go">Copy</button></div>', (d) => {
      $('#copy-go', d).addEventListener('click', () => { const ta = $('#copy-ta', d); try { navigator.clipboard.writeText(data).then(() => toast('Copied'), () => { ta.focus(); ta.select(); toast('Select all and copy'); }); } catch (e) { ta.focus(); ta.select(); } });
    });
  }
  function download(filename, data, mime) {
    if (RT.artifact) {
      if (downloadsCap) {
        downloadsCap.save({ filename, data }).then(() => toast('Saved ' + filename)).catch(e => {
          if (e && (e.code === 'declined' || e.code === 'rate_limited')) { if (e.code === 'rate_limited') toast('Another save is still open — try again in a moment'); return; }
          if (e && e.code === 'unavailable' || (e && /not_granted|capability_|host_unavailable/.test(e.code || ''))) downloadsCap = null;
          noDownload(filename, typeof data === 'string' ? data : '');
        });
      } else noDownload(filename, typeof data === 'string' ? data : '');
      return;
    }
    try {
      const blob = new Blob([data], { type: mime || 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = filename; document.body.appendChild(a); a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
      toast('Downloading ' + filename);
    } catch (e) { copyText(typeof data === 'string' ? data : '', filename); }
  }
  const fileSlug = (s) => String(s || 'plan').toLowerCase().replace(/\(sample\)/, 'sample').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'plan';
  Object.assign(EG, { toast, toastAction, dialog, closeDialog, dialogOpen, drawer, copyText, download, fileSlug });

  // ---------- plan model ----------
  function addPlanItem(item, quiet) {
    const w = ensureActive();
    const exists = w.plan.items.find(x => x.kind === item.kind && x.title === item.title && !x.done);
    if (exists && item.kind !== 'scenario' && item.kind !== 'sim') { if (!quiet) toast('Already in My Plan'); return exists; }
    const it = Object.assign({ id: uid(), kind: 'task', title: '', nextAction: '', due: plusDays(7), done: false, createdAt: Date.now(), source: 'manual' }, item);
    w.plan.items.push(it); save();
    if (!quiet) toast('Added to My Plan');
    EG.emit('plan');
    return it;
  }
  const taskFrom = (t, source) => ({ kind: 'task', title: t.title, nextAction: t.nextAction || '', due: plusDays(t.dueDays || 7), source: source || 'dashboard' });
  const inPlan = (title) => { const w = W(); return !!(w && w.plan.items.some(x => x.title === title)); };
  // Summary lines of any saved item (old calculator scenarios keep their original shape).
  function itemLines(it) {
    if (Array.isArray(it.lines)) return it.lines;
    if (it.kind === 'scenario' && it.scenario && Array.isArray(it.scenario.summary)) return it.scenario.summary.map(s => s.label + ': ' + s.current + ' → ' + s.proposed);
    return [];
  }
  Object.assign(EG, { addPlanItem, taskFrom, inPlan, itemLines });

  // ---------- lessons and videos ----------
  let VIDEO_FILE = {};
  function lessonById(id) {
    const base = K.LESSONS.find(l => l.id === id);
    if (!base) return null;
    const l = Object.assign({}, base);
    const fileOv = VIDEO_FILE[id];
    const ov = S.videos[id];
    if (fileOv !== undefined) l.video = fileOv ? Object.assign({}, base.video || {}, fileOv) : null;
    if (ov !== undefined) l.video = ov ? Object.assign({}, l.video || {}, ov) : null;
    if (l.video && !/^[A-Za-z0-9_-]{11}$/.test(l.video.id || '')) l.video = null;
    return l;
  }
  function videoLength(l) {
    if (!l.video) return null;
    if (l.video.length) return l.video.length;
    const s = S.videoLen[l.id];
    if (s) { const m = Math.floor(s / 60), sec = Math.round(s % 60); return m + ':' + pad(sec); }
    return null;
  }
  function lessonMeta(l) {
    if (l.video) { const len = videoLength(l); return 'Video' + (len ? ' · ' + len : '') + ' + ' + l.minutes + '-min read'; }
    return 'Written lesson · ' + l.minutes + '-min read';
  }
  function ytId(s) {
    const t = String(s || '').trim();
    if (/^[A-Za-z0-9_-]{11}$/.test(t)) return t;
    const m = t.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([A-Za-z0-9_-]{11})/);
    return m ? m[1] : null;
  }
  const watchUrl = (id, t) => 'https://www.youtube.com/watch?v=' + id + (t ? '&t=' + Math.floor(t) + 's' : '');
  let ytPromise = null;
  function loadYT() {
    if (ytPromise) return ytPromise;
    ytPromise = new Promise((resolve, reject) => {
      if (window.YT && window.YT.Player) return resolve(window.YT);
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => { if (prev) try { prev(); } catch (e) { /* ignore */ } resolve(window.YT); };
      const s = document.createElement('script');
      s.src = 'https://www.youtube.com/iframe_api'; s.async = true;
      s.onerror = () => { ytPromise = null; reject(new Error('api')); };
      document.head.appendChild(s);
      setTimeout(() => { if (!(window.YT && window.YT.Player)) { ytPromise = null; reject(new Error('timeout')); } }, 12000);
    });
    return ytPromise;
  }
  function videoFallback(el, v, why) {
    el.innerHTML = '<div class="ph">' + I('info', 'xl') + '<p>' + esc(why) + '</p><a class="btn line" href="' + esc(watchUrl(v.id)) + '" target="_blank" rel="noopener">Watch on YouTube ' + IP('ext') + '</a><p class="small muted">The written walkthrough below covers the same lesson.</p></div>';
  }
  let player = null;
  function playVideo(el, l, startAt) {
    const v = l.video;
    el.innerHTML = '<div class="ph"><span class="spinner" aria-hidden="true"></span><p>Loading the player…</p></div>';
    player = null;
    loadYT().then(YT => {
      const box = document.createElement('div');
      box.id = 'yt-' + uid();
      el.innerHTML = ''; el.appendChild(box);
      player = new YT.Player(box.id, {
        videoId: v.id, host: 'https://www.youtube-nocookie.com',
        playerVars: { cc_load_policy: 1, rel: 0, playsinline: 1, autoplay: 1, start: Math.floor(startAt || 0) },
        events: {
          onReady: (e) => { try { const d = e.target.getDuration(); if (d > 0 && !l.video.length) { S.videoLen[l.id] = d; save(); const m = $('#lesson-meta'); if (m) m.textContent = lessonMeta(lessonById(l.id)); } } catch (x) { /* ignore */ } },
          onError: (e) => {
            const code = e && e.data;
            const why = (code === 101 || code === 150 || code === 153) ? 'The creator doesn’t allow this video to play on other sites.' : (code === 100 ? 'This video is no longer available on YouTube.' : 'The video couldn’t play here.');
            player = null; videoFallback(el, v, why);
          }
        }
      });
    }).catch(() => videoFallback(el, v, 'The YouTube player couldn’t load (you may be offline or YouTube may be blocked on this network).'));
  }
  EG.seek = (t) => { if (player && player.seekTo) { try { player.seekTo(t, true); player.playVideo(); return true; } catch (e) { return false; } } return false; };
  Object.assign(EG, { lessonById, videoLength, lessonMeta, ytId, watchUrl, playVideo, setVideoFile: (o) => { VIDEO_FILE = o; } });
  EG.videoFile = () => VIDEO_FILE;

  // ---------- shared fields: a gold slider plus exact entry ----------
  const SQN = 400;
  const snap = (x, step) => { const s = step || 1; return Number((Math.round(x / s) * s).toFixed(4)); };
  function toPos(f, v) { const x = clamp(Number(v), f.min, f.max); if (f.scale !== 'sq') return x; const t = (x - f.min) / ((f.max - f.min) || 1); return Math.round(Math.sqrt(t) * SQN); }
  function fromPos(f, p) { if (f.scale !== 'sq') return snap(Number(p), f.step); const t = Math.pow(Number(p) / SQN, 2); return snap(f.min + t * (f.max - f.min), f.step); }
  function fillOf(f, p) { return f.scale === 'sq' ? p / SQN * 100 : (p - f.min) / ((f.max - f.min) || 1) * 100; }
  function fmtVal(f, v) {
    if (v === null || v === undefined || v === '') return 'not set';
    const x = Number(v);
    if (f.kind === 'money') return f.step < 1 ? rate(x) : money(x);
    if (f.kind === 'pct') return pct(x, x % 1 ? 1 : 0);
    return num(x, x % 1 ? 1 : 0) + (f.suf ? ' ' + f.suf : '');
  }
  function infoTip(text) { return '<button type="button" class="info" data-act="tip" aria-expanded="false" aria-label="More information: ' + esc(text) + '" data-tip="' + esc(text) + '">' + IP('info') + '</button>'; }
  function field(scope, f, v, extra) {
    const x = extra || {};
    const id = 'f-' + scope + '-' + f.k;
    const has = !(v === null || v === undefined || v === '');
    const p = toPos(f, has ? Number(v) : f.min);
    const range = f.scale === 'sq' ? 'min="0" max="' + SQN + '" step="1"' : 'min="' + f.min + '" max="' + f.max + '" step="' + f.step + '"';
    return '<div class="fld' + (x.changed ? ' changed' : '') + '" data-fs="' + scope + '" data-fk="' + f.k + '">' +
      '<div class="fld-top"><label for="' + id + '">' + esc(f.l) + '</label>' + (f.info ? infoTip(f.info) : '') +
      '<div class="q-input">' + (f.pre ? '<span class="pre">' + esc(f.pre) + '</span>' : '') + '<input type="text" inputmode="decimal" autocomplete="off" id="' + id + '" data-fn value="' + esc(fmtInputVal(v)) + '"' + (f.optional ? ' placeholder="—"' : '') + ' aria-describedby="' + id + '-e' + (x.src !== undefined ? ' ' + id + '-s' : '') + '">' + (f.suf ? '<span class="suf">' + esc(f.suf) + '</span>' : '') + '</div></div>' +
      (f.noSlider ? '' : '<input type="range" class="rng" ' + range + ' value="' + p + '" style="--fill:' + fillOf(f, p).toFixed(1) + '%" data-fr aria-label="' + esc(f.l) + '" aria-valuetext="' + esc(has ? fmtVal(f, v) : 'not set') + '">') +
      (x.src !== undefined ? '<div class="fld-src' + (x.changed ? ' changed' : '') + '" id="' + id + '-s" data-src>' + esc(x.src) + '</div>' : '') +
      '<div class="field-err" id="' + id + '-e" role="alert" hidden></div></div>';
  }
  const scopes = {};
  EG.scope = (name, def) => { scopes[name] = def; };
  function onField(fld, t) {
    const sc = scopes[fld.dataset.fs]; if (!sc) return;
    const k = fld.dataset.fk; const f = sc.field(k); if (!f) return;
    const err = $('.field-err', fld), numIn = $('input[data-fn]', fld), rng = $('input[data-fr]', fld);
    const bad = (msg) => { if (err) { err.textContent = msg; err.hidden = false; } fld.classList.add('bad'); };
    const ok = () => { if (err) err.hidden = true; fld.classList.remove('bad'); };
    let val;
    if (t === rng) { val = fromPos(f, rng.value); if (numIn) numIn.value = fmtInputVal(val); ok(); }
    else {
      const raw = t.value.trim();
      if (raw === '') { if (f.optional) { val = null; ok(); } else { bad('Enter a number to see the result.'); return; } }
      else {
        val = n(raw);
        if (val === null) { bad('That doesn’t look like a number. Use digits only, like 1500.'); return; }
        if (val < 0 && f.min >= 0) { bad('Use 0 or more.'); return; }
        if (f.kind === 'pct' && val > 100 && f.max <= 100) { bad('A percentage can’t be more than 100.'); return; }
        ok();
        if (rng) rng.value = toPos(f, val);
      }
    }
    if (rng) { rng.style.setProperty('--fill', fillOf(f, Number(rng.value)).toFixed(1) + '%'); rng.setAttribute('aria-valuetext', fmtVal(f, val)); }
    sc.change(k, val, f, fld);
  }
  Object.assign(EG, { field, fmtVal, infoTip, toPos, fromPos, fillOf, snap, SQN });

  // ---------- small charts (HTML and SVG, no libraries) ----------
  // Horizontal comparison bars. rows: [{l, v, c: 'gold'|'champ'|'ant'|'slate', t: label text}]
  EG.hbars = (rows, opts) => {
    const o = opts || {};
    const max = o.max || Math.max(1, ...rows.map(r => Math.abs(r.v || 0))) * 1.04;
    return '<div class="hbars' + (o.cls ? ' ' + o.cls : '') + '"' + (o.label ? ' role="img" aria-label="' + esc(o.label) + '"' : '') + '>' + rows.map(r => {
      const w = clamp(Math.abs(r.v || 0) / max * 100, 0, 100);
      return '<div class="hb"><div class="hb-l"><span>' + esc(r.l) + '</span><b>' + esc(r.t !== undefined ? r.t : money(r.v)) + '</b></div><div class="hb-track"><i class="hb-fill ' + (r.c || 'slate') + (r.v < 0 ? ' neg' : '') + '" style="--w:' + w.toFixed(2) + '%"></i>' + (o.mark ? '<i class="hb-mark" style="left:' + clamp(o.mark / max * 100, 0, 100).toFixed(2) + '%"></i>' : '') + '</div></div>';
    }).join('') + '</div>';
  };
  // Vertical columns from a zero baseline (negatives hang below it). cols: [{l, v, c, t}]
  EG.vbars = (cols, opts) => {
    const o = opts || {};
    const vals = cols.map(c => Number(c.v) || 0);
    const pos = Math.max(0, ...vals), neg = Math.max(0, ...vals.map(v => -v));
    const span = (pos + neg) || 1;
    const z = neg / span * 100;
    return '<div class="vbars' + (neg > 0 ? ' has-neg' : '') + '"' + (o.label ? ' role="img" aria-label="' + esc(o.label + ': ' + cols.map(c => c.l + ' ' + (c.t !== undefined ? c.t : compact(c.v))).join(', ')) + '"' : '') + ' style="--h:' + (o.h || 150) + 'px;--z:' + z.toFixed(2) + '%">' + cols.map(c => {
      const v = Number(c.v) || 0, h = Math.abs(v) / span * 100;
      const b = v >= 0 ? z : z - h;
      const lab = esc(c.t !== undefined ? c.t : compact(v));
      return '<div class="vb"><div class="vb-plot"><i class="vb-fill ' + (c.c || 'slate') + (v < 0 ? ' neg' : '') + '" style="bottom:' + b.toFixed(2) + '%;height:' + Math.max(h, 0.6).toFixed(2) + '%"></i><b style="bottom:calc(' + (v >= 0 ? (z + h).toFixed(2) + '% + 4px' : (z - h).toFixed(2) + '% - 20px') + ')">' + lab + '</b></div><span>' + esc(c.l) + '</span></div>';
    }).join('') + '</div>';
  };
  // Sparkline (no text; scales freely).
  EG.spark = (data, opts) => {
    const o = opts || {};
    const vals = data.filter(v => Number.isFinite(v));
    if (vals.length < 2) return '';
    const lo = Math.min(...vals, o.zero ? 0 : Infinity), hi = Math.max(...vals);
    const span = hi - lo || 1;
    const X = (i) => (i / (data.length - 1) * 100).toFixed(2), Y = (v) => (36 - (v - lo) / span * 32).toFixed(2);
    const solid = o.split !== undefined ? data.slice(0, o.split + 1) : data;
    const pts = (arr, off) => arr.map((v, i) => X(i + off) + ',' + Y(v)).join(' ');
    let s = '<svg class="spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true"><polyline points="' + pts(solid, 0) + ' 100,40 0,40" fill="url(#gFade)" stroke="none" opacity=".5"/><polyline points="' + pts(solid, 0) + '" fill="none" stroke="#D4AF37" stroke-width="2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>';
    if (o.split !== undefined) s += '<polyline points="' + pts(data.slice(o.split), o.split) + '" fill="none" stroke="#F5D98B" stroke-width="2" stroke-dasharray="4 4" vector-effect="non-scaling-stroke"/>';
    return s + '</svg>';
  };
  // Measured line chart with crosshair tooltip. series: [{name, data:[{x,y}], color, dash}]
  EG.lineChart = (el, opts) => {
    if (!el) return;
    const series = opts.series.filter(s => s.data && s.data.length);
    if (!series.length) { el.innerHTML = ''; return; }
    const Wd = el.clientWidth || 320, Hh = opts.h || el.clientHeight || 240;
    const narrow = Wd < 520;
    const ml = narrow ? 46 : 58, mr = opts.endLabels === false ? 14 : (narrow ? 62 : 84), mt = 14, mb = 28;
    const pw = Math.max(40, Wd - ml - mr), ph = Hh - mt - mb;
    const xs = series[0].data.map(d => d.x);
    const nX = xs.length - 1 || 1;
    let lo = opts.zero === false ? Infinity : 0, hi = opts.zero === false ? -Infinity : 0;
    series.forEach(s => s.data.forEach(d => { lo = Math.min(lo, d.y); hi = Math.max(hi, d.y); }));
    if (!Number.isFinite(lo)) { lo = 0; hi = 1; }
    if (hi === lo) hi = lo + 1000;
    const stepRaw = (hi - lo) / 4; const mag = Math.pow(10, Math.floor(Math.log10(stepRaw))); const step = [1, 2, 2.5, 5, 10].map(k => k * mag).find(k => k >= stepRaw) || stepRaw;
    lo = Math.floor(lo / step) * step; hi = Math.ceil(hi / step) * step;
    const X = i => ml + i / nX * pw, Y = v => mt + (hi - v) / (hi - lo) * ph;
    let g = '';
    for (let v = lo; v <= hi + 1e-6; v += step) g += '<line x1="' + ml + '" x2="' + (ml + pw) + '" y1="' + Y(v).toFixed(1) + '" y2="' + Y(v).toFixed(1) + '" stroke="' + (Math.abs(v) < 1e-6 ? 'rgba(247,245,239,.32)' : 'rgba(247,245,239,.07)') + '" stroke-width="1"/><text x="' + (ml - 8) + '" y="' + (Y(v) + 4).toFixed(1) + '" text-anchor="end" class="ax">' + compact(v) + '</text>';
    const every = Math.ceil(xs.length / (narrow ? 4 : 7));
    xs.forEach((x, i) => { if (i % every === 0 || i === xs.length - 1) g += '<text x="' + X(i).toFixed(1) + '" y="' + (Hh - 8) + '" text-anchor="middle" class="ax">' + esc(narrow && opts.xShort ? opts.xShort(x, i) : (opts.xLabel ? opts.xLabel(x, i) : x)) + '</text>'; });
    const ends = [];
    series.forEach((s, si) => {
      const pts = s.data.map((d, i) => X(i).toFixed(1) + ',' + Y(d.y).toFixed(1)).join(' ');
      if (si === 0 && opts.area) g += '<polygon points="' + pts + ' ' + X(s.data.length - 1).toFixed(1) + ',' + Y(Math.max(lo, 0)).toFixed(1) + ' ' + X(0).toFixed(1) + ',' + Y(Math.max(lo, 0)).toFixed(1) + '" fill="url(#gFadeV)" opacity=".55"/>';
      g += '<polyline class="draw" points="' + pts + '" fill="none" stroke="' + s.color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"' + (s.dash ? ' stroke-dasharray="5 5"' : '') + ' pathLength="1"/>';
      const last = s.data[s.data.length - 1];
      g += '<circle cx="' + X(s.data.length - 1).toFixed(1) + '" cy="' + Y(last.y).toFixed(1) + '" r="4.5" fill="' + s.color + '" stroke="#141414" stroke-width="2"/>';
      ends.push({ s, y: Y(last.y), v: last.y });
    });
    if (opts.endLabels !== false) {
      ends.sort((a, b) => a.y - b.y);
      for (let i = 1; i < ends.length; i++) if (ends[i].y - ends[i - 1].y < 28) ends[i].y = ends[i - 1].y + 28;
      ends.forEach(e => { g += '<text x="' + (ml + pw + 10) + '" y="' + (e.y + 4).toFixed(1) + '" class="lbl">' + esc(e.s.name) + '</text><text x="' + (ml + pw + 10) + '" y="' + (e.y + 17).toFixed(1) + '" class="ax">' + compact(e.v) + '</text>'; });
    }
    g += '<line class="xh" x1="0" x2="0" y1="' + mt + '" y2="' + (mt + ph) + '" visibility="hidden"/><rect x="' + ml + '" y="' + mt + '" width="' + pw + '" height="' + ph + '" fill="transparent" class="hit"/>';
    el.innerHTML = '<svg width="' + Wd + '" height="' + Hh + '" viewBox="0 0 ' + Wd + ' ' + Hh + '" class="lc">' + g + '</svg><div class="tip" hidden></div>';
    const hit = $('.hit', el), tip = $('.tip', el), xl = $('.xh', el);
    const show = (evt) => {
      const rect = el.getBoundingClientRect();
      const i = clamp(Math.round((evt.clientX - rect.left - ml) / pw * nX), 0, nX);
      xl.setAttribute('x1', X(i)); xl.setAttribute('x2', X(i)); xl.setAttribute('visibility', 'visible');
      tip.hidden = false; tip.style.left = clamp(X(i), 70, Wd - 70) + 'px'; tip.style.top = mt + 'px';
      tip.innerHTML = '<b>' + esc(opts.xLabel ? opts.xLabel(xs[i], i) : xs[i]) + '</b>' + series.map(s => '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + ' ' + esc((opts.fmt || money)(s.data[i] ? s.data[i].y : 0)) + '</span>').join('');
    };
    hit.addEventListener('pointermove', show); hit.addEventListener('pointerdown', show);
    hit.addEventListener('pointerleave', () => { tip.hidden = true; xl.setAttribute('visibility', 'hidden'); });
  };
  // Count-up numbers: <b data-cu="1234" data-f="money" data-cuid="x">…</b>
  EG.countUps = (root, dur) => { $$('[data-cu]', root).forEach(el => { const f = F[el.dataset.f] || F.num; const to = Number(el.dataset.cu); if (!Number.isFinite(to)) return; if (el.dataset.done) return; if (el.closest('[data-reveal]:not(.in)')) return; el.dataset.done = '1'; FX.count(el, to, f, dur || 900, 0); }); };
  FX.onReveal = (el) => EG.countUps(el);
  EG.cu = (v, f, id) => '<b class="cu" data-cu="' + (Number.isFinite(v) ? v : 0) + '" data-f="' + (f || 'num') + '"' + (id ? ' data-cuid="' + id + '"' : '') + '>' + esc((F[f] || F.num)(Number.isFinite(v) ? v : 0)) + '</b>';
  EG.swap = (el, html) => {
    if (!el) return;
    const old = {}; $$('[data-cuid]', el).forEach(x => { old[x.dataset.cuid] = Number(x.dataset.v !== undefined ? x.dataset.v : x.dataset.cu); });
    el.innerHTML = html;
    $$('[data-cu]', el).forEach(x => { const f = F[x.dataset.f] || F.num; const to = Number(x.dataset.cu); x.dataset.done = '1'; if (x.dataset.cuid && old[x.dataset.cuid] !== undefined) FX.count(x, to, f, 320, old[x.dataset.cuid]); else FX.count(x, to, f, 900, 0); });
    FX.animateArcs(el);
  };

  // Draggable before/after comparison.
  EG.compare = (id, leftHTML, rightHTML, labels) => '<div class="cmp" id="' + id + '" style="--x:50%"><div class="cmp-pane cmp-a">' + leftHTML + '</div><div class="cmp-pane cmp-b" aria-hidden="false">' + rightHTML + '</div><div class="cmp-tag a">' + esc(labels[0]) + '</div><div class="cmp-tag b">' + esc(labels[1]) + '</div><div class="cmp-handle" role="slider" tabindex="0" aria-label="Drag to compare ' + esc(labels[0]) + ' with ' + esc(labels[1]) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50"><span>' + IP('back') + IP('arrow') + '</span></div></div>';
  function bindCompare(root) {
    $$('.cmp', root).forEach(c => {
      if (c._bound) return; c._bound = true;
      const h = $('.cmp-handle', c);
      const setX = (pc) => { pc = clamp(pc, 4, 96); c.style.setProperty('--x', pc + '%'); h.setAttribute('aria-valuenow', Math.round(pc)); };
      let drag = false;
      const at = (e) => { const r = c.getBoundingClientRect(); setX((e.clientX - r.left) / r.width * 100); };
      c.addEventListener('pointerdown', (e) => { drag = true; try { c.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } at(e); });
      c.addEventListener('pointermove', (e) => { if (drag) at(e); });
      c.addEventListener('pointerup', () => { drag = false; });
      c.addEventListener('pointercancel', () => { drag = false; });
      h.addEventListener('keydown', (e) => { const cur = Number(h.getAttribute('aria-valuenow')); if (e.key === 'ArrowLeft') { setX(cur - 5); e.preventDefault(); } if (e.key === 'ArrowRight') { setX(cur + 5); e.preventDefault(); } });
    });
  }
  EG.bindCompare = bindCompare;

  // Horizontal carousels: scroll-snap rows with arrow buttons and drag on desktop.
  function bindCarousels(root) {
    $$('.car', root).forEach(c => {
      if (c._bound) return; c._bound = true;
      const track = $('.car-track', c);
      const upd = () => { const prev = $('[data-car=prev]', c), next = $('[data-car=next]', c); if (prev) prev.disabled = track.scrollLeft < 8; if (next) next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 8; };
      track.addEventListener('scroll', debounce(upd, 60), { passive: true });
      $$('[data-car]', c).forEach(b => b.addEventListener('click', () => track.scrollBy({ left: (b.dataset.car === 'next' ? 1 : -1) * track.clientWidth * 0.85, behavior: FX.reduce() ? 'auto' : 'smooth' })));
      let down = null, moved = false;
      track.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse') return; down = { x: e.clientX, s: track.scrollLeft }; moved = false; });
      track.addEventListener('pointermove', (e) => { if (!down) return; const dx = e.clientX - down.x; if (Math.abs(dx) > 6) { moved = true; track.classList.add('dragging'); track.scrollLeft = down.s - dx; } });
      const end = () => { down = null; setTimeout(() => track.classList.remove('dragging'), 0); };
      track.addEventListener('pointerup', end); track.addEventListener('pointerleave', end);
      track.addEventListener('click', (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
      upd();
    });
  }
  EG.carousel = (title, itemsHTML, opts) => {
    const o = opts || {};
    return '<section class="car" data-reveal' + (o.id ? ' id="' + o.id + '"' : '') + '><div class="car-head"><h2>' + esc(title) + '</h2>' + (o.sub ? '<p class="muted">' + esc(o.sub) + '</p>' : '') + '<div class="car-btns"><button class="icon-btn" data-car="prev" aria-label="Scroll ' + esc(title) + ' back">' + IP('back') + '</button><button class="icon-btn" data-car="next" aria-label="Scroll ' + esc(title) + ' forward">' + IP('arrow') + '</button></div></div><div class="car-track" role="list">' + itemsHTML + '</div></section>';
  };

  // ---------- navigation ----------
  const HUB_DESC = { hiring: 'Affordability, timeline, payroll', inventory: 'Reorder points, suppliers, turnover', marketing: 'Budgets, campaigns, ad return', customers: 'Retention, referrals, lifetime value', space: 'Rent, utilization, new locations', finance: 'Margin, break-even, cash flow', hr: 'Pay, training, retention', tech: 'Automation, CRM, accounting' };
  const CALC_ICON = { hiring: 'people', inventory: 'boxes', space: 'building', marketing: 'megaphone', runway: 'coins' };
  const NAV = [
    { id: 'home', label: 'Home', href: 'home', icon: 'home' },
    { id: 'dashboard', label: 'Dashboard', href: 'dashboard', icon: 'gauge', items: [['dashboard', 'gauge', 'Overview', 'Numbers, stage and next move'], ['assessment', 'target', 'Growth Assessment', 'One question at a time'], ['analysis', 'chart', 'Assessment results', 'Strengths and priorities'], ['details', 'sliders', 'Decision details', 'Fine-tune one decision']] },
    { id: 'explore', label: 'Explore Growth', href: 'explore', icon: 'compass', wide: true, items: H.HUB.map(h => ['grow-' + h.id, h.icon, h.title, HUB_DESC[h.id] || '']).concat([['tools', 'grid', 'Tools directory', 'Software, compared'], ['guides', 'book', 'Growth guides', 'Practical answers']]) },
    { id: 'simulators', label: 'Simulators', href: 'simulators', icon: 'sliders', items: [['simulator', 'trend', 'Growth Simulator', 'Three scenarios, side by side']].concat(Object.keys(C.DEFS).map(id => ['calc-' + id, CALC_ICON[id] || 'chart', C.DEFS[id].title + ' calculator', C.DEFS[id].question])).concat([['simulators', 'grid', 'All 25 tools', 'Every calculator in one place']]) },
    { id: 'academy', label: 'Academy', href: 'academy', icon: 'play', items: [['academy', 'play', 'All lessons', 'Videos and written lessons']].concat(H.FEATURED.slice(0, 4).map(id => { const l = K.LESSONS.find(x => x.id === id); return ['lesson-' + id, 'book', l ? l.title : id, '']; })) },
    { id: 'plan', label: 'My Plan', href: 'plan', icon: 'map', items: [['plan', 'check', 'My Plan', 'Tasks, scenarios, exports'], ['roadmap', 'map', '90-day roadmap', 'Your personalized path']] }
  ];
  function tabFor(r) {
    if (r === 'home') return 'home';
    if (['dashboard', 'assessment', 'analysis', 'details'].includes(r)) return 'dashboard';
    if (r === 'explore' || r === 'tools' || r === 'guides' || /^(grow|widget|guide)-/.test(r)) return 'explore';
    if (r === 'simulators' || r === 'simulator' || /^(calc|tool)-/.test(r)) return 'simulators';
    if (r === 'academy' || r === 'manage-videos' || /^lesson-/.test(r)) return 'academy';
    if (r === 'plan' || r === 'roadmap') return 'plan';
    return '';
  }
  function renderNav() {
    const nav = $('#nav');
    nav.innerHTML = '<ul class="nav-list">' + NAV.map(t => '<li class="nav-item' + (t.items ? ' has-dd' : '') + '" data-nav="' + t.id + '"><a class="nav-link" href="#' + t.href + '" data-tab="' + t.id + '">' + esc(t.label) + '</a>' +
      (t.items ? '<button class="nav-caret" type="button" data-act="dd" aria-expanded="false" aria-label="' + esc(t.label) + ' menu">' + IP('chev') + '</button><div class="dd glass' + (t.wide ? ' wide' : '') + '"><ul>' + t.items.map(it => '<li><a href="#' + it[0] + '" class="dd-item">' + I(it[1]) + '<span><b>' + esc(it[2]) + '</b>' + (it[3] ? '<small>' + esc(it[3]) + '</small>' : '') + '</span></a></li>').join('') + '</ul></div>' : '') + '</li>').join('') + '</ul><span class="nav-ind" aria-hidden="true"></span>';
    nav.addEventListener('mouseleave', () => nav.classList.remove('suppress'));
    $('#tabbar').innerHTML = NAV.map(t => '<a href="#' + t.href + '" data-tab="' + t.id + '">' + IP(t.icon) + '<span>' + esc(t.id === 'explore' ? 'Explore' : t.label === 'My Plan' ? 'Plan' : t.label) + '</span></a>').join('');
  }
  function closeDropdowns(except) { $$('.nav-item.open').forEach(li => { if (li !== except) { li.classList.remove('open'); const b = $('.nav-caret', li); if (b) b.setAttribute('aria-expanded', 'false'); } }); }
  function moveIndicator() {
    const ind = $('.nav-ind'); if (!ind) return;
    const a = $('.nav-link[aria-current="page"]');
    if (!a || a.offsetParent === null) { ind.style.opacity = '0'; return; }
    const nr = $('#nav').getBoundingClientRect(), r = a.getBoundingClientRect();
    ind.style.opacity = '1'; ind.style.width = r.width + 'px'; ind.style.transform = 'translateX(' + (r.left - nr.left) + 'px)';
  }
  function menuSheet() {
    dialog('<div class="sheet-head"><b>Menu</b><button class="icon-btn" data-act="dlg-close" aria-label="Close menu">' + IP('close') + '</button></div><nav aria-label="All pages" class="sheet-nav">' + NAV.map(t => '<div class="sheet-grp"><a href="#' + t.href + '" class="sheet-top" data-act="dlg-close-go">' + I(t.icon) + esc(t.label) + '</a>' + (t.items ? '<ul>' + t.items.map(it => '<li><a href="#' + it[0] + '" data-act="dlg-close-go">' + esc(it[2]) + '</a></li>').join('') + '</ul>' : '') + '</div>').join('') + '</nav>', null, { cls: 'sheet glass', wrap: 'left', label: 'Menu' });
  }

  // ---------- search (press / or Ctrl+K) ----------
  let searchIndex = null;
  function buildIndex() {
    const out = [];
    const add = (route, title, kind, words, icon) => out.push({ route, title, kind, words: (title + ' ' + (words || '')).toLowerCase(), icon: icon || 'spark' });
    add('home', 'Home', 'Page', 'start welcome', 'home'); add('dashboard', 'Dashboard', 'Page', 'overview metrics readiness stage', 'gauge'); add('assessment', 'Growth Assessment', 'Page', 'questions onboarding start', 'target');
    add('analysis', 'Assessment results', 'Page', 'strengths weaknesses opportunities priorities', 'chart'); add('details', 'Decision details', 'Page', 'numbers answers edit', 'sliders');
    add('simulator', 'Growth Simulator', 'Simulator', 'scenarios conservative moderate aggressive projection roi payback', 'trend'); add('simulators', 'All simulators and calculators', 'Page', 'tools', 'sliders');
    add('explore', 'Where do you want to grow?', 'Page', 'explore hub categories', 'compass'); add('tools', 'Tools directory', 'Page', 'software apps compare pricing', 'grid'); add('guides', 'Growth guides', 'Page', 'articles', 'book');
    add('academy', 'Academy', 'Page', 'videos lessons learn', 'play'); add('plan', 'My Plan', 'Page', 'tasks export print', 'check'); add('roadmap', '90-day roadmap', 'Page', '30 60 90 milestones', 'map');
    add('widget-timeline', 'Hiring timeline', 'Tool', 'hire steps schedule', 'calendar'); add('widget-campaign', 'Campaign builder', 'Tool', 'marketing plan', 'megaphone'); add('widget-readiness', 'Expansion readiness', 'Tool', 'ready expand stage checklist', 'flag');
    Object.keys(C.DEFS).forEach(id => add('calc-' + id, C.DEFS[id].title + ' calculator', 'Calculator', C.DEFS[id].question + ' ' + C.DEFS[id].blurb, CALC_ICON[id]));
    G.MINI.forEach(m => add('tool-' + m.id, m.title, 'Calculator', m.q, 'chart'));
    H.HUB.forEach(h => { add('grow-' + h.id, h.title, 'Growth area', h.tagline + ' ' + h.topics.map(t => t.t).join(' '), h.icon); });
    K.LESSONS.forEach(l => add('lesson-' + l.id, l.title, l.video ? 'Video lesson' : 'Written lesson', l.takeaways.join(' '), 'play'));
    K.GUIDES.forEach(g => add('guide-' + g.id, g.question, 'Guide', g.short, 'book'));
    H.DIRECTORY.forEach(t => add('tools-t-' + t.id, t.name, 'Software', t.purpose + ' ' + t.needs.join(' '), 'grid'));
    K.TEMPLATES.forEach(t => add('tools-tpl-' + t.id, t.title, 'Template', t.desc, 'download'));
    K.GLOSSARY.forEach(g => { if (g.link) add(g.link.type + '-' + g.link.id, 'What is ' + g.term + '?', 'Glossary', g.words.join(' ') + ' ' + g.def, 'info'); });
    return out;
  }
  function searchResults(q) {
    if (!searchIndex) searchIndex = buildIndex();
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    if (!words.length) return [];
    return searchIndex.map(it => { let s = 0; words.forEach(w => { const i = it.words.indexOf(w); if (i < 0) s -= 100; else s += (it.title.toLowerCase().indexOf(w) >= 0 ? 6 : 2) - (i > 40 ? 1 : 0); }); return { it, s }; }).filter(x => x.s > 0).sort((a, b) => b.s - a.s).slice(0, 8).map(x => x.it);
  }
  function openSearch() {
    const recent = S.recent.slice(0, 5);
    dialog('<div class="search-box">' + IP('search') + '<label class="sr" for="search-in">Search the site</label><input id="search-in" type="search" autocomplete="off" placeholder="Search calculators, lessons, tools…" role="combobox" aria-expanded="true" aria-controls="search-res" aria-autocomplete="list"><kbd>Esc</kbd></div><div id="search-res" role="listbox" aria-label="Results">' + resultsHTML([], recent) + '</div>', (d) => {
      const inp = $('#search-in', d), res = $('#search-res', d);
      let sel = 0;
      const paint = () => { const items = $$('[role=option]', res); items.forEach((x, i) => x.setAttribute('aria-selected', i === sel)); const cur = items[sel]; if (cur) { inp.setAttribute('aria-activedescendant', cur.id); cur.scrollIntoView({ block: 'nearest' }); } };
      inp.addEventListener('input', () => { sel = 0; const q = inp.value.trim(); res.innerHTML = resultsHTML(q ? searchResults(q) : [], q ? [] : recent, q); paint(); });
      inp.addEventListener('keydown', (e) => {
        const items = $$('[role=option]', res);
        if (e.key === 'ArrowDown') { sel = Math.min(items.length - 1, sel + 1); paint(); e.preventDefault(); }
        else if (e.key === 'ArrowUp') { sel = Math.max(0, sel - 1); paint(); e.preventDefault(); }
        else if (e.key === 'Enter') { const cur = items[sel]; if (cur) { e.preventDefault(); cur.click(); } }
      });
      paint();
    }, { cls: 'search glass', wrap: 'top', label: 'Search', focus: '#search-in' });
  }
  function resultsHTML(list, recent, q) {
    if (q && !list.length) return '<p class="search-empty">No matches for “' + esc(q) + '”. Try “hire”, “cash” or “inventory”.</p>';
    if (!q && recent.length) return '<p class="search-cap">Continue where you left off</p>' + recent.map((r, i) => '<a href="#' + esc(r.r) + '" id="sr-' + i + '" role="option" class="sr-item" data-act="dlg-close-go">' + I('clock') + '<span><b>' + esc(r.title) + '</b><small>Visited ' + esc(ago(r.ts)) + '</small></span></a>').join('');
    if (!q) return '<p class="search-cap">Try “Can I afford a hire?”, “break-even” or “Slack”.</p>';
    return list.map((it, i) => '<a href="#' + esc(it.route) + '" id="sr-' + i + '" role="option" class="sr-item" data-act="dlg-close-go">' + I(it.icon) + '<span><b>' + esc(it.title) + '</b><small>' + esc(it.kind) + '</small></span></a>').join('');
  }
  function ago(ts) { const m = Math.round((Date.now() - ts) / 60000); if (m < 1) return 'just now'; if (m < 60) return m + ' min ago'; const h = Math.round(m / 60); if (h < 24) return h + (h === 1 ? ' hour ago' : ' hours ago'); const d = Math.round(h / 24); return d + (d === 1 ? ' day ago' : ' days ago'); }
  EG.ago = ago;
  EG.recentHTML = (limit, skip) => {
    const list = S.recent.filter(r => !(skip || []).includes(r.r)).slice(0, limit || 4);
    if (!list.length) return '';
    return '<div class="recent" data-reveal><span class="recent-cap">' + IP('clock') + 'Continue where you left off</span>' + list.map(r => '<a class="chip" href="#' + esc(r.r) + '">' + esc(r.title) + IP('arrow') + '</a>').join('') + '</div>';
  };

  // ---------- routing ----------
  const main = $('#main');
  const pages = {}, prefixes = [];
  let cleanups = [], resizers = [];
  const current = { route: '', calc: null };
  EG.current = current;
  EG.page = (name, fn) => { pages[name] = fn; };
  EG.prefix = (pre, fn) => { prefixes.push({ pre, fn }); };
  EG.cleanup = (f) => cleanups.push(f);
  EG.onResize = (f) => resizers.push(f);
  EG.main = main;
  const REDIRECT = { welcome: 'home', start: 'assessment', calculators: 'simulators', videos: 'academy' };
  function go(hash) { if (location.hash === '#' + hash) route(); else location.hash = hash; }
  let pendingScroll = null, keepScroll = false, firstRouteDone = false;
  function goScroll(r, elId) { if (current.route === r) { const el = document.getElementById(elId); if (el) el.scrollIntoView({ block: 'start', behavior: FX.reduce() ? 'auto' : 'smooth' }); return; } pendingScroll = elId; go(r); }
  function teardown() { cleanups.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); cleanups = []; resizers = []; Object.keys(scopes).forEach(k => delete scopes[k]); }
  function route() {
    let raw = decodeURIComponent((location.hash || '').slice(1));
    let query = {};
    const qi = raw.indexOf('?');
    if (qi >= 0) { raw.slice(qi + 1).split('&').forEach(kv => { const p = kv.split('='); if (p[0]) query[p[0]] = p[1] || ''; }); raw = raw.slice(0, qi); }
    // Parameters ride in plain hash names (e.g. #tools-cat-accounting) so links work everywhere.
    const pm = raw.match(/^(tools|simulators|details)-(cat|t|tpl|area|focus)-([A-Za-z0-9_-]+)$/);
    if (pm) { raw = pm[1]; query[pm[2]] = pm[3]; }
    let r = raw;
    if (REDIRECT[r]) { r = REDIRECT[r]; try { history.replaceState(null, '', '#' + r); } catch (e) { /* ignore */ } }
    if (!r) r = 'home';
    closeDropdowns();
    const tab = tabFor(r);
    $$('[data-tab]').forEach(a => { if (a.dataset.tab === tab) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
    teardown();
    const prev = current.route;
    Object.keys(current).forEach(k => { delete current[k]; });
    current.route = r; current.query = query; current.prev = prev;
    let title = 'Expansion Guide';
    try {
      let fn = pages[r], arg;
      if (!fn) { const p = prefixes.find(x => r.indexOf(x.pre) === 0); if (p) { fn = p.fn; arg = r.slice(p.pre.length); } }
      title = fn ? fn(arg, query) : notFound();
    } catch (e) {
      console.error(e);
      main.innerHTML = '<div class="page narrow"><div class="empty glass"><h1>Something went wrong here</h1><p>Your saved answers are safe. Try another page, or reload.</p><a class="btn gold" href="#home">Go home</a></div></div>';
    }
    document.title = (title && title !== 'Expansion Guide' ? title + ' · ' : '') + 'Expansion Guide';
    main.classList.remove('pg-in'); void main.offsetWidth; main.classList.add('pg-in');
    if (pendingScroll) { const target = pendingScroll; pendingScroll = null; window.scrollTo(0, 0); setTimeout(() => { const el = document.getElementById(target); if (el) el.scrollIntoView({ block: 'start' }); }, 60); }
    else if (!keepScroll) window.scrollTo(0, 0);
    keepScroll = false;
    if (firstRouteDone) main.focus({ preventScroll: true });
    firstRouteDone = true;
    document.body.dataset.page = r.split('-')[0];
    FX.reveal(main); FX.animateArcs(main); EG.countUps(main); bindCarousels(main); bindCompare(main);
    if (!['home', 'assessment'].includes(r) && title && title !== 'Not found') { S.recent = [{ r: raw + (qi >= 0 ? '' : ''), title, ts: Date.now() }].concat(S.recent.filter(x => x.r !== raw)).slice(0, 8); save(); }
    requestAnimationFrame(moveIndicator);
    EG.emit('route', r);
  }
  function notFound() {
    main.innerHTML = '<div class="page narrow"><div class="empty glass"><h1>That page doesn’t exist</h1><p>The link may be out of date.</p><a class="btn gold" href="#home">Go home</a></div></div>';
    return 'Not found';
  }
  EG.rerender = () => { keepScroll = true; route(); };
  Object.assign(EG, { go, goScroll, route, tabFor });
  window.addEventListener('hashchange', route);
  window.addEventListener('resize', debounce(() => { moveIndicator(); resizers.forEach(f => { try { f(); } catch (e) { /* ignore */ } }); }, 140));
  window.addEventListener('scroll', () => { const t = $('#top'); if (t) t.classList.toggle('scrolled', window.scrollY > 8); }, { passive: true });

  // Where a hub topic, roadmap link or step points.
  const TOOLS_MAP = { documents: 'organization', bookkeeping: 'accounting', email: 'marketing' };
  function goTarget(g) {
    if (!g) return;
    const id = g.id;
    switch (g.type) {
      case 'calc': go('calc-' + id); break;
      case 'tool': go('tool-' + id); break;
      case 'widget': go('widget-' + id); break;
      case 'template': go('tools-tpl-' + id); break;
      case 'guide': go('guide-' + id); break;
      case 'lesson': go('lesson-' + id); break;
      case 'tools': go('tools-cat-' + (TOOLS_MAP[id] || id)); break;
      case 'page': go(id); break;
      default: break;
    }
  }
  function targetHref(g) {
    if (!g) return '#';
    const m = { calc: 'calc-', tool: 'tool-', widget: 'widget-', guide: 'guide-', lesson: 'lesson-' };
    if (m[g.type]) return '#' + m[g.type] + g.id;
    if (g.type === 'template') return '#tools-tpl-' + g.id;
    if (g.type === 'tools') return '#tools-cat-' + (TOOLS_MAP[g.id] || g.id);
    if (g.type === 'page') return '#' + g.id;
    return '#';
  }
  EG.goTarget = goTarget; EG.targetHref = targetHref; EG.TOOLS_MAP = TOOLS_MAP;
  // Recommendation steps from the advice engine.
  EG.stepLabel = (s) => {
    if (s.type === 'task') return s.title;
    if (s.type === 'lesson') { const l = lessonById(s.id); if (l) return (l.video ? 'Watch: ' : 'Read: ') + l.title; }
    return s.label;
  };
  EG.stepButton = (s, i, act) => {
    if (s.type === 'task') { const added = inPlan(s.title); return '<button class="btn sm ' + (added ? 'ghost' : 'line') + '" data-act="' + (act || 'step') + '" data-i="' + i + '"' + (added ? ' disabled' : '') + '>' + (added ? IP('check') + 'In my plan' : 'Add to plan') + '</button>'; }
    const l = s.type === 'lesson' ? lessonById(s.id) : null;
    const label = s.type === 'calc' ? 'Open' : s.type === 'lesson' ? (l && l.video ? 'Watch' : 'Read') : s.type === 'guide' ? 'Read' : s.type === 'start' ? 'Add' : 'Open';
    return '<button class="btn sm line" data-act="' + (act || 'step') + '" data-i="' + i + '">' + label + IP('arrow') + '</button>';
  };
  EG.runStep = (s, btn) => {
    if (!s) return;
    if (s.type === 'calc') go('calc-' + s.id);
    else if (s.type === 'guide') go('guide-' + s.id);
    else if (s.type === 'lesson') go('lesson-' + s.id);
    else if (s.type === 'start') EG.startEdit(s.focus);
    else if (s.type === 'sample') EG.samplePicker();
    else if (s.type === 'task') { addPlanItem(taskFrom(s, 'dashboard')); if (btn) { btn.innerHTML = IP('check') + 'In my plan'; btn.disabled = true; btn.classList.remove('line'); btn.classList.add('ghost'); } }
  };

  // ---------- business pickers ----------
  EG.samplePicker = () => {
    const rows = K.SAMPLES.map(s => '<button class="opt" data-act="sample-open" data-id="' + s.id + '">' + I({ retail: 'shop', food: 'cup', salon: 'scissors', service: 'wrench' }[s.type] || 'spark') + '<span><b>' + esc(s.name) + '</b><small>' + esc(K.TYPE_NAME[s.type]) + ' · ' + esc(s.blurb) + '</small></span></button>').join('');
    dialog('<h2>Explore a sample business</h2><p class="muted">Fictional businesses with realistic numbers. Samples stay separate from your own plan.</p><div class="opts one">' + rows + '</div><div class="row end"><button class="btn ghost" data-act="dlg-close">Cancel</button></div>');
  };
  EG.wsMenu = () => {
    const own = S.ws.own && hasProfile(S.ws.own.profile);
    let h = '<h2>Switch business</h2><div class="opts one">';
    if (own) h += '<button class="opt" data-act="ws-switch" data-k="own" aria-pressed="' + (S.active === 'own') + '">' + I('star') + '<span><b>' + esc(wsLabel('own')) + '</b><small>Your own numbers</small></span></button>';
    else h += '<button class="opt" data-act="start-own">' + I('target') + '<span><b>Build my growth plan</b><small>Take the Growth Assessment</small></span></button>';
    K.SAMPLES.forEach(s => { const k = 'sample:' + s.id; h += '<button class="opt" data-act="' + (S.ws[k] ? 'ws-switch' : 'sample-open') + '" data-k="' + k + '" data-id="' + s.id + '" aria-pressed="' + (S.active === k) + '">' + I('spark') + '<span><b>' + esc(s.name) + ' <em class="tag">Sample</em></b><small>' + esc(s.blurb) + '</small></span></button>'; });
    h += '</div><div class="row end">' + (isSample() ? '<button class="btn ghost" data-act="sample-reset">Reset this sample</button>' : '') + '<button class="btn ghost" data-act="dlg-close">Close</button></div>';
    dialog(h);
  };

  // ---------- events ----------
  const acts = {};
  EG.act = (name, f) => { acts[name] = f; };
  const inputHandlers = [], changeHandlers = [];
  EG.onInput = (f) => inputHandlers.push(f);
  EG.onChange = (f) => changeHandlers.push(f);
  document.addEventListener('click', (ev) => {
    const caretOrNav = ev.target.closest && ev.target.closest('.nav-item');
    if (!caretOrNav) closeDropdowns();
    const tip = ev.target.closest && ev.target.closest('.info');
    $$('.info[aria-expanded="true"]').forEach(x => { if (x !== tip) x.setAttribute('aria-expanded', 'false'); });
    const t = ev.target.closest && ev.target.closest('[data-act]');
    if (!t) return;
    const act = t.dataset.act;
    if (act === 'dlg-scrim') { if (ev.target === t) closeDialog(); return; }
    if (act === 'dlg-close') { closeDialog(); return; }
    if (act === 'dlg-close-go') { closeDialog(); return; }
    if (acts[act]) { acts[act](t, ev); }
  });
  EG.act('skip', (t, ev) => { ev.preventDefault(); main.focus(); main.scrollIntoView({ block: 'start' }); });
  EG.act('tip', (t) => { t.setAttribute('aria-expanded', t.getAttribute('aria-expanded') === 'true' ? 'false' : 'true'); });
  document.addEventListener('click', (ev) => { if (ev.target.closest && ev.target.closest('.dd-item')) { const nv = $('#nav'); nv.classList.add('suppress'); closeDropdowns(); } }, true);
  EG.act('dd', (t) => { const li = t.closest('.nav-item'); const open = !li.classList.contains('open'); closeDropdowns(li); li.classList.toggle('open', open); t.setAttribute('aria-expanded', String(open)); if (open) { const first = $('.dd-item', li); if (first) first.focus(); } });
  EG.act('menu', () => menuSheet());
  EG.act('search', () => openSearch());
  EG.act('go', (t) => go(t.dataset.to));
  EG.act('target', (t) => goTarget({ type: t.dataset.type, id: t.dataset.id }));
  EG.act('start-own', () => { closeDialog(); if (S.ws.own && hasProfile(S.ws.own.profile) && !S.assess) { S.active = 'own'; save(); EG.emit('ws'); go('dashboard'); return; } EG.startAssessment(null); });
  EG.act('sample-pick', () => EG.samplePicker());
  EG.act('sample-open', (t) => { closeDialog(); openSample(t.dataset.id); go('dashboard'); });
  EG.act('ws-menu', () => EG.wsMenu());
  EG.act('ws-switch', (t) => { closeDialog(); S.active = t.dataset.k; save(); EG.emit('ws'); EG.rerender(); });
  EG.act('sample-reset', () => { const id = S.active.slice(7); delete S.ws[S.active]; closeDialog(); openSample(id); EG.rerender(); toast('Sample reset'); });
  EG.act('tour-done', () => { S.toured = true; save(); });
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    const fld = t.closest && t.closest('.fld[data-fs]');
    if (fld && (t.matches('[data-fn]') || t.matches('[data-fr]'))) { onField(fld, t); return; }
    for (const h of inputHandlers) if (h(ev) === true) return;
  });
  document.addEventListener('change', (ev) => { for (const h of changeHandlers) if (h(ev) === true) return; });
  document.addEventListener('focusout', (ev) => {
    const t = ev.target;
    if (t.matches && t.matches('[data-fn]')) { const v = n(t.value); if (v !== null && (v >= 0 || t.closest('.fld'))) t.value = fmtInputVal(v); }
  });
  const submitHandlers = {};
  EG.onSubmit = (id, f) => { submitHandlers[id] = f; };
  document.addEventListener('submit', (ev) => { const f = ev.target; if (submitHandlers[f.id]) { ev.preventDefault(); submitHandlers[f.id](f, ev); } });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (dialogOpen()) { closeDialog(); return; }
      const openDd = $('.nav-item.open'); if (openDd) { closeDropdowns(); const b = $('.nav-caret', openDd); if (b) b.focus(); return; }
      if (EG.chatEsc && EG.chatEsc()) return;
    }
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test((ev.target.tagName || '')) || ev.target.isContentEditable;
    if (!typing && !dialogOpen() && (ev.key === '/' || ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k'))) { ev.preventDefault(); openSearch(); return; }
    if ((ev.metaKey || ev.ctrlKey) && ev.key.toLowerCase() === 'k' && !dialogOpen()) { ev.preventDefault(); openSearch(); return; }
    const tab = ev.target.closest && ev.target.closest('.seg [role=tab]');
    if (tab && (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft')) {
      ev.preventDefault();
      const tabs = $$('[role=tab]', tab.closest('.seg')); const i = tabs.indexOf(tab); const nx = tabs[(i + (ev.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
      nx.focus(); nx.click();
    }
    if (ev.key === 'Tab' && dialogOpen()) {
      const d = $('#dialog-root [role=dialog]'); const f = $$('button,a[href],input,textarea,select,[tabindex="0"]', d).filter(x => !x.disabled && x.offsetParent !== null);
      if (!f.length) return;
      if (ev.shiftKey && document.activeElement === f[0]) { ev.preventDefault(); f[f.length - 1].focus(); }
      else if (!ev.shiftKey && document.activeElement === f[f.length - 1]) { ev.preventDefault(); f[0].focus(); }
    }
    const dd = ev.target.closest && ev.target.closest('.dd');
    if (dd && (ev.key === 'ArrowDown' || ev.key === 'ArrowUp')) { ev.preventDefault(); const items = $$('.dd-item', dd); const i = items.indexOf(document.activeElement); const nx = items[(i + (ev.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]; if (nx) nx.focus(); }
  });

  // ---------- start ----------
  async function detectAI() {
    if (RT.site) {
      try { const res = await fetch('api/health', { cache: 'no-store' }); if (res.ok) { const d = await res.json(); if (d && d.ai) AI.mode = 'server'; } } catch (e) { /* static hosting: guide-search mode */ }
      try {
        const vr = await fetch('data/videos.json', { cache: 'no-store' });
        if (vr.ok) { const j = await vr.json(); if (j && typeof j === 'object') { const o = {}; Object.keys(j).forEach(k => { const v = j[k]; if (v === null) o[k] = null; else if (v && typeof v === 'object' && /^[A-Za-z0-9_-]{11}$/.test(v.id || '')) o[k] = { id: v.id, title: String(v.title || 'YouTube video'), creator: String(v.creator || ''), length: v.length || null }; }); VIDEO_FILE = o; if (Object.keys(o).length && /^lesson-|^academy$/.test(current.route)) EG.rerender(); } }
      } catch (e) { /* optional file */ }
    }
    if (RT.artifact) {
      try { const s = await window.claude.use('sample'); if (s) { AI.sample = s; AI.mode = 'sample'; try { const lim = await s.limits(); AI.tools = !!(lim && lim.tools); } catch (e) { AI.tools = false; } } } catch (e) { /* not available */ }
      try { downloadsCap = await window.claude.use('downloads'); } catch (e) { downloadsCap = null; }
    }
    EG.emit('ai');
  }
  EG.boot = () => {
    renderNav();
    storeNote();
    route();
    detectAI();
    const sp = $('#splash');
    if (sp) { const done = () => { sp.classList.add('out'); setTimeout(() => sp.remove(), 600); }; if (FX.reduce()) sp.remove(); else setTimeout(done, 900); }
  };
})();
