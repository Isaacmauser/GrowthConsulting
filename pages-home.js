/* Expansion Guide — Home, platform tour, Growth Assessment, results and decision details. */
(() => {
  'use strict';
  const EG = window.EG;
  const { C, K, G, H, FX, $, $$, esc, money, pct, one, num, n, I, IP, S, clamp } = EG;
  const main = EG.main;

  // ---------- Home ----------
  const SAMPLE_FOR_HERO = 'brightline';
  function heroChips() {
    const sd = EG.sampleDef(SAMPLE_FOR_HERO);
    const p = { type: sd.type, decision: sd.decision, values: sd.values, estimates: {} };
    const rd = G.readiness(p), st = G.stage5(p);
    const stage = G.STAGES[st.index];
    return '<div class="float-chip c1 glass" data-parallax="-0.04"><small>Readiness</small><b>' + (rd.score === null ? '—' : rd.score) + '<em>/100</em></b></div>' +
      '<div class="float-chip c2 glass" data-parallax="0.03"><small>Growth stage</small><b>' + esc(stage ? stage.name : '—') + '</b></div>' +
      '<p class="float-cap">Sample business: ' + esc(sd.name) + '</p>';
  }
  const PATHS = [
    { icon: 'target', t: 'Assess', h: 'Know where you stand', d: 'Thirteen quick questions reveal your stage, strengths and gaps.', to: 'assessment', cta: 'Start the assessment' },
    { icon: 'trend', t: 'Simulate', h: 'Test before you spend', d: 'Compare conservative, moderate and aggressive plans side by side.', to: 'simulator', cta: 'Open the simulator' },
    { icon: 'compass', t: 'Explore', h: 'Choose where to grow', d: 'Eight growth areas, each with calculators and tools.', to: 'explore', cta: 'Explore growth areas' },
    { icon: 'play', t: 'Learn', h: 'Master the numbers', d: 'Short lessons on hiring, inventory, cash and marketing.', to: 'academy', cta: 'Visit the Academy' }
  ];
  function demoState() { return EG.homeDemo || (EG.homeDemo = { cost: 3500, margin: 50, projected: 9000 }); }
  function demoCalc() { const d = demoState(); return C.hiring({ wage: d.cost / (40 * C.WPM), hours: 40, burden: 0, margin: d.margin, projected: d.projected }); }
  function demoVisual(r) {
    const d = demoState();
    if (!r.ok) return '';
    const max = Math.max(r.salesNeeded || 0, d.projected, r.monthlyCost) * 1.05;
    const sentence = r.extraProfit >= 0 ? 'At your current margins, this hire could generate an additional ' + money(r.extraProfit) + ' in monthly profit if you reach your sales projection.' : 'At your current margins, this hire would cost ' + money(-r.extraProfit) + ' a month more than it brings in at your sales projection.';
    return '<div class="afford">' +
      '<div class="afford-stats"><div><small>Employee cost</small>' + EG.cu(r.monthlyCost, 'money', 'd-cost') + '</div><div><small>Profit margin</small>' + EG.cu(r.margin, 'pct0', 'd-m') + '</div><div><small>Required revenue</small>' + EG.cu(r.salesNeeded || 0, 'money', 'd-req') + '</div><div><small>Projected revenue</small>' + EG.cu(d.projected, 'money', 'd-proj') + '</div><div class="hl ' + (r.extraProfit >= 0 ? 'up' : 'down') + '"><small>Monthly profit</small>' + EG.cu(r.extraProfit, 'signed', 'd-p') + '</div></div>' +
      EG.hbars([{ l: 'Employee cost', v: r.monthlyCost, c: 'slate' }, { l: 'Required revenue', v: r.salesNeeded || 0, c: 'ant' }, { l: 'Projected revenue', v: d.projected, c: 'gold' }], { max, mark: r.salesNeeded, label: 'Employee cost, required revenue and projected revenue compared' }) +
      '<p class="afford-say">' + esc(sentence) + '</p></div>';
  }
  EG.page('home', () => {
    const returning = EG.W() && EG.hasProfile(EG.P());
    const d = demoState();
    const r = demoCalc();
    const hub = H.HUB.map((h, i) => '<a class="hub-pill" href="#grow-' + h.id + '" data-reveal style="--d:' + (i * 40) + 'ms">' + I(h.icon) + '<span>' + esc(h.title) + '</span></a>').join('');
    const samples = K.SAMPLES.map((s, i) => { const p = { type: s.type, decision: s.decision, values: s.values, estimates: {} }; const st = G.stage5(p); const rd = G.readiness(p); return '<button class="sample-card glass" data-act="sample-open" data-id="' + s.id + '" data-reveal style="--d:' + i * 60 + 'ms"><span class="sc-top">' + I({ retail: 'shop', food: 'cup', salon: 'scissors', service: 'wrench' }[s.type]) + '<em>' + esc(K.TYPE_NAME[s.type]) + '</em></span><b>' + esc(s.name) + '</b><span class="sc-stats"><span><small>Monthly sales</small>' + money(s.values.sales) + '</span><span><small>Readiness</small>' + (rd.score === null ? '—' : rd.score) + '</span><span><small>Stage</small>' + esc(st.index >= 0 ? G.STAGES[st.index].name : '—') + '</span></span><span class="sc-go">Open sample ' + IP('arrow') + '</span></button>'; }).join('');
    main.innerHTML = '<div class="home">' +
      '<section class="hero" id="hero"><div class="hero-bg" aria-hidden="true"><div class="marble"></div><div class="vignette"></div></div>' +
      '<div class="hero-in"><div class="hero-copy">' +
      (returning ? '<a class="welcome-back glass" href="#dashboard">' + IP('spark') + '<span>Welcome back, <b>' + esc(EG.P().name || 'friend') + '</b></span><em>Open dashboard ' + IP('arrow') + '</em></a>' : '<p class="eyebrow">Growth intelligence for small business</p>') +
      '<h1 class="display">Your Business.<br><span class="gold-text">Its Next Chapter.</span></h1>' +
      '<p class="lede">Discover where to invest, when to expand, and how to grow profitably.</p>' +
      '<div class="cta"><button class="btn gold lg" data-act="start-own">Build My Growth Plan ' + IP('arrow') + '</button><button class="btn line lg" data-act="tour"><span class="play-dot">' + IP('play') + '</span>Explore the Platform</button></div>' +
      '<p class="assure">' + IP('lock') + 'No account needed · Saved on this device only</p>' + EG.recentHTML(3) +
      '</div><div class="hero-vis" data-parallax="0.06"><div class="vis-frame"><div class="hero3d" id="h3" role="img" aria-label="Ascending gold bars with a rising growth curve"></div></div>' + heroChips() + '</div></div>' +
      '<button class="scroll-cue" data-act="home-scroll" aria-label="Scroll to the next section"><span></span></button></section>' +
      FX.curve() +
      '<section class="sec" id="paths"><div class="sec-head" data-reveal><p class="eyebrow">The platform</p><h2>Four ways to grow smarter</h2></div><div class="paths">' +
      PATHS.map((p, i) => '<a class="path-card glass" href="#' + p.to + '" data-reveal style="--d:' + i * 70 + 'ms"><span class="path-ic">' + I(p.icon, 'lg') + '</span><span class="path-t">' + esc(p.t) + '</span><b>' + esc(p.h) + '</b><span class="path-d">' + esc(p.d) + '</span><span class="path-go">' + esc(p.cta) + IP('arrow') + '</span></a>').join('') + '</div></section>' +
      '<section class="sec demo-sec"><div class="demo glass" data-reveal><div class="demo-copy"><p class="eyebrow">Try it now</p><h2>Can you afford your next hire?</h2><p class="muted">Drag the sliders. Every number updates instantly.</p><div id="demo-fields">' +
      EG.field('demo', DEMO_F[0], d.cost) + EG.field('demo', DEMO_F[1], d.margin) + EG.field('demo', DEMO_F[2], d.projected) +
      '</div></div><div class="demo-out"><div id="demo-vis">' + demoVisual(r) + '</div><div class="row"><button class="btn gold" data-act="demo-adjust">Adjust Numbers</button><button class="btn line" data-act="demo-how" aria-expanded="false" aria-controls="demo-how">View Calculation</button><button class="btn ghost" data-act="demo-plan">' + IP('plus') + 'Add to Growth Plan</button></div><div id="demo-how" class="how-box" hidden></div></div></div></section>' +
      '<section class="sec"><div class="sec-head" data-reveal><p class="eyebrow">Explore growth</p><h2>Where do you want to grow?</h2></div><div class="hub-pills">' + hub + '</div></section>' +
      FX.curve(true) +
      '<section class="sec"><div class="sec-head" data-reveal><p class="eyebrow">See it in action</p><h2>Explore a sample business</h2><p class="muted">Fictional businesses with realistic numbers.</p></div><div class="samples">' + samples + '</div></section>' +
      '<section class="closing" id="closing"><div class="closing-bg" aria-hidden="true"></div><div class="closing-in" data-reveal><h2>Ready for your next chapter?</h2><p>Five minutes. One clear plan.</p><button class="btn gold lg" data-act="start-own">Build My Growth Plan ' + IP('arrow') + '</button></div></section>' +
      '</div>';
    FX.hero3d($('#h3'));
    FX.ribbons($('.hero-bg'), 'hero');
    FX.ribbons($('.closing-bg'), 'band');
    EG.scope('demo', { field: (k) => DEMO_F.find(f => f.k === k), change: (k, v) => { if (v === null) return; demoState()[k] = v; EG.swap($('#demo-vis'), demoVisual(demoCalc())); const how = $('#demo-how'); if (how && !how.hidden) how.innerHTML = demoHow(); } });
    return 'Home';
  });
  const DEMO_F = [
    { k: 'cost', l: 'Monthly cost of the hire', min: 500, max: 12000, step: 50, pre: '$', kind: 'money' },
    { k: 'margin', l: 'Profit margin on each sale', min: 5, max: 95, step: 1, suf: '%', kind: 'pct', info: 'The share of each sales dollar left after product and other per-sale costs (contribution margin).' },
    { k: 'projected', l: 'Extra monthly sales you expect', min: 0, max: 40000, step: 100, pre: '$', kind: 'money' }
  ];
  function demoHow() {
    const r = demoCalc(); const d = demoState();
    return '<ol class="how-steps"><li><span>Required revenue</span><code>' + money(r.monthlyCost) + ' ÷ ' + pct(d.margin, 0) + '</code><b>' + money(r.salesNeeded || 0) + '</b></li><li><span>Profit from projected sales</span><code>' + money(d.projected) + ' × ' + pct(d.margin, 0) + '</code><b>' + money(d.projected * d.margin / 100) + '</b></li><li><span>Minus the hire’s cost</span><code>' + money(d.projected * d.margin / 100) + ' − ' + money(r.monthlyCost) + '</code><b>' + EG.signed(r.extraProfit) + '</b></li></ol>';
  }
  EG.act('demo-how', (t) => { const box = $('#demo-how'); const open = box.hidden; box.hidden = !open; t.setAttribute('aria-expanded', String(open)); if (open) box.innerHTML = demoHow(); });
  EG.act('demo-adjust', () => {
    const d = demoState(); const w = EG.ensureActive();
    const prev = w.calcs.hiring ? EG.clone(w.calcs.hiring) : null;
    const nums = { wage: Math.round(d.cost / (40 * C.WPM) * 4) / 4, hours: 40, burden: 0, margin: d.margin, projected: d.projected };
    w.calcs.hiring = { current: { hours: 0 }, overrides: nums, active: 'proposed', fromDemo: true, backup: prev && (Object.keys(prev.current || {}).length || Object.keys(prev.overrides || {}).length) ? prev : null };
    EG.save(); EG.go('calc-hiring');
  });
  EG.act('demo-plan', () => { const r = demoCalc(); const d = demoState(); EG.addPlanItem({ kind: 'task', title: 'Check a hire costing ' + money(r.monthlyCost) + ' a month', nextAction: 'Confirm you can reach ' + money(d.projected) + ' in extra monthly sales; you need at least ' + money(r.salesNeeded) + '.', due: EG.plusDays(7), source: 'calc' }); });
  EG.act('home-scroll', () => { const el = $('#paths'); if (el) el.scrollIntoView({ behavior: FX.reduce() ? 'auto' : 'smooth' }); });

  // ---------- platform tour ----------
  const TOUR = [
    { scene: 'finance', t: 'Answer thirteen quick questions', d: 'One at a time, with sliders and instant visuals.', to: 'assessment' },
    { scene: 'space', t: 'See your growth stage', d: 'A readiness score and the exact criteria behind it.', to: 'dashboard' },
    { scene: 'tech', t: 'Simulate before you spend', d: 'Three scenarios. Profit, cash and payback side by side.', to: 'simulator' },
    { scene: 'marketing', t: 'Explore eight growth areas', d: 'Hiring to automation — each with its own tools.', to: 'explore' },
    { scene: 'hr', t: 'Act on a 90-day roadmap', d: 'Milestones with costs, targets and progress tracking.', to: 'roadmap' }
  ];
  function tourHTML(i) {
    const s = TOUR[i];
    return '<div class="tour-slide" data-i="' + i + '"><div class="tour-art">' + FX.scene(s.scene) + '</div><p class="eyebrow">Step ' + (i + 1) + ' of ' + TOUR.length + '</p><h2 id="tour-h">' + esc(s.t) + '</h2><p class="muted">' + esc(s.d) + '</p></div>';
  }
  function openTour() {
    let i = 0;
    EG.dialog('<button class="icon-btn tour-x" data-act="dlg-close" aria-label="Close the tour">' + IP('close') + '</button><div class="tour-view" id="tour-view" aria-live="polite">' + tourHTML(0) + '</div><div class="tour-dots" role="tablist" aria-label="Tour steps">' + TOUR.map((s, k) => '<button role="tab" aria-selected="' + (k === 0) + '" aria-label="Step ' + (k + 1) + ': ' + esc(s.t) + '" data-tour="' + k + '"></button>').join('') + '</div><div class="row between tour-nav"><button class="btn ghost" id="tour-prev" disabled>Back</button><span class="row"><button class="btn line" id="tour-open">Show me</button><button class="btn gold" id="tour-next">Next ' + IP('arrow') + '</button></span></div>', (d) => {
      const view = $('#tour-view', d);
      const set = (k, dir) => {
        i = clamp(k, 0, TOUR.length - 1);
        view.innerHTML = tourHTML(i); const sl = $('.tour-slide', view); if (sl && !FX.reduce()) sl.classList.add(dir < 0 ? 'from-left' : 'from-right');
        $$('[data-tour]', d).forEach((b, k2) => b.setAttribute('aria-selected', String(k2 === i)));
        $('#tour-prev', d).disabled = i === 0;
        const nx = $('#tour-next', d);
        nx.innerHTML = i === TOUR.length - 1 ? 'Build My Growth Plan' : 'Next ' + IP('arrow');
      };
      $('#tour-prev', d).addEventListener('click', () => set(i - 1, -1));
      $('#tour-next', d).addEventListener('click', () => { if (i === TOUR.length - 1) { S.toured = true; EG.save(); EG.closeDialog(); EG.startAssessment(null); } else set(i + 1, 1); });
      $('#tour-open', d).addEventListener('click', () => { const to = TOUR[i].to; S.toured = true; EG.save(); EG.closeDialog(); if (to === 'dashboard' && !(EG.W() && EG.hasProfile(EG.P()))) { EG.openSample('harbor'); } EG.go(to); });
      $$('[data-tour]', d).forEach(b => b.addEventListener('click', () => set(Number(b.dataset.tour), Number(b.dataset.tour) < i ? -1 : 1)));
      d.addEventListener('keydown', (e) => { if (e.target.matches('input,textarea')) return; if (e.key === 'ArrowRight') set(i + 1, 1); if (e.key === 'ArrowLeft') set(i - 1, -1); });
      let sx = null;
      view.addEventListener('pointerdown', (e) => { sx = e.clientX; });
      view.addEventListener('pointerup', (e) => { if (sx === null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 40) set(i + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); });
    }, { cls: 'dlg tour glass', label: 'Platform tour', focus: '#tour-next' });
  }
  EG.act('tour', openTour);

  // ---------- Growth Assessment (one question at a time) ----------
  function initAssess(editKey, fresh) {
    const key = editKey || 'own';
    if (!fresh && S.assess && S.assess.key === key) return;
    const w = S.ws[key];
    const prior = w && EG.hasProfile(w.profile) ? w.profile : null;
    const a = prior ? H.answersFromProfile(prior) : {};
    const est = {};
    if (prior) Object.keys(prior.estimates || {}).forEach(k => { if (prior.estimates[k]) est[k] = true; });
    S.assess = { i: 0, a, est, key, touched: {} };
    EG.save();
  }
  EG.startAssessment = (editKey, fresh) => { initAssess(editKey, fresh); EG.go('assessment'); };
  // Open the right place to add or change one number.
  EG.startEdit = (focus) => {
    const qs = H.ASSESS.map(q => q.id);
    const target = focus === 'fixed' ? 'profit' : focus;
    if (target && qs.includes(target)) { initAssess(S.active || null, true); const i = H.questionsFor(S.assess.a).findIndex(q => q.id === target); if (i >= 0) S.assess.i = i; EG.save(); EG.go('assessment'); return; }
    if (focus) { EG.go('details-focus-' + focus); return; }
    EG.startAssessment(S.active || null, true);
  };
  EG.act('start-edit', (t) => EG.startEdit(t.dataset.focus || null));
  const qTitle = (q, a) => (typeof q.title === 'function' ? q.title(a) : q.title);
  function qRange(q, a) { return q.range ? q.range(a) : [0, 100]; }
  function fieldOf(q, a) { const r = qRange(q, a); return { k: q.id, min: r[0], max: r[1], step: q.step || 1, scale: q.scale || 'lin', kind: q.kind === 'money' ? 'money' : q.kind === 'pct' ? 'pct' : 'num' }; }
  function fmtQ(q, v) { if (q.kind === 'money') return (v < 0 ? '−' : '') + money(Math.abs(v)); if (q.kind === 'pct') return pct(v, 0); return num(v); }
  function graphHTML(q, v, a) {
    const sales = n(a.sales) || 0, cm = n(a.cm), profit = n(a.profit);
    const g = q.graph;
    if (g === 'year') {
      const f = fieldOf(q, a); const h = Math.max(4, EG.fillOf(f, EG.toPos(f, v)));
      return '<div class="g-year" aria-hidden="true">' + Array.from({ length: 12 }, (_, i) => '<i style="--h:' + h.toFixed(1) + '%;--d:' + i * 25 + 'ms"></i>').join('') + '</div><p class="g-cap">≈ <b>' + EG.compact(v * 12) + '</b> a year</p>';
    }
    if (g === 'margin') {
      if (!sales) return '';
      const pm = v / sales * 100;
      return '<div class="g-row">' + FX.ring(clamp(pm / 30, 0, 1), 84, 8, 'g-ring') + '<p class="g-cap">' + (pm < 0 ? 'Running at a <b>' + pct(-pm) + ' loss</b>' : '<b>' + pct(pm) + '</b> profit margin') + '<br><small>' + (pm >= 15 ? 'Strong' : pm >= 10 ? 'Healthy' : pm >= 0 ? 'Thin — room to improve' : 'Close the gap first') + '</small></p></div>';
    }
    if (g === 'split') return '<div class="g-split" aria-hidden="true"><i class="keep" style="--w:' + v + '%"><span>$' + Math.round(v) + '</span></i><i class="cost" style="--w:' + (100 - v) + '%"><span>$' + Math.round(100 - v) + '</span></i></div><div class="g-legend"><span><i class="k"></i>You keep</span><span><i class="c"></i>Per-sale costs</span></div>';
    if (g === 'people') { const k = Math.round(v); const show = Math.min(k, 24); return '<div class="g-people" aria-hidden="true">' + Array.from({ length: show }, (_, i) => '<svg viewBox="0 0 20 24" style="--d:' + i * 20 + 'ms"><circle cx="10" cy="6" r="4.2"/><path d="M2.5 22c.6-6 3.6-9 7.5-9s6.9 3 7.5 9z"/></svg>').join('') + (k > show ? '<b>+' + (k - show) + '</b>' : '') + '</div><p class="g-cap">' + (sales && k ? '<b>' + money(sales / k) + '</b> in sales per person' : '&nbsp;') + '</p>'; }
    if (g === 'dots') { const perDay = v / 30; const dots = Math.min(60, Math.round(perDay)); return '<div class="g-dots" aria-hidden="true">' + Array.from({ length: dots }, (_, i) => '<i style="--d:' + i * 8 + 'ms"></i>').join('') + '</div><p class="g-cap">≈ <b>' + one(perDay) + '</b> a day' + (sales && v ? ' · <b>' + money(sales / v) + '</b> average sale' : '') + '</p>'; }
    if (g === 'invdays') { const cogs = sales * (1 - (cm || 45) / 100); const days = cogs > 0 ? v / (cogs / 30) : 0; const x = clamp(days / 120 * 100, 0, 100); return '<div class="g-track" aria-hidden="true"><i class="band" style="left:25%;width:25%"></i><i class="mk" style="left:' + x.toFixed(1) + '%"></i></div><div class="g-scale"><span>0</span><span>30</span><span>60</span><span>90</span><span>120 days</span></div><p class="g-cap">≈ <b>' + Math.round(days) + ' days</b> of stock' + (days > 75 ? ' · cash may be tied up' : days > 0 && days < 20 ? ' · watch for stockouts' : '') + '</p>'; }
    if (g === 'share') { const sh = sales ? v / sales * 100 : 0; return '<div class="g-track" aria-hidden="true"><i class="fill" style="width:' + clamp(sh * 10, 0, 100).toFixed(1) + '%"></i></div><div class="g-scale"><span>0%</span><span>5%</span><span>10% of revenue</span></div><p class="g-cap"><b>' + pct(sh) + '</b> of your monthly revenue</p>'; }
    if (g === 'runway') { const fixed = sales && cm !== null && profit !== null ? Math.max(0, sales * cm / 100 - profit) : null; const mo = fixed ? v / fixed : null; const k = mo === null ? 0 : Math.min(12, mo); return '<div class="g-months" aria-hidden="true">' + Array.from({ length: 12 }, (_, i) => '<i class="' + (i < Math.floor(k) ? 'on' : i < k ? 'part' : '') + '"></i>').join('') + '</div><p class="g-cap">' + (mo === null ? 'Covers your fixed costs for a while' : 'Covers ≈ <b>' + one(mo) + ' months</b> of fixed costs') + '</p>'; }
    if (g === 'budget') { const cash = n(a.cash) || 0; const sh = cash ? v / cash * 100 : 0; return '<div class="g-track" aria-hidden="true"><i class="fill" style="width:' + clamp(sh, 0, 100).toFixed(1) + '%"></i></div><div class="g-scale"><span>$0</span><span>Your cash: ' + money(cash) + '</span></div><p class="g-cap"><b>' + pct(sh, 0) + '</b> of the cash you could use' + (sh > 100 ? ' — more than you have on hand' : '') + '</p>'; }
    if (g === 'fill') { const k = v / 10; return '<div class="g-blocks" aria-hidden="true">' + Array.from({ length: 10 }, (_, i) => '<i class="' + (i < Math.floor(k) ? 'on' : i < k ? 'part' : '') + '" style="--d:' + i * 30 + 'ms"></i>').join('') + '</div><p class="g-cap"><b>' + pct(v, 0) + ' full</b> at your busiest times' + (v >= 85 ? ' · near capacity' : v < 60 ? ' · room to fill' : '') + '</p>'; }
    return '';
  }
  function curList() { return H.questionsFor(S.assess.a); }
  function assessQ(dir) {
    const st = S.assess; const list = curList();
    st.i = clamp(st.i, 0, list.length - 1);
    const q = list[st.i], a = st.a;
    const total = list.length;
    $('#as-progress i').style.width = ((st.i + 1) / total * 100).toFixed(1) + '%';
    $('#as-progress').setAttribute('aria-valuenow', String(st.i + 1)); $('#as-progress').setAttribute('aria-valuemax', String(total));
    $('#as-count').textContent = 'Question ' + (st.i + 1) + ' of ' + total;
    $('#as-back').disabled = st.i === 0;
    let body = '';
    if (q.kind === 'choice') {
      body = '<div class="as-tiles" role="group" aria-labelledby="as-title">' + q.options.map((o, k) => '<button type="button" class="tile" data-act="as-pick" data-v="' + o.id + '" aria-pressed="' + (a[q.id] === o.id) + '" style="--d:' + k * 40 + 'ms">' + I(o.icon || 'spark', 'lg') + '<b>' + esc(o.name) + '</b>' + (o.sub ? '<small>' + esc(o.sub) + '</small>' : '') + '</button>').join('') + '</div>';
    } else if (q.kind === 'multi') {
      const sel = Array.isArray(a[q.id]) ? a[q.id] : [];
      body = '<div class="as-tiles" role="group" aria-labelledby="as-title">' + q.options.map((o, k) => '<button type="button" class="tile multi" data-act="as-multi" data-v="' + o.id + '" aria-pressed="' + sel.includes(o.id) + '" style="--d:' + k * 40 + 'ms"><span class="tick">' + IP('check') + '</span>' + I(o.icon || 'spark', 'lg') + '<b>' + esc(o.name) + '</b></button>').join('') + '</div><p class="as-note" id="as-multi-note">' + sel.length + ' of ' + q.max + ' chosen</p>';
    } else {
      const f = fieldOf(q, a);
      if (a[q.id] === undefined || a[q.id] === null) { a[q.id] = clamp(Number(q.def(a)), f.min, f.max); st.est[q.id] = true; }
      const v = Number(a[q.id]);
      const p = EG.toPos(f, v);
      const range = f.scale === 'sq' ? 'min="0" max="' + EG.SQN + '" step="1"' : 'min="' + f.min + '" max="' + f.max + '" step="' + f.step + '"';
      body = '<div class="as-big"><output id="as-big" for="as-range as-num">' + esc(fmtQ(q, v)) + '</output><span class="tag est" id="as-est"' + (st.est[q.id] ? '' : ' hidden') + '>Estimate</span></div>' +
        '<div class="as-graph" id="as-graph">' + graphHTML(q, v, a) + '</div>' +
        '<input type="range" class="rng xl" id="as-range" ' + range + ' value="' + p + '" style="--fill:' + EG.fillOf(f, p).toFixed(1) + '%" aria-labelledby="as-title" aria-valuetext="' + esc(fmtQ(q, v)) + '">' +
        '<div class="as-scale"><span>' + esc(fmtQ(q, f.min)) + '</span><span>' + esc(fmtQ(q, f.max)) + (f.max >= 500000 ? '+' : '') + '</span></div>' +
        '<div class="as-entry"><label for="as-num">Or type it</label><div class="q-input">' + (q.kind === 'money' ? '<span class="pre">$</span>' : '') + '<input type="text" inputmode="decimal" autocomplete="off" id="as-num" value="' + esc(EG.fmtInputVal(v)) + '" aria-describedby="as-err">' + (q.kind === 'pct' ? '<span class="suf">%</span>' : '') + '</div><button type="button" class="btn ghost sm" data-act="as-unsure">' + IP('info') + 'I’m not sure</button></div><p class="field-err" id="as-err" role="alert" hidden></p>' +
        (st.est[q.id] ? '<p class="as-note" id="as-est-note">' + (q.estimateNote ? 'Starting from ' + esc(q.estimateNote) + '. ' : 'A starting estimate. ') + 'Adjust it to your number.</p>' : '<p class="as-note" id="as-est-note" hidden></p>');
    }
    const last = st.i === total - 1;
    const html = '<section class="as-q' + (dir ? (dir > 0 ? ' from-right' : ' from-left') : '') + '" aria-labelledby="as-title"><p class="eyebrow">Your Growth Assessment</p><h1 id="as-title" class="as-title" tabindex="-1">' + esc(qTitle(q, a)) + '</h1><p class="as-help">' + esc(q.help) + '</p>' + body +
      '<div class="as-nav">' + (q.kind === 'choice' ? '' : '<button class="btn gold lg" data-act="as-next">' + (last ? 'See my results' : 'Continue') + ' ' + IP('arrow') + '</button>') + '</div></section>';
    $('#as-stage').innerHTML = html;
    FX.animateArcs($('#as-stage'));
    if (dir) { const h = $('#as-title'); if (h) h.focus({ preventScroll: true }); }
    EG.save();
  }
  EG.page('assessment', () => {
    if (!S.assess) initAssess(null, false);
    main.innerHTML = '<div class="assess"><div class="as-bg" aria-hidden="true"></div><div class="as-progress" id="as-progress" role="progressbar" aria-label="Assessment progress" aria-valuemin="1" aria-valuemax="13" aria-valuenow="1"><i></i></div>' +
      '<div class="as-top"><button class="btn ghost sm" id="as-back" data-act="as-back">' + IP('back') + 'Back</button><span class="as-count" id="as-count"></span><button class="btn ghost sm" data-act="as-exit">Save and exit</button></div><div class="as-stage" id="as-stage"></div>' +
      (S.assess.key && S.assess.key.indexOf('sample:') === 0 ? '<p class="as-foot">Editing the sample <b>' + esc(EG.wsLabel(S.assess.key)) + '</b>. Your own plan is separate.</p>' : '<p class="as-foot">' + IP('lock') + 'Your answers stay in this browser.</p>') + '</div>';
    assessQ(0);
    FX.ribbons($('.as-bg'), 'soft', { h: 240 });
    return 'Growth Assessment';
  });
  function setAssessValue(v, fromRange) {
    const st = S.assess; const q = curList()[st.i]; const f = fieldOf(q, st.a);
    st.a[q.id] = v; st.est[q.id] = false; st.touched[q.id] = true;
    $('#as-big').textContent = fmtQ(q, v);
    const rng = $('#as-range'); if (!fromRange) rng.value = EG.toPos(f, v);
    rng.style.setProperty('--fill', EG.fillOf(f, Number(rng.value)).toFixed(1) + '%'); rng.setAttribute('aria-valuetext', fmtQ(q, v));
    if (fromRange) $('#as-num').value = EG.fmtInputVal(v);
    $('#as-graph').innerHTML = graphHTML(q, v, st.a); FX.animateArcs($('#as-graph'));
    $('#as-est').hidden = true; const note = $('#as-est-note'); if (note) note.hidden = true;
    EG.save();
  }
  EG.onInput((ev) => {
    const t = ev.target;
    if (!S.assess || EG.current.route !== 'assessment') return false;
    if (t.id === 'as-range') { const q = curList()[S.assess.i]; setAssessValue(EG.fromPos(fieldOf(q, S.assess.a), t.value), true); return true; }
    if (t.id === 'as-num') {
      const q = curList()[S.assess.i]; const f = fieldOf(q, S.assess.a); const err = $('#as-err');
      const raw = t.value.trim(); if (raw === '') { err.textContent = 'Enter a number, or tap “I’m not sure.”'; err.hidden = false; return true; }
      const v = n(raw);
      if (v === null) { err.textContent = 'Use digits only, like 42000.'; err.hidden = false; return true; }
      if (v < 0 && f.min >= 0) { err.textContent = 'Use 0 or more.'; err.hidden = false; return true; }
      if (q.kind === 'pct' && v > 100) { err.textContent = 'A percentage can’t be more than 100.'; err.hidden = false; return true; }
      err.hidden = true; setAssessValue(v, false); return true;
    }
    return false;
  });
  document.addEventListener('keydown', (ev) => { if (ev.target && ev.target.id === 'as-num' && ev.key === 'Enter') { ev.preventDefault(); const b = $('[data-act="as-next"]'); if (b && $('#as-err').hidden) b.click(); } });
  function nextQ() {
    const st = S.assess; const list = curList(); const q = list[st.i];
    if (q.kind === 'choice' && !st.a[q.id]) { EG.toast('Choose one to continue'); return; }
    if (q.kind === 'multi' && !(Array.isArray(st.a[q.id]) && st.a[q.id].length)) { EG.toast('Choose at least one goal'); return; }
    if ((q.kind === 'money' || q.kind === 'pct' || q.kind === 'number') && $('#as-err') && !$('#as-err').hidden) { $('#as-num').focus(); return; }
    if (st.i >= list.length - 1) { finishAssessment(); return; }
    st.i++; EG.save(); assessQ(1);
  }
  EG.act('as-next', nextQ);
  EG.act('as-back', () => { if (S.assess.i > 0) { S.assess.i--; EG.save(); assessQ(-1); } });
  EG.act('as-exit', () => { EG.save(true); EG.toast('Progress saved — pick up any time'); EG.go(EG.W() && EG.hasProfile(EG.P()) ? 'dashboard' : 'home'); });
  EG.act('as-pick', (t) => { const st = S.assess; const q = curList()[st.i]; st.a[q.id] = t.dataset.v; $$('.tile', $('#as-stage')).forEach(b => b.setAttribute('aria-pressed', String(b === t))); EG.save(); setTimeout(() => { if (EG.current.route === 'assessment' && S.assess) nextQ(); }, FX.reduce() ? 0 : 280); });
  EG.act('as-multi', (t) => { const st = S.assess; const q = curList()[st.i]; let sel = Array.isArray(st.a[q.id]) ? st.a[q.id].slice() : []; const v = t.dataset.v; if (sel.includes(v)) sel = sel.filter(x => x !== v); else { if (sel.length >= q.max) { EG.toast('Choose up to ' + q.max); return; } sel.push(v); } st.a[q.id] = sel; t.setAttribute('aria-pressed', String(sel.includes(v))); $('#as-multi-note').textContent = sel.length + ' of ' + q.max + ' chosen'; EG.save(); });
  EG.act('as-unsure', () => { const st = S.assess; const q = curList()[st.i]; const f = fieldOf(q, st.a); const v = clamp(Number(q.def(st.a)), f.min, f.max); setAssessValue(v, false); $('#as-num').value = EG.fmtInputVal(v); st.est[q.id] = true; $('#as-est').hidden = false; const note = $('#as-est-note'); note.hidden = false; note.textContent = 'Using ' + (q.estimateNote || 'a typical starting point') + '. We’ll label it as an estimate everywhere it’s used.'; EG.save(); });
  function finishAssessment() {
    const st = S.assess;
    const key = st.key || 'own';
    const prior = S.ws[key] ? S.ws[key].profile : null;
    const res = H.profileFromAnswers(st.a, st.est, prior);
    const typeName = (K.TYPES.find(t => t.id === res.type) || {}).name || 'business';
    const profile = { name: (prior && prior.name) || 'My ' + typeName.toLowerCase(), type: res.type, decision: res.decision, values: res.values, estimates: res.estimates, updatedAt: Date.now() };
    if (prior && prior.sample) profile.sample = prior.sample;
    if (S.ws[key]) S.ws[key].profile = profile; else S.ws[key] = EG.newWs(profile);
    S.active = key; S.assess = null; EG.save(true);
    EG.emit('ws');
    if (res.warn) EG.toast(res.warn);
    EG.go('analysis');
  }

  // ---------- results ----------
  EG.page('analysis', () => {
    const w = EG.W(); const p = w && w.profile;
    if (!EG.hasProfile(p)) { main.innerHTML = emptyStart('Your results appear here', 'Take the Growth Assessment to see your strengths, weaknesses and priorities.'); return 'Assessment results'; }
    const an = G.analysis(p), rd = G.readiness(p), st = G.stage5(p);
    const stage = G.STAGES[st.index];
    const card = (cls, icon, title, items, kind) => '<article class="swot-card glass ' + cls + '" data-reveal><header>' + I(icon, 'lg') + '<h2>' + esc(title) + '</h2></header><ul>' + items.map((x, i) => '<li style="--d:' + i * 80 + 'ms"><b>' + esc(kind === 'pri' && x.step ? EG.stepLabel(x.step) : x.t) + '</b>' + (x.d ? '<span>' + esc(x.d) + '</span>' : '') +
      (kind === 'opp' && x.link ? '<a class="mini-link" href="' + EG.targetHref(x.link) + '">Run the numbers ' + IP('arrow') + '</a>' : '') + (kind === 'pri' && x.step ? EG.stepButton(x.step, i, 'an-step') : '') + '</li>').join('') + '</ul></article>';
    const est = Object.keys(p.estimates || {}).filter(k => p.estimates[k]);
    main.innerHTML = '<div class="page">' +
      '<header class="an-head" data-reveal><div><p class="eyebrow">Your Growth Assessment</p>' + nameEditor(p) + '<p class="muted">' + esc(K.TYPE_NAME[p.type] || '') + (EG.isSample() ? ' · Sample business, fictional numbers' : '') + '</p></div>' +
      '<div class="an-score glass"><div class="gauge-wrap">' + FX.gauge(rd.score === null ? 0 : rd.score / 100, 170) + '<div class="gauge-n">' + (rd.score === null ? '<b>—</b>' : EG.cu(rd.score, 'num')) + '<small>Readiness</small></div></div><div><span class="stage-badge">' + esc(stage ? stage.name : 'Not placed yet') + '</span><p class="muted small">' + esc(stage ? stage.focus : 'Add your core numbers to place your stage.') + '</p></div></div></header>' +
      '<div class="swot">' + card('s', 'check', 'Strengths', an.strengths) + card('w', 'flag', 'Weaknesses', an.weaknesses) + card('o', 'spark', 'Opportunities', an.opportunities.length ? an.opportunities : [{ t: 'Add a few more numbers', d: 'Customers and team size unlock more ideas.' }], 'opp') + card('p', 'target', 'Priorities', an.priorities, 'pri') + '</div>' +
      (est.length ? '<p class="est-note">' + IP('info') + 'Some numbers are estimates. Replace them to sharpen your results. <button class="link-btn" data-act="start-edit">Edit answers</button></p>' : '') +
      '<div class="an-cta" data-reveal><a class="btn gold lg" href="#dashboard">Open my dashboard ' + IP('arrow') + '</a><a class="btn line lg" href="#roadmap">See my 90-day roadmap</a><a class="btn ghost" href="#details">Fine-tune the details</a><button class="btn ghost" data-act="start-edit">Retake the assessment</button></div></div>';
    EG.current.an = an;
    return 'Assessment results';
  });
  EG.act('an-step', (t) => { const an = EG.current.an; if (an) EG.runStep(an.priorities[Number(t.dataset.i)].step, t); });
  function nameEditor(p) { return '<div class="name-edit"><h1 id="biz-name">' + esc(p.name || 'My business') + '</h1><button class="icon-btn sm" data-act="rename" aria-label="Rename this business">' + IP('edit') + '</button></div>'; }
  EG.nameEditor = nameEditor;
  EG.act('rename', (t) => {
    const box = t.closest('.name-edit'); const p = EG.P(); if (!box || !p) return;
    box.innerHTML = '<label class="sr" for="rename-in">Business name</label><input id="rename-in" class="rename-in" maxlength="60" value="' + esc(p.name || '') + '"><button class="btn sm gold" data-act="rename-save">Save</button>';
    const inp = $('#rename-in'); inp.focus(); inp.select();
    inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); $('[data-act="rename-save"]').click(); } if (e.key === 'Escape') { e.stopPropagation(); EG.rerender(); } });
  });
  EG.act('rename-save', () => { const p = EG.P(); const v = ($('#rename-in') || {}).value || ''; if (p && v.trim()) { p.name = v.trim(); EG.save(); EG.emit('ws'); } EG.rerender(); });
  function emptyStart(title, text) {
    return '<div class="page narrow"><div class="empty glass" data-reveal>' + I('target', 'xl') + '<h1>' + esc(title) + '</h1><p>' + esc(text) + '</p><div class="row center"><button class="btn gold" data-act="start-own">Build My Growth Plan</button><button class="btn line" data-act="sample-pick">Explore a sample business</button></div></div></div>';
  }
  EG.emptyStart = emptyStart;

  // ---------- decision details (only the numbers one decision needs) ----------
  const ui = { unsure: {} };
  function unitParts(kind, unit) {
    const pre = kind === 'money' ? '$' : '';
    let suf = '';
    if (kind === 'pct') suf = '%';
    else if (unit) suf = unit.replace(/^\$\//, 'per ').replace(/^\$$/, '').replace('hours/week', 'hrs/week').replace('units/day', 'per day').replace('customers/month', 'per month');
    if (suf === 'per hour') suf = '/hour';
    if (suf === 'per month') suf = '/month';
    return { pre, suf };
  }
  function qHTML(key) {
    const p = EG.P();
    const q = K.question(key, p.type);
    if (!q) return '';
    const id = 'dq-' + key;
    const val = p.values[key];
    const est = !!(p.estimates && p.estimates[key]);
    const isGroup = q.kind === 'choice' || q.kind === 'days';
    const head = '<div class="q-head">' + (isGroup ? '<span class="qlabel" id="' + id + '-l">' : '<label for="' + id + '">') + esc(q.label) + (q.optional ? ' <span class="muted small">(optional)</span>' : '') + (isGroup ? '</span>' : '</label>') + (est ? '<span class="tag est">Estimate</span>' : '') + '</div>';
    let body = '';
    if (q.kind === 'choice') body = '<div class="chips" role="group" aria-labelledby="' + id + '-l">' + q.choices.map(c => '<button type="button" class="chip" data-act="dq-choice" data-k="' + key + '" data-v="' + esc(c.v) + '" aria-pressed="' + (String(val) === String(c.v)) + '">' + esc(c.l) + '</button>').join('') + '</div>';
    else if (q.kind === 'days') { const sel = Array.isArray(val) ? val : []; body = '<div class="chips" role="group" aria-labelledby="' + id + '-l">' + ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(d => '<button type="button" class="chip" data-act="dq-day" data-d="' + d + '" aria-pressed="' + sel.includes(d) + '">' + d + '</button>').join('') + '</div>'; }
    else if (q.kind === 'text') body = '<div class="q-input wide"><input type="text" id="' + id + '" data-dq="' + key + '" value="' + esc(val || '') + '" placeholder="' + esc(q.placeholder || '') + '" maxlength="80"></div>';
    else {
      const u = unitParts(q.kind, q.unit);
      body = '<div class="row"><div class="q-input wide">' + (u.pre ? '<span class="pre">' + u.pre + '</span>' : '') + '<input type="text" inputmode="decimal" id="' + id + '" data-dq="' + key + '" value="' + esc(EG.fmtInputVal(val)) + '" aria-describedby="' + id + '-e">' + (u.suf ? '<span class="suf">' + esc(u.suf) + '</span>' : '') + '</div><button type="button" class="btn ghost sm" data-act="dq-unsure" data-k="' + key + '" aria-expanded="' + !!ui.unsure[key] + '">I’m not sure</button></div><div class="field-err" id="' + id + '-e" role="alert" hidden></div>';
      if (ui.unsure[key]) {
        const e = K.estimateFor(key, p.type, p.values);
        body += '<div class="unsure glass"><p><b>Where to find it:</b> ' + esc(q.where || 'Your records or your accountant.') + '</p><div class="row">' +
          (e ? '<button type="button" class="btn sm line" data-act="dq-estimate" data-k="' + key + '">Use an estimate: ' + esc(q.kind === 'money' ? money(e.value) : q.kind === 'pct' ? pct(e.value) : num(e.value)) + '</button>' : '') +
          (q.guess || e ? '<button type="button" class="btn sm ghost" data-act="dq-guess" data-k="' + key + '" aria-pressed="' + est + '">' + (est ? 'Marked as an estimate ✓' : 'My number is a rough guess') + '</button>' : '') +
          '<button type="button" class="btn sm ghost" data-act="dq-skip" data-k="' + key + '">Skip for now</button></div>' + (e ? '<p class="small muted">The estimate is ' + esc(e.note) + '. We’ll label it everywhere it’s used.</p>' : '') + '</div>';
      }
    }
    return '<div class="q glass" data-q="' + key + '">' + head + body + '</div>';
  }
  function rerenderQ(k, focusSel) { const el = $('[data-q="' + k + '"]'); if (el) { el.outerHTML = qHTML(k); const f = $('[data-q="' + k + '"] ' + (focusSel || 'input')); if (f) f.focus({ preventScroll: true }); } }
  EG.page('details', (arg, query) => {
    const p = EG.P();
    if (!EG.hasProfile(p)) { main.innerHTML = emptyStart('Decision details', 'Take the Growth Assessment first. Then fine-tune the numbers for the decision in front of you.'); return 'Decision details'; }
    const keys = K.decisionKeys(p.decision, p.type).filter(k => !['painPoint', 'peakUtil'].includes(k) || !p.values[k]);
    main.innerHTML = '<div class="page narrow"><nav class="crumbs" aria-label="Breadcrumb"><a href="#dashboard">Dashboard</a><span>/</span><span>Decision details</span></nav>' +
      '<header class="page-head" data-reveal><p class="eyebrow">' + esc(EG.wsLabel(S.active)) + '</p><h1>Decision details</h1><p class="muted">Only the numbers this decision needs. Every calculator starts from them.</p></header>' +
      '<div class="q glass"><div class="q-head"><span class="qlabel" id="dq-dec-l">The decision in front of you</span></div><div class="chips" role="group" aria-labelledby="dq-dec-l">' + K.DECISIONS.map(d => '<button type="button" class="chip" data-act="dq-decision" data-v="' + d.id + '" aria-pressed="' + (p.decision === d.id) + '">' + esc(d.name) + '</button>').join('') + '</div></div>' +
      '<div id="dq-list">' + keys.map(qHTML).join('') + '</div>' +
      '<div class="row between"><button class="btn ghost" data-act="start-edit">Retake the assessment</button><a class="btn gold" href="#dashboard">Done ' + IP('arrow') + '</a></div></div>';
    if (query && query.focus) setTimeout(() => { const el = $('[data-q="' + query.focus + '"]'); if (el) { el.scrollIntoView({ block: 'center' }); const f = $('input,button', el); if (f) f.focus({ preventScroll: true }); el.classList.add('flash'); } }, 80);
    return 'Decision details';
  });
  EG.act('dq-decision', (t) => { const p = EG.P(); p.decision = t.dataset.v; p.updatedAt = Date.now(); EG.save(); EG.rerender(); });
  EG.act('dq-choice', (t) => { const p = EG.P(); const k = t.dataset.k; const q = K.question(k, p.type); const c = q.choices.find(x => String(x.v) === t.dataset.v); p.values[k] = c ? c.v : t.dataset.v; EG.save(); rerenderQ(k, '[data-act="dq-choice"][data-v="' + t.dataset.v + '"]'); });
  EG.act('dq-day', (t) => { const p = EG.P(); const k = 'quietDays'; const cur = Array.isArray(p.values[k]) ? p.values[k] : []; const d = t.dataset.d; p.values[k] = cur.includes(d) ? cur.filter(x => x !== d) : cur.concat([d]); EG.save(); t.setAttribute('aria-pressed', String(p.values[k].includes(d))); });
  EG.act('dq-unsure', (t) => { const k = t.dataset.k; ui.unsure[k] = !ui.unsure[k]; rerenderQ(k, '[data-act="dq-unsure"]'); });
  EG.act('dq-estimate', (t) => { const p = EG.P(); const k = t.dataset.k; const e = K.estimateFor(k, p.type, p.values); if (e) { p.values[k] = e.value; p.estimates[k] = true; EG.save(); rerenderQ(k, 'input'); } });
  EG.act('dq-guess', (t) => { const p = EG.P(); const k = t.dataset.k; p.estimates[k] = !p.estimates[k]; if (!p.estimates[k]) delete p.estimates[k]; EG.save(); rerenderQ(k, '[data-act="dq-guess"]'); });
  EG.act('dq-skip', (t) => { const p = EG.P(); const k = t.dataset.k; delete p.values[k]; delete p.estimates[k]; ui.unsure[k] = false; EG.save(); rerenderQ(k, '[data-act="dq-unsure"]'); });
  EG.onInput((ev) => {
    const t = ev.target;
    if (!t.dataset || !t.dataset.dq) return false;
    const p = EG.P(); if (!p) return true;
    const k = t.dataset.dq; const q = K.question(k, p.type);
    if (q && q.kind === 'text') { p.values[k] = t.value; EG.save(); return true; }
    const raw = t.value.trim(); const err = $('#dq-' + k + '-e');
    if (raw === '') { delete p.values[k]; if (err) err.hidden = true; EG.save(); return true; }
    const v = n(raw);
    if (v === null || v < 0 || (q && q.kind === 'pct' && v > 100)) { if (err) { err.textContent = v === null ? 'Use digits only, like 1500.' : v < 0 ? 'Use 0 or more.' : 'A percentage can’t be more than 100.'; err.hidden = false; } return true; }
    if (err) err.hidden = true;
    p.values[k] = v; p.updatedAt = Date.now(); EG.save(); return true;
  });
  document.addEventListener('focusout', (ev) => { const t = ev.target; if (t.dataset && t.dataset.dq) { const v = n(t.value); if (v !== null && v >= 0) t.value = EG.fmtInputVal(v); } });
})();
