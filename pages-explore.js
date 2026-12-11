/* Expansion Guide — Explore Growth: the eight growth areas, interactive widgets, growth guides,
   and the tools directory with filters, comparison and templates. */
(() => {
  'use strict';
  const EG = window.EG;
  const { C, K, G, H, FX, $, $$, esc, money, pct, one, num, n, I, IP, S, clamp } = EG;
  const main = EG.main;
  const HUB_TOOLCATS = { hiring: ['scheduling', 'hr'], inventory: ['inventory', 'ecommerce'], marketing: ['marketing'], customers: ['crm', 'marketing'], space: ['projects', 'organization'], finance: ['accounting'], hr: ['hr', 'communication'], tech: ['automation', 'crm', 'communication'] };
  const typeIcon = { calc: 'sliders', tool: 'chart', widget: 'spark', template: 'download', guide: 'book', lesson: 'play', tools: 'grid' };
  const typeWord = { calc: 'Calculator', tool: 'Calculator', widget: 'Interactive', template: 'Template', guide: 'Guide', lesson: 'Lesson', tools: 'Software' };

  // ---------- hub ----------
  EG.page('explore', () => {
    main.innerHTML = '<div class="page wide"><header class="page-head center" data-reveal><p class="eyebrow">Explore growth</p><h1>Where do you want to grow?</h1><p class="muted">Choose an area. Each opens calculators, tools and lessons.</p></header>' +
      '<div class="hub-grid">' + H.HUB.map((h, i) => '<a class="hub-card glass" href="#grow-' + h.id + '" data-reveal style="--d:' + (i % 4) * 70 + 'ms"><div class="hub-art">' + art(h) + '</div><div class="hub-copy"><span class="hub-ic">' + I(h.icon) + '</span><h2>' + esc(h.title) + '</h2><p>' + esc(h.tagline) + '</p><ul class="hub-topics">' + h.topics.map(t => '<li>' + esc(t.t) + '</li>').join('') + '</ul><span class="hub-go">Explore ' + IP('arrow') + '</span></div></a>').join('') + '</div>' +
      '<div class="explore-more" data-reveal><a class="more-card glass" href="#tools">' + I('grid', 'lg') + '<span><b>Tools directory</b><small>Software for every stage, compared.</small></span>' + IP('arrow') + '</a><a class="more-card glass" href="#guides">' + I('book', 'lg') + '<span><b>Growth guides</b><small>Practical answers with worked examples.</small></span>' + IP('arrow') + '</a></div></div>';
    return 'Explore Growth';
  });
  EG.prefix('grow-', (id) => {
    const h = H.HUB.find(x => x.id === id);
    if (!h) { main.innerHTML = '<div class="page narrow"><div class="empty glass"><h1>Area not found</h1><a class="btn gold" href="#explore">All growth areas</a></div></div>'; return 'Not found'; }
    const lessons = h.lessons.map(EG.lessonById).filter(Boolean);
    const guides = h.guides.map(g => K.GUIDES.find(x => x.id === g)).filter(Boolean);
    const cats = HUB_TOOLCATS[id] || [];
    const tools = H.DIRECTORY.filter(t => t.cats.some(c => cats.includes(c))).slice(0, 6);
    const topic = (t, i) => {
      const inner = '<span class="tp-ic">' + I(t.go ? typeIcon[t.go.type] : 'info') + '</span><b>' + esc(t.t) + '</b><small>' + esc(t.d) + '</small>' + (t.go ? '<span class="tp-type">' + esc(typeWord[t.go.type]) + IP('arrow') + '</span>' : '');
      if (t.go && !t.more) return '<a class="topic glass" href="' + EG.targetHref(t.go) + '" data-reveal style="--d:' + i * 50 + 'ms">' + inner + '</a>';
      return '<div class="topic glass has-more" data-reveal style="--d:' + i * 50 + 'ms">' + inner + '<details class="more"><summary>Learn more</summary><p>' + esc(t.more || '') + '</p>' + (t.go ? '<a class="btn sm line" href="' + EG.targetHref(t.go) + '">Open ' + esc(typeWord[t.go.type].toLowerCase()) + IP('arrow') + '</a>' : '') + '</details></div>';
    };
    main.innerHTML = '<div class="page wide"><nav class="crumbs" aria-label="Breadcrumb"><a href="#explore">Explore Growth</a><span>/</span><span>' + esc(h.title) + '</span></nav>' +
      '<header class="area-hero" data-reveal><div class="area-copy"><span class="hub-ic">' + I(h.icon, 'lg') + '</span><h1>' + esc(h.title) + '</h1><p class="lede">' + esc(h.tagline) + '</p>' + (h.topics[0].go ? '<a class="btn gold" href="' + EG.targetHref(h.topics[0].go) + '">Start with ' + esc(h.topics[0].t.toLowerCase()) + IP('arrow') + '</a>' : '') + '</div><div class="area-art frame-curve' + (h.photo ? ' has-photo' : '') + '" data-parallax="0.04">' + art(h) + '</div></header>' +
      '<section class="sec-tight"><h2 class="h3">Tools and topics</h2><div class="topics">' + h.topics.map(topic).join('') + '</div></section>' +
      (lessons.length ? EG.carousel('Lessons', lessons.map(EG.lessonCard).join(''), {}) : '') +
      (guides.length ? '<section class="sec-tight" data-reveal><h2 class="h3">Guides</h2><div class="list">' + guides.map(g => '<a class="li glass" href="#guide-' + g.id + '"><span><b>' + esc(g.question) + '</b><small>' + esc(firstSentence(g.short)) + '</small></span>' + IP('arrow') + '</a>').join('') + '</div></section>' : '') +
      (tools.length ? '<section class="sec-tight" data-reveal><div class="row between"><h2 class="h3">Software to consider</h2><a class="link" href="#tools-cat-' + cats[0] + '">See all ' + IP('arrow') + '</a></div><div class="dir-mini">' + tools.map(t => '<a class="dir-chip glass" href="#tools-t-' + t.id + '">' + mono(t) + '<span><b>' + esc(t.name) + '</b><small>' + esc(t.purpose) + '</small></span></a>').join('') + '</div></section>' : '') + '</div>';
    return h.title;
  });
  // A licensed photograph can replace the illustration: set photo: 'images/hiring.jpg' (and photoAlt) in hub.js.
  const art = (h) => (h.photo ? '<img class="photo" src="' + esc(h.photo) + '" alt="' + esc(h.photoAlt || '') + '" loading="lazy">' : FX.scene(h.id));
  const firstSentence = (s) => { const m = String(s || '').match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : String(s || ''); };
  function mono(t) { const letters = t.name.replace(/[^A-Za-z0-9 ]/g, '').split(' ').filter(Boolean); const ab = (letters.length > 1 ? letters[0][0] + letters[1][0] : t.name.slice(0, 2)).toUpperCase(); return '<span class="mono" aria-hidden="true">' + esc(ab) + '</span>'; }
  EG.mono = mono;

  // ---------- widgets ----------
  EG.prefix('widget-', (id) => {
    if (id === 'timeline') return widgetTimeline();
    if (id === 'campaign') return widgetCampaign();
    if (id === 'readiness') return widgetReadiness();
    main.innerHTML = '<div class="page narrow"><div class="empty glass"><h1>Not found</h1><a class="btn gold" href="#explore">Explore growth</a></div></div>';
    return 'Not found';
  });
  function tlState() { return EG.tl || (EG.tl = { start: EG.plusDays(3), days: H.TIMELINE.map(x => x[1]) }); }
  function tlHTML() {
    const t = tlState();
    let d = new Date(t.start + 'T12:00:00'); if (isNaN(d)) d = new Date();
    let total = 0;
    const steps = H.TIMELINE.map((s, i) => { const from = new Date(d); d.setDate(d.getDate() + t.days[i]); total += t.days[i]; return { name: s[0], days: t.days[i], from, to: new Date(d) }; });
    const fmt = (x) => x.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    return '<div class="tl-sum"><div><small>Total</small><b>' + total + ' days</b></div><div><small>First solo shift</small><b>' + fmt(steps[steps.length - 1].to) + '</b></div></div><ol class="tl">' + steps.map((s, i) => '<li style="--d:' + i * 60 + 'ms"><span class="tl-dot">' + (i + 1) + '</span><div class="tl-body glass"><div class="row between"><b>' + esc(s.name) + '</b><span class="tl-dates">' + fmt(s.from) + ' – ' + fmt(s.to) + '</span></div><div class="tl-adj"><button class="icon-btn sm" data-act="tl-adj" data-i="' + i + '" data-d="-1" aria-label="One day less for ' + esc(s.name) + '">−</button><span>' + s.days + ' day' + (s.days === 1 ? '' : 's') + '</span><button class="icon-btn sm" data-act="tl-adj" data-i="' + i + '" data-d="1" aria-label="One day more for ' + esc(s.name) + '">+</button></div></div></li>').join('') + '</ol>';
  }
  function widgetTimeline() {
    const t = tlState();
    main.innerHTML = '<div class="page"><nav class="crumbs" aria-label="Breadcrumb"><a href="#grow-hiring">Hiring and Workforce</a><span>/</span><span>Hiring timeline</span></nav><header class="page-head" data-reveal><p class="eyebrow">Interactive</p><h1>Hiring timeline</h1><p class="muted">From job post to first solo shift. Adjust each step.</p></header>' +
      '<div class="glass panel"><label class="inline-field">Start date <input type="date" id="tl-start" value="' + esc(t.start) + '"></label><div id="tl-view">' + tlHTML() + '</div><div class="row"><button class="btn gold" data-act="tl-plan">' + IP('plus') + 'Add to Growth Plan</button><a class="btn line" href="#calc-hiring">Check affordability first</a><button class="btn ghost" data-act="tl-reset">Reset</button></div></div></div>';
    return 'Hiring timeline';
  }
  EG.act('tl-adj', (t) => { const s = tlState(); const i = Number(t.dataset.i); s.days[i] = clamp(s.days[i] + Number(t.dataset.d), 1, 60); $('#tl-view').innerHTML = tlHTML(); const b = $('[data-act="tl-adj"][data-i="' + i + '"][data-d="' + t.dataset.d + '"]'); if (b) b.focus(); });
  EG.act('tl-reset', () => { EG.tl = null; EG.rerender(); });
  EG.act('tl-plan', () => { const s = tlState(); const total = s.days.reduce((a, b) => a + b, 0); EG.addPlanItem({ kind: 'task', title: 'Hire: post the job and plan a ' + total + '-day timeline', nextAction: 'Write the role and post it by ' + EG.niceDate(EG.plusDays(Math.max(1, s.days[0] + s.days[1]))) + '.', due: EG.plusDays(s.days[0] + s.days[1]), source: 'widget' }); });
  EG.onChange((ev) => { if (ev.target.id === 'tl-start') { tlState().start = ev.target.value || EG.today(); $('#tl-view').innerHTML = tlHTML(); return true; } return false; });

  const GOALS = [['new', 'New customers', 'people'], ['repeat', 'Repeat visits', 'heart'], ['event', 'An event or launch', 'calendar']];
  const CHANNELS = [['social', 'Social posts', 'megaphone'], ['email', 'Email', 'chat'], ['flyers', 'Flyers', 'book'], ['local', 'Local ads', 'target'], ['referral', 'Referrals', 'people']];
  function cpState() { const p = EG.P(); const v = (p && p.values) || {}; const aov = n(v.sales) && n(v.custMonthly) ? Math.round(n(v.sales) / n(v.custMonthly)) : (n(v.custAov) || G.AOV[(p && p.type) || 'other'] || 60); return EG.cp || (EG.cp = { goal: 'new', channel: 'social', budget: Math.max(200, Math.round((n(v.sales) || 20000) * 0.01 / 50) * 50), weeks: 4, aov, margin: n(v.cm) || 50, offer: '' }); }
  function cpOut() {
    const s = cpState(); const per = s.aov * s.margin / 100; const be = per > 0 ? Math.ceil(s.budget / per) : null;
    const track = { social: 'A code word customers mention, or a link with a tag', email: 'A unique offer code in the email', flyers: 'A code printed on the flyer', local: 'Ask “How did you hear about us?” at checkout', referral: 'Referral cards with the referrer’s name' }[s.channel];
    return '<div class="cp-out"><div class="sim-heads"><div class="sh glass gold-edge"><small>Break-even customers</small><b>' + (be === null ? '—' : be) + '</b></div><div class="sh glass"><small>Per week</small><b>' + (be === null ? '—' : one(be / s.weeks)) + '</b></div><div class="sh glass"><small>Kept per customer</small><b>' + money(per) + '</b></div></div>' +
      '<div class="cp-brief glass"><p class="eyebrow">Campaign brief</p><ul class="tips"><li>' + IP('target') + '<span><b>Goal:</b> ' + esc(GOALS.find(g => g[0] === s.goal)[1]) + '</span></li><li>' + IP('megaphone') + '<span><b>Channel:</b> ' + esc(CHANNELS.find(c => c[0] === s.channel)[1]) + '</span></li><li>' + IP('coins') + '<span><b>Budget:</b> ' + money(s.budget) + ' over ' + s.weeks + ' weeks</span></li><li>' + IP('check') + '<span><b>Track it:</b> ' + esc(track) + '</span></li>' + (s.offer ? '<li>' + IP('spark') + '<span><b>Offer:</b> ' + esc(s.offer) + '</span></li>' : '') + '<li>' + IP('flag') + '<span><b>Success:</b> ' + (be === null ? 'every customer traced' : be + '+ traced customers by week ' + s.weeks) + '</span></li></ul></div></div>';
  }
  const CP_F = [{ k: 'budget', l: 'Budget', min: 50, max: 20000, step: 50, scale: 'sq', pre: '$', kind: 'money' }, { k: 'weeks', l: 'Length', min: 1, max: 12, step: 1, suf: 'weeks', kind: 'num' }, { k: 'aov', l: 'Average sale', min: 5, max: 2000, step: 1, pre: '$', kind: 'money' }, { k: 'margin', l: 'Contribution margin', min: 5, max: 95, step: 1, suf: '%', kind: 'pct' }];
  function widgetCampaign() {
    const s = cpState();
    main.innerHTML = '<div class="page wide"><nav class="crumbs" aria-label="Breadcrumb"><a href="#grow-marketing">Marketing and Advertising</a><span>/</span><span>Campaign builder</span></nav><header class="page-head" data-reveal><p class="eyebrow">Interactive</p><h1>Campaign builder</h1><p class="muted">Plan one tracked campaign in two minutes.</p></header>' +
      '<div class="calc"><section class="panel glass"><p class="label">Goal</p><div class="chips" role="group" aria-label="Goal">' + GOALS.map(g => '<button class="chip" data-act="cp-set" data-k="goal" data-v="' + g[0] + '" aria-pressed="' + (s.goal === g[0]) + '">' + IP(g[2]) + esc(g[1]) + '</button>').join('') + '</div>' +
      '<p class="label">Channel</p><div class="chips" role="group" aria-label="Channel">' + CHANNELS.map(c => '<button class="chip" data-act="cp-set" data-k="channel" data-v="' + c[0] + '" aria-pressed="' + (s.channel === c[0]) + '">' + IP(c[2]) + esc(c[1]) + '</button>').join('') + '</div>' +
      CP_F.map(f => EG.field('cp', f, s[f.k])).join('') + '<label class="inline-field block">Offer (optional)<input type="text" id="cp-offer" maxlength="80" value="' + esc(s.offer) + '" placeholder="e.g., Free add-on with first visit"></label></section>' +
      '<section class="panel glass result"><div id="cp-out">' + cpOut() + '</div><div class="r-actions"><button class="btn gold" data-act="cp-plan">' + IP('plus') + 'Add to Growth Plan</button><a class="btn line" href="#tools-tpl-campaign-tracker">Campaign tracker template</a><a class="btn ghost" href="#calc-marketing">Marketing calculator</a></div></section></div></div>';
    EG.scope('cp', { field: (k) => CP_F.find(f => f.k === k), change: (k, v) => { if (v === null) return; cpState()[k] = v; $('#cp-out').innerHTML = cpOut(); } });
    return 'Campaign builder';
  }
  EG.act('cp-set', (t) => { const s = cpState(); s[t.dataset.k] = t.dataset.v; $$('[data-act="cp-set"][data-k="' + t.dataset.k + '"]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); $('#cp-out').innerHTML = cpOut(); });
  EG.onInput((ev) => { if (ev.target.id === 'cp-offer') { cpState().offer = ev.target.value; $('#cp-out').innerHTML = cpOut(); return true; } return false; });
  EG.act('cp-plan', () => { const s = cpState(); const per = s.aov * s.margin / 100; const be = per > 0 ? Math.ceil(s.budget / per) : null; EG.addPlanItem({ kind: 'task', title: 'Run a ' + money(s.budget) + ' ' + CHANNELS.find(c => c[0] === s.channel)[1].toLowerCase() + ' campaign', nextAction: (be ? 'Break-even at ' + be + ' traced customers. ' : '') + 'Set up tracking before launch.', due: EG.plusDays(7), source: 'widget' }); });

  function widgetReadiness() {
    const p = EG.P();
    if (!EG.hasProfile(p)) { main.innerHTML = EG.emptyStart('Expansion readiness', 'Take the Growth Assessment to see your stage and what’s left before expanding.'); return 'Expansion readiness'; }
    const st = G.stage5(p), rd = G.readiness(p);
    const all = st.groups.reduce((a, g, gi) => a.concat(g.reqs.map(r => Object.assign({ stage: G.STAGES[gi + 1].name }, r))), []);
    const met = all.filter(r => r.ok).length;
    main.innerHTML = '<div class="page"><nav class="crumbs" aria-label="Breadcrumb"><a href="#grow-space">Physical Expansion</a><span>/</span><span>Expansion readiness</span></nav><header class="page-head row between" data-reveal><div><p class="eyebrow">Interactive</p><h1>Expansion readiness</h1><p class="muted">' + esc(st.index >= 0 ? 'You’re in ' + G.STAGES[st.index].name + '. ' + st.why : 'Add your core numbers.') + '</p></div><div class="gauge-wrap sm">' + FX.gauge(rd.score === null ? 0 : rd.score / 100, 150) + '<div class="gauge-n">' + (rd.score === null ? '<b>—</b>' : EG.cu(rd.score, 'num')) + '<small>Readiness</small></div></div></header>' +
      '<div class="glass panel"><div class="row between"><h2 class="h3">Checklist</h2><span class="muted">' + met + ' of ' + all.length + ' met</span></div><ul class="checklist">' + all.map((r, i) => '<li class="' + (r.ok ? 'ok' : 'no') + '" style="--d:' + i * 70 + 'ms"><span class="cl-box">' + IP('check') + '</span><span><b>' + esc(r.label) + '</b><small>' + esc(r.stage) + ' · now ' + esc(r.value) + (r.gap ? ' · ' + esc(r.gap) : '') + '</small></span></li>').join('') + '</ul></div>' +
      '<div class="glass panel"><h2 class="h3">Your five stages</h2>' + EG.stageBand(st, st.index < 0 ? 0 : Math.min(4, st.index + 1)) + '</div>' +
      '<div class="row"><a class="btn gold" href="#simulator">Simulate the expansion</a><a class="btn line" href="#calc-space">Space calculator</a><a class="btn ghost" href="#calc-runway">Cash runway</a></div></div>';
    return 'Expansion readiness';
  }

  // ---------- guides ----------
  let guideFilter = 'all';
  EG.page('guides', () => {
    const areas = K.AREAS.map(a => {
      const gs = K.GUIDES.filter(g => g.area === a.id && (guideFilter === 'all' || g.types.includes(guideFilter)));
      if (!gs.length) return '';
      return '<section class="area" data-reveal><h2 class="h3">' + esc(a.name) + '</h2><div class="list">' + gs.map(g => '<a class="li glass" href="#guide-' + g.id + '"><span><b>' + esc(g.question) + '</b><small>' + esc(firstSentence(g.short)) + '</small></span>' + (g.related.calc ? '<em class="tag gold">' + esc(C.DEFS[g.related.calc].title) + '</em>' : '') + IP('arrow') + '</a>').join('') + '</div></section>';
    }).join('');
    main.innerHTML = '<div class="page"><header class="page-head" data-reveal><p class="eyebrow">Explore growth</p><h1>Growth guides</h1><p class="muted">Short answers, worked examples, one action each.</p></header>' +
      '<div class="chips" role="group" aria-label="Filter by business type"><button class="chip" data-act="gfilter" data-v="all" aria-pressed="' + (guideFilter === 'all') + '">All businesses</button>' + K.TYPES.filter(t => t.id !== 'other').map(t => '<button class="chip" data-act="gfilter" data-v="' + t.id + '" aria-pressed="' + (guideFilter === t.id) + '">' + esc(t.name) + '</button>').join('') + '</div>' + (areas || '<div class="empty glass"><p>No guides match that filter.</p></div>') + '</div>';
    return 'Growth guides';
  });
  EG.act('gfilter', (t) => { guideFilter = t.dataset.v; EG.rerender(); });
  function relLinks(g) {
    const r = g.related || {}; let h = '';
    if (r.calc) h += '<a class="rel" href="#calc-' + r.calc + '">' + I('sliders') + '<span><b>' + esc(C.DEFS[r.calc].title) + ' calculator</b><small>' + esc(C.DEFS[r.calc].question) + '</small></span></a>';
    if (r.lesson) { const l = EG.lessonById(r.lesson); if (l) h += '<a class="rel" href="#lesson-' + l.id + '">' + I('play') + '<span><b>' + esc(l.title) + '</b><small>' + esc(EG.lessonMeta(l)) + '</small></span></a>'; }
    (r.templates || []).forEach(t => { const tp = K.TEMPLATES.find(x => x.id === t); if (tp) h += '<a class="rel" href="#tools-tpl-' + tp.id + '">' + I('download') + '<span><b>' + esc(tp.title) + '</b><small>Template · ' + tp.format.toUpperCase() + '</small></span></a>'; });
    (r.tools || []).forEach(t => { const cat = EG.TOOLS_MAP[t] || t; const tc = H.TOOL_CATS.find(x => x.id === cat); if (tc) h += '<a class="rel" href="#tools-cat-' + cat + '">' + I('grid') + '<span><b>Software: ' + esc(tc.name) + '</b><small>Compare options</small></span></a>'; });
    return h;
  }
  EG.prefix('guide-', (id) => {
    const g = K.GUIDES.find(x => x.id === id);
    if (!g) { main.innerHTML = '<div class="page narrow"><div class="empty glass"><h1>Guide not found</h1><a class="btn gold" href="#guides">All guides</a></div></div>'; return 'Not found'; }
    const area = K.AREAS.find(a => a.id === g.area);
    const added = EG.inPlan(g.action.title);
    main.innerHTML = '<div class="page"><nav class="crumbs" aria-label="Breadcrumb"><a href="#guides">Growth guides</a><span>/</span><span>' + esc(area ? area.name : '') + '</span></nav><div class="read"><article>' +
      '<header class="page-head" data-reveal><p class="eyebrow">Guide</p><h1>' + esc(g.question) + '</h1></header><p class="answer">' + esc(g.short) + '</p>' +
      '<details class="more" open><summary>Numbers to gather</summary><ul class="check">' + g.gather.map(x => '<li>' + IP('check') + esc(x) + '</li>').join('') + '</ul>' + (g.related.calc ? '<a class="btn sm line" href="#calc-' + g.related.calc + '">Run them in the ' + esc(C.DEFS[g.related.calc].title.toLowerCase()) + ' calculator' + IP('arrow') + '</a>' : '') + '</details>' +
      '<details class="more"><summary>Worked example</summary><p class="tag">' + esc(K.TYPE_NAME[g.example.type]) + ' · fictional numbers</p><p>' + esc(g.example.text) + '</p>' + (g.extra ? g.extra.map(x => '<p class="muted">' + esc(x) + '</p>').join('') : '') + '</details>' +
      '<details class="more"><summary>Common mistake</summary><p class="mistake">' + esc(g.mistake) + '</p></details>' +
      '<section class="action-card glass" data-reveal><p class="eyebrow">One action this week</p><h2 class="h3">' + esc(g.action.title) + '</h2><p class="muted">' + esc(g.action.nextAction) + '</p><button class="btn ' + (added ? 'ghost' : 'gold') + '" data-act="guide-action" data-id="' + g.id + '"' + (added ? ' disabled' : '') + '>' + (added ? IP('check') + 'In my plan' : IP('plus') + 'Add to Growth Plan') + '</button></section>' +
      '</article><aside class="side"><div class="glass panel"><h2 class="h4">Use this guide</h2>' + relLinks(g) + '</div><div class="glass panel"><h2 class="h4">Ask about it</h2><button class="btn line sm" data-act="chat-ask" data-q="How does &quot;' + esc(g.question) + '&quot; apply to my business?">' + IP('chat') + 'Ask your consultant</button></div></aside></div></div>';
    return g.question;
  });
  EG.act('guide-action', (t) => { const g = K.GUIDES.find(x => x.id === t.dataset.id); EG.addPlanItem(EG.taskFrom(g.action, 'guide')); t.innerHTML = IP('check') + 'In my plan'; t.disabled = true; t.classList.remove('gold'); t.classList.add('ghost'); });

  // ---------- tools directory ----------
  const SIZES = [['solo', 'Just me'], ['small', '2–10 people'], ['growing', '10+ people']];
  const BUDGETS = [['any', 'Any budget'], ['free', 'Free plan available'], ['paid', 'Paid plans']];
  const dir = { q: '', size: 'any', ind: 'any', budget: 'any', cat: 'all', compare: [] };
  EG.dirState = dir;
  function filtered() {
    const q = dir.q.toLowerCase();
    return H.DIRECTORY.filter(t => (dir.cat === 'all' || t.cats.includes(dir.cat)) && (dir.size === 'any' || t.sizes.includes(dir.size)) && (dir.ind === 'any' || t.inds.includes(dir.ind)) && (dir.budget === 'any' || (dir.budget === 'free' ? t.free === true : t.free === false || t.free === null)) && (!q || (t.name + ' ' + t.purpose + ' ' + t.needs.join(' ')).toLowerCase().includes(q)));
  }
  const freeLabel = (t) => (t.free === true ? 'Free plan available' : t.free === false ? 'Paid plans' : 'Check plans');
  function dirCard(t, i, why) {
    const on = dir.compare.includes(t.id);
    return '<article class="dir-card glass" id="tool-card-' + t.id + '" data-reveal style="--d:' + (i % 6) * 40 + 'ms"><header>' + mono(t) + '<div><h3>' + esc(t.name) + '</h3><small>' + esc(t.cats.map(c => (H.TOOL_CATS.find(x => x.id === c) || {}).name).join(' · ')) + '</small></div></header><p>' + esc(why || t.purpose) + '</p><div class="tags"><span class="tag">' + esc(freeLabel(t)) + '</span>' + t.sizes.map(s => '<span class="tag">' + esc((SIZES.find(x => x[0] === s) || [s, s])[1]) + '</span>').join('') + '</div>' +
      '<div class="dir-actions"><label class="cmp-check"><input type="checkbox" data-cmp="' + t.id + '"' + (on ? ' checked' : '') + '> Compare</label><button class="btn sm ghost" data-act="dir-more" data-id="' + t.id + '">Details</button><a class="btn sm line" href="' + esc(t.url) + '" target="_blank" rel="noopener">Official site' + IP('ext') + '<span class="sr">(opens in a new tab)</span></a></div></article>';
  }
  function dirDetail(t) {
    return '<div class="dir-detail">' + '<div class="row">' + mono(t) + '<p class="lede">' + esc(t.purpose) + '</p></div><div class="two"><div><h3 class="h4">Pros</h3><ul class="check">' + t.pros.map(x => '<li>' + IP('check') + esc(x) + '</li>').join('') + '</ul></div><div><h3 class="h4">Cons</h3><ul class="cons">' + t.cons.map(x => '<li>' + IP('close') + esc(x) + '</li>').join('') + '</ul></div></div>' +
      '<h3 class="h4">Pricing</h3><p>' + (t.price ? esc(t.price) + ' <span class="muted small">Checked on the official site; prices change.</span>' : esc(freeLabel(t)) + '. See current plans on the official site.') + '</p><h3 class="h4">Get set up</h3><ol class="steps-n">' + t.setup.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol><a class="btn gold" href="' + esc(t.url) + '" target="_blank" rel="noopener">Visit ' + esc(t.name) + IP('ext') + '<span class="sr">(opens in a new tab)</span></a></div>';
  }
  function trayHTML() {
    if (!dir.compare.length) return '';
    return '<div class="tray glass" role="region" aria-label="Comparison tray"><span>' + dir.compare.map(id => { const t = H.DIRECTORY.find(x => x.id === id); return '<em class="tag">' + esc(t.name) + '<button class="x" data-act="dir-uncmp" data-id="' + id + '" aria-label="Remove ' + esc(t.name) + ' from comparison">' + IP('close') + '</button></em>'; }).join('') + '</span><button class="btn gold sm" data-act="dir-compare"' + (dir.compare.length < 2 ? ' disabled' : '') + '>Compare ' + dir.compare.length + '</button></div>';
  }
  function compareHTML() {
    const ts = dir.compare.map(id => H.DIRECTORY.find(x => x.id === id));
    const row = (label, f) => '<tr><th scope="row">' + esc(label) + '</th>' + ts.map(t => '<td>' + f(t) + '</td>').join('') + '</tr>';
    return '<div class="scroll"><table class="ctable cmp-table"><thead><tr><th></th>' + ts.map(t => '<th scope="col">' + mono(t) + esc(t.name) + '</th>').join('') + '</tr></thead><tbody>' +
      row('Purpose', t => esc(t.purpose)) + row('Pros', t => '<ul>' + t.pros.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>') + row('Cons', t => '<ul>' + t.cons.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>') +
      row('Pricing', t => t.price ? esc(t.price) : esc(freeLabel(t)) + '; see official site') + row('Setup', t => '<ol>' + t.setup.map(x => '<li>' + esc(x) + '</li>').join('') + '</ol>') + row('Best for', t => esc(t.sizes.map(s => (SIZES.find(x => x[0] === s) || [s, s])[1]).join(', '))) + row('', t => '<a class="btn sm line" href="' + esc(t.url) + '" target="_blank" rel="noopener">Official site' + IP('ext') + '</a>') + '</tbody></table></div><p class="muted small">Prices change often. Only prices we checked are shown; everything else links to the official site.</p>';
  }
  function renderDir() {
    const list = filtered();
    $('#dir-list').innerHTML = list.length ? list.map((t, i) => dirCard(t, i)).join('') : '<div class="empty glass"><p>No tools match. Try fewer filters.</p><button class="btn line" data-act="dir-clear">Clear filters</button></div>';
    $('#dir-count').textContent = list.length + ' of ' + H.DIRECTORY.length + ' tools';
    $('#tray-root').innerHTML = trayHTML();
    FX.reveal($('#dir-list'));
  }
  EG.page('tools', (arg, q) => {
    if (q && q.cat && H.TOOL_CATS.some(c => c.id === q.cat)) dir.cat = q.cat;
    const p = EG.P();
    const recs = EG.hasProfile(p) ? H.recommendTools(p) : [];
    const sel = (key, label, opts) => '<label class="sel">' + esc(label) + '<select data-dir="' + key + '">' + opts.map(o => '<option value="' + o[0] + '"' + (dir[key] === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select></label>';
    main.innerHTML = '<div class="page wide"><header class="page-head" data-reveal><p class="eyebrow">Explore growth</p><h1>Tools directory</h1><p class="muted">Software for every stage. Filter, compare, then visit the official site.</p></header>' +
      (recs.length ? '<section class="recs glass" data-reveal><div class="row between"><h2 class="h3">' + IP('star') + 'Recommended for your business</h2><span class="muted small">Based on your industry, size and goals</span></div><div class="rec-tools">' + recs.map(r => { const t = H.DIRECTORY.find(x => x.id === r.id); return t ? '<button class="dir-chip glass" data-act="dir-more" data-id="' + t.id + '">' + mono(t) + '<span><b>' + esc(t.name) + '</b><small>' + esc(r.why) + '</small></span></button>' : ''; }).join('') + '</div></section>' : '') +
      '<div class="dir-filters glass"><label class="search-in">' + IP('search') + '<span class="sr">Search tools</span><input type="search" id="dir-q" placeholder="Search tools" value="' + esc(dir.q) + '"></label>' +
      sel('size', 'Team size', [['any', 'Any size']].concat(SIZES)) + sel('ind', 'Industry', [['any', 'Any industry']].concat(K.TYPES.filter(t => t.id !== 'other').map(t => [t.id, t.name]))) + sel('budget', 'Budget', BUDGETS) + '</div>' +
      '<div class="chips" role="group" aria-label="Filter by need"><button class="chip" data-act="dir-cat" data-v="all" aria-pressed="' + (dir.cat === 'all') + '">All needs</button>' + H.TOOL_CATS.map(c => '<button class="chip" data-act="dir-cat" data-v="' + c.id + '" aria-pressed="' + (dir.cat === c.id) + '">' + esc(c.name) + '</button>').join('') + '</div>' +
      '<p class="muted small" id="dir-count" aria-live="polite"></p><div class="dir-grid" id="dir-list"></div><div id="tray-root"></div>' +
      '<section class="sec-tight" id="templates" data-reveal><header class="sec-head"><p class="eyebrow">Free downloads</p><h2>Templates</h2><p class="muted">Spreadsheets with formulas. Open in Excel, Google Sheets or Numbers.</p></header><div class="tpls">' +
      K.TEMPLATES.map(t => { const body = t.build(); const preview = body.split('\n').slice(0, 6).join('\n'); return '<article class="tpl glass" id="tpl-' + t.id + '"><header>' + I(t.format === 'csv' ? 'grid' : 'check', 'lg') + '<div><h3>' + esc(t.title) + '</h3><small>' + t.format.toUpperCase() + ' · ' + esc(t.desc) + '</small></div></header><details class="more"><summary>Preview</summary><pre aria-label="Preview of ' + esc(t.title) + '">' + esc(preview) + '\n…</pre></details><div class="row"><button class="btn sm gold" data-act="tpl-dl" data-id="' + t.id + '">' + IP('download') + 'Download .' + t.format + '</button><button class="btn sm line" data-act="tpl-copy" data-id="' + t.id + '">' + IP('copy') + 'Copy</button></div></article>'; }).join('') + '</div></section></div>';
    renderDir();
    if (q && q.t) setTimeout(() => { const t = H.DIRECTORY.find(x => x.id === q.t); if (t) { const card = $('#tool-card-' + t.id); if (card) card.scrollIntoView({ block: 'center' }); openDir(t); } }, 60);
    if (q && q.tpl) setTimeout(() => { const el = $('#tpl-' + q.tpl); if (el) { el.scrollIntoView({ block: 'center' }); el.classList.add('flash'); } }, 60);
    return 'Tools directory';
  });
  function openDir(t) { EG.drawer(t.name, dirDetail(t)); }
  EG.act('dir-more', (t) => { const tool = H.DIRECTORY.find(x => x.id === t.dataset.id); if (tool) openDir(tool); });
  EG.act('dir-cat', (t) => { dir.cat = t.dataset.v; $$('[data-act="dir-cat"]').forEach(b => b.setAttribute('aria-pressed', String(b === t))); renderDir(); });
  EG.act('dir-clear', () => { dir.q = ''; dir.size = dir.ind = dir.budget = 'any'; dir.cat = 'all'; EG.rerender(); });
  EG.act('dir-uncmp', (t) => { dir.compare = dir.compare.filter(x => x !== t.dataset.id); const cb = $('[data-cmp="' + t.dataset.id + '"]'); if (cb) cb.checked = false; $('#tray-root').innerHTML = trayHTML(); });
  EG.act('dir-compare', () => { if (dir.compare.length < 2) return; EG.drawer('Compare tools', compareHTML()); });
  EG.onInput((ev) => { if (ev.target.id === 'dir-q') { dir.q = ev.target.value; renderDir(); return true; } return false; });
  EG.onChange((ev) => {
    const t = ev.target;
    if (t.dataset && t.dataset.dir) { dir[t.dataset.dir] = t.value; renderDir(); return true; }
    if (t.dataset && t.dataset.cmp) { const id = t.dataset.cmp; if (t.checked) { if (dir.compare.length >= 3) { t.checked = false; EG.toast('Compare up to three tools'); return true; } dir.compare.push(id); } else dir.compare = dir.compare.filter(x => x !== id); $('#tray-root').innerHTML = trayHTML(); return true; }
    return false;
  });
  function csvToTabs(line) { const out = []; let cur = '', q = false; for (let i = 0; i < line.length; i++) { const ch = line[i]; if (q) { if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; } else if (ch === '"') q = true; else if (ch === ',') { out.push(cur); cur = ''; } else cur += ch; } out.push(cur); return out.join('\t'); }
  EG.act('tpl-dl', (t) => { const tp = K.TEMPLATES.find(x => x.id === t.dataset.id); EG.download(tp.filename, tp.build(), tp.format === 'csv' ? 'text/csv;charset=utf-8' : 'text/plain;charset=utf-8'); });
  EG.act('tpl-copy', (t) => { const tp = K.TEMPLATES.find(x => x.id === t.dataset.id); const body = tp.format === 'csv' ? tp.build().split('\n').map(csvToTabs).join('\n') : tp.build(); EG.copyText(body, tp.title.toLowerCase()); });
})();
