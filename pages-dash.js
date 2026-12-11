/* Expansion Guide — Dashboard (metric cards, detail panels, five-stage roadmap) and the 90-day roadmap. */
(() => {
  'use strict';
  const EG = window.EG;
  const { C, K, G, H, FX, $, $$, esc, money, pct, one, num, n, I, IP, S, clamp } = EG;
  const main = EG.main;
  const PERIODS = [['month', 'Month', 1, '/mo'], ['quarter', 'Quarter', 3, '/qtr'], ['year', 'Year', 12, '/yr']];
  const CARDS = [['readiness', 'Readiness', 'gauge'], ['revenue', 'Revenue', 'trend'], ['profit', 'Profitability', 'coins'], ['cash', 'Cash in and out', 'chart'], ['capacity', 'Team capacity', 'people'], ['inventory', 'Inventory health', 'boxes'], ['funnel', 'Customer acquisition', 'megaphone'], ['potential', 'Expansion potential', 'building']];
  const INV_TYPES = ['retail', 'food', 'salon'];
  const firstSentence = (s) => { const m = String(s || '').match(/^.*?[.!?](\s|$)/); return m ? m[0].trim() : String(s || ''); };

  function ctx() {
    const w = EG.W(); const p = w.profile;
    const per = PERIODS.find(x => x[0] === S.dash.period) || PERIODS[0];
    const met = G.metrics(p); const m = met.m;
    return { w, p, m, v: met.v, k: per[2], unit: per[3], per };
  }
  function simFor(p, w) {
    const base = Object.assign(G.simBase(p), (w.sim && w.sim.base) || {});
    base.price = base.sales / Math.max(base.customers, 1); base.varCost = base.price * (1 - base.cm / 100);
    const defs = G.simDefaults(base);
    const lev = (w.sim && w.sim.levers) || defs;
    const A = (w.sim && w.sim.assume) || {};
    const out = {};
    ['conservative', 'moderate', 'aggressive'].forEach(s => { out[s] = G.simulate(base, Object.assign({}, defs[s], lev[s] || {}), A); });
    return { base, out, A };
  }
  EG.simFor = simFor;
  const addBtn = (focus, label) => '<button class="btn sm line add-btn" data-act="start-edit" data-focus="' + focus + '">' + IP('plus') + esc(label) + '</button>';
  const mtag = (txt) => '<span class="tag est">' + esc(txt) + '</span>';

  // ---------- card bodies ----------
  function cardBody(id, c) {
    const { m, p, w, k, unit } = c;
    if (id === 'readiness') {
      const rd = G.readiness(p);
      if (rd.score === null) return { body: '<p class="mc-missing">Needs your core numbers.</p>' + addBtn(rd.missing[0] || 'sales', 'Add numbers'), foot: 'A score built on missing numbers would be a guess.' };
      return { body: '<div class="gauge-wrap sm">' + FX.gauge(rd.score / 100, 136) + '<div class="gauge-n">' + EG.cu(rd.score, 'num') + '<small>of 100</small></div></div>', foot: rd.label };
    }
    if (id === 'revenue') {
      if (m.sales === null) return { body: '<p class="mc-missing">Add your monthly revenue.</p>' + addBtn('sales', 'Add revenue'), foot: '' };
      const r = revSeries(c);
      const proj = r.proj[r.proj.length - 1];
      return { body: '<div class="mc-big">' + EG.cu(m.sales * k, 'money') + '<small>' + unit + '</small></div>' + EG.spark(r.vals, { split: r.split }), foot: (proj > m.sales ? 'Moderate plan: ' + pct((proj / m.sales - 1) * 100, 0) + ' higher in 6 months' : 'Log each month to see your trend') + (k > 1 ? ' · at this month’s pace' : '') };
    }
    if (id === 'profit') {
      if (m.profitMargin === undefined || m.profitMargin === null) return { body: '<p class="mc-missing">Needs sales, margin and costs.</p>' + addBtn('profit', 'Add profit'), foot: '' };
      return { body: '<div class="mc-ring">' + FX.ring(clamp(m.profitMargin / 30, 0, 1), 96, 9) + '<div><div class="mc-big">' + EG.cu(m.profitMargin, 'pct') + '</div><small class="muted">' + EG.signed(m.profit * k) + ' profit' + unit + '</small></div></div>', foot: m.profitMargin >= 15 ? 'Strong margin' : m.profitMargin >= 10 ? 'Healthy margin' : m.profitMargin >= 0 ? 'Thin margin — room to improve' : 'Losing money each month' };
    }
    if (id === 'cash') {
      if (m.sales === null || m.cm === null || m.fixed === null) return { body: '<p class="mc-missing">Needs sales, margin and costs.</p>' + addBtn('cm', 'Add margin'), foot: '' };
      const out = (m.sales * (1 - m.cm / 100) + m.fixed) * k;
      return { body: EG.vbars([{ l: 'In', v: m.sales * k, c: 'gold' }, { l: 'Out', v: out, c: 'slate' }, { l: 'Net', v: m.profit * k, c: m.profit >= 0 ? 'champ' : 'slate' }], { h: 96, label: 'Cash in ' + money(m.sales * k) + ', out ' + money(out) + ', net ' + money(m.profit * k) }), foot: m.cashMonths !== undefined ? 'Cash covers ' + EG.monthsLabel(m.cashMonths) + ' of fixed costs' : 'Add cash on hand for runway' };
    }
    if (id === 'capacity') {
      if (m.peak === null && m.employees === null) return { body: '<p class="mc-missing">Add team size and how full you are.</p>' + addBtn('employees', 'Add team'), foot: '' };
      const pk = m.peak;
      return { body: '<div class="mc-big">' + (m.employees !== null ? EG.cu(m.employees, 'num') + '<small>' + (m.employees === 1 ? ' person' : ' people') + '</small>' : '<small>Team size not added</small>') + '</div>' + (pk !== null ? '<div class="blocks" role="img" aria-label="' + pct(pk, 0) + ' full at busy times">' + Array.from({ length: 10 }, (_, i) => '<i class="' + (i < Math.floor(pk / 10) ? 'on' : i < pk / 10 ? 'part' : '') + '"></i>').join('') + '</div>' : addBtn('peakUtil', 'Add how full you are')), foot: pk === null ? '' : pct(pk, 0) + ' full at busy times' + (pk >= 85 ? ' — near capacity' : pk < 60 ? ' — room to fill' : '') };
    }
    if (id === 'inventory') {
      if (!INV_TYPES.includes(p.type)) return { body: '<p class="mc-missing">Not tracked for ' + esc((K.TYPE_NAME[p.type] || 'this business').toLowerCase()) + 'es.</p>', foot: 'Supplies count as per-sale costs.' };
      if (m.inventory === null || m.invDays === undefined) return { body: '<p class="mc-missing">Add your inventory value.</p>' + addBtn('invValue', 'Add inventory'), foot: '' };
      const d = m.invDays;
      return { body: '<div class="mc-big">' + EG.cu(d, 'num') + '<small> days of stock</small></div><div class="track" aria-hidden="true"><i class="band" style="left:25%;width:25%"></i><i class="mk" style="left:' + clamp(d / 120 * 100, 0, 100).toFixed(1) + '%"></i></div>', foot: d > 75 ? 'Cash tied up — trim slow movers' : d < 20 ? 'Thin — watch for stockouts' : 'Within a healthy range' };
    }
    if (id === 'funnel') {
      const f = funnel(c);
      if (!f) return { body: '<p class="mc-missing">No marketing spend recorded.</p>' + addBtn('custSpend', 'Add marketing'), foot: '' };
      return { body: funnelHTML(f, k, true), foot: 'Estimate · ' + money(G.ASSUME.costPerLead) + ' per lead, 15% convert' };
    }
    if (id === 'potential') {
      if (m.sales === null || m.cm === null) return { body: '<p class="mc-missing">Needs revenue and margin.</p>' + addBtn('sales', 'Add revenue'), foot: '' };
      const s = simFor(p, w);
      const mod = s.out.moderate;
      return { body: '<div class="mc-big">' + EG.cu(mod.dProfit * k, 'signed') + '<small>' + unit + '</small></div>' + EG.vbars([{ l: 'Cons.', v: s.out.conservative.dProfit, c: 'champ', t: EG.compact(s.out.conservative.dProfit) }, { l: 'Mod.', v: mod.dProfit, c: 'gold', t: EG.compact(mod.dProfit) }, { l: 'Aggr.', v: s.out.aggressive.dProfit, c: 'ant', t: EG.compact(s.out.aggressive.dProfit) }], { h: 70, label: 'Monthly profit change for three scenarios' }), foot: 'Moderate plan' + (mod.payback ? ' · pays back in ' + mod.payback + ' months' : '') };
    }
    return { body: '', foot: '' };
  }
  function funnel(c) {
    const { m } = c;
    if (!m.marketing) return null;
    const leads = m.marketing / G.ASSUME.costPerLead, cust = leads * 0.15;
    const per = m.aov && m.cm ? m.aov * m.cm / 100 : null;
    return { spend: m.marketing, leads, cust, contrib: per !== null ? cust * per : null, per };
  }
  function funnelHTML(f, k, small) {
    const rows = [['Marketing spend', money(f.spend * k), 100], ['Leads', one(f.leads * k), 66], ['New customers', one(f.cust * k), 38]];
    if (!small && f.contrib !== null) rows.push(['Contribution', money(f.contrib * k), 24]);
    return '<div class="funnel' + (small ? ' sm' : '') + '" role="img" aria-label="' + rows.map(r => r[0] + ' ' + r[1]).join(', ') + '">' + rows.map((r, i) => '<div class="fn" style="--w:' + r[2] + '%;--d:' + i * 90 + 'ms"><span>' + esc(r[0]) + '</span><b>' + esc(r[1]) + '</b></div>').join('') + '</div>';
  }
  function revSeries(c) {
    const { m, w, p } = c;
    const nowKey = EG.today().slice(0, 7);
    const log = w.revenueLog.filter(x => x && /^\d{4}-\d{2}$/.test(x.m) && x.m < nowKey).sort((a, b) => a.m.localeCompare(b.m)).slice(-6);
    const labels = log.map(x => x.m).concat([nowKey]);
    const vals = log.map(x => x.v).concat([m.sales]);
    const s = simFor(p, w).out.moderate;
    const ramp = Math.max(1, (w.sim && w.sim.assume && w.sim.assume.rampMonths) || G.ASSUME.rampMonths);
    const proj = [];
    for (let i = 1; i <= 6; i++) proj.push(m.sales + (s.revenue - m.sales) * Math.min(1, i / ramp));
    const d = new Date(); const future = [];
    for (let i = 1; i <= 6; i++) { const x = new Date(d.getFullYear(), d.getMonth() + i, 1); future.push(x.getFullYear() + '-' + EG.pad(x.getMonth() + 1)); }
    return { labels: labels.concat(future), vals: vals.concat(proj), split: vals.length - 1, proj, log, logged: vals };
  }
  const monthName = (key, short) => { const p = key.split('-').map(Number); return new Date(p[0], p[1] - 1, 1).toLocaleDateString('en-US', short ? { month: 'short' } : { month: 'short', year: '2-digit' }); };

  // ---------- five-stage roadmap ----------
  function stageBand(st, sel) {
    const idx = st.index;
    const nodes = G.STAGES.map((s, i) => '<li class="sn ' + (idx < 0 ? '' : i < idx ? 'done' : i === idx ? 'now' : '') + (i === sel ? ' sel' : '') + '"><button data-act="stage-sel" data-i="' + i + '" aria-pressed="' + (i === sel) + '" aria-label="' + esc(s.name) + (i === idx ? ' (your stage)' : i < idx ? ' (reached)' : '') + '"><span class="sn-dot">' + (idx >= 0 && i < idx ? IP('check') : '<i>' + (i + 1) + '</i>') + '</span><b>' + esc(s.name) + '</b><small>' + esc(s.focus) + '</small></button></li>').join('');
    const prog = idx < 0 ? 0 : idx / 4;
    return '<div class="stage-path"><svg class="sp-line" viewBox="0 0 1000 24" preserveAspectRatio="none" aria-hidden="true"><path d="M100 12 C 150 0, 250 24, 300 12 S 450 0, 500 12 S 650 24, 700 12 S 850 0, 900 12" fill="none" stroke="rgba(212,175,55,.25)" stroke-width="2" vector-effect="non-scaling-stroke"/><path class="sp-prog" d="M100 12 C 150 0, 250 24, 300 12 S 450 0, 500 12 S 650 24, 700 12 S 850 0, 900 12" fill="none" stroke="url(#gStrokeH2)" stroke-width="3" vector-effect="non-scaling-stroke" pathLength="1" style="--p:' + prog.toFixed(3) + '"/></svg><ol class="sn-list">' + nodes + '</ol></div><div class="stage-detail" id="stage-detail" aria-live="polite">' + stageDetail(st, sel) + '</div>';
  }
  function stageDetail(st, i) {
    const s = G.STAGES[i];
    if (st.index < 0) return '<p class="muted">We need your ' + st.missing.map(k => esc(C.CORE_LABEL[k])).join(', ') + ' to place you. ' + '</p>' + addBtn(st.missing[0], 'Add the missing number');
    if (i === 0) return '<h3>' + esc(s.name) + '</h3><p class="muted">Every business starts here. ' + esc(s.focus) + '.</p>';
    const g = st.groups[i - 1];
    const reached = st.index >= i;
    return '<h3>' + (reached ? 'Reached: ' : 'To reach ') + esc(s.name) + '</h3><ul class="reqs">' + g.reqs.map((r, k) => '<li class="' + (r.ok ? 'ok' : 'no') + '" style="--d:' + k * 70 + 'ms"><span class="rq-ic">' + IP(r.ok ? 'check' : 'close') + '</span><span><b>' + esc(r.label) + '</b><small>Now: ' + esc(r.value) + (r.gap ? ' · ' + esc(r.gap) : '') + '</small></span></li>').join('') + '</ul>' + (i > st.index + 1 ? '<p class="muted small">Earlier stages come first: the requirements stack.</p>' : '');
  }
  EG.stageBand = stageBand;
  EG.act('stage-sel', (t) => { const p = EG.P(); const st = G.stage5(p); const i = Number(t.dataset.i); $$('.sn').forEach((li, k) => { li.classList.toggle('sel', k === i); $('button', li).setAttribute('aria-pressed', String(k === i)); }); const d = $('#stage-detail'); if (d) d.innerHTML = stageDetail(st, i); });

  // ---------- dashboard ----------
  EG.page('dashboard', () => {
    const w = EG.W();
    if (!w || !EG.hasProfile(w.profile)) { main.innerHTML = EG.emptyStart('Your dashboard', 'Answer thirteen quick questions. We’ll chart your numbers, place your stage and suggest one next move.'); return 'Dashboard'; }
    const c = ctx(); const { p, m } = c;
    const adv = C.advise(p); const st = G.stage5(p);
    EG.current.adv = adv;
    const sel = st.index < 0 ? 0 : Math.min(4, st.index + 1);
    const dec = K.DECISIONS.find(d => d.id === p.decision);
    const visible = CARDS.filter(x => !S.dash.hidden.includes(x[0]));
    const cards = visible.map(([id, title, icon], i) => { const b = cardBody(id, c); return '<article class="mcard glass" data-card="' + id + '" data-reveal style="--d:' + i * 50 + 'ms"><header>' + I(icon) + '<h3>' + esc(title) + '</h3><span class="mc-more">' + IP('arrow') + '</span></header><div class="mc-body">' + b.body + '</div>' + (b.foot ? '<p class="mc-foot">' + esc(b.foot) + '</p>' : '') + '<button class="mcard-open" data-act="mcard" data-id="' + id + '" aria-label="Open ' + esc(title) + ' details"></button></article>'; }).join('');
    const rm = H.roadmap(p);
    const rmItems = rm[0].items.slice(0, 3).map(it => '<li class="' + (w.roadmap[it.id] || 'todo') + '">' + IP(w.roadmap[it.id] === 'done' ? 'check' : 'flag') + '<span>' + esc(it.a) + '</span></li>').join('');
    const est = Object.keys(p.estimates || {}).filter(k => p.estimates[k]);
    main.innerHTML = '<div class="page wide">' +
      '<header class="dash-head" data-reveal><div><p class="eyebrow">Dashboard</p>' + EG.nameEditor(p) + '<p class="tags">' + (EG.isSample() ? '<span class="tag gold">Sample · fictional numbers</span>' : '') + '<span class="tag">' + esc(K.TYPE_NAME[p.type] || '') + '</span>' + (dec ? '<span class="tag">Deciding: ' + esc(dec.name) + '</span>' : '') + (est.length ? '<span class="tag est">' + est.length + ' estimate' + (est.length === 1 ? '' : 's') + '</span>' : '') + '</p></div>' +
      '<div class="dash-tools"><div class="seg" role="tablist" aria-label="Time period">' + PERIODS.map(x => '<button role="tab" data-act="period" data-v="' + x[0] + '" aria-selected="' + (S.dash.period === x[0]) + '" tabindex="' + (S.dash.period === x[0] ? 0 : -1) + '">' + x[1] + '</button>').join('') + '</div>' +
      '<button class="btn ghost sm" data-act="dash-customize">' + IP('sliders') + 'Customize</button><button class="btn ghost sm" data-act="start-edit">Edit answers</button><button class="btn ghost sm" data-act="ws-menu">Switch business</button>' + (EG.isSample() ? '<button class="btn ghost sm" data-act="start-own">Use my business</button>' : '') + '</div></header>' +
      EG.recentHTML(4, ['dashboard']) +
      '<section class="rec glass" data-reveal><div class="rec-main"><p class="eyebrow">' + IP('spark') + 'Your next move</p><h2>' + esc(adv.title) + '</h2><p class="rec-why">' + esc(firstSentence(adv.why)) + '</p>' +
      (adv.why.length > firstSentence(adv.why).length + 2 || adv.basis.length ? '<details class="more"><summary>Why now?</summary><p>' + esc(adv.why) + '</p>' + (adv.basis.length ? '<ul class="basis">' + adv.basis.map(b => '<li>' + esc(b.label) + ': <b>' + esc(b.value) + '</b> <span class="muted">(' + esc(b.source) + ')</span></li>').join('') + '</ul>' : '') + '</details>' : '') + '</div>' +
      (adv.steps.length ? '<ol class="rec-steps">' + adv.steps.map((s, i) => '<li style="--d:' + i * 80 + 'ms"><span class="rs-n">' + (i + 1) + '</span><span class="rs-t">' + esc(EG.stepLabel(s)) + '</span>' + EG.stepButton(s, i) + '</li>').join('') + '</ol>' : '') + '</section>' +
      '<section class="stages glass" data-reveal><div class="stages-head"><div><p class="eyebrow">Growth roadmap</p><h2>' + (st.index >= 0 ? 'You’re in ' + esc(G.STAGES[st.index].name) : 'Your stage') + '</h2></div><p class="muted">' + esc(st.index >= 0 ? st.why : 'Add your core numbers to see where you stand.') + '</p></div>' + stageBand(st, sel) + '</section>' +
      '<section class="cards-sec"><div class="sec-head row between"><h2>Key metrics</h2><span class="muted small">Tap any card for details</span></div><div class="mcards">' + (cards || '<p class="muted">All cards are hidden. <button class="link-btn" data-act="dash-customize">Customize</button></p>') + '</div></section>' +
      '<section class="rm-peek glass" data-reveal><div><p class="eyebrow">First 30 days</p><h2>Your 90-day roadmap</h2><ul class="rm-mini">' + rmItems + '</ul></div><a class="btn line" href="#roadmap">Open roadmap ' + IP('arrow') + '</a></section>' +
      '</div>';
    return 'Dashboard';
  });
  EG.act('step', (t) => { const adv = EG.current.adv; if (adv) EG.runStep(adv.steps[Number(t.dataset.i)], t); });
  EG.act('period', (t) => { S.dash.period = t.dataset.v; EG.save(); EG.rerender(); setTimeout(() => { const b = $('[data-act="period"][data-v="' + t.dataset.v + '"]'); if (b) b.focus({ preventScroll: true }); }, 0); });
  EG.act('dash-customize', () => {
    EG.dialog('<h2>Customize your dashboard</h2><p class="muted">Choose the metrics you want to see.</p><div class="checks">' + CARDS.map(([id, title, icon]) => '<label class="check-row">' + '<input type="checkbox" data-card-toggle="' + id + '"' + (S.dash.hidden.includes(id) ? '' : ' checked') + '>' + I(icon) + '<span>' + esc(title) + '</span></label>').join('') + '</div><div class="row end"><button class="btn ghost" data-act="dash-all">Show all</button><button class="btn gold" data-act="dash-apply">Done</button></div>');
  });
  EG.act('dash-all', () => { $$('[data-card-toggle]').forEach(x => { x.checked = true; }); });
  EG.act('dash-apply', () => { S.dash.hidden = $$('[data-card-toggle]').filter(x => !x.checked).map(x => x.dataset.cardToggle); EG.save(); EG.closeDialog(); EG.rerender(); });

  // ---------- detail panels ----------
  const linkBtn = (type, id, label) => '<a class="chip" href="' + EG.targetHref({ type, id }) + '" data-act="dlg-close-go">' + esc(label) + IP('arrow') + '</a>';
  const tip = (txt) => '<li>' + IP('spark') + '<span>' + esc(txt) + '</span></li>';
  function planBtn(title, next) { const added = EG.inPlan(title); return '<button class="btn ' + (added ? 'ghost' : 'gold') + ' sm" data-act="detail-plan" data-title="' + esc(title) + '" data-next="' + esc(next || '') + '"' + (added ? ' disabled' : '') + '>' + (added ? IP('check') + 'In my plan' : IP('plus') + 'Add to Growth Plan') + '</button>'; }
  EG.act('detail-plan', (t) => { EG.addPlanItem({ kind: 'task', title: t.dataset.title, nextAction: t.dataset.next || '', due: EG.plusDays(7), source: 'dashboard' }); t.innerHTML = IP('check') + 'In my plan'; t.disabled = true; t.classList.remove('gold'); t.classList.add('ghost'); });
  function detail(id) {
    const c = ctx(); const { m, p, w, k, unit } = c;
    const title = (CARDS.find(x => x[0] === id) || [])[1] || 'Details';
    let h = '', after = null;
    if (id === 'readiness') {
      const rd = G.readiness(p); const a = C.assess(p); const st = G.stage5(p);
      h = '<div class="dt-hero"><div class="gauge-wrap">' + FX.gauge(rd.score === null ? 0 : rd.score / 100, 180) + '<div class="gauge-n">' + (rd.score === null ? '<b>—</b>' : EG.cu(rd.score, 'num')) + '<small>' + esc(rd.label) + '</small></div></div></div>' +
        '<h3>How the score works</h3><ul class="parts">' + rd.parts.map(x => '<li><div class="row between"><b>' + esc(x.label) + '</b><span>' + (x.pts === null ? 'Missing' : x.pts + ' / ' + x.max) + '</span></div><div class="meter"><i style="--w:' + (x.pts === null ? 0 : x.pts / x.max * 100) + '%"></i></div><small class="muted">' + esc(x.value) + (x.rule ? ' · ' + esc(x.rule) : '') + '</small></li>').join('') + '</ul>' +
        '<h3>Signals</h3><ul class="signals">' + a.signals.map(s => '<li class="sig ' + s.status + '"><span class="sig-dot"></span><span><b>' + esc(s.label) + '</b> ' + esc(s.value) + '<small>' + esc(s.note) + '</small></span>' + (s.status === 'missing' ? addBtn(s.fix || 'sales', 'Add') : '') + '</li>').join('') + '</ul>' +
        (st.next && st.next.length ? '<h3>What would change it</h3><ul class="tips">' + st.next.map(r => tip(r.label + (r.gap ? ' — ' + r.gap : ''))).join('') + '</ul>' : '') +
        '<div class="dt-actions">' + linkBtn('widget', 'readiness', 'Readiness checklist') + linkBtn('page', 'analysis', 'Assessment results') + '</div>';
    } else if (id === 'revenue') {
      if (m.sales === null) return EG.drawer(title, '<p class="muted">Add your monthly revenue first.</p>' + addBtn('sales', 'Add revenue'));
      const r = revSeries(c);
      h = '<div class="dt-big">' + EG.cu(m.sales * k, 'money') + '<small>' + unit + (k > 1 ? ' at this month’s pace' : '') + '</small></div><div class="chart" id="dt-chart" style="height:240px"></div><div class="legend"><span><i class="lg-solid"></i>Logged and this month</span><span><i class="lg-dash"></i>Moderate projection</span></div>' +
        '<h3>Log past months</h3><p class="muted small">Add real monthly revenue to see your true trend.</p><form id="rev-form" class="rev-form" novalidate><label>Month<input type="month" name="m" max="' + EG.today().slice(0, 7) + '" required></label><label>Revenue<span class="q-input"><span class="pre">$</span><input name="v" inputmode="decimal" required></span></label><button class="btn line sm" type="submit">Add</button></form>' +
        (r.log.length ? '<ul class="rev-list">' + w.revenueLog.slice().sort((a, b) => b.m.localeCompare(a.m)).map(x => '<li><span>' + esc(monthName(x.m)) + '</span><b>' + money(x.v) + '</b><button class="icon-btn sm" data-act="rev-del" data-m="' + esc(x.m) + '" aria-label="Remove ' + esc(monthName(x.m)) + '">' + IP('close') + '</button></li>').join('') + '</ul>' : '') +
        '<ul class="tips">' + tip('The projection uses the Moderate scenario. Change it in the Growth Simulator.') + '</ul><div class="dt-actions">' + linkBtn('page', 'simulator', 'Growth Simulator') + linkBtn('tool', 'forecast', 'Demand forecast') + '</div>';
      after = (d) => { EG.lineChart($('#dt-chart', d), { series: [{ name: 'Logged', color: '#D4AF37', data: r.logged.map((y, i) => ({ x: r.labels[i], y })) }].concat([{ name: 'Projected', color: '#F5D98B', dash: true, data: r.vals.map((y, i) => ({ x: r.labels[i], y })) }]), xLabel: (x) => monthName(x), xShort: (x) => monthName(x, true), zero: false, h: 240 }); };
    } else if (id === 'profit') {
      if (m.profitMargin === undefined || m.profitMargin === null) return EG.drawer(title, '<p class="muted">Needs your sales, margin and profit.</p>' + addBtn('profit', 'Add profit'));
      const vc = 100 - m.cm, fx = m.fixed / m.sales * 100, pf = m.profitMargin;
      h = '<div class="dt-big">' + EG.cu(pf, 'pct') + '<small> profit margin</small></div><p class="muted">Where each $100 of sales goes</p><div class="stack" role="img" aria-label="Per-sale costs $' + Math.round(vc) + ', fixed costs $' + Math.round(fx) + ', profit $' + Math.round(pf) + '"><i class="slate" style="--w:' + clamp(vc, 0, 100) + '%"><span>$' + Math.round(vc) + '</span></i><i class="ant" style="--w:' + clamp(fx, 0, 100) + '%"><span>$' + Math.round(fx) + '</span></i>' + (pf > 0 ? '<i class="gold" style="--w:' + clamp(pf, 0, 100) + '%"><span>$' + Math.round(pf) + '</span></i>' : '') + '</div><div class="legend"><span><i class="slate"></i>Per-sale costs</span><span><i class="ant"></i>Fixed costs</span><span><i class="gold"></i>Profit</span></div>' +
        '<dl class="facts"><div><dt>Contribution margin</dt><dd>' + pct(m.cm) + '</dd></div><div><dt>Fixed costs</dt><dd>' + money(m.fixed * k) + unit + '</dd></div><div><dt>Profit</dt><dd>' + EG.signed(m.profit * k) + unit + '</dd></div><div><dt>Break-even sales</dt><dd>' + money(m.fixed / (m.cm / 100)) + '/mo</dd></div></dl>' +
        '<h3>Recommendations</h3><ul class="tips">' + (pf < 10 ? tip('Review prices on your top sellers: +2% ≈ ' + money(m.sales * 0.02) + ' a month.') + tip('Renegotiate one large fixed cost; 5% off saves ' + money(m.fixed * 0.05) + ' a month.') : tip('Protect the margin: check supplier prices each quarter.') + tip('Reinvest part of the profit into your cash reserve.')) + '</ul>' +
        '<div class="dt-actions">' + planBtn(pf < 10 ? 'Review prices on my top 10 sellers' : 'Check supplier prices this quarter', pf < 10 ? 'List current price, cost and margin for each.' : 'Compare last quarter’s unit costs.') + linkBtn('tool', 'margin', 'Margin calculator') + linkBtn('tool', 'pricing', 'Price change') + linkBtn('tool', 'expense', 'Expense optimizer') + linkBtn('tool', 'breakeven', 'Break-even') + '</div>';
    } else if (id === 'cash') {
      if (m.sales === null || m.cm === null || m.fixed === null) return EG.drawer(title, '<p class="muted">Needs your sales, margin and costs.</p>' + addBtn('cm', 'Add margin'));
      const out = (m.sales * (1 - m.cm / 100) + m.fixed) * k;
      h = EG.vbars([{ l: 'Cash in', v: m.sales * k, c: 'gold' }, { l: 'Per-sale costs', v: m.sales * (1 - m.cm / 100) * k, c: 'slate' }, { l: 'Fixed costs', v: m.fixed * k, c: 'ant' }, { l: 'Net', v: m.profit * k, c: m.profit >= 0 ? 'champ' : 'slate' }], { h: 170, label: 'Cash in and out for the period' }) +
        '<p class="muted small">Estimated from your sales, margin and fixed costs. Loan payments and owner draws aren’t included.</p>' +
        (m.cashMonths !== undefined ? '<div class="dt-row">' + FX.ring(clamp(m.cashMonths / 6, 0, 1), 92, 9) + '<div><b class="dt-big sm">' + esc(EG.monthsLabel(m.cashMonths)) + '</b><small class="muted">of fixed costs in the bank · aim for 3 to 6 months</small></div></div>' : addBtn('cash', 'Add cash on hand')) +
        '<h3>Recommendations</h3><ul class="tips">' + (m.cashMonths !== undefined && m.cashMonths < 3 ? tip('Move a fixed amount into a reserve account every week.') : tip('Your cushion can absorb a measured growth test.')) + tip('Check the runway before any big expense.') + '</ul>' +
        '<div class="dt-actions">' + planBtn('Start an automatic cash reserve', 'Set a weekly transfer to a separate account.') + linkBtn('calc', 'runway', 'Cash runway') + linkBtn('guide', 'cash-reserve', 'Cash reserve guide') + linkBtn('lesson', 'cash-flow', 'Cash flow lesson') + '</div>';
    } else if (id === 'capacity') {
      const pk = m.peak;
      h = '<div class="dt-row"><div><b class="dt-big sm">' + (m.employees !== null ? num(m.employees) + ' people' : 'Team size —') + '</b>' + (m.revPerEmployee ? '<small class="muted">' + money(m.revPerEmployee) + ' in sales per person each month</small>' : '') + '</div></div>' +
        (pk !== null ? '<div class="blocks lg" role="img" aria-label="' + pct(pk, 0) + ' full at busy times">' + Array.from({ length: 10 }, (_, i) => '<i class="' + (i < Math.floor(pk / 10) ? 'on' : i < pk / 10 ? 'part' : '') + '"></i>').join('') + '</div><p class="muted">' + pct(pk, 0) + ' full at your busiest times</p>' : addBtn('peakUtil', 'Add how full you are')) +
        '<h3>Recommendations</h3><ul class="tips">' + (pk !== null && pk >= 85 ? tip('Busy times are near full. Test a part-time hire for those hours.') + tip('Move some demand into quieter days before adding space.') : pk !== null && pk < 60 ? tip('You have open capacity. Fill quieter hours before hiring.') : tip('Track busy hours for two weeks to see where help is needed.')) + '</ul>' +
        '<div class="dt-actions">' + planBtn(pk !== null && pk >= 85 ? 'Test a part-time hire for peak hours' : 'Track busy hours for two weeks', pk !== null && pk >= 85 ? 'Run the hiring numbers first.' : 'Use the staffing planner template.') + linkBtn('calc', 'hiring', 'Hiring calculator') + linkBtn('widget', 'timeline', 'Hiring timeline') + linkBtn('tool', 'utilization', 'Space utilization') + linkBtn('tool', 'productivity', 'Productivity') + '</div>';
    } else if (id === 'inventory') {
      if (!INV_TYPES.includes(p.type)) h = '<p class="muted">Service businesses usually count supplies as per-sale costs, so there’s no stock to track here.</p><div class="dt-actions">' + linkBtn('tool', 'margin', 'Margin calculator') + '</div>';
      else if (m.invDays === undefined) h = '<p class="muted">Add your inventory value to see days of stock.</p>' + addBtn('invValue', 'Add inventory');
      else {
        const d = m.invDays, turns = m.cogs * 12 / m.inventory;
        h = '<div class="dt-big">' + EG.cu(d, 'num') + '<small> days of stock</small></div><div class="track lg" aria-hidden="true"><i class="band" style="left:25%;width:25%"></i><i class="mk" style="left:' + clamp(d / 120 * 100, 0, 100).toFixed(1) + '%"></i></div><div class="g-scale"><span>0</span><span>30</span><span>60</span><span>90</span><span>120 days</span></div>' +
          '<dl class="facts"><div><dt>Inventory value</dt><dd>' + money(m.inventory) + '</dd></div><div><dt>Turns per year</dt><dd>' + one(turns) + '</dd></div><div><dt>Cost of goods</dt><dd>' + money(m.cogs) + '/mo</dd></div></dl>' +
          '<h3>Recommendations</h3><ul class="tips">' + (d > 75 ? tip('Trimming to 45 days would free about ' + money(m.inventory - m.cogs / 30 * 45) + '.') + tip('Mark down slow movers before reordering.') : d < 20 ? tip('Order top sellers at their reorder point to avoid stockouts.') : tip('Keep reordering by reorder point, not by feel.')) + '</ul>' +
          '<div class="dt-actions">' + planBtn(d > 75 ? 'Clear slow-moving stock' : 'Set reorder points for top sellers', d > 75 ? 'List items with over 90 days of supply.' : 'Use the inventory calculator for each.') + linkBtn('calc', 'inventory', 'Inventory calculator') + linkBtn('tool', 'turnover', 'Turnover analysis') + linkBtn('tool', 'supplier', 'Supplier comparison') + linkBtn('guide', 'slow-movers', 'Slow movers guide') + '</div>';
      }
    } else if (id === 'funnel') {
      const f = funnel(c);
      if (!f) h = '<p class="muted">No marketing spend recorded yet.</p>' + addBtn('custSpend', 'Add marketing');
      else {
        const be = f.per ? Math.ceil(f.spend / f.per) : null;
        h = funnelHTML(f, k, false) + '<p class="muted small">' + mtag('Estimate') + ' Assumes ' + money(G.ASSUME.costPerLead) + ' per lead and 15% of leads buying. Adjust both in the Growth Simulator.</p>' +
          '<h3>Recommendations</h3><ul class="tips">' + (be ? tip('Your monthly spend breaks even at ' + be + ' new customers on first purchases.') : '') + tip('Trace every new customer to a source for one month.') + '</ul>' +
          '<div class="dt-actions">' + planBtn('Run one tracked marketing test', 'Pick one channel, set a budget and a break-even target.') + linkBtn('calc', 'marketing', 'Marketing calculator') + linkBtn('widget', 'campaign', 'Campaign builder') + linkBtn('tool', 'roas', 'Ad return') + linkBtn('tool', 'funnel', 'Funnel') + '</div>';
      }
    } else if (id === 'potential') {
      if (m.sales === null || m.cm === null) return EG.drawer(title, '<p class="muted">Needs revenue and margin.</p>' + addBtn('sales', 'Add revenue'));
      const s = simFor(p, w);
      const row = (lab, f) => '<tr><th scope="row">' + esc(lab) + '</th>' + ['conservative', 'moderate', 'aggressive'].map(x => '<td>' + f(s.out[x]) + '</td>').join('') + '</tr>';
      h = '<div class="scroll"><table class="ctable"><thead><tr><th></th><th>Conservative</th><th>Moderate</th><th>Aggressive</th></tr></thead><tbody>' +
        row('Profit change' + unit, r => EG.signed(r.dProfit * k)) + row('Monthly profit', r => money(r.profit)) + row('Lowest cash', r => money(r.minCash)) + row('Pays back in', r => r.payback ? r.payback + ' mo' : '—') + row('First-year return', r => r.roi === null ? '—' : pct(r.roi, 0)) + '</tbody></table></div>' +
        '<ul class="tips">' + tip('Budget available: ' + (m.budget !== null ? money(m.budget) : 'not added')) + (s.out.aggressive.minCash < 0 ? tip('The aggressive plan runs cash below zero — size the step down or stage it.') : tip('Every scenario keeps cash above zero.')) + '</ul>' +
        '<div class="dt-actions">' + linkBtn('page', 'simulator', 'Open the simulator') + linkBtn('widget', 'readiness', 'Readiness checklist') + '</div>';
    }
    EG.drawer(title, h, (d) => { EG.countUps(d); if (after) after(d); });
  }
  EG.act('mcard', (t) => detail(t.dataset.id));
  EG.onSubmit('rev-form', (f) => {
    const mth = f.elements.namedItem('m').value, v = n(f.elements.namedItem('v').value);
    if (!/^\d{4}-\d{2}$/.test(mth)) { EG.toast('Pick a month'); return; }
    if (v === null || v < 0) { EG.toast('Enter revenue as a number'); return; }
    if (mth >= EG.today().slice(0, 7)) { EG.toast('Pick a past month; this month uses your answers'); return; }
    const w = EG.W(); w.revenueLog = w.revenueLog.filter(x => x.m !== mth).concat([{ m: mth, v }]); EG.save();
    EG.closeDialog(); detail('revenue'); if (EG.current.route === 'dashboard') { const cardEl = $('[data-card="revenue"] .mc-body'); if (cardEl) cardEl.innerHTML = cardBody('revenue', ctx()).body; }
  });
  EG.act('rev-del', (t) => { const w = EG.W(); w.revenueLog = w.revenueLog.filter(x => x.m !== t.dataset.m); EG.save(); EG.closeDialog(); detail('revenue'); });

  // ---------- 90-day roadmap ----------
  const STATUS = { todo: 'Not started', doing: 'In progress', done: 'Done' };
  function msHTML(it, w, i) {
    const s = w.roadmap[it.id] || 'todo';
    return '<article class="ms glass ' + s + '" data-ms="' + it.id + '" data-reveal style="--d:' + i * 60 + 'ms"><header><button class="ms-check" data-act="ms-cycle" data-id="' + it.id + '" aria-label="' + esc(it.a) + ': ' + STATUS[s] + '. Change status">' + IP('check') + '</button><h3>' + esc(it.a) + '</h3><span class="ms-status">' + STATUS[s] + '</span></header>' +
      '<dl class="ms-facts"><div><dt>' + IP('coins') + 'Cost</dt><dd>' + esc(it.cost) + '</dd></div><div><dt>' + IP('trend') + 'Benefit</dt><dd>' + esc(it.ben) + '</dd></div><div><dt>' + IP('clock') + 'Time</dt><dd>' + esc(it.time) + '</dd></div><div><dt>' + IP('target') + 'Success target</dt><dd>' + esc(it.target) + '</dd></div></dl>' +
      '<div class="ms-foot"><div class="ms-links">' + it.links.map(l => '<a class="chip" href="' + EG.targetHref(l) + '">' + esc(l.label) + '</a>').join('') + '</div>' + (EG.inPlan(it.a) ? '<span class="muted small">' + IP('check') + 'In My Plan</span>' : '<button class="btn sm ghost" data-act="ms-plan" data-id="' + it.id + '">' + IP('plus') + 'Add to My Plan</button>') + '</div></article>';
  }
  EG.page('roadmap', () => {
    const w = EG.W();
    if (!w || !EG.hasProfile(w.profile)) { main.innerHTML = EG.emptyStart('Your 90-day roadmap', 'Take the Growth Assessment and we’ll build a personalized 30/60/90-day path.'); return '90-day roadmap'; }
    const rm = H.roadmap(w.profile);
    const all = rm.reduce((a, ph) => a.concat(ph.items), []);
    const done = all.filter(it => w.roadmap[it.id] === 'done').length;
    const prog = all.length ? done / all.length : 0;
    EG.current.rm = rm;
    main.innerHTML = '<div class="page"><header class="page-head rm-head" data-reveal><div><p class="eyebrow">Personalized for ' + esc(w.profile.name || 'your business') + '</p><h1>Your 90-day roadmap</h1><p class="muted">Three phases. Clear targets. Check off as you go.</p></div><div class="rm-prog">' + FX.ring(prog, 104, 9) + '<div><b id="rm-count">' + done + ' of ' + all.length + '</b><small>milestones done</small></div></div></header>' +
      '<div class="rm-path"><svg class="rm-line" viewBox="0 0 40 1000" preserveAspectRatio="none" aria-hidden="true"><path d="M20 0 C 36 120, 4 240, 20 360 S 36 600, 20 720 S 4 900, 20 1000" fill="none" stroke="rgba(212,175,55,.2)" stroke-width="2" vector-effect="non-scaling-stroke"/><path class="rm-fill" d="M20 0 C 36 120, 4 240, 20 360 S 36 600, 20 720 S 4 900, 20 1000" fill="none" stroke="url(#gStrokeV)" stroke-width="3" vector-effect="non-scaling-stroke" pathLength="1" style="--p:' + prog.toFixed(3) + '"/></svg>' +
      rm.map((ph, pi) => '<section class="rm-phase"><div class="rm-marker" aria-hidden="true">' + [30, 60, 90][pi] + '</div><header data-reveal><p class="eyebrow">' + esc(ph.days) + '</p><h2>' + esc(ph.title) + '</h2></header><div class="rm-items">' + ph.items.map((it, i) => msHTML(it, w, i)).join('') + '</div></section>').join('') +
      '</div><p class="muted small center">Milestones update as your numbers change. <a href="#plan">Open My Plan</a></p></div>';
    return '90-day roadmap';
  });
  function findMs(id) { const rm = EG.current.rm || []; for (const ph of rm) for (const it of ph.items) if (it.id === id) return it; return null; }
  EG.act('ms-cycle', (t) => {
    const w = EG.W(); const id = t.dataset.id; const cur = w.roadmap[id] || 'todo';
    const nx = cur === 'todo' ? 'doing' : cur === 'doing' ? 'done' : 'todo';
    if (nx === 'todo') delete w.roadmap[id]; else w.roadmap[id] = nx;
    EG.save();
    const card = t.closest('.ms'); const it = findMs(id);
    card.classList.remove('todo', 'doing', 'done'); card.classList.add(nx);
    if (nx === 'done' && !FX.reduce()) { card.classList.add('just-done'); setTimeout(() => card.classList.remove('just-done'), 900); }
    $('.ms-status', card).textContent = STATUS[nx];
    t.setAttribute('aria-label', (it ? it.a : 'Milestone') + ': ' + STATUS[nx] + '. Change status');
    const rm = EG.current.rm || []; const all = rm.reduce((a, ph) => a.concat(ph.items), []); const done = all.filter(x => w.roadmap[x.id] === 'done').length;
    const prog = all.length ? done / all.length : 0;
    $('#rm-count').textContent = done + ' of ' + all.length;
    const arc = $('.rm-prog .ring-arc'); if (arc) { const c = Number(arc.getAttribute('stroke-dasharray')); arc.style.strokeDashoffset = (c * (1 - prog)).toFixed(1); }
    const fill = $('.rm-fill'); if (fill) fill.style.setProperty('--p', prog.toFixed(3));
    if (nx === 'done') EG.toast('Milestone complete');
  });
  EG.act('ms-plan', (t) => { const it = findMs(t.dataset.id); if (!it) return; EG.addPlanItem({ kind: 'task', title: it.a, nextAction: 'Target: ' + it.target + (it.cost && it.cost !== '$0' ? ' · Cost: ' + it.cost : ''), due: EG.plusDays(14), source: 'roadmap' }); t.outerHTML = '<span class="muted small">' + IP('check') + 'In My Plan</span>'; });
})();
