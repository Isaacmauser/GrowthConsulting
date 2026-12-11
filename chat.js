/* Expansion Guide — floating AI consultant. Live AI through the site's server (keys stay server-side),
   or guide-search mode that answers from the site's own calculators. Asks before adding anything to the plan. */
(() => {
  'use strict';
  const EG = window.EG;
  const { C, K, G, H, CO, FX, $, $$, esc, money, pct, one, num, n, I, IP, S, clamp } = EG;
  const AI = EG.AI;
  const panel = $('#ai-panel'), fab = $('#ai-fab');
  let open = false, busy = false, pending = null, abortCtl = null, ret = null;
  const SIX = ['Can I afford another employee?', 'How much should I spend on advertising?', 'Why is my profit margin decreasing?', 'Should I purchase more inventory?', 'Am I ready to expand?', 'What should I focus on this month?'];

  function pageTitleFor(r) {
    if (!r) return 'page';
    if (r.indexOf('calc-') === 0) { const d = C.DEFS[r.slice(5)]; return d ? d.title + ' calculator' : 'calculator'; }
    if (r.indexOf('tool-') === 0) { const m = G.MINI_BY[r.slice(5)]; return m ? m.title + ' calculator' : 'calculator'; }
    if (r.indexOf('guide-') === 0) return 'guide';
    if (r.indexOf('lesson-') === 0) return 'lesson';
    if (r.indexOf('grow-') === 0) { const h = H.HUB.find(x => x.id === r.slice(5)); return h ? h.title : 'growth area'; }
    return ({ home: 'home', dashboard: 'Dashboard', assessment: 'Growth Assessment', analysis: 'assessment results', details: 'decision details', simulator: 'Growth Simulator', simulators: 'Simulators', explore: 'Explore Growth', tools: 'Tools directory', guides: 'Growth guides', academy: 'Academy', plan: 'My Plan', roadmap: '90-day roadmap' })[r] || 'page';
  }
  function setMode() {
    const m = $('#ai-mode'), t = $('#ai-mode-text');
    if (AI.mode === 'server') { m.classList.add('live'); t.textContent = 'Live AI · math by the site’s calculators'; }
    else if (AI.mode === 'sample') { m.classList.add('live'); t.textContent = 'Live AI · uses your Claude account'; }
    else { m.classList.remove('live'); t.textContent = 'Guide-search mode · no live AI connected'; }
  }
  function renderShare() {
    const body = $('#ai-share-body');
    const item = (k, label, sub) => '<label class="check-row"><input type="checkbox" data-share="' + k + '"' + (S.share[k] ? ' checked' : '') + '><span>' + label + ' <small class="muted">' + sub + '</small></span></label>';
    body.innerHTML = item('business', 'My business answers', 'sales, margin, costs, cash') + item('calculators', 'My calculator numbers', 'both scenarios') + item('plan', 'My plan', 'task titles and dates') + '<p class="small muted">The consultant always sees which page you’re on. ' + (AI.mode === 'local' ? 'In guide-search mode nothing leaves this browser.' : 'With live AI, what you share is sent to the AI service to answer.') + '</p>';
    const on = ['business', 'calculators', 'plan'].filter(k => S.share[k]).length;
    $('#ai-share-sum').innerHTML = IP('lock') + 'What the consultant can see · ' + (on ? on + ' of 3 shared' : 'only this page');
  }
  function buildContext() {
    const w = EG.W(); const p = w && w.profile;
    const cur = EG.current;
    const ctx = { page: { route: cur.route, title: pageTitleFor(cur.route), calc: cur.calc || null }, notShared: [] };
    if (S.share.business && p && (p.type || Object.keys(p.values || {}).length)) {
      ctx.business = { name: p.name, type: p.type, decision: p.decision, values: p.values, estimates: Object.keys(p.estimates || {}).filter(k => p.estimates[k]), sample: !!p.sample };
      if (EG.hasProfile(p)) { const adv = C.advise(p); const st = G.stage5(p); const rd = G.readiness(p); ctx.readiness = { stage: adv.stage, focus: adv.title, why: adv.why, growthStage: st.stage, score: rd.score }; }
    } else ctx.notShared.push('business answers');
    if (S.share.calculators) {
      ctx.calculators = {};
      Object.keys(C.DEFS).forEach(id => { if ((w && w.calcs[id]) || id === cur.calc || (p && EG.hasProfile(p))) { const inp = EG.inputsFor(id); ctx.calculators[id] = { active: EG.cstate(id).active || 'proposed', current: inp.current, proposed: inp.proposed }; } });
    } else ctx.notShared.push('calculator numbers');
    if (S.share.plan && w) ctx.plan = { tasks: w.plan.items.filter(i => i.kind === 'task').slice(0, 20).map(t => ({ title: t.title, due: t.due, done: t.done })) };
    else ctx.notShared.push('plan');
    return ctx;
  }
  const chatLog = () => { const w = EG.ensureActive(); if (!Array.isArray(w.chat)) w.chat = []; return w.chat; };
  function suggestions() {
    const cur = EG.current;
    let s = [];
    if (cur.calc === 'hiring') s = ['Could I afford this hire if sales only go up by $3,000 a month?', 'Explain this result'];
    else if (cur.calc) s = ['Explain this result', 'Compare the two scenarios'];
    else if (cur.route === 'dashboard') s = ['Why this recommendation?', 'What would change my stage?'];
    const log = EG.W() ? EG.W().chat || [] : [];
    return log.length ? s.concat(SIX.slice(0, 3)).slice(0, 4) : s.concat(SIX).slice(0, s.length ? 5 : 6);
  }
  function renderSuggest() { const box = $('#ai-suggest'); if (!box) return; const log = EG.W() ? EG.W().chat || [] : []; box.innerHTML = log.length ? suggestions().map(q => '<button class="chip" type="button" data-act="chat-chip" data-q="' + esc(q) + '">' + esc(q) + '</button>').join('') : ''; }
  function chartHTML(ch) { if (!ch || !ch.rows || !ch.rows.length) return ''; return '<div class="msg-chart"><p>' + esc(ch.title || '') + '</p>' + EG.hbars(ch.rows, { max: ch.max, mark: ch.mark, label: ch.title }) + (ch.note ? '<small class="muted">' + esc(ch.note) + '</small>' : '') + '</div>'; }
  function msgHTML(m, i) {
    if (m.role === 'user') return '<div class="msg me">' + esc(m.text) + '</div>';
    let h = '<div class="msg bot" data-i="' + i + '"><div class="txt">' + (m.text ? esc(m.text) : '<span class="typing"><i></i><i></i><i></i><span class="sr">Thinking</span></span>') + '</div>';
    h += chartHTML(m.chart);
    if (m.used && m.used.length) h += '<details class="used"><summary>Numbers used</summary><ul>' + m.used.map(u => '<li><b>' + esc(u.label) + ':</b> ' + esc(u.inputs) + ' → ' + esc(u.result) + '</li>').join('') + '</ul>' + (m.shared ? '<div class="small">Shared: ' + esc(m.shared) + '</div>' : '') + '</details>';
    else if (m.shared && m.text) h += '<div class="used small">Shared: ' + esc(m.shared) + '</div>';
    (m.proposals || []).forEach((p, j) => {
      h += '<div class="proposal"><b>Add to my plan?</b><span>' + esc(p.title) + '</span>' + (p.nextAction ? '<small class="muted">Next: ' + esc(p.nextAction) + '</small>' : '') + '<small class="muted">Due ' + esc(EG.niceDate(EG.plusDays(p.dueDays || 7))) + '</small>' +
        (p.status === 'added' ? '<div class="row"><span class="ok-note">' + IP('check') + 'Added to My Plan</span></div>' : p.status === 'declined' ? '<div class="row"><span class="muted small">Not added</span></div>' : '<div class="row"><button class="btn sm gold" data-act="chat-accept" data-i="' + i + '" data-j="' + j + '">Add to my plan</button><button class="btn sm ghost" data-act="chat-decline" data-i="' + i + '" data-j="' + j + '">Not now</button></div>') + '</div>';
    });
    if (m.links && m.links.length) h += '<div class="links">' + m.links.slice(0, 4).map(l => '<button class="btn sm line" data-act="chat-link" data-t="' + esc(l.type) + '" data-id="' + esc(l.id) + '">' + esc(l.title) + IP('arrow') + '</button>').join('') + '</div>';
    if (m.mode) h += '<div class="mode-tag">' + esc(m.mode) + '</div>';
    return h + '</div>';
  }
  function renderMsgs() {
    const box = $('#ai-msgs');
    const log = EG.W() ? (EG.W().chat || []) : [];
    if (!log.length) {
      box.innerHTML = '<div class="ai-hello"><span class="ai-orb" aria-hidden="true">' + I('spark', 'lg') + '</span><h3>How can I help you grow?</h3><p class="muted">I run your numbers through the site’s calculators, show what I used, and ask before adding anything to your plan.' + (AI.mode === 'local' ? ' Live AI isn’t connected here, so I answer in guide-search mode.' : '') + '</p><div class="six">' + SIX.map(q => '<button class="six-q" data-act="chat-chip" data-q="' + esc(q) + '">' + esc(q) + IP('arrow') + '</button>').join('') + '</div></div>';
    } else box.innerHTML = log.map(msgHTML).join('');
    box.scrollTop = box.scrollHeight;
    renderSuggest();
  }
  function openChat(prefill, autosend) {
    ret = { route: EG.current.route, y: window.scrollY };
    open = true;
    panel.classList.add('open'); panel.setAttribute('aria-hidden', 'false'); fab.setAttribute('aria-expanded', 'true'); document.body.classList.add('chat-open');
    setMode(); renderShare(); renderMsgs();
    const inp = $('#ai-input');
    if (prefill) inp.value = prefill;
    if (autosend && prefill) send(prefill);
    else setTimeout(() => inp.focus({ preventScroll: true }), 80);
  }
  function closeChat() {
    open = false;
    panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); fab.setAttribute('aria-expanded', 'false'); document.body.classList.remove('chat-open');
    if (abortCtl) { try { abortCtl.abort(); } catch (e) { /* ignore */ } }
    fab.focus({ preventScroll: true });
    if (ret && ret.route === EG.current.route && Math.abs(window.scrollY - ret.y) > 2) window.scrollTo(0, ret.y);
    ret = null;
  }
  EG.openChat = openChat;
  EG.chatEsc = () => { if (!open) return false; if (busy && abortCtl) abortCtl.abort(); closeChat(); return true; };
  function sharedSummary(ctx) {
    const parts = [];
    if (ctx.business) parts.push('business answers');
    if (ctx.calculators && Object.keys(ctx.calculators).length) parts.push('calculator numbers');
    if (ctx.plan) parts.push('plan');
    return parts.length ? parts.join(', ') : 'only the page you’re on';
  }
  function dashboardAnswer(text, ctx) {
    const low = text.toLowerCase();
    if (!(EG.current.route === 'dashboard' || /\b(stage|recommend\w*|focus)\b/.test(low))) return null;
    if (!/\b(why|stage|recommend\w*|change|placed)\b/.test(low)) return null;
    const p = EG.P();
    if (!p || !EG.hasProfile(p) || !ctx.business) return needShare();
    const adv = C.advise(p); const st = G.stage5(p);
    let t = adv.title + '.\n\n' + adv.why;
    if (st.index >= 0) t += '\n\nYou’re in ' + G.STAGES[st.index].name + ': ' + st.why + (st.next.length ? '\n\nTo reach the next stage: ' + st.next.map(r => r.label + (r.gap ? ' (' + r.gap + ')' : '')).join('; ') + '.' : '');
    else t += '\n\nWe can’t place you in a stage until we have your ' + st.missing.map(k => C.CORE_LABEL[k]).join(' and ') + '.';
    return { text: t, numbersUsed: adv.basis.map(b => ({ label: b.label, inputs: b.source, result: b.value })), proposals: [], links: [{ type: 'widget', id: 'readiness', title: 'Readiness checklist' }] };
  }
  const needShare = () => ({ text: 'I need your business answers for that. Turn on “My business answers” under “What the consultant can see,” or take the Growth Assessment first.', numbersUsed: [], proposals: [], links: [{ type: 'page', id: 'assessment', title: 'Growth Assessment' }] });

  // Answers to the six suggested questions, built from the site's own calculators.
  function smart(text, ctx) {
    const low = text.toLowerCase();
    const isHire = /afford.*(employee|hire|staff|help|worker)|another employee|hire (someone|another|help)|new employee/.test(low) && !/\$\s?\d|\d+\s?(k|dollars)/.test(low);
    const isAds = /spend on (advertising|marketing|ads)|(advertising|marketing|ad) budget|how much.*(advertis|marketing)/.test(low);
    const isMargin = /(profit|margin).*(decreas|drop|fall|shrink|down|lower)|why.*(margin|profit).*(low|down)/.test(low);
    const isInv = /(purchase|buy|order|get) more (inventory|stock)|more inventory|should i (buy|order|purchase)/.test(low);
    const isExpand = /ready to (expand|grow|open)|should i expand|second location|am i ready/.test(low);
    const isFocus = /focus on|this month|what should i (do|work on) (first|now)/.test(low);
    if (!(isHire || isAds || isMargin || isInv || isExpand || isFocus)) return null;
    const p = EG.P();
    if (!ctx.business || !EG.hasProfile(p)) return needShare();
    const { m, v } = G.metrics(p);
    const used = [], links = [], proposals = [];
    if (isHire) {
      const inp = { wage: n(v.hireWage) || 18, hours: n(v.hireHours) || 20, burden: n(v.hireBurden) !== null ? n(v.hireBurden) : 12, margin: m.cm || 45 };
      const r = C.hiring(inp);
      if (!r.ok) return { text: 'Add your margin first so I can size a hire.', numbersUsed: [], proposals: [], links: [{ type: 'calc', id: 'hiring', title: 'Hiring calculator' }] };
      used.push({ label: 'Hiring calculator', inputs: money(inp.wage, 2) + '/hr × ' + inp.hours + ' hrs × 4.33 weeks + ' + pct(inp.burden) + ' employer costs, ' + pct(inp.margin) + ' margin', result: money(r.monthlyCost) + ' a month; ' + money(r.salesNeeded) + ' extra sales needed' });
      const share = m.profit > 0 ? r.monthlyCost / m.profit * 100 : null;
      const pk = m.peak;
      let t = 'A ' + inp.hours + '-hour role at ' + money(inp.wage, 2) + ' an hour costs about ' + money(r.monthlyCost) + ' a month. At your ' + pct(inp.margin) + ' margin, you’d need about ' + money(r.salesNeeded) + ' more in monthly sales to cover it.';
      t += m.profit > 0 ? ' Without extra sales, it would use ' + pct(share, 0) + ' of your current ' + money(m.profit) + ' monthly profit.' : ' You’re not profitable yet, so the hire must bring in new sales from the start.';
      if (pk !== null) t += pk >= 85 ? ' Your busy times are ' + pct(pk, 0) + ' full, so extra hands should turn into sales — test it part-time first.' : ' Busy times are only ' + pct(pk, 0) + ' full, so fill open hours before adding payroll.';
      if (m.cashMonths !== undefined) t += ' Cash covers ' + EG.monthsLabel(m.cashMonths) + ' of fixed costs.';
      links.push({ type: 'calc', id: 'hiring', title: 'Adjust in the hiring calculator' }, { type: 'widget', id: 'timeline', title: 'Hiring timeline' });
      proposals.push({ title: 'Test a part-time hire for peak hours', nextAction: 'Confirm you can add ' + money(r.salesNeeded) + ' in monthly sales.', dueDays: 14 });
      return { text: t, numbersUsed: used, proposals, links, chart: { title: 'Monthly hire cost against today', rows: [{ l: 'Hire cost', v: r.monthlyCost, c: 'slate' }, { l: 'Current profit', v: Math.max(0, m.profit), c: 'champ' }, { l: 'Extra sales needed', v: r.salesNeeded, c: 'gold' }] } };
    }
    if (isAds) {
      const budget = Math.max(200, Math.round((m.sales || 20000) * 0.01 / 50) * 50);
      const aov = m.aov || n(v.custAov) || G.AOV[p.type] || 60;
      const per = aov * (m.cm || 45) / 100;
      const be = Math.ceil(budget / per);
      used.push({ label: 'Marketing break-even', inputs: money(budget) + ' ÷ (' + money(aov) + ' average sale × ' + pct(m.cm || 45) + ' margin)', result: be + ' new customers' });
      let t = 'Start with one tracked test of about ' + money(budget) + ' for a month (we size it at 1% of your revenue as a cautious starting point, not an industry rule). Each new customer leaves about ' + money(per) + ' on a first purchase, so the test breaks even at ' + be + ' new customers.';
      if (m.marketing) t += ' You already spend ' + money(m.marketing) + ' a month — trace where those customers come from before adding more.';
      t += ' If it pays back, scale the channel that worked; if not, stop and try another.';
      links.push({ type: 'widget', id: 'campaign', title: 'Campaign builder' }, { type: 'calc', id: 'marketing', title: 'Marketing calculator' });
      proposals.push({ title: 'Run a ' + money(budget) + ' tracked marketing test', nextAction: 'Break-even at ' + be + ' traced customers.', dueDays: 7 });
      return { text: t, numbersUsed: used, proposals, links, chart: { title: 'Test budget and break-even', rows: [{ l: 'Current monthly marketing', v: m.marketing || 0, c: 'slate' }, { l: 'Suggested test', v: budget, c: 'gold' }, { l: 'Contribution at ' + be + ' customers', v: be * per, c: 'champ' }] } };
    }
    if (isMargin) {
      if (m.profitMargin === undefined || m.profitMargin === null) return { text: 'I need your sales, margin and profit to look at this.', numbersUsed: [], proposals: [], links: [{ type: 'page', id: 'assessment', title: 'Growth Assessment' }] };
      const fxs = m.fixed / m.sales * 100;
      const w = EG.W(); const log = (w.revenueLog || []).slice().sort((a, b) => a.m.localeCompare(b.m));
      let t = 'I can’t see your past margins, only today’s numbers. Today you keep ' + pct(m.cm) + ' of each sale after per-sale costs, fixed costs take ' + pct(fxs) + ' of sales, and ' + pct(m.profitMargin) + ' is left as profit.';
      if (log.length) { const first = log[0]; if (first.v > m.sales) t += ' Your logged revenue fell from ' + money(first.v) + ' to ' + money(m.sales) + ' — with fixed costs steady, a smaller sales base shrinks your profit margin.'; }
      t += ' Margins usually fall for three reasons: per-sale costs rose (supplier prices, card fees, discounts), fixed costs grew faster than sales, or prices haven’t kept up. Compare this quarter’s unit costs and fixed costs with last quarter’s to find which.';
      used.push({ label: 'Where $100 of sales goes', inputs: 'Your margin, fixed costs and sales', result: '$' + Math.round(100 - m.cm) + ' per-sale costs · $' + Math.round(fxs) + ' fixed · $' + Math.round(m.profitMargin) + ' profit' });
      links.push({ type: 'tool', id: 'margin', title: 'Margin calculator' }, { type: 'tool', id: 'pricing', title: 'Price change' }, { type: 'tool', id: 'expense', title: 'Expense optimizer' });
      proposals.push({ title: 'Compare this quarter’s costs with last quarter’s', nextAction: 'Unit costs for your top 10 items, then fixed costs line by line.', dueDays: 7 });
      return { text: t, numbersUsed: used, proposals, links, chart: { title: 'Where each $100 of sales goes', max: 100, rows: [{ l: 'Per-sale costs', v: 100 - m.cm, c: 'slate', t: '$' + Math.round(100 - m.cm) }, { l: 'Fixed costs', v: fxs, c: 'ant', t: '$' + Math.round(fxs) }, { l: 'Profit', v: Math.max(0, m.profitMargin), c: 'gold', t: '$' + Math.round(m.profitMargin) }] } };
    }
    if (isInv) {
      if (!['retail', 'food', 'salon'].includes(p.type)) return { text: 'Service businesses usually count supplies as per-sale costs rather than stock. If you do hold parts or supplies, order by reorder point: daily use × supplier lead time, plus a small safety buffer.', numbersUsed: [], proposals: [], links: [{ type: 'calc', id: 'inventory', title: 'Inventory calculator' }] };
      if (m.invDays === undefined) return { text: 'Add your inventory value so I can work out how many days of stock you hold.', numbersUsed: [], proposals: [], links: [{ type: 'page', id: 'assessment', title: 'Add inventory' }] };
      const d = m.invDays;
      used.push({ label: 'Days of stock', inputs: money(m.inventory) + ' ÷ (' + money(m.cogs) + ' monthly cost of goods ÷ 30)', result: Math.round(d) + ' days' });
      let t;
      if (d > 75) t = 'Probably not yet. You hold about ' + Math.round(d) + ' days of stock (' + money(m.inventory) + '). Trimming to 45 days would free about ' + money(m.inventory - m.cogs / 30 * 45) + ' in cash. Clear slow movers first, then reorder only top sellers at their reorder point.';
      else if (d < 20) t = 'Yes, for your top sellers. About ' + Math.round(d) + ' days of stock is thin, so a late delivery could mean empty shelves. Order the items at or below their reorder point first.';
      else t = 'Only for items at their reorder point. About ' + Math.round(d) + ' days of stock is a healthy range. Buy more ahead of a known busy season, sized to the extra demand.';
      links.push({ type: 'calc', id: 'inventory', title: 'Inventory calculator' }, { type: 'tool', id: 'turnover', title: 'Turnover analysis' });
      proposals.push({ title: d > 75 ? 'Clear slow-moving stock' : 'Set reorder points for top sellers', nextAction: d > 75 ? 'List items with over 90 days of supply.' : 'Run each through the inventory calculator.', dueDays: 7 });
      return { text: t, numbersUsed: used, proposals, links, chart: { title: 'Days of stock against a 30–60 day range', max: 120, mark: 60, rows: [{ l: 'Your stock', v: d, c: 'gold', t: Math.round(d) + ' days' }, { l: 'Lower end of range', v: 30, c: 'slate', t: '30 days' }, { l: 'Upper end of range', v: 60, c: 'slate', t: '60 days' }] } };
    }
    if (isExpand) {
      const st = G.stage5(p), rd = G.readiness(p);
      if (st.index < 0) return { text: 'I need your ' + st.missing.map(k => C.CORE_LABEL[k]).join(' and ') + ' before I can judge readiness.', numbersUsed: [], proposals: [], links: [{ type: 'page', id: 'assessment', title: 'Growth Assessment' }] };
      const stage = G.STAGES[st.index];
      let t = 'You’re in ' + stage.name + (rd.score !== null ? ', with a readiness score of ' + rd.score + ' out of 100' : '') + '. ' + st.why;
      if (st.index >= 3) t += ' You meet the requirements for expansion. Size the step to your cash: simulate it first and keep cash above zero for 12 months.';
      else t += ' Before a big expansion, reach these: ' + st.next.map(r => r.label + (r.gap ? ' (' + r.gap + ')' : '')).join('; ') + '. A small, reversible test is fine now.';
      rd.parts.forEach(x => used.push({ label: 'Readiness: ' + x.label, inputs: x.value, result: x.pts === null ? 'missing' : x.pts + ' of ' + x.max + ' points' }));
      links.push({ type: 'widget', id: 'readiness', title: 'Readiness checklist' }, { type: 'page', id: 'simulator', title: 'Growth Simulator' });
      if (st.next[0]) proposals.push({ title: 'Work toward: ' + st.next[0].label.toLowerCase(), nextAction: st.next[0].gap || 'Track it monthly.', dueDays: 30 });
      return { text: t, numbersUsed: used, proposals, links, chart: { title: 'Readiness score, part by part', rows: rd.parts.filter(x => x.pts !== null).map(x => ({ l: x.label + ' (of ' + x.max + ')', v: x.pts, c: x.pts / x.max >= 0.7 ? 'gold' : 'ant', t: x.pts + ' pts' })), max: 30 } };
    }
    if (isFocus) {
      const adv = C.advise(p); const rm = H.roadmap(p); const first = rm[0].items[0];
      let t = 'This month: ' + adv.title.charAt(0).toLowerCase() + adv.title.slice(1) + '. ' + adv.why;
      if (first) t += '\n\nFrom your 90-day roadmap, start with “' + first.a + '” — ' + first.time + ', target: ' + first.target.charAt(0).toLowerCase() + first.target.slice(1) + '.';
      adv.basis.forEach(b => used.push({ label: b.label, inputs: b.source, result: b.value }));
      adv.steps.forEach(s => { if (s.type === 'task') proposals.push({ title: s.title, nextAction: s.nextAction, dueDays: s.dueDays || 7 }); else if (s.type === 'calc') links.push({ type: 'calc', id: s.id, title: s.label }); else if (s.type === 'lesson') { const l = EG.lessonById(s.id); if (l) links.push({ type: 'lesson', id: s.id, title: (l.video ? 'Watch: ' : 'Read: ') + l.title }); } else if (s.type === 'guide') links.push({ type: 'guide', id: s.id, title: s.label }); });
      links.push({ type: 'page', id: 'roadmap', title: '90-day roadmap' });
      return { text: t, numbersUsed: used, proposals, links };
    }
    return null;
  }
  async function send(text) {
    text = String(text || '').trim();
    if (!text || busy) return;
    const log = chatLog();
    log.push({ role: 'user', text, ts: Date.now() });
    const ctx = buildContext();
    const bot = { role: 'bot', text: '', used: [], proposals: [], links: [], shared: sharedSummary(ctx), mode: '' };
    log.push(bot);
    if (log.length > 60) log.splice(0, log.length - 60);
    $('#ai-input').value = '';
    renderMsgs();
    busy = true; $('#ai-send').disabled = true;
    const sm = smart(text, ctx);
    const finish = (res, modeLabel) => {
      bot.text = res.text || '…'; bot.used = res.numbersUsed || []; bot.proposals = (res.proposals || []).map(p => Object.assign({ status: 'pending' }, p)); bot.links = res.links || []; bot.mode = modeLabel; bot.chart = res.chart || null;
      pending = res.pending || null;
      EG.save(); renderMsgs();
    };
    const local = (note) => { const r = sm || dashboardAnswer(text, ctx) || CO.localAnswer(text, ctx, pending); finish(r, (note ? note + ' ' : '') + 'Guide-search mode — answered from the site’s calculators and guides, not live AI.'); };
    try {
      if (AI.mode === 'server') {
        const history = log.slice(0, -1).slice(-11, -1).filter(m => m.text).map(m => ({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
        const res = await fetch('api/chat', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ messages: history.concat([{ role: 'user', content: text }]), context: ctx }) });
        if (!res.ok) { const e = await res.json().catch(() => ({})); throw new Error(e.error || ('HTTP ' + res.status)); }
        const data = await res.json();
        finish({ text: data.text, numbersUsed: data.numbersUsed, proposals: data.proposals, links: data.links, chart: sm && sm.chart ? Object.assign({ note: 'Chart from the site’s calculators.' }, sm.chart) : null }, 'Live AI consultant.');
      } else if (AI.mode === 'sample' && AI.sample) {
        const rec = { calcs: [], proposals: [], links: [] };
        const turns = [{ role: 'user', content: CO.RULES + '\n\nYou may call the tools listed. The owner’s shared data:\n<context>\n' + CO.contextText(ctx) + '\n</context>' }];
        log.slice(0, -2).slice(-8).filter(m => m.text).forEach(m => turns.push({ role: m.role === 'user' ? 'user' : 'assistant', content: m.text }));
        turns.push({ role: 'user', content: text });
        const opts = { cache: false, modelTier: 'default', onText: ({ text: t }) => { bot.text = t; const el = $('#ai-msgs .msg.bot:last-child .txt'); if (el) el.textContent = t; const b = $('#ai-msgs'); b.scrollTop = b.scrollHeight; } };
        abortCtl = new AbortController(); opts.signal = abortCtl.signal;
        if (AI.tools) opts.tools = CO.TOOLS.map(t => ({ name: t.name, description: t.description, inputSchema: t.input_schema, execute: (input) => CO.runTool(t.name, input, rec) }));
        else { const pre = sm || CO.localAnswer(text, ctx, null); if (pre.numbersUsed && pre.numbersUsed.length) turns[turns.length - 1].content += '\n\n(Already calculated by the site: ' + pre.numbersUsed.map(u => u.label + ': ' + u.inputs + ' → ' + u.result).join('; ') + ')'; (pre.numbersUsed || []).forEach(u => rec.calcs.push(u)); }
        const out = await AI.sample(turns, opts);
        finish({ text: out.text + (out.truncated ? '\n\n(Answer cut short — ask for less at a time.)' : ''), numbersUsed: rec.calcs, proposals: rec.proposals, links: rec.links, chart: sm && sm.chart }, 'Live AI consultant.');
      } else local();
    } catch (e) {
      const code = e && e.code;
      if (code === 'cancelled') finish({ text: bot.text || 'Stopped.' }, '');
      else if (['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed', 'tools_unavailable'].includes(code)) { AI.mode = 'local'; setMode(); renderShare(); local('Live AI isn’t available here, so'); }
      else if (code === 'rate_limited') local('Too many live questions right now, so');
      else local('The live consultant didn’t respond, so');
      if (e && !code) console.warn('Consultant fallback:', e.message || e);
    } finally {
      busy = false; $('#ai-send').disabled = false; abortCtl = null;
      if (open && window.innerWidth > 900) $('#ai-input').focus({ preventScroll: true });
    }
  }
  EG.act('chat-open', () => { if (open) closeChat(); else openChat(); });
  EG.act('chat-close', closeChat);
  EG.act('chat-clear', () => { const w = EG.W(); if (w) { w.chat = []; pending = null; EG.save(); } renderMsgs(); });
  EG.act('chat-chip', (t) => send(t.dataset.q));
  EG.act('chat-ask', (t) => openChat(t.dataset.q, true));
  EG.act('chat-accept', (t) => { const m = chatLog()[Number(t.dataset.i)]; const p = m && m.proposals[Number(t.dataset.j)]; if (!p) return; EG.addPlanItem(EG.taskFrom(p, 'coach'), true); p.status = 'added'; EG.toast('Added to My Plan'); EG.save(); renderMsgs(); });
  EG.act('chat-decline', (t) => { const m = chatLog()[Number(t.dataset.i)]; const p = m && m.proposals[Number(t.dataset.j)]; if (!p) return; p.status = 'declined'; EG.save(); renderMsgs(); });
  EG.act('chat-link', (t) => { if (window.innerWidth <= 900) closeChat(); EG.goTarget({ type: t.dataset.t, id: t.dataset.id }); });
  EG.onChange((ev) => { const t = ev.target; if (t.dataset && t.dataset.share) { S.share[t.dataset.share] = t.checked; EG.save(); renderShare(); return true; } return false; });
  EG.onSubmit('ai-form', () => send($('#ai-input').value));
  document.addEventListener('keydown', (ev) => { if (ev.target.id === 'ai-input' && ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); send(ev.target.value); } });
  $('#ai-input').addEventListener('input', (e) => { const t = e.target; t.style.height = 'auto'; t.style.height = Math.min(120, t.scrollHeight) + 'px'; });
  EG.on('route', () => { if (open) renderSuggest(); });
  EG.on('ai', () => { setMode(); if (open) { renderShare(); renderMsgs(); } });
  EG.on('ws', () => { if (open) renderMsgs(); });
})();
