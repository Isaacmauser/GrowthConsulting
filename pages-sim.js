/* Expansion Guide — Simulators: index, Growth Simulator, the five core calculators and twenty quick tools. */
(() => {
  'use strict';
  const EG = window.EG;
  const { C, K, G, H, FX, $, $$, esc, money, pct, one, num, rate, n, I, IP, S, clamp } = EG;
  const main = EG.main;
  const AREA_NAME = { hiring: 'Hiring', inventory: 'Inventory', marketing: 'Marketing', customers: 'Customers', space: 'Space', finance: 'Finance', hr: 'People', tech: 'Technology' };
  const CALC_ICON = { hiring: 'people', inventory: 'boxes', space: 'building', marketing: 'megaphone', runway: 'coins' };
  const SHADE = { conservative: 'champ', moderate: 'gold', aggressive: 'ant' };
  const SHADE_HEX = { conservative: '#F5D98B', moderate: '#D4AF37', aggressive: '#B08530' };
  const SCN = [['conservative', 'Conservative'], ['moderate', 'Moderate'], ['aggressive', 'Aggressive']];
  let raf = 0;
  const later = (f) => { cancelAnimationFrame(raf); raf = requestAnimationFrame(f); };

  // ---------- calculator state (unchanged shape) ----------
  function cstate(id, create) {
    const w = create ? EG.ensureActive() : EG.W();
    if (!w) return { current: {}, overrides: {}, active: 'proposed' };
    if (!w.calcs[id]) { if (!create) return { current: {}, overrides: {}, active: 'proposed' }; w.calcs[id] = { current: {}, overrides: {}, active: 'proposed' }; }
    return w.calcs[id];
  }
  function inputsFor(id) { const w = EG.W(); return C.scenarioInputs(id, w ? w.profile : null, w ? w.calcs[id] : null); }
  EG.cstate = cstate; EG.inputsFor = inputsFor;
  function headline(id, r) {
    if (!r || !r.ok) return [];
    if (id === 'hiring') return [{ l: 'Monthly cost', v: money(r.monthlyCost) }, { l: 'Sales needed', v: r.salesNeeded === null ? '—' : money(r.salesNeeded) }];
    if (id === 'inventory') return [{ l: r.orderNow ? 'Order now' : 'Order in ' + one(r.daysUntil) + ' days', v: num(r.suggested) + ' units' }, { l: 'Cash', v: money(r.cash) }];
    if (id === 'space') return [{ l: 'Sales needed', v: r.salesNeeded === null ? '—' : money(r.salesNeeded) + '/mo' }, { l: 'Upfront', v: money(r.upfront) }];
    if (id === 'marketing') return [{ l: 'Customers', v: one(r.customers) }, { l: 'After spend', v: money(r.contribution) }];
    if (id === 'runway') return [{ l: 'Cash after', v: money(r.after) }, { l: 'Runway', v: runwayText(r) }];
    return [];
  }
  const runwayText = (r) => (r.short ? 'None' : r.generatesCash ? 'Not limited' : one(r.runwayMonths) + ' months');
  EG.calcHeadline = headline;

  // ---------- index ----------
  EG.page('simulators', (arg, q) => {
    const w = EG.W(); const area = q && q.area && AREA_NAME[q.area] ? q.area : 'all';
    const calcs = Object.keys(C.DEFS).map((id, i) => {
      const d = C.DEFS[id]; let last = '';
      if (w && (w.calcs[id] || EG.hasProfile(w.profile))) { const r = C.run(id, inputsFor(id).proposed); if (r.ok) last = headline(id, r).map(x => x.l + ': ' + x.v).join(' · '); }
      return '<a class="tool-card glass" href="#calc-' + id + '" data-reveal style="--d:' + i * 50 + 'ms"><span class="tc-ic">' + I(CALC_ICON[id], 'lg') + '</span><b>' + esc(d.question) + '</b><small>' + esc(d.title) + ' calculator</small>' + (last ? '<span class="tc-live">' + esc(last) + '</span>' : '') + '<span class="tc-go">' + IP('arrow') + '</span></a>';
    }).join('');
    const minis = G.MINI.filter(m => area === 'all' || m.area === area).map((m, i) => '<a class="mini-card" href="#tool-' + m.id + '" data-reveal style="--d:' + (i % 8) * 30 + 'ms"><span class="mc-area">' + esc(AREA_NAME[m.area] || '') + '</span><b>' + esc(m.title) + '</b><small>' + esc(m.q) + '</small>' + IP('arrow') + '</a>').join('');
    let preview = '';
    if (w && EG.hasProfile(w.profile) && EG.simFor) { const s = EG.simFor(w.profile, w); preview = EG.vbars(SCN.map(([k, l]) => ({ l, v: s.out[k].dProfit, c: SHADE[k], t: EG.signed(s.out[k].dProfit) })), { h: 90, label: 'Monthly profit change by scenario' }); }
    main.innerHTML = '<div class="page wide"><header class="page-head" data-reveal><p class="eyebrow">Simulators</p><h1>Test every decision first</h1><p class="muted">Drag a slider. See the result. Twenty-five tools.</p></header>' +
      '<a class="sim-hero glass" href="#simulator" data-reveal><div class="sim-hero-bg" aria-hidden="true"></div><div class="sim-hero-copy"><p class="eyebrow">Flagship</p><h2>Growth Simulator</h2><p>Three scenarios, side by side. Profit, cash, payback and return.</p><span class="btn gold">Open the simulator ' + IP('arrow') + '</span></div><div class="sim-hero-vis">' + (preview || FX.scene('finance')) + '</div></a>' +
      '<section class="sec-tight"><div class="sec-head"><h2>Core calculators</h2></div><div class="tool-cards">' + calcs + '</div></section>' +
      '<section class="sec-tight" id="quick"><div class="sec-head row between"><h2>Quick tools</h2></div><div class="chips" role="group" aria-label="Filter quick tools">' + ['all'].concat(Object.keys(AREA_NAME)).map(a => '<a class="chip" href="#simulators' + (a === 'all' ? '' : '-area-' + a) + '" aria-pressed="' + (area === a) + '">' + esc(a === 'all' ? 'All' : AREA_NAME[a]) + '</a>').join('') + '</div><div class="mini-grid">' + minis + '</div></section></div>';
    FX.ribbons($('.sim-hero-bg'), 'soft', { h: 240 });
    if (q && q.area) setTimeout(() => { const el = $('#quick'); if (el) el.scrollIntoView({ block: 'start' }); }, 30);
    return 'Simulators';
  });

  // ---------- Growth Simulator ----------
  function simState() {
    const w = EG.ensureActive();
    if (!w.sim || typeof w.sim !== 'object') w.sim = {};
    const s = w.sim;
    if (!s.levers) s.levers = { conservative: {}, moderate: {}, aggressive: {} };
    SCN.forEach(([k]) => { if (!s.levers[k]) s.levers[k] = {}; });
    if (!s.base) s.base = {}; if (!s.assume) s.assume = {}; if (!Array.isArray(s.saved)) s.saved = [];
    if (!s.active) s.active = 'moderate';
    return s;
  }
  function simModel() {
    const w = EG.W(); const p = w ? w.profile : null; const s = simState();
    const b0 = G.simBase(p);
    const b = Object.assign({}, b0);
    if (s.base.sales !== undefined && s.base.sales !== null && b0.sales > 0) { b.customers = b0.customers * s.base.sales / b0.sales; b.sales = s.base.sales; }
    if (s.base.cm !== undefined && s.base.cm !== null) { b.cm = s.base.cm; b.varCost = b.price * (1 - b.cm / 100); }
    if (s.base.fixed !== undefined && s.base.fixed !== null) b.fixed = s.base.fixed;
    if (s.base.cash !== undefined && s.base.cash !== null) b.cash = s.base.cash;
    const defs = G.simDefaults(b);
    const L = {}, out = {};
    SCN.forEach(([k]) => { L[k] = Object.assign({}, defs[k], s.levers[k]); out[k] = G.simulate(b, L[k], s.assume); });
    return { b, b0, defs, L, out, s, p };
  }
  function leverFields(b) {
    const big = (x, floor) => Math.max(floor, Math.ceil(x / 1000) * 1000);
    return [
      { k: 'sales', l: 'Current monthly revenue', min: 0, max: big(b.sales * 3, 50000), step: 500, scale: 'sq', pre: '$', kind: 'money', base: true, info: 'Your starting point. Shared by all three scenarios.' },
      { k: 'price', l: 'Pricing change', min: -20, max: 30, step: 1, suf: '%', kind: 'pct', info: 'A price rise loses some customers; see Assumptions.' },
      { k: 'volume', l: 'Customer growth', min: -30, max: 100, step: 1, suf: '%', kind: 'pct' },
      { k: 'mkt', l: 'Added marketing budget', min: 0, max: big(b.sales * 0.2, 5000), step: 50, scale: 'sq', pre: '$', suf: '/mo', kind: 'money' },
      { k: 'conv', l: 'Lead conversion rate', min: 0, max: 60, step: 1, suf: '%', kind: 'pct' },
      { k: 'employees', l: 'Team size', min: 1, max: Math.max(30, b.employees * 3), step: 1, kind: 'num', suf: 'people' },
      { k: 'wage', l: 'Wage for new hires', min: 7, max: 60, step: 0.5, pre: '$', suf: '/hr', kind: 'money' },
      { k: 'opex', l: 'Operating expenses', min: 0, max: big(b.fixed * 3, 10000), step: 100, scale: 'sq', pre: '$', suf: '/mo', kind: 'money', info: 'Your current fixed costs, before any new rent, staff or marketing.' },
      { k: 'rent', l: 'Added rent or space', min: 0, max: 20000, step: 50, scale: 'sq', pre: '$', suf: '/mo', kind: 'money', info: 'Adding space raises capacity (see Assumptions).' },
      { k: 'inventory', l: 'Inventory purchase', min: 0, max: big(b.sales * 2, 20000), step: 500, scale: 'sq', pre: '$', kind: 'money', info: 'One-time cash out, recovered as it sells.' },
      { k: 'invest', l: 'Expansion investment', min: 0, max: big(b.sales * 3, 50000), step: 500, scale: 'sq', pre: '$', kind: 'money', info: 'One-time: equipment, fit-out, launch costs.' }
    ];
  }
  const ASSUME_F = [
    { k: 'cm', l: 'Contribution margin', min: 5, max: 95, step: 1, suf: '%', kind: 'pct', base: true },
    { k: 'fixed', l: 'Current fixed costs', min: 0, max: 300000, step: 100, scale: 'sq', pre: '$', suf: '/mo', kind: 'money', base: true },
    { k: 'cash', l: 'Cash on hand', min: 0, max: 1000000, step: 500, scale: 'sq', pre: '$', kind: 'money', base: true },
    { k: 'costPerLead', l: 'Cost per lead', min: 1, max: 500, step: 1, pre: '$', kind: 'money' },
    { k: 'hireHours', l: 'Hours per new hire', min: 5, max: 45, step: 1, suf: 'hrs/wk', kind: 'num' },
    { k: 'burden', l: 'Employer costs on wages', min: 0, max: 40, step: 0.5, suf: '%', kind: 'pct' },
    { k: 'elasticity', l: 'Customers lost per 1% price rise', min: 0, max: 3, step: 0.1, suf: '%', kind: 'num', info: '0.5 means a 10% price rise loses 5% of customers.' },
    { k: 'spaceCapacity', l: 'Capacity added by new space', min: 0, max: 200, step: 5, suf: '%', kind: 'pct' },
    { k: 'rampMonths', l: 'Months to full effect', min: 1, max: 12, step: 1, suf: 'months', kind: 'num' },
    { k: 'invSellMonths', l: 'Months to sell new inventory', min: 1, max: 12, step: 1, suf: 'months', kind: 'num' }
  ];
  function outRows(o, b) {
    return [
      ['Monthly profit', 'profit', o.profit, 'money'], ['Change vs. today', 'dprofit', o.dProfit, 'signed'], ['Annual revenue', 'annual', o.annualRevenue, 'compact'],
      ['Operating costs', 'opcost', o.operatingCosts, 'money'], ['Break-even point', 'be', o.breakEven === null ? NaN : o.breakEven, 'money'], ['Sales required', 'req', o.salesRequired, 'money'],
      ['Cash at month 12', 'cash12', o.cash12, 'money'], ['Lowest cash', 'mincash', o.minCash, 'money'], ['Return on investment', 'roi', o.roi === null ? NaN : o.roi, 'pct0'], ['Payback period', 'payback', o.payback === null ? NaN : o.payback, 'mo']
    ];
  }
  const INFO_ROWS = { be: 'Monthly sales needed to cover all costs at the new price.', req: 'Extra monthly sales needed to cover the new monthly costs.', roi: 'First-year gain minus the investment, divided by the investment.', payback: 'Months until extra profit repays the one-time investment.', mincash: 'The lowest bank balance over the next 12 months.' };
  function cell(v, f, id) { return Number.isFinite(v) ? EG.cu(v, f, id) : '<b>—</b>'; }
  function simResults(md) {
    const { out, b, s } = md;
    const act = s.active;
    const o = out[act];
    const warn = [];
    if (o.unmet > 0.5) warn.push('Demand exceeds capacity by about ' + num(Math.round(o.unmet)) + ' customers a month. Add staff or space.');
    if (o.minCash < 0) warn.push('Cash drops below zero in month ' + o.minMonth + '. Stage the plan or reduce one-time costs.');
    if (o.payback !== null && o.payback > 24) warn.push('Payback takes more than two years.');
    if (o.dProfit < 0) warn.push('This scenario earns less than today.');
    const heads = [['Monthly profit', o.profit, 'money'], ['Annual revenue', o.annualRevenue, 'compact'], ['Payback', o.payback === null ? NaN : o.payback, 'mo'], ['First-year return', o.roi === null ? NaN : o.roi, 'pct0']];
    const rows = outRows(o, b).map((r, i) => '<tr><th scope="row">' + esc(r[0]) + (INFO_ROWS[r[1]] ? EG.infoTip(INFO_ROWS[r[1]]) : '') + '</th>' + SCN.map(([k]) => { const x = outRows(out[k], b)[i]; return '<td class="' + SHADE[k] + (k === act ? ' on' : '') + '">' + cell(x[2], x[3], 'o-' + x[1] + '-' + k) + '</td>'; }).join('') + '</tr>').join('');
    return '<div class="sim-heads">' + heads.map((h, i) => '<div class="sh glass' + (i === 0 ? ' gold-edge' : '') + '"><small>' + esc(h[0]) + '</small>' + cell(h[1], h[2], 'h-' + i) + '</div>').join('') + '</div>' +
      (warn.length ? '<ul class="warns">' + warn.map(x => '<li>' + IP('flag') + '<span>' + esc(x) + '</span></li>').join('') + '</ul>' : '<p class="ok-note">' + IP('check') + 'Cash stays above zero for 12 months.</p>') +
      '<div class="scroll"><table class="ctable sim-table"><caption class="sr">Three scenarios compared</caption><thead><tr><th scope="col">Result</th>' + SCN.map(([k, l]) => '<th scope="col" class="' + SHADE[k] + (k === act ? ' on' : '') + '"><i class="sw ' + SHADE[k] + '"></i>' + l + '</th>').join('') + '</tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<div class="sim-charts"><div class="glass chart-box"><h3>Cash over 12 months</h3><div class="chart" id="sim-cash" style="height:250px"></div><div class="legend">' + SCN.map(([k, l]) => '<span><i style="background:' + SHADE_HEX[k] + '"></i>' + l + '</span>').join('') + '</div></div>' +
      '<div class="glass chart-box"><h3>Monthly profit</h3>' + EG.vbars([{ l: 'Today', v: o.baseProfit, c: 'slate', t: EG.compact(o.baseProfit) }].concat(SCN.map(([k, l]) => ({ l, v: out[k].profit, c: SHADE[k], t: EG.compact(out[k].profit) }))), { h: 180, label: 'Monthly profit today and in each scenario' }) + '</div></div>';
  }
  function cmpPane(title, o, today, b) {
    const rows = today ? [['Monthly profit', o.baseProfit], ['Monthly revenue', b.sales], ['Operating costs', b.sales - o.baseProfit], ['Cash in 12 months', b.cash + o.baseProfit * 12]] : [['Monthly profit', o.profit], ['Monthly revenue', o.revenue], ['Operating costs', o.operatingCosts], ['Cash in 12 months', o.cash12]];
    return '<div class="cmp-in"><span class="sr">' + esc(title) + '</span>' + rows.map(r => '<div class="cmp-row"><span>' + esc(r[0]) + '</span><b>' + money(r[1]) + '</b></div>').join('') + '</div>';
  }
  function drawSimCash(md) {
    const el = $('#sim-cash'); if (!el) return;
    EG.lineChart(el, { series: SCN.map(([k, l]) => ({ name: l, color: SHADE_HEX[k], data: md.out[k].series.map(d => ({ x: d.m, y: d.cash })) })), xLabel: (x) => (x === 0 ? 'Now' : 'Month ' + x), xShort: (x) => (x === 0 ? 'Now' : x + 'm'), h: 250 });
  }
  function simFieldValue(f, md) {
    if (f.base) { const v = md.s.base[f.k]; return v !== undefined && v !== null ? v : md.b0[f.k]; }
    return md.L[md.s.active][f.k];
  }
  function renderLevers(md) {
    $('#sim-levers').innerHTML = leverFields(md.b0).map(f => { const changed = !f.base && md.s.levers[md.s.active][f.k] !== undefined; return EG.field('sim', f, simFieldValue(f, md), { changed }); }).join('');
  }
  function updateSim(full) {
    const md = simModel();
    EG.swap($('#sim-results'), simResults(md));
    drawSimCash(md);
    const a = $('#cmp-sim .cmp-a'), bb = $('#cmp-sim .cmp-b');
    if (a) a.innerHTML = cmpPane('Today', md.out.moderate, true, md.b);
    if (bb) bb.innerHTML = cmpPane(SCN.find(x => x[0] === md.s.active)[1] + ' scenario', md.out[md.s.active], false, md.b);
    const tag = $('#cmp-sim .cmp-tag.b'); if (tag) tag.textContent = SCN.find(x => x[0] === md.s.active)[1];
    if (full) renderLevers(md);
  }
  EG.page('simulator', () => {
    const md = simModel();
    const w = EG.W(); const p = w && w.profile;
    const est = md.b.est || {};
    main.innerHTML = '<div class="page wide"><nav class="crumbs" aria-label="Breadcrumb"><a href="#simulators">Simulators</a><span>/</span><span>Growth Simulator</span></nav>' +
      '<header class="page-head row between" data-reveal><div><p class="eyebrow">Growth Simulator</p><h1>Model your next 12 months</h1><p class="muted">' + (EG.hasProfile(p) ? 'Starting from ' + esc(EG.wsLabel(S.active)) + '.' : 'Using example numbers. <a href="#assessment">Add yours</a> for a real plan.') + (est.customers || est.employees ? ' Some starting numbers are estimates.' : '') + '</p></div>' +
      '<div class="row"><button class="btn gold" data-act="sim-save">' + IP('star') + 'Save This Scenario</button><button class="btn ghost" data-act="sim-reset">Reset</button></div></header>' +
      '<div class="sim">' +
      '<aside class="panel glass sim-side" aria-label="Scenario levers"><div class="seg scn" role="tablist" aria-label="Scenario to edit">' + SCN.map(([k, l]) => '<button role="tab" data-act="sim-scn" data-s="' + k + '" aria-selected="' + (md.s.active === k) + '" tabindex="' + (md.s.active === k ? 0 : -1) + '" aria-controls="sim-levers"><i class="sw ' + SHADE[k] + '"></i>' + l + '</button>').join('') + '</div>' +
      '<p class="seg-note">Editing <b id="sim-editing">' + esc(SCN.find(x => x[0] === md.s.active)[1]) + '</b>. Gold dots mark your changes.</p><div id="sim-levers" role="tabpanel"></div>' +
      '<details class="more" id="sim-assume"><summary>' + IP('sliders') + 'Edit assumptions</summary><div id="sim-assume-f">' + ASSUME_F.map(f => EG.field('sima', f, f.base ? (md.s.base[f.k] !== undefined ? md.s.base[f.k] : md.b0[f.k]) : (md.s.assume[f.k] !== undefined ? md.s.assume[f.k] : G.ASSUME[f.k]), { changed: f.base ? md.s.base[f.k] !== undefined : md.s.assume[f.k] !== undefined })).join('') + '<button class="btn sm ghost" data-act="sim-assume-reset">Restore defaults</button></div></details></aside>' +
      '<section class="sim-main" aria-live="polite"><div id="sim-results"></div>' +
      '<div class="glass chart-box"><h3>Before and after</h3><p class="muted small">Drag the handle to compare.</p>' + EG.compare('cmp-sim', cmpPane('Today', md.out.moderate, true, md.b), cmpPane('Scenario', md.out[md.s.active], false, md.b), ['Today', SCN.find(x => x[0] === md.s.active)[1]]) + '</div>' +
      '<div id="sim-saved">' + savedHTML(md.s) + '</div></section></div></div>';
    renderLevers(md);
    $('#sim-results').innerHTML = simResults(md); EG.countUps($('#sim-results'), 700);
    drawSimCash(md);
    EG.onResize(() => drawSimCash(simModel()));
    EG.scope('sim', { field: (k) => leverFields(simModel().b0).find(f => f.k === k), change: (k, v, f, fld) => {
      const s = simState(); if (v === null) return;
      if (f.base) s.base[k] = v; else s.levers[s.active][k] = v;
      fld.classList.add('changed'); EG.save(); later(() => updateSim(false));
    } });
    EG.scope('sima', { field: (k) => ASSUME_F.find(f => f.k === k), change: (k, v, f, fld) => { const s = simState(); if (v === null) return; if (f.base) s.base[k] = v; else s.assume[k] = v; fld.classList.add('changed'); EG.save(); later(() => updateSim(false)); } });
    return 'Growth Simulator';
  });
  function savedHTML(s) {
    if (!s.saved.length) return '';
    return '<div class="glass chart-box"><h3>Saved scenarios</h3><ul class="saved">' + s.saved.map(x => '<li><span><b>' + esc(x.name) + '</b><small>' + esc(x.summary) + '</small></span><span class="row"><button class="btn sm line" data-act="sim-load" data-id="' + x.id + '">Load</button><button class="btn sm ghost" data-act="sim-del" data-id="' + x.id + '" aria-label="Delete ' + esc(x.name) + '">' + IP('close') + '</button></span></li>').join('') + '</ul></div>';
  }
  EG.act('sim-scn', (t) => { const s = simState(); s.active = t.dataset.s; EG.save(); $$('[data-act="sim-scn"]').forEach(b => { const on = b.dataset.s === s.active; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }); $('#sim-editing').textContent = SCN.find(x => x[0] === s.active)[1]; updateSim(true); });
  EG.act('sim-reset', () => { const s = simState(); s.levers[s.active] = {}; s.base = {}; EG.save(); EG.toast('Scenario reset'); EG.rerender(); });
  EG.act('sim-assume-reset', () => { const s = simState(); s.assume = {}; ['cm', 'fixed', 'cash'].forEach(k => delete s.base[k]); EG.save(); EG.rerender(); setTimeout(() => { const d = $('#sim-assume'); if (d) d.open = true; }, 0); });
  EG.act('sim-save', () => {
    const md = simModel(); const s = md.s; const k = s.active; const o = md.out[k];
    const label = SCN.find(x => x[0] === k)[1];
    const name = label + ' · ' + EG.niceDate(EG.today());
    const summary = 'Profit ' + money(o.profit) + '/mo (' + EG.signed(o.dProfit) + ') · lowest cash ' + money(o.minCash) + (o.payback ? ' · payback ' + o.payback + ' mo' : '');
    s.saved.unshift({ id: EG.uid(), name, summary, active: k, levers: EG.clone(md.L[k]), base: EG.clone(s.base), assume: EG.clone(s.assume), at: Date.now() });
    s.saved = s.saved.slice(0, 12);
    EG.addPlanItem({ kind: 'sim', title: 'Growth Simulator: ' + name, nextAction: 'Decide whether to go ahead, and what you would test first.', due: EG.plusDays(7), source: 'simulator', lines: ['Monthly profit: ' + money(o.baseProfit) + ' → ' + money(o.profit), 'Annual revenue: ' + money(o.annualRevenue), 'Lowest cash: ' + money(o.minCash) + (o.minMonth ? ' (month ' + o.minMonth + ')' : ''), 'Payback: ' + (o.payback ? o.payback + ' months' : '—') + ' · First-year return: ' + (o.roi === null ? '—' : pct(o.roi, 0))] }, true);
    EG.save(); $('#sim-saved').innerHTML = savedHTML(s); EG.toast('Scenario saved to My Plan');
  });
  EG.act('sim-load', (t) => { const s = simState(); const x = s.saved.find(y => y.id === t.dataset.id); if (!x) return; s.active = x.active; s.levers[x.active] = EG.clone(x.levers); s.base = EG.clone(x.base || {}); s.assume = EG.clone(x.assume || {}); EG.save(); EG.rerender(); EG.toast('Scenario loaded'); });
  EG.act('sim-del', (t) => { const s = simState(); s.saved = s.saved.filter(y => y.id !== t.dataset.id); EG.save(); $('#sim-saved').innerHTML = savedHTML(s); });

  // ---------- core calculators ----------
  const PMAP = { hiring: { wage: 'hireWage', hours: 'hireHours', burden: 'hireBurden', margin: 'cm' }, inventory: { daily: 'invDaily', lead: 'invLead', safety: 'invSafety', stock: 'invStock', onOrder: 'invOnOrder', coverage: 'invCoverage', unitCost: 'invUnitCost' }, space: { margin: 'cm', rent: 'spaceExtraRent', setup: 'spaceSetup' }, marketing: { aov: 'custAov', margin: 'cm', spend: 'custSpend' }, runway: { cash: 'cash', inflows: 'sales', outflows: 'fixed' } };
  const UNIT_SUF = { '$/hour': '/hr', '$/month': '/mo', 'hours/week': 'hrs/wk', 'units/day': '/day', '$/unit': '/unit', '$/order': '', '%': '%', '$': '', 'days': 'days', 'units': 'units', 'people': '', 'customers': '' };
  function calcField(f) { return { k: f.key, l: f.label, min: f.min, max: f.max, step: f.step, kind: f.kind, pre: f.kind === 'money' ? '$' : '', suf: f.kind === 'pct' ? '%' : (UNIT_SUF[f.unit] !== undefined ? UNIT_SUF[f.unit] : f.unit || ''), optional: !!f.optional, info: f.help, scale: f.max - f.min >= 20000 ? 'sq' : 'lin' }; }
  function fmtField(f, v) {
    if (v === null || v === undefined || v === '') return 'blank';
    if (f.kind === 'money') return f.step < 1 ? rate(Number(v)) : money(Number(v));
    if (f.kind === 'pct') return pct(Number(v));
    return num(Number(v), Number(v) % 1 ? 1 : 0) + (f.unit ? ' ' + f.unit.replace('$/', 'per ') : '');
  }
  function srcInfo(id, scen, key, inp) {
    const st = cstate(id);
    const p = EG.P();
    const fromP = C.profileInputs(id, p);
    const pk = PMAP[id] && PMAP[id][key];
    const estimate = !!(p && p.estimates && pk && p.estimates[pk]);
    const f = C.DEFS[id].fields.find(x => x.key === key);
    if (scen === 'proposed') {
      const a = inp.current[key], b = inp.proposed[key];
      const same = (a === b) || (n(a) !== null && n(a) === n(b)) || ((a === null || a === undefined || a === '') && (b === null || b === undefined || b === ''));
      if (!same) return { text: 'Changed · was ' + fmtField(f, a), changed: true };
      return { text: 'Same as ' + C.DEFS[id].labels[0].toLowerCase(), changed: false };
    }
    if (st.current && key in st.current) return { text: 'Your entry', changed: false };
    if (key in fromP.current) return { text: 'From your answers' + (estimate ? ' · estimate' : ''), changed: false };
    return { text: f.actual ? 'After the campaign' : 'Example value — replace with yours', changed: false };
  }
  function heroes(id, r) {
    if (id === 'hiring') return [{ v: r.monthlyCost, f: 'money', l: 'Monthly hiring cost', gold: true }, { v: r.salesNeeded === null ? NaN : r.salesNeeded, f: 'money', l: 'Extra monthly sales needed' }];
    if (id === 'inventory') return [{ text: r.noSales ? '—' : r.orderNow ? 'Order now' : 'In ' + one(r.daysUntil) + ' days', l: 'When to reorder' }, { v: r.suggested, f: 'num', suf: ' units', l: 'Suggested order', gold: true }, { v: r.cash, f: 'money', l: 'Cash required' }];
    if (id === 'space') { const a = [{ v: r.salesNeeded === null ? NaN : r.salesNeeded, f: 'money', l: 'Extra monthly sales needed', gold: true }, { v: r.upfront, f: 'money', l: 'Upfront cash, paid once' }]; if (r.cushion !== null) a.push({ v: r.cushion, f: 'signed', l: 'Monthly cushion at expected sales' }); return a; }
    if (id === 'marketing') { const a = [{ v: r.customers, f: 'one', l: 'Expected customers' }, { v: r.cac === null ? NaN : r.cac, f: 'money', l: 'Cost per customer' }, { v: r.contribution, f: 'signed', l: 'Contribution after spend', gold: true }]; if (r.actual) a.push({ v: r.actual.contribution, f: 'signed', l: 'Actual contribution' }); return a; }
    if (id === 'runway') return [{ v: r.after, f: 'money', l: 'Cash right after the expense' }, { text: runwayText(r), l: 'Runway', gold: true }, { v: r.net, f: 'signed', l: 'Monthly cash flow' }];
    return [];
  }
  function verdict(id, r, ctx) {
    if (id === 'hiring') { if (r.projected) return r.extraProfit >= 0 ? { cls: 'good', text: 'Pays for itself at your projection' } : { cls: 'risk', text: 'Falls short at your projection' }; if (r.hours === 0 || r.marginZero) return null; const s = n(ctx.sales); if (!s) return null; const lift = r.salesNeeded / s * 100; return { cls: lift <= 5 ? 'good' : lift <= 15 ? 'watch' : 'risk', text: pct(lift) + ' lift on your current sales' }; }
    if (id === 'inventory') { if (r.noSales) return null; if (r.stockoutRisk) return { cls: 'risk', text: 'You may run out before a new order arrives' }; return r.orderNow ? { cls: 'watch', text: 'At or below your reorder point' } : { cls: 'good', text: 'Above your reorder point' }; }
    if (id === 'space') { if (r.cushion === null) return null; return r.cushion > 0 ? { cls: 'good', text: 'Covered at the sales you expect' } : { cls: 'risk', text: 'Not covered at the sales you expect' }; }
    if (id === 'marketing') { if (r.customers <= 0) return { cls: 'risk', text: 'No customers expected' }; return r.contribution >= 0 ? { cls: 'good', text: 'Estimate: pays back on first purchases' } : { cls: 'watch', text: 'Estimate: needs repeat visits to pay back' }; }
    if (id === 'runway') { if (r.short) return { cls: 'risk', text: 'The expense is more than your cash' }; if (r.generatesCash) return { cls: 'good', text: 'Cash keeps growing each month' }; return r.runwayMonths < 3 ? { cls: 'risk', text: 'Less than 3 months of runway' } : r.runwayMonths < 6 ? { cls: 'watch', text: 'A few months of runway' } : { cls: 'good', text: 'Six months or more of runway' }; }
    return null;
  }
  const VICON = { good: 'check', watch: 'flag', risk: 'close' };
  function visual(id, r, rc, rp, scen) {
    if (id === 'hiring') {
      if (r.hours === 0 || r.marginZero || !(r.salesNeeded > 0)) return '';
      if (r.projected) {
        const max = Math.max(r.salesNeeded, r.projected, r.monthlyCost) * 1.05;
        return '<div class="afford-stats"><div><small>Employee cost</small>' + EG.cu(r.monthlyCost, 'money', 'a1') + '</div><div><small>Profit margin</small>' + EG.cu(r.margin, 'pct0', 'a2') + '</div><div><small>Required revenue</small>' + EG.cu(r.salesNeeded, 'money', 'a3') + '</div><div><small>Projected revenue</small>' + EG.cu(r.projected, 'money', 'a4') + '</div><div class="hl ' + (r.extraProfit >= 0 ? 'up' : 'down') + '"><small>Monthly profit</small>' + EG.cu(r.extraProfit, 'signed', 'a5') + '</div></div>' +
          EG.hbars([{ l: 'Employee cost', v: r.monthlyCost, c: 'slate' }, { l: 'Required revenue', v: r.salesNeeded, c: 'ant' }, { l: 'Projected revenue', v: r.projected, c: 'gold' }], { max, mark: r.salesNeeded, label: 'Employee cost, required revenue and projected revenue' });
      }
      const a = r.monthlyCost / r.salesNeeded * 100;
      return '<p class="muted small">Where ' + money(r.salesNeeded) + ' of extra monthly sales goes</p><div class="stack" role="img" aria-label="' + esc(money(r.monthlyCost)) + ' pays for the role; ' + esc(money(r.variableShare)) + ' covers per-sale costs"><i class="gold" style="--w:' + a.toFixed(2) + '%"><span>' + money(r.monthlyCost) + '</span></i><i class="slate" style="--w:' + (100 - a).toFixed(2) + '%"><span>' + money(r.variableShare) + '</span></i></div><div class="legend"><span><i class="gold"></i>Pays for the role</span><span><i class="slate"></i>Per-sale costs</span></div><p class="muted small">Add the extra sales you expect to see profit at your projection.</p>';
    }
    if (id === 'inventory') {
      if (r.noSales) return '';
      const base = r.orderNow ? r.position : r.reorderPoint;
      const max = Math.max(r.orderUpTo, r.position, base + r.suggested, r.reorderPoint) * 1.06;
      return EG.hbars([{ l: 'Stock you can count on', v: r.position, c: 'slate', t: num(r.position) + ' units' }, { l: r.orderNow ? 'After ordering now' : 'At the reorder point, plus the order', v: base + r.suggested, c: 'gold', t: num(base + r.suggested) + ' units' }], { max, mark: r.reorderPoint, label: 'Stock and suggested order against the reorder point' }) + '<div class="legend"><span><i class="mark-i"></i>Reorder point: ' + num(r.reorderPoint) + ' units</span></div>';
    }
    if (id === 'space') {
      if (!rc.ok || !rp.ok) return '';
      const L = C.DEFS.space.labels;
      const m1 = Math.max(rc.salesNeeded || 0, rp.salesNeeded || 0) * 1.05, m2 = Math.max(rc.upfront, rp.upfront) * 1.05;
      return '<p class="muted small">Extra monthly sales needed</p>' + EG.hbars([{ l: L[0], v: rc.salesNeeded || 0, c: scen === 'current' ? 'gold' : 'slate' }, { l: L[1], v: rp.salesNeeded || 0, c: scen === 'proposed' ? 'gold' : 'slate' }], { max: m1 }) + '<p class="muted small">Upfront cash</p>' + EG.hbars([{ l: L[0], v: rc.upfront, c: scen === 'current' ? 'gold' : 'slate' }, { l: L[1], v: rp.upfront, c: scen === 'proposed' ? 'gold' : 'slate' }], { max: m2 });
    }
    if (id === 'marketing') {
      const gross = r.customers * r.perCustomer;
      const rows = [{ l: 'Campaign spend', v: r.spend, c: 'slate' }, { l: 'Contribution from first sales', v: gross, c: 'gold' }];
      if (r.actual) rows.push({ l: 'Actual contribution', v: r.actual.revenue * r.margin / 100, c: 'champ' });
      return EG.hbars(rows, { mark: r.spend, label: 'Spend compared with contribution' }) + '<div class="legend"><span><i class="mark-i"></i>Break-even line</span></div>';
    }
    if (id === 'runway') return '<div class="chart" id="runway-fig" style="height:230px" role="img" aria-label="Projected cash over 12 months for both scenarios"></div><div class="legend"><span><i class="slate"></i>' + esc(C.DEFS.runway.labels[0]) + '</span><span><i class="gold"></i>' + esc(C.DEFS.runway.labels[1]) + '</span></div>';
    return '';
  }
  function drawRunway(rc, rp) {
    const el = $('#runway-fig'); if (!el) return;
    if (!rc) { const inp = inputsFor('runway'); rc = C.run('runway', inp.current); rp = C.run('runway', inp.proposed); }
    const series = [];
    if (rc.ok) series.push({ name: 'Without', color: '#8A93A0', data: rc.series.map(d => ({ x: d.m, y: d.cash })) });
    if (rp.ok) series.push({ name: 'With', color: '#D4AF37', data: rp.series.map(d => ({ x: d.m, y: d.cash })) });
    EG.lineChart(el, { series, xLabel: (x) => (x === 0 ? 'Now' : 'Month ' + x), xShort: (x) => (x === 0 ? 'Now' : x + 'm'), h: 230 });
  }
  function compareTable(id, rc, rp, scen) {
    const def = C.DEFS[id];
    const f = (m, x) => { if (x === null || x === undefined) return '—'; if (m.f === 'money') return money(x); if (m.f === 'units') return num(x) + ' units'; if (m.f === 'runway') return x === Infinity ? 'Not limited' : one(x) + ' mo'; return one(x); };
    const d = (m, a, b) => { if (a === null || b === null || a === undefined || b === undefined) return '—'; if (a === Infinity || b === Infinity) return a === b ? '—' : (b === Infinity ? 'longer' : 'shorter'); const x = b - a; if (Math.abs(x) < 0.005) return 'no change'; const s = x > 0 ? '+' : '−'; if (m.f === 'money') return s + money(Math.abs(x)); if (m.f === 'units') return s + num(Math.abs(x)); if (m.f === 'runway') return s + one(Math.abs(x)) + ' mo'; return s + one(Math.abs(x)); };
    const rows = def.compare.map(m => '<tr><th scope="row">' + esc(m.label) + '</th><td class="' + (scen === 'current' ? 'on' : '') + '">' + (rc.ok ? f(m, rc[m.key]) : '—') + '</td><td class="' + (scen === 'proposed' ? 'on' : '') + '">' + (rp.ok ? f(m, rp[m.key]) : '—') + '</td><td class="delta">' + (rc.ok && rp.ok ? d(m, rc[m.key], rp[m.key]) : '—') + '</td></tr>').join('');
    return '<div class="scroll"><table class="ctable"><caption class="sr">' + esc(def.labels[0]) + ' compared with ' + esc(def.labels[1]) + '</caption><thead><tr><th scope="col">Compare</th><th scope="col">' + esc(def.labels[0]) + '</th><th scope="col">' + esc(def.labels[1]) + '</th><th scope="col">Change</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
  }
  function renderFields(id) {
    const def = C.DEFS[id]; const st = cstate(id);
    const scen = st.active === 'current' ? 'current' : 'proposed';
    const inp = inputsFor(id);
    const fl = (f) => { const s = srcInfo(id, scen, f.key, inp); return EG.field('calc', calcField(f), inp[scen][f.key], { src: s.text, changed: s.changed }); };
    const main_ = def.fields.filter(f => !f.actual), act = def.fields.filter(f => f.actual);
    let h = main_.map(fl).join('');
    if (act.length) h += '<details class="more actuals"><summary>Actual results <span class="tag">After the campaign</span></summary>' + act.map(fl).join('') + '</details>';
    $('#calc-fields').innerHTML = h;
    $('#seg-note').textContent = scen === 'current' ? 'Editing ' + def.labels[0].toLowerCase() + '. Changes flow into “' + def.labels[1] + '” unless you changed that field there.' : 'Editing “' + def.labels[1] + '”. Changed fields are marked in gold.';
  }
  function renderResult(id) {
    const def = C.DEFS[id]; const st = cstate(id);
    const scen = st.active === 'current' ? 'current' : 'proposed';
    const inp = inputsFor(id);
    const rc = C.run(id, inp.current), rp = C.run(id, inp.proposed);
    const r = scen === 'current' ? rc : rp, other = scen === 'current' ? rp : rc;
    const ctx = (EG.P() && EG.P().values) || {};
    const ex = C.explain(id, r, ctx, other);
    const el = $('#calc-result'); if (!el) return;
    let h = '<p class="r-scn">' + esc(def.labels[scen === 'current' ? 0 : 1]) + '</p>';
    if (!r.ok) h += '<div class="note warn">' + IP('info') + '<span>' + esc(ex.means[0]) + '</span></div>';
    else {
      const hs = heroes(id, r);
      h += '<div class="heroes">' + hs.map((x, i) => '<div class="hero-stat' + (x.gold ? ' gold' : '') + '"><small>' + esc(x.l) + '</small>' + (x.text !== undefined ? '<b>' + esc(x.text) + '</b>' : Number.isFinite(x.v) ? EG.cu(x.v, x.f, 'hs' + i) + (x.suf ? '<em>' + esc(x.suf) + '</em>' : '') : '<b>—</b>') + '</div>').join('') + '</div>';
      const vd = verdict(id, r, ctx);
      if (vd) h += '<div class="verdict ' + vd.cls + '">' + IP(VICON[vd.cls]) + esc(vd.text) + '</div>';
      h += '<div class="vis">' + visual(id, r, rc, rp, scen) + '</div>';
      h += '<p class="insight">' + esc(ex.means[0]) + '</p>';
    }
    h += '<div class="r-actions"><button class="btn gold" data-act="calc-save">' + IP('plus') + 'Add to Growth Plan</button><button class="btn line" data-act="calc-how" aria-expanded="false" aria-controls="calc-how">View Calculation</button><button class="btn ghost" data-act="calc-adjust">Adjust Numbers</button><button class="btn ghost" data-act="calc-ask">' + IP('chat') + 'Ask</button></div>';
    if (r.ok) h += '<div class="how-box" id="calc-how" hidden><ol class="how-steps">' + ex.how.map(s => '<li><span>' + esc(s.label) + '</span><code>' + esc(s.expr) + '</code><b>' + esc(s.value) + '</b></li>').join('') + '</ol>' + (id === 'hiring' ? '<p class="muted small">A month is 52 ÷ 12 ≈ 4.33 weeks, so monthly figures don’t undercount like “× 4” does.</p>' : '') + '</div>';
    h += compareTable(id, rc, rp, scen);
    if (r.ok && (ex.means.length > 1 || ex.check.length)) h += '<details class="more"><summary>What this means for you</summary>' + ex.means.slice(1).map(x => '<p>' + esc(x) + '</p>').join('') + (ex.check.length ? '<p class="label">' + (id === 'hiring' ? 'Check before you commit' : 'Before you decide') + '</p><ul class="check">' + ex.check.map(c => '<li>' + IP('check') + esc(c) + '</li>').join('') + '</ul>' : '') + '</details>';
    const howOpen = $('#calc-how') && !$('#calc-how').hidden;
    EG.swap(el, h);
    if (howOpen) { const hb = $('#calc-how'); if (hb) { hb.hidden = false; const b = $('[data-act="calc-how"]'); if (b) b.setAttribute('aria-expanded', 'true'); } }
    if (id === 'runway') drawRunway(rc, rp);
    const sticky = $('#sticky-res');
    if (sticky) sticky.innerHTML = r.ok ? headline(id, r).map(x => '<span>' + esc(x.l) + ' <b>' + esc(x.v) + '</b></span>').join('') : '<span>' + esc(ex.means[0]) + '</span>';
  }
  EG.prefix('calc-', (id) => {
    const def = C.DEFS[id];
    if (!def) { main.innerHTML = '<div class="page narrow"><div class="empty glass"><h1>Calculator not found</h1><a class="btn gold" href="#simulators">All simulators</a></div></div>'; return 'Not found'; }
    EG.current.calc = id;
    const st = cstate(id);
    const scen = st.active === 'current' ? 'current' : 'proposed';
    const restoreBtn = st.backup ? '<button class="btn sm line" data-act="calc-restore">Restore my numbers</button>' : '<button class="btn sm ghost" data-act="calc-clear-lesson">Use my numbers</button>';
    const banner = st.fromLesson ? (() => { const l = K.LESSONS.find(x => x.id === st.fromLesson); return '<div class="note">' + IP('info') + '<span>Showing the numbers from the lesson “' + esc(l ? l.title : '') + '”.</span>' + restoreBtn + '</div>'; })() : st.fromPlan ? '<div class="note">' + IP('info') + '<span>Showing a scenario saved in your plan.</span>' + restoreBtn + '</div>' : st.fromDemo ? '<div class="note">' + IP('info') + '<span>Showing the numbers from the home page example.</span>' + restoreBtn + '</div>' : '';
    main.innerHTML = '<div class="page wide"><nav class="crumbs" aria-label="Breadcrumb"><a href="#simulators">Simulators</a><span>/</span><span>' + esc(def.title) + '</span></nav>' +
      '<header class="page-head" data-reveal><p class="eyebrow">' + esc(def.title) + ' calculator</p><h1>' + esc(def.question) + '</h1><p class="muted">' + esc(def.blurb) + '</p></header>' + banner +
      '<div class="calc"><section class="panel glass" aria-label="Inputs" id="calc-inputs"><div class="seg" role="tablist" aria-label="Scenario">' +
      def.labels.map((lb, i) => { const s = i === 0 ? 'current' : 'proposed'; return '<button role="tab" id="tab-' + s + '" aria-selected="' + (scen === s) + '" aria-controls="calc-fields" tabindex="' + (scen === s ? 0 : -1) + '" data-act="calc-seg" data-s="' + s + '">' + esc(lb) + '</button>'; }).join('') +
      '</div><p class="seg-note" id="seg-note"></p><div id="calc-fields" role="tabpanel" aria-labelledby="tab-' + scen + '"></div><div class="row"><button class="btn ghost sm" data-act="calc-reset">Reset this scenario</button></div></section>' +
      '<section class="panel glass result" aria-label="Results" id="calc-result" aria-live="polite"></section></div><div class="sticky-res hide" id="sticky-res" aria-hidden="true"></div></div>';
    renderFields(id); renderResult(id);
    const res = $('#calc-result'), sticky = $('#sticky-res');
    if ('IntersectionObserver' in window && res && sticky) { const io = new IntersectionObserver(es => { es.forEach(e => sticky.classList.toggle('hide', e.isIntersecting)); }, { threshold: 0.05 }); io.observe(res); EG.cleanup(() => io.disconnect()); }
    EG.onResize(() => { if (id === 'runway') drawRunway(); });
    EG.scope('calc', { field: (k) => { const f = def.fields.find(x => x.key === k); return f ? calcField(f) : null; }, change: (k, val) => {
      const s2 = cstate(id, true); const sc = s2.active === 'current' ? 'current' : 'proposed';
      if (sc === 'current') s2.current[k] = val; else s2.overrides[k] = val;
      EG.save();
      const inp = inputsFor(id);
      def.fields.forEach(ff => { const tag = $('[data-fk="' + ff.key + '"] [data-src]'); if (tag) { const s = srcInfo(id, sc, ff.key, inp); tag.textContent = s.text; tag.classList.toggle('changed', !!s.changed); tag.closest('.fld').classList.toggle('changed', !!s.changed); } });
      later(() => renderResult(id));
    } });
    return def.title + ' calculator';
  });
  function saveScenario(id) {
    const def = C.DEFS[id]; const st = cstate(id, true);
    const inp = inputsFor(id);
    const rc = C.run(id, inp.current), rp = C.run(id, inp.proposed);
    if (!rc.ok && !rp.ok) { EG.toast('Fill in the missing numbers first'); return; }
    const f = (m, x) => m.f === 'money' ? money(x) : m.f === 'units' ? num(x) + ' units' : m.f === 'runway' ? (x === Infinity ? 'not limited' : one(x) + ' months') : one(x);
    const summary = def.compare.map(m => ({ label: m.label, current: rc.ok && rc[m.key] !== null && rc[m.key] !== undefined ? f(m, rc[m.key]) : '—', proposed: rp.ok && rp[m.key] !== null && rp[m.key] !== undefined ? f(m, rp[m.key]) : '—' }));
    EG.addPlanItem({ kind: 'scenario', title: def.title + ': ' + def.labels[0] + ' vs. ' + def.labels[1], nextAction: 'Decide whether to go ahead, and what you would check first.', due: EG.plusDays(7), source: 'calc', scenario: { calc: id, current: EG.clone(inp.current), proposed: EG.clone(inp.proposed), active: st.active, summary } });
  }
  function applyPreset(id, preset, lessonId) {
    const w = EG.ensureActive();
    const prev = w.calcs[id] ? EG.clone(w.calcs[id]) : null;
    w.calcs[id] = { current: EG.clone(preset.current || {}), overrides: Object.assign(EG.clone(preset.current || {}), EG.clone(preset.overrides || {})), active: 'proposed', fromLesson: lessonId, backup: prev && (Object.keys(prev.current || {}).length || Object.keys(prev.overrides || {}).length) ? prev : null };
    EG.save(); EG.go('calc-' + id);
  }
  EG.applyPreset = applyPreset;
  EG.act('calc-seg', (t) => { const id = EG.current.calc; const st = cstate(id, true); st.active = t.dataset.s; EG.save(); $$('#calc-inputs .seg [role=tab]').forEach(b => { const on = b.dataset.s === st.active; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; }); $('#calc-fields').setAttribute('aria-labelledby', 'tab-' + st.active); renderFields(id); renderResult(id); });
  EG.act('calc-reset', () => { const id = EG.current.calc; const st = cstate(id, true); if (st.active === 'current') st.current = {}; else st.overrides = {}; st.fromLesson = null; st.fromPlan = null; st.fromDemo = null; st.backup = null; EG.save(); EG.rerender(); EG.toast('Scenario reset'); });
  EG.act('calc-save', () => saveScenario(EG.current.calc));
  EG.act('calc-how', (t) => { const box = $('#calc-how'); if (!box) return; const open = box.hidden; box.hidden = !open; t.setAttribute('aria-expanded', String(open)); });
  EG.act('calc-adjust', () => { const f = $('#calc-fields input[data-fn]'); const panel = $('#calc-inputs'); if (panel) panel.scrollIntoView({ block: 'start', behavior: FX.reduce() ? 'auto' : 'smooth' }); if (f) setTimeout(() => f.focus({ preventScroll: true }), FX.reduce() ? 0 : 350); });
  EG.act('calc-ask', () => { if (EG.openChat) EG.openChat('Explain this result', true); });
  EG.act('calc-restore', () => { const id = EG.current.calc; const st = cstate(id, true); const b = st.backup; EG.W().calcs[id] = Object.assign({ current: {}, overrides: {}, active: 'proposed' }, b || {}); EG.save(); EG.rerender(); EG.toast('Your numbers are back'); });
  EG.act('calc-clear-lesson', () => { const id = EG.current.calc; EG.W().calcs[id] = { current: {}, overrides: {}, active: 'proposed' }; EG.save(); EG.rerender(); });

  // ---------- quick tools ----------
  function miniField(fl) {
    const u = fl.u || '';
    const money_ = u.charAt(0) === '$';
    const pctU = u === '%' || u === '% of sales';
    return { k: fl.k, l: fl.l, min: fl.min, max: fl.max, step: fl.step, kind: money_ ? 'money' : pctU ? 'pct' : 'num', pre: money_ ? '$' : '', suf: money_ ? u.slice(1) : pctU ? '%' : u, scale: fl.max - fl.min >= 5000 && fl.min >= 0 ? 'sq' : 'lin' };
  }
  function miniValues(id) { const w = EG.W(); const saved = w && w.mini && w.mini[id]; return Object.assign(G.miniDefaults(id, (EG.P() && EG.P().values) || {}), saved || {}); }
  function miniResult(id) {
    const m = G.MINI_BY[id]; const x = miniValues(id); const r = G.runMini(id, x);
    if (!r.ok) return '<div class="note warn">' + IP('info') + '<span>' + esc(r.missing ? 'Add ' + r.missing.toLowerCase() + ' to see the result.' : 'Check ' + r.bad.toLowerCase() + '.') + '</span></div>';
    let h = '<p class="r-scn">' + esc(m.title) + '</p><div class="mini-big"><small>' + esc(r.big[0]) + '</small><b>' + esc(r.big[1]) + '</b></div>';
    if (r.verdict) h += '<div class="verdict ' + r.verdict[0] + '">' + IP(VICON[r.verdict[0]]) + esc(r.verdict[1]) + '</div>';
    if (r.bars) h += EG.hbars(r.bars.map(b => ({ l: b[0], v: b[1], c: b[2] ? 'gold' : 'slate', t: m.fields.some(f => f.u === 'days') && /stock|target/i.test(b[0]) ? one(b[1]) + ' days' : /%|Booked|Busiest|Whole week/.test(b[0]) && id === 'utilization' ? pct(b[1], 0) : id === 'retention' ? one(b[1]) + ' customers' : money(b[1]) })), { label: r.big[0] });
    if (r.series) h += EG.vbars(r.series.map((v, i) => ({ l: (id === 'payroll' ? 'M' : 'M') + (i + 1), v, c: 'gold', t: id === 'payroll' ? EG.compact(v) : num(Math.round(v)) })), { h: 140, label: 'Month by month' });
    if (r.funnel) { const mx = r.funnel[0][1] || 1; h += '<div class="funnel">' + r.funnel.map((f, i) => '<div class="fn" style="--w:' + Math.max(18, f[1] / mx * 100).toFixed(1) + '%;--d:' + i * 90 + 'ms"><span>' + esc(f[0]) + '</span><b>' + esc(i === 0 ? num(f[1]) : one(f[1])) + '</b></div>').join('') + '</div>'; }
    h += '<dl class="facts">' + r.rows.map(row => '<div><dt>' + esc(row[0]) + '</dt><dd>' + esc(row[1]) + '</dd></div>').join('') + '</dl>';
    h += '<div class="r-actions"><button class="btn gold" data-act="mini-plan">' + IP('plus') + 'Add to Growth Plan</button><button class="btn ghost" data-act="mini-reset">Use my numbers</button><button class="btn ghost" data-act="mini-ask">' + IP('chat') + 'Ask</button></div>';
    return h;
  }
  EG.prefix('tool-', (id) => {
    const m = G.MINI_BY[id];
    if (!m) { main.innerHTML = '<div class="page narrow"><div class="empty glass"><h1>Tool not found</h1><a class="btn gold" href="#simulators">All simulators</a></div></div>'; return 'Not found'; }
    EG.current.mini = id;
    const x = miniValues(id);
    const related = G.MINI.filter(o => o.area === m.area && o.id !== id);
    const hub = H.HUB.find(h => h.id === m.area);
    main.innerHTML = '<div class="page wide"><nav class="crumbs" aria-label="Breadcrumb"><a href="#simulators">Simulators</a><span>/</span><a href="#simulators-area-' + m.area + '">' + esc(AREA_NAME[m.area] || '') + '</a><span>/</span><span>' + esc(m.title) + '</span></nav>' +
      '<header class="page-head" data-reveal><p class="eyebrow">' + esc(m.title) + '</p><h1>' + esc(m.q) + '</h1></header>' +
      '<div class="calc"><section class="panel glass" aria-label="Inputs">' + m.fields.map(fl => EG.field('mini', miniField(fl), x[fl.k])).join('') + '</section><section class="panel glass result" id="mini-result" aria-live="polite">' + miniResult(id) + '</section></div>' +
      (related.length || hub ? '<section class="sec-tight"><h2 class="h3">Related</h2><div class="chips">' + related.map(o => '<a class="chip" href="#tool-' + o.id + '">' + esc(o.title) + '</a>').join('') + (hub ? '<a class="chip" href="#grow-' + hub.id + '">' + esc(hub.title) + ' ' + IP('arrow') + '</a>' : '') + '</div></section>' : '') + '</div>';
    EG.scope('mini', { field: (k) => { const fl = m.fields.find(f => f.k === k); return fl ? miniField(fl) : null; }, change: (k, v) => { if (v === null) return; const w = EG.ensureActive(); if (!w.mini[id]) w.mini[id] = {}; w.mini[id][k] = v; EG.save(); later(() => { const el = $('#mini-result'); if (el) el.innerHTML = miniResult(id); }); } });
    return m.title;
  });
  EG.act('mini-plan', () => { const id = EG.current.mini; const m = G.MINI_BY[id]; const r = G.runMini(id, miniValues(id)); if (!r.ok) return; EG.addPlanItem({ kind: 'task', title: m.title + ': ' + r.big[0].toLowerCase() + ' ' + r.big[1], nextAction: r.verdict ? r.verdict[1] + '.' : 'Review this number and decide your next step.', due: EG.plusDays(7), source: 'calc', lines: r.rows.slice(0, 3).map(x => x[0] + ': ' + x[1]) }); });
  EG.act('mini-reset', () => { const w = EG.W(); if (w && w.mini) delete w.mini[EG.current.mini]; EG.save(); EG.rerender(); });
  EG.act('mini-ask', () => { const m = G.MINI_BY[EG.current.mini]; if (EG.openChat) EG.openChat('Explain my ' + m.title.toLowerCase() + ' result', true); });
})();
