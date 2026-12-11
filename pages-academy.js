/* Expansion Guide — Premium Academy: carousels, lesson pages with chapters, exercises and resources,
   and the site owner's video manager. */
(() => {
  'use strict';
  const EG = window.EG;
  const { C, K, G, H, FX, $, $$, esc, money, pct, one, num, n, I, IP, S, clamp } = EG;
  const main = EG.main;
  const TOPIC_NAME = {}; K.AREAS.forEach(a => { TOPIC_NAME[a.id] = a.name; });
  const seed = (id) => { let h = 0; for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) % 997; return h + 1; };
  const DEC_LESSONS = { hire: ['afford-first-employee', 'onboarding-first-week', 'first-process'], inventory: ['busy-month-inventory', 'slow-stock', 'contribution-margin'], customers: ['marketing-test', 'repeat-customers', 'campaign-payoff'], space: ['extend-hours-or-lease', 'break-even', 'cash-flow'], unsure: ['contribution-margin', 'cash-flow', 'revenue-without-expenses'] };
  const GOAL_LESSONS = { automate: 'automate-operations', profit: 'revenue-without-expenses', customers: 'repeat-customers', hire: 'afford-first-employee', inventory: 'busy-month-inventory', space: 'extend-hours-or-lease' };
  const isDone = (id) => S.progress[id] === 'done';
  function lessonCard(l, opts) {
    const o = opts || {};
    const done = isDone(l.id);
    const w = S.watch[l.id];
    const prog = !done && w ? clamp(w.pct || 0.1, 0.08, 0.95) : 0;
    return '<a class="lesson-card" role="listitem" href="#lesson-' + l.id + '"><div class="lc-cover">' + FX.cover(l.topic, seed(l.id)) + (o.num ? '<span class="lc-num">' + o.num + '</span>' : '') +
      '<span class="lc-play" aria-hidden="true">' + IP(l.video ? 'tri' : 'book') + '</span>' + (done ? '<span class="lc-done">' + IP('check') + 'Completed</span>' : '') + (prog ? '<span class="lc-prog" aria-label="In progress"><i style="width:' + (prog * 100).toFixed(0) + '%"></i></span>' : '') +
      '<span class="lc-fmt">' + (l.video ? 'Video · ' + esc(l.video.creator) : 'Written lesson') + '</span></div><div class="lc-body"><b>' + esc(l.title) + '</b><small>' + esc(EG.lessonMeta(l)) + '</small></div></a>';
  }
  EG.lessonCard = lessonCard;
  function recommended() {
    const p = EG.P(); if (!EG.hasProfile(p)) return [];
    const ids = (DEC_LESSONS[p.decision] || []).slice();
    (Array.isArray(p.values.goals) ? p.values.goals : []).forEach(g => { if (GOAL_LESSONS[g] && !ids.includes(GOAL_LESSONS[g])) ids.push(GOAL_LESSONS[g]); });
    return ids.map(EG.lessonById).filter(Boolean);
  }
  const af = { topic: 'all', format: 'all' };
  EG.page('academy', () => {
    const all = K.LESSONS.map(l => EG.lessonById(l.id));
    const rec = recommended();
    const featured = (rec.find(l => !isDone(l.id)) || H.FEATURED.map(EG.lessonById).find(l => l && !isDone(l.id)) || all[0]);
    const cont = Object.keys(S.watch).filter(id => !isDone(id)).sort((a, b) => (S.watch[b].t || 0) - (S.watch[a].t || 0)).map(EG.lessonById).filter(Boolean);
    const w = EG.W();
    const saved = w ? w.plan.items.filter(x => x.kind === 'lesson' && x.lesson).map(x => EG.lessonById(x.lesson)).filter(Boolean) : [];
    const doneCount = all.filter(l => isDone(l.id)).length;
    const list = all.filter(l => (af.topic === 'all' || l.topic === af.topic) && (af.format === 'all' || (af.format === 'video' ? !!l.video : !l.video)));
    main.innerHTML = '<div class="page wide academy">' +
      '<section class="feat" data-reveal><div class="feat-art">' + FX.cover(featured.topic, seed(featured.id)) + '<a class="feat-play" href="#lesson-' + featured.id + '" aria-label="Start ' + esc(featured.title) + '">' + IP(featured.video ? 'tri' : 'book') + '</a></div><div class="feat-copy"><p class="eyebrow">' + (rec.includes(featured) ? 'Recommended for you' : 'Featured lesson') + '</p><h1>' + esc(featured.title) + '</h1><p class="muted">' + esc(featured.takeaways[0]) + '</p><p class="small muted">' + esc(EG.lessonMeta(featured)) + (featured.video ? ' · ' + esc(featured.video.creator) : '') + '</p><div class="row"><a class="btn gold" href="#lesson-' + featured.id + '">' + IP(featured.video ? 'play' : 'book') + (featured.video ? 'Watch now' : 'Start reading') + '</a><span class="acad-prog">' + FX.ring(doneCount / all.length, 46, 5) + '<span><b>' + doneCount + ' of ' + all.length + '</b><small>completed</small></span></span></div></div></section>' +
      (cont.length ? EG.carousel('Continue watching', cont.map(l => lessonCard(l)).join('')) : '') +
      (rec.length ? EG.carousel('Recommended for you', rec.map(l => lessonCard(l)).join(''), { sub: 'Based on your assessment' }) : '') +
      EG.carousel('The essential seven', H.FEATURED.map(EG.lessonById).filter(Boolean).map((l, i) => lessonCard(l, { num: i + 1 })).join(''), { sub: 'The questions every owner asks before growing' }) +
      (saved.length ? EG.carousel('Saved', saved.map(l => lessonCard(l)).join('')) : '') +
      H.ROWS.map(r => EG.carousel(r.t, r.ids.map(EG.lessonById).filter(Boolean).map(l => lessonCard(l)).join(''))).join('') +
      '<section class="sec-tight" id="all-lessons" data-reveal><div class="row between"><h2>All lessons</h2><span class="muted small">' + list.length + ' shown</span></div><div class="chips" role="group" aria-label="Filter by topic"><button class="chip" data-act="af" data-k="topic" data-v="all" aria-pressed="' + (af.topic === 'all') + '">All topics</button>' + K.AREAS.filter(a => K.LESSONS.some(l => l.topic === a.id)).map(a => '<button class="chip" data-act="af" data-k="topic" data-v="' + a.id + '" aria-pressed="' + (af.topic === a.id) + '">' + esc(a.name) + '</button>').join('') + '</div><div class="chips" role="group" aria-label="Filter by format">' + [['all', 'All formats'], ['video', 'Video'], ['written', 'Written']].map(o => '<button class="chip" data-act="af" data-k="format" data-v="' + o[0] + '" aria-pressed="' + (af.format === o[0]) + '">' + o[1] + '</button>').join('') + '</div>' +
      (list.length ? '<div class="lesson-grid" role="list">' + list.map(l => lessonCard(l)).join('') + '</div>' : '<div class="empty glass"><p>No lessons match.</p><button class="btn line" data-act="af-reset">Clear filters</button></div>') + '</section>' +
      '<p class="muted small">Videos come from credited YouTube creators; cover art is ours, not a video frame. Lessons without a fitting video are complete written walkthroughs. Site owner? <a href="#manage-videos">Add or replace videos</a>.</p></div>';
    return 'Academy';
  });
  EG.act('af', (t) => { af[t.dataset.k] = t.dataset.v; EG.rerender(); setTimeout(() => { const el = $('#all-lessons'); if (el) el.scrollIntoView({ block: 'start' }); }, 20); });
  EG.act('af-reset', () => { af.topic = 'all'; af.format = 'all'; EG.rerender(); });

  // ---------- lesson ----------
  const fmtT = (s) => Math.floor(s / 60) + ':' + EG.pad(s % 60);
  EG.prefix('lesson-', (id) => {
    const l = EG.lessonById(id);
    if (!l) { main.innerHTML = '<div class="page narrow"><div class="empty glass"><h1>Lesson not found</h1><a class="btn gold" href="#academy">The Academy</a></div></div>'; return 'Not found'; }
    const RT = EG.RT;
    let player = '';
    if (l.video) {
      if (RT.canEmbed) player = '<div class="player" id="player"><div class="poster">' + FX.cover(l.topic, seed(l.id)) + '<button class="big-play" data-act="video-play" aria-label="Play “' + esc(l.video.title) + '” by ' + esc(l.video.creator) + '">' + IP('tri') + '</button><p class="poster-cap"><b>' + esc(l.video.title) + '</b><br><small>by ' + esc(l.video.creator) + ' on YouTube · captions on where available</small></p></div></div>';
      else player = '<div class="player linkout"><div class="poster">' + FX.cover(l.topic, seed(l.id)) + '<a class="big-play" href="' + esc(EG.watchUrl(l.video.id)) + '" target="_blank" rel="noopener" aria-label="Watch “' + esc(l.video.title) + '” on YouTube (opens in a new tab)">' + IP('tri') + '</a><p class="poster-cap"><b>' + esc(l.video.title) + '</b><br><small>by ' + esc(l.video.creator) + ' · opens on YouTube from this preview</small></p></div></div>';
    }
    const chapters = l.video && H.CHAPTERS[l.id] && !(S.videos[l.id] !== undefined || (EG.videoFile()[l.id] !== undefined)) ? H.CHAPTERS[l.id] : null;
    const ex = H.EXERCISES[l.id];
    const res = (H.RESOURCES[l.id] || []).map(t => K.TEMPLATES.find(x => x.id === t)).filter(Boolean);
    const nx = l.next || {};
    const added = EG.W() && EG.W().plan.items.some(x => x.kind === 'lesson' && x.lesson === l.id);
    const row = H.ROWS.find(r => r.ids.includes(l.id));
    const upNext = row ? row.ids.map(EG.lessonById).filter(x => x && x.id !== l.id && !isDone(x.id))[0] : null;
    const done = isDone(l.id);
    const nxLabel = nx.type === 'calc' ? 'Open the calculator' : nx.type === 'template' ? 'Open the template' : nx.type === 'tool' ? 'Open the calculator' : 'Add to Growth Plan';
    S.watch[l.id] = Object.assign({ pct: 0 }, S.watch[l.id] || {}, { t: Date.now() }); EG.save();
    main.innerHTML = '<div class="page wide"><nav class="crumbs" aria-label="Breadcrumb"><a href="#academy">Academy</a><span>/</span><span>' + esc(TOPIC_NAME[l.topic] || '') + '</span></nav><div class="lesson">' +
      '<article class="lesson-main" id="lesson-main"><header class="page-head" data-reveal><p class="eyebrow">' + esc(TOPIC_NAME[l.topic] || 'Lesson') + '</p><h1>' + esc(l.title) + '</h1><p class="muted" id="lesson-meta">' + esc(EG.lessonMeta(l)) + '</p></header>' + player +
      (l.video ? '<p class="credit">Video: “' + esc(l.video.title) + '” by ' + esc(l.video.creator) + ', on YouTube. <a href="' + esc(EG.watchUrl(l.video.id)) + '" target="_blank" rel="noopener">Open on YouTube' + IP('ext') + '</a></p>' : '<p><span class="tag gold">Written lesson</span></p>') +
      (chapters ? '<section class="chapters glass" data-reveal><h2 class="h4">Chapters <small class="muted">from the creator</small></h2><ol>' + chapters.map(c => '<li><button class="chap" data-act="chap" data-t="' + c[0] + '"><span>' + fmtT(c[0]) + '</span>' + esc(c[1]) + '</button></li>').join('') + '</ol></section>' : '') +
      '<section class="sect" data-reveal><h2 class="h3">Key takeaways</h2><ul class="takeaways">' + l.takeaways.map((t, i) => '<li style="--d:' + i * 90 + 'ms">' + IP('check') + '<span>' + esc(t) + '</span></li>').join('') + '</ul></section>' +
      '<section class="sect walk" data-reveal><h2 class="h3">' + (l.video ? 'Written walkthrough' : 'The lesson') + '</h2>' + l.body.slice(0, 2).map(p => '<p>' + esc(p) + '</p>').join('') + (l.body.length > 2 ? '<details class="more"><summary>Read the full walkthrough</summary>' + l.body.slice(2).map(p => '<p>' + esc(p) + '</p>').join('') + '</details>' : '') + (l.video ? '<p class="muted small">Our notes on the same decision, not a transcript.</p>' : '') + '</section>' +
      (ex ? '<section class="exercise glass" data-reveal id="exercise"><p class="eyebrow">' + IP('target') + 'Try it</p><h2 class="h3">' + esc(ex.q) + '</h2><div class="ex-opts" role="group" aria-label="Answers">' + ex.c.map((c, i) => '<button class="ex-opt" data-act="ex" data-i="' + i + '">' + esc(c) + '</button>').join('') + '</div><p class="ex-fb" id="ex-fb" aria-live="polite"></p></section>' : '') +
      '<section class="action-card glass" data-reveal><p class="eyebrow">Next action</p><h2 class="h3">' + esc(nx.label || 'Put it to work') + '</h2><button class="btn gold" data-act="lesson-next" data-id="' + l.id + '">' + esc(nxLabel) + IP('arrow') + '</button></section></article>' +
      '<aside class="lesson-side"><div class="glass panel done-card' + (done ? ' is-done' : '') + '" id="done-card">' + FX.ring(done ? 1 : (S.watch[l.id].pct || 0), 76, 7) + '<div><b id="done-t">' + (done ? 'Completed' : 'In progress') + '</b><button class="btn sm ' + (done ? 'ghost' : 'line') + '" data-act="lesson-done" data-id="' + l.id + '">' + (done ? 'Mark as not done' : IP('check') + 'Mark complete') + '</button></div></div>' +
      '<div class="glass panel"><button class="btn sm ' + (added ? 'ghost' : 'line') + ' block" data-act="lesson-save" data-id="' + l.id + '"' + (added ? ' disabled' : '') + '>' + (added ? IP('check') + 'Saved to My Plan' : IP('plus') + 'Save lesson to My Plan') + '</button><button class="btn sm ghost block" data-act="chat-ask" data-q="How does the lesson &quot;' + esc(l.title) + '&quot; apply to my numbers?">' + IP('chat') + 'Ask your consultant</button></div>' +
      (res.length ? '<div class="glass panel"><h2 class="h4">Resources</h2>' + res.map(t => '<button class="rel" data-act="tpl-dl" data-id="' + t.id + '">' + I('download') + '<span><b>' + esc(t.title) + '</b><small>' + t.format.toUpperCase() + ' download</small></span></button>').join('') + '</div>' : '') +
      (upNext ? '<div class="glass panel"><h2 class="h4">Up next</h2>' + lessonCard(upNext) + '</div>' : '') + '</aside></div></div>';
    const onScroll = EG.debounce(() => {
      const art = $('#lesson-main'); if (!art) return;
      const r = art.getBoundingClientRect(); const fr = clamp((window.innerHeight - r.top) / (r.height || 1), 0, 1);
      const wst = S.watch[l.id]; if (wst && fr > (wst.pct || 0)) { wst.pct = Number(fr.toFixed(2)); EG.save(); if (!isDone(l.id)) { const arc = $('#done-card .ring-arc'); if (arc) { const c = Number(arc.getAttribute('stroke-dasharray')); arc.style.strokeDashoffset = (c * (1 - fr)).toFixed(1); } } }
    }, 150);
    window.addEventListener('scroll', onScroll, { passive: true });
    EG.cleanup(() => window.removeEventListener('scroll', onScroll));
    return l.title;
  });
  EG.act('video-play', () => { const l = EG.lessonById(EG.current.route.slice(7)); if (l && l.video) EG.playVideo($('#player'), l); });
  EG.act('chap', (t) => {
    const s = Number(t.dataset.t); const l = EG.lessonById(EG.current.route.slice(7)); if (!l || !l.video) return;
    if (EG.RT.canEmbed) { if (!EG.seek(s)) { EG.playVideo($('#player'), l, s); } $('#player').scrollIntoView({ block: 'center', behavior: FX.reduce() ? 'auto' : 'smooth' }); }
    else window.open(EG.watchUrl(l.video.id, s), '_blank', 'noopener');
  });
  EG.act('ex', (t) => {
    const l = EG.current.route.slice(7); const ex = H.EXERCISES[l]; if (!ex) return;
    const i = Number(t.dataset.i); const right = i === ex.a;
    $$('.ex-opt').forEach((b, k) => { b.disabled = true; b.classList.toggle('right', k === ex.a); b.classList.toggle('wrong', k === i && !right); });
    const fb = $('#ex-fb'); fb.className = 'ex-fb ' + (right ? 'good' : 'risk'); fb.innerHTML = (right ? IP('check') + '<b>Correct.</b> ' : IP('close') + '<b>Not quite.</b> ') + esc(ex.e) + ' <button class="link-btn" data-act="ex-retry">Try again</button>';
  });
  EG.act('ex-retry', () => { $$('.ex-opt').forEach(b => { b.disabled = false; b.classList.remove('right', 'wrong'); }); const fb = $('#ex-fb'); fb.className = 'ex-fb'; fb.textContent = ''; });
  EG.act('lesson-next', (t) => {
    const l = EG.lessonById(t.dataset.id); const nx = l.next; if (!nx) return;
    if (nx.type === 'calc') EG.applyPreset(nx.id, nx.preset || {}, l.id);
    else if (nx.type === 'template') EG.go('tools-tpl-' + nx.id);
    else if (nx.type === 'tool') EG.go('tool-' + nx.id);
    else if (nx.type === 'task') EG.addPlanItem(EG.taskFrom(nx, 'lesson'));
  });
  EG.act('lesson-save', (t) => { const l = EG.lessonById(t.dataset.id); EG.addPlanItem({ kind: 'lesson', title: l.title, lesson: l.id, nextAction: l.next ? l.next.label : 'Watch or read it, then try the next action.', due: EG.plusDays(7), source: 'lesson' }); t.innerHTML = IP('check') + 'Saved to My Plan'; t.disabled = true; t.classList.remove('line'); t.classList.add('ghost'); });
  EG.act('lesson-done', (t) => {
    const id = t.dataset.id; const nowDone = !isDone(id);
    S.progress[id] = nowDone ? 'done' : null; EG.save();
    const w2 = EG.W(); if (w2) w2.plan.items.forEach(x => { if (x.kind === 'lesson' && x.lesson === id) x.done = nowDone; });
    const card = $('#done-card'); card.classList.toggle('is-done', nowDone);
    if (nowDone && !FX.reduce()) { card.classList.add('celebrate'); setTimeout(() => card.classList.remove('celebrate'), 1000); }
    const arc = $('#done-card .ring-arc'); if (arc) { const c = Number(arc.getAttribute('stroke-dasharray')); arc.style.strokeDashoffset = nowDone ? '0' : (c * (1 - ((S.watch[id] || {}).pct || 0))).toFixed(1); }
    $('#done-t').textContent = nowDone ? 'Completed' : 'In progress';
    t.className = 'btn sm ' + (nowDone ? 'ghost' : 'line'); t.innerHTML = nowDone ? 'Mark as not done' : IP('check') + 'Mark complete';
    if (nowDone) EG.toast('Lesson complete');
  });

  // ---------- manage videos (site owner) ----------
  EG.page('manage-videos', () => {
    const RT = EG.RT;
    const rows = K.LESSONS.map(b => {
      const l = EG.lessonById(b.id); const v = l.video;
      return '<article class="mv glass" data-mv="' + b.id + '"><header><h2 class="h4">' + esc(b.title) + '</h2><p class="small muted">' + (v ? 'Now: “' + esc(v.title) + '” by ' + esc(v.creator) + ' (' + esc(v.id) + ')' : 'Now: written lesson (no video)') + (S.videos[b.id] !== undefined ? ' · changed in this browser' : '') + '</p></header>' +
        '<div class="mv-grid"><label>YouTube link or video ID<input type="text" data-mvf="url" value="' + esc(v ? EG.watchUrl(v.id) : '') + '" placeholder="https://www.youtube.com/watch?v=…"></label><label>Length (optional, e.g. 4:58)<input type="text" data-mvf="length" value="' + esc(v && v.length ? v.length : '') + '"></label><label>Video title<input type="text" data-mvf="title" value="' + esc(v ? v.title : '') + '"></label><label>Creator to credit<input type="text" data-mvf="creator" value="' + esc(v ? v.creator : '') + '"></label></div>' +
        '<div class="row"><button class="btn sm gold" data-act="mv-save" data-id="' + b.id + '">Save</button>' + (RT.canEmbed ? '<button class="btn sm line" data-act="mv-test" data-id="' + b.id + '">Test playback</button>' : '') + '<button class="btn sm ghost" data-act="mv-remove" data-id="' + b.id + '">Make it a written lesson</button>' + (S.videos[b.id] !== undefined ? '<button class="btn sm ghost" data-act="mv-revert" data-id="' + b.id + '">Undo my change</button>' : '') + '</div><div class="player" id="mvp-' + b.id + '" hidden></div></article>';
    }).join('');
    main.innerHTML = '<div class="page"><nav class="crumbs" aria-label="Breadcrumb"><a href="#academy">Academy</a><span>/</span><span>Manage videos</span></nav><header class="page-head row between"><div><p class="eyebrow">For the site owner</p><h1>Add or replace videos</h1><p class="muted">Paste a YouTube link, credit the creator, test playback. Only use videos whose creators allow embedding. Changes preview in this browser; to publish them, export <code>videos.json</code> and replace <code>public/data/videos.json</code> on your server.</p></div><button class="btn line" data-act="mv-export">' + IP('download') + 'Export videos.json</button></header>' + rows + '</div>';
    return 'Manage videos';
  });
  function mvRead(id) { const box = $('[data-mv="' + id + '"]'); const g = (k) => ($('[data-mvf="' + k + '"]', box) || {}).value || ''; return { url: g('url'), title: g('title').trim(), creator: g('creator').trim(), length: g('length').trim() }; }
  function videosJson() { const out = {}; K.LESSONS.forEach(b => { const l = EG.lessonById(b.id); out[b.id] = l.video ? { id: l.video.id, title: l.video.title, creator: l.video.creator, length: l.video.length || null } : null; }); return JSON.stringify(out, null, 2) + '\n'; }
  EG.act('mv-save', (t) => { const id = t.dataset.id; const v = mvRead(id); const vid = EG.ytId(v.url); if (!vid) { EG.toast('Paste a YouTube link or 11-character video ID'); return; } if (!v.creator) { EG.toast('Add the creator’s name to credit them'); return; } S.videos[id] = { id: vid, title: v.title || 'YouTube video', creator: v.creator, length: /^\d{1,2}:\d{2}(:\d{2})?$/.test(v.length) ? v.length : null }; delete S.videoLen[id]; EG.save(); EG.rerender(); EG.toast('Saved in this browser'); });
  EG.act('mv-test', (t) => { const id = t.dataset.id; const v = mvRead(id); const vid = EG.ytId(v.url); const box = $('#mvp-' + id); if (!vid) { EG.toast('Paste a YouTube link first'); return; } box.hidden = false; EG.playVideo(box, { id, video: { id: vid, title: v.title, creator: v.creator, length: 'x' } }); });
  EG.act('mv-remove', (t) => { S.videos[t.dataset.id] = null; EG.save(); EG.rerender(); EG.toast('Now a written lesson in this browser'); });
  EG.act('mv-revert', (t) => { delete S.videos[t.dataset.id]; EG.save(); EG.rerender(); });
  EG.act('mv-export', () => EG.download('videos.json', videosJson(), 'application/json'));
})();
