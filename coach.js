/* Expansion Guide — coach: tool definitions (calculator functions the AI calls), the coaching prompt,
   and the guide-search mode used when no live AI is connected. Shared by the browser and the server. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'), require('./content.js'));
  else root.EGCoach = factory(root.EGCalc, root.EGContent);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (C, K) {
  'use strict';
  const { money, pct, one, num, rate } = C.fmt;
  const n = C.n;

  // ---------- tools (the AI never does arithmetic itself) ----------
  const pctField = (d) => ({ type: 'number', description: d + ' (percent, e.g. 40 for 40%)' });
  const usd = (d) => ({ type: 'number', description: d + ' (US dollars)' });
  const TOOLS = [
    {
      name: 'hiring_cost', description: 'Monthly cost of a role (wage × hours × 52/12 plus employer costs) and the extra monthly sales needed to cover it at a contribution margin. Returns monthly_cost, sales_needed, loaded_hourly_rate.',
      input_schema: { type: 'object', properties: { wage: usd('Hourly wage'), hours_per_week: { type: 'number' }, employer_cost_pct: pctField('Employer costs on top of wages'), contribution_margin_pct: pctField('Contribution margin') }, required: ['wage', 'hours_per_week', 'employer_cost_pct', 'contribution_margin_pct'] }
    },
    {
      name: 'hiring_what_if', description: 'Whether a given monthly sales increase covers a hire. Returns contribution from the increase, monthly gap (negative = short), sales shortfall, and the weekly hours that contribution could pay for.',
      input_schema: { type: 'object', properties: { wage: usd('Hourly wage'), hours_per_week: { type: 'number' }, employer_cost_pct: pctField('Employer costs'), contribution_margin_pct: pctField('Contribution margin'), sales_increase_per_month: usd('Expected increase in monthly sales') }, required: ['wage', 'hours_per_week', 'employer_cost_pct', 'contribution_margin_pct', 'sales_increase_per_month'] }
    },
    {
      name: 'inventory_reorder', description: 'Reorder point, whether to order now, suggested order quantity (never negative) and cash required.',
      input_schema: { type: 'object', properties: { daily_units: { type: 'number' }, lead_time_days: { type: 'number' }, safety_stock_units: { type: 'number' }, on_hand_units: { type: 'number' }, on_order_units: { type: 'number' }, coverage_days: { type: 'number', description: 'Days of sales the order should cover' }, unit_cost: usd('Cost per unit') }, required: ['daily_units', 'lead_time_days', 'safety_stock_units', 'on_hand_units', 'coverage_days', 'unit_cost'] }
    },
    {
      name: 'space_expansion', description: 'Extra monthly sales needed to cover new recurring space costs, with upfront cash separate. Optional expected sales gives monthly cushion and payback months.',
      input_schema: { type: 'object', properties: { extra_rent: usd('Monthly'), extra_utilities: usd('Monthly'), extra_staffing: usd('Monthly'), setup_costs: usd('One-time'), contribution_margin_pct: pctField('Contribution margin'), expected_extra_sales: usd('Optional expected extra monthly sales') }, required: ['extra_rent', 'extra_utilities', 'extra_staffing', 'setup_costs', 'contribution_margin_pct'] }
    },
    {
      name: 'marketing_campaign', description: 'Expected customers, cost per acquired customer, contribution after spend, and sales needed to break even. Optional actual results.',
      input_schema: { type: 'object', properties: { spend: usd('Campaign spend'), leads: { type: 'number' }, conversion_rate_pct: pctField('Expected conversion'), average_order_value: usd('Average first order'), contribution_margin_pct: pctField('Contribution margin'), actual_customers: { type: 'number' }, actual_revenue: usd('Actual sales from traced customers') }, required: ['spend', 'leads', 'conversion_rate_pct', 'average_order_value', 'contribution_margin_pct'] }
    },
    {
      name: 'cash_runway', description: 'Cash left after a one-time expansion expense and how many months it lasts. If inflows cover outflows the business generates cash and there is no countdown.',
      input_schema: { type: 'object', properties: { cash: usd('Available cash'), monthly_inflows: usd('Monthly cash in'), monthly_outflows: usd('Monthly cash out'), expansion_expense: usd('One-time expense'), added_monthly_cost: usd('New monthly cost from the expansion') }, required: ['cash', 'monthly_inflows', 'monthly_outflows'] }
    },
    {
      name: 'search_lessons', description: 'Find growth guides, lessons and templates on this site. Returns titles and ids to recommend by exact title.',
      input_schema: { type: 'object', properties: { query: { type: 'string' } }, required: ['query'] }
    },
    {
      name: 'propose_plan_task', description: 'Suggest one task for the owner’s growth plan. The app asks the owner to confirm before adding it; it is NOT added yet.',
      input_schema: { type: 'object', properties: { title: { type: 'string' }, next_action: { type: 'string' }, due_in_days: { type: 'number' } }, required: ['title', 'next_action'] }
    }
  ];

  function pick(r, keys) { const o = {}; keys.forEach(k => { if (r[k] !== undefined) o[k] = typeof r[k] === 'number' && Number.isFinite(r[k]) ? Math.round(r[k] * 100) / 100 : r[k]; }); return o; }

  // Runs a tool; `rec` collects numbers-used entries and plan proposals for the UI.
  function runTool(name, input, rec) {
    const i = input || {};
    rec = rec || { calcs: [], proposals: [], links: [] };
    let r;
    switch (name) {
      case 'hiring_cost': {
        r = C.hiring({ wage: i.wage, hours: i.hours_per_week, burden: i.employer_cost_pct, margin: i.contribution_margin_pct });
        if (!r.ok) throw new Error('Missing or invalid: ' + (r.missing || []).concat(r.errors || []).join(', '));
        rec.calcs.push({ label: 'Hiring cost', inputs: rate(r.wage) + '/hr × ' + one(r.hours) + ' hrs/wk, ' + pct(r.burden) + ' employer costs, ' + pct(r.margin) + ' margin', result: money(r.monthlyCost) + '/month; ' + money(r.salesNeeded) + ' sales needed' });
        return pick(r, ['monthlyCost', 'salesNeeded', 'loadedRate', 'monthlyWages', 'employerCosts']);
      }
      case 'hiring_what_if': {
        r = C.hiringWhatIf({ wage: i.wage, hours: i.hours_per_week, burden: i.employer_cost_pct, margin: i.contribution_margin_pct, salesIncrease: i.sales_increase_per_month });
        if (!r.ok) throw new Error('Missing or invalid: ' + (r.missing || []).concat(r.errors || []).join(', '));
        rec.calcs.push({ label: 'Hire what-if', inputs: 'sales +' + money(r.salesIncrease) + '/month at ' + pct(r.margin) + ' margin; role ' + money(r.monthlyCost) + '/month', result: (r.gap >= 0 ? 'covered, ' + money(r.gap) + ' to spare' : money(-r.gap) + '/month short') });
        return pick(r, ['monthlyCost', 'salesNeeded', 'contribution', 'gap', 'salesShortfall', 'affordableHours']);
      }
      case 'inventory_reorder': {
        r = C.inventory({ daily: i.daily_units, lead: i.lead_time_days, safety: i.safety_stock_units, stock: i.on_hand_units, onOrder: i.on_order_units || 0, coverage: i.coverage_days, unitCost: i.unit_cost });
        if (!r.ok) throw new Error('Missing or invalid: ' + (r.missing || []).concat(r.errors || []).join(', '));
        rec.calcs.push({ label: 'Inventory', inputs: one(r.daily) + '/day, ' + one(r.lead) + '-day lead time, ' + num(r.position) + ' on hand + on order', result: (r.orderNow ? 'order now: ' : 'order in ~' + one(r.daysUntil) + ' days: ') + num(r.suggested) + ' units, ' + money(r.cash) });
        return pick(r, ['reorderPoint', 'position', 'orderNow', 'daysUntil', 'suggested', 'orderToday', 'orderUpTo', 'cash', 'stockoutRisk']);
      }
      case 'space_expansion': {
        r = C.space({ rent: i.extra_rent, utilities: i.extra_utilities, staffing: i.extra_staffing, setup: i.setup_costs, margin: i.contribution_margin_pct, expected: i.expected_extra_sales });
        if (!r.ok) throw new Error('Missing or invalid: ' + (r.missing || []).concat(r.errors || []).join(', '));
        rec.calcs.push({ label: 'Space', inputs: money(r.recurring) + '/month new costs at ' + pct(r.margin) + ' margin', result: money(r.salesNeeded) + '/month sales needed; ' + money(r.upfront) + ' upfront' });
        return pick(r, ['recurring', 'salesNeeded', 'upfront', 'cushion', 'payback']);
      }
      case 'marketing_campaign': {
        r = C.marketing({ spend: i.spend, leads: i.leads, conv: i.conversion_rate_pct, aov: i.average_order_value, margin: i.contribution_margin_pct, actualCustomers: i.actual_customers, actualRevenue: i.actual_revenue });
        if (!r.ok) throw new Error('Missing or invalid: ' + (r.missing || []).concat(r.errors || []).join(', '));
        rec.calcs.push({ label: 'Marketing', inputs: money(r.spend) + ' spend, ' + num(r.leads) + ' leads at ' + pct(r.conv), result: one(r.customers) + ' customers est., ' + money(r.contribution) + ' after spend' });
        return Object.assign(pick(r, ['customers', 'cac', 'perCustomer', 'contribution', 'breakEvenSales', 'breakEvenRevenue']), { actual: r.actual ? pick(r.actual, ['customers', 'revenue', 'cac', 'contribution']) : null });
      }
      case 'cash_runway': {
        r = C.runway({ cash: i.cash, inflows: i.monthly_inflows, outflows: i.monthly_outflows, expense: i.expansion_expense || 0, addedMonthly: i.added_monthly_cost || 0 });
        if (!r.ok) throw new Error('Missing or invalid: ' + (r.missing || []).concat(r.errors || []).join(', '));
        rec.calcs.push({ label: 'Cash runway', inputs: money(r.cash) + ' cash, ' + money(r.expense) + ' expense, net ' + money(r.net) + '/month', result: r.short ? 'expense exceeds cash' : r.generatesCash ? 'generates cash; no countdown' : one(r.runwayMonths) + ' months' });
        return { after: Math.round(r.after), net: Math.round(r.net), generates_cash: r.generatesCash, short: r.short, runway_months: Number.isFinite(r.runwayMonths) ? Math.round(r.runwayMonths * 10) / 10 : 'unlimited', runs_out_around: r.runsOutLabel };
      }
      case 'search_lessons': {
        const hits = search(String(i.query || ''), 4);
        hits.forEach(h => rec.links.push(h));
        return hits.map(h => ({ title: h.title, kind: h.kind }));
      }
      case 'propose_plan_task': {
        const title = String(i.title || '').slice(0, 140).trim();
        if (!title) throw new Error('A task needs a title.');
        const p = { title, nextAction: String(i.next_action || '').slice(0, 240), dueDays: Math.max(1, Math.min(120, Math.round(n(i.due_in_days) || 7))) };
        rec.proposals.push(p);
        return { status: 'proposed — the owner will be asked to confirm before it is added' };
      }
      default: throw new Error('Unknown tool ' + name);
    }
  }

  // ---------- prompt ----------
  const RULES = [
    'You are the coach inside Expansion Guide, a planning site for small-business owners deciding how to grow. Speak like an experienced small-business consultant sitting across the table from the owner.',
    'Style: direct, calm, specific and honest about uncertainty. Short paragraphs of 2–4 sentences, familiar words, concrete numbers. Usually 3–6 sentences in total. Plain text only — no headings, tables or bold; at most one short list of up to 3 items.',
    'Never use hype such as “unlock your potential”, “supercharge your growth” or “take your business to the next level”.',
    'Use the calculator tools for every calculation instead of doing arithmetic yourself, and quote the numbers they return. Use the owner’s shared numbers from the context. Name the numbers you relied on (for example “your 40% margin and the $1,993 monthly cost”).',
    'If a number you need is missing, ask ONE focused follow-up question instead of guessing. Point out when a value is marked as an estimate.',
    'To suggest a task for the owner’s plan, call propose_plan_task and then ask whether they want it added. Never say it has been added — the owner confirms in the app.',
    'When a lesson or guide would help, call search_lessons and recommend at most one or two by their exact titles.',
    'You are not a lawyer, accountant or tax advisor. For legal, tax or payroll-law specifics, say so in one sentence and suggest who to ask.',
    'Do not narrate tool use (“let me calculate”). Write the answer once you have the numbers.'
  ].join('\n');

  function summarizeCalc(id, c) {
    if (!c) return null;
    const out = { labels: C.DEFS[id].labels, viewing: c.active === 'current' ? C.DEFS[id].labels[0] : C.DEFS[id].labels[1] };
    ['current', 'proposed'].forEach(s => {
      const inputs = c[s] || {};
      const r = C.run(id, inputs);
      const res = {};
      if (r.ok) C.DEFS[id].compare.forEach(m => { const v = r[m.key]; res[m.key] = (typeof v === 'number' && Number.isFinite(v)) ? Math.round(v * 100) / 100 : (v === Infinity ? 'unlimited' : v); });
      out[s] = { inputs, results: r.ok ? res : { missing: r.missing, errors: r.errors } };
    });
    return out;
  }

  // ctx: { page, business, readiness, calculators, plan } — built by the app from what the owner shares.
  function contextText(ctx) {
    const c = ctx || {};
    const o = { page: c.page || null };
    if (c.business) o.business = c.business;
    if (c.readiness) o.readiness = c.readiness;
    if (c.calculators) {
      o.calculators = {};
      Object.keys(c.calculators).forEach(id => { if (C.DEFS[id]) o.calculators[id] = summarizeCalc(id, c.calculators[id]); });
    }
    if (c.plan) o.plan = c.plan;
    o.not_shared = c.notShared || [];
    return JSON.stringify(o);
  }
  function buildPrompt(ctx, question) {
    return RULES + '\n\n<context>\n' + contextText(ctx) + '\n</context>\n\nOwner’s message: ' + question;
  }

  // ---------- search across guides, lessons, templates, tools ----------
  const STOP = new Set('a an and are as at be but by can could do does for from had has have how i if in is it its me my of on or our should so than that the their them then there these they this to us was we what when where which who why will with would you your about into much many more most need get make want'.split(' '));
  function tokens(s) { return String(s || '').toLowerCase().replace(/[’']/g, '').split(/[^a-z0-9$%]+/).filter(w => w && w.length > 1 && !STOP.has(w)).map(w => w.replace(/(ing|ers|er|es|s)$/, '')); }
  let INDEX = null;
  function index() {
    if (INDEX) return INDEX;
    INDEX = [];
    K.GUIDES.forEach(g => INDEX.push({ kind: 'guide', id: g.id, title: g.question, head: tokens(g.question), body: tokens(g.short + ' ' + g.area + ' ' + (g.gather || []).join(' ')) }));
    K.LESSONS.forEach(l => INDEX.push({ kind: l.video ? 'video lesson' : 'written lesson', type: 'lesson', id: l.id, title: l.title, head: tokens(l.title), body: tokens(l.takeaways.join(' ') + ' ' + l.topic + ' ' + (l.video ? l.video.title : '')) }));
    K.TEMPLATES.forEach(t => INDEX.push({ kind: 'template', id: t.id, title: t.title, head: tokens(t.title), body: tokens(t.desc) }));
    K.TOOLS.forEach(t => INDEX.push({ kind: 'tools', id: t.id, title: 'Tools: ' + t.title, head: tokens(t.title), body: tokens(t.problem + ' ' + t.context + ' ' + t.tools.map(x => x.name + ' ' + x.solves).join(' ')) }));
    Object.keys(C.DEFS).forEach(id => INDEX.push({ kind: 'calculator', id, title: C.DEFS[id].title + ' calculator', head: tokens(C.DEFS[id].title + ' ' + C.DEFS[id].question), body: tokens(C.DEFS[id].blurb) }));
    return INDEX;
  }
  function search(q, limit) {
    const qt = tokens(q);
    if (!qt.length) return [];
    const scored = index().map(d => {
      let s = 0;
      qt.forEach(w => { if (d.head.includes(w)) s += 3; else if (d.head.some(h => h.startsWith(w) || w.startsWith(h))) s += 1.5; if (d.body.includes(w)) s += 1; });
      return { d, s };
    }).filter(x => x.s > 0).sort((a, b) => b.s - a.s);
    return scored.slice(0, limit || 3).map(x => ({ kind: x.d.kind, type: x.d.type || (x.d.kind === 'template' ? 'template' : x.d.kind === 'tools' ? 'tools' : x.d.kind === 'calculator' ? 'calc' : 'guide'), id: x.d.id, title: x.d.title }));
  }

  // ---------- guide-search mode: answers without live AI ----------
  function parseMoney(text) {
    const m = String(text).replace(/,/g, '').match(/\$?\s?(\d+(?:\.\d+)?)\s?(k|thousand)?\b/i);
    if (!m) return null;
    let v = parseFloat(m[1]);
    if (m[2]) v *= 1000;
    return Number.isFinite(v) ? v : null;
  }
  function moneyIn(text) {
    const all = String(text).replace(/,/g, '').match(/\$\s?\d+(?:\.\d+)?\s?k?|\b\d+(?:\.\d+)?\s?k\b|\b\d{3,}(?:\.\d+)?\b/gi);
    if (!all) return null;
    return parseMoney(all[0]);
  }
  function calcLink(id) { return { type: 'calc', id, title: C.DEFS[id].title + ' calculator', kind: 'calculator' }; }

  // ctx: same as contextText. helpers: { scenario(id) -> {current, proposed, active} } for unshared fallbacks.
  function localAnswer(message, ctx, pending) {
    const text = String(message || '').trim();
    const low = text.toLowerCase();
    const rec = { calcs: [], proposals: [], links: [] };
    const out = (t, extra) => Object.assign({ text: t, numbersUsed: rec.calcs, proposals: rec.proposals, links: rec.links }, extra || {});
    const biz = (ctx && ctx.business) || null;
    const v = (biz && biz.values) || {};
    const calcs = (ctx && ctx.calculators) || {};
    const pageCalc = ctx && ctx.page && ctx.page.calc;
    const amount = moneyIn(text);

    // 1) Follow-up to a question we asked
    if (pending && pending.intent === 'hire_whatif' && amount !== null) return hireWhatIf(amount);
    if (pending && pending.intent === 'need_margin') {
      const m = n(text.replace('%', ''));
      if (m !== null && m > 0 && m < 100) { const p2 = pending.then; if (p2 && p2.amount !== undefined) return hireWhatIf(p2.amount, m); }
    }

    // 2) "Could I afford this hire if sales go up by $3,000?"
    const hireWords = /\b(hire|hiring|employee|staff|role|helper|assistant|worker|person|barista|stylist|cleaner)\b/.test(low);
    if ((/\b(afford|cover|pay for|worth|enough)\b/.test(low) && (hireWords || pageCalc === 'hiring')) || (pageCalc === 'hiring' && amount !== null && /\b(sales|revenue|go up|increase|rise)\b/.test(low))) {
      if (amount === null) return out('How much do you expect monthly sales to rise because of the hire? A rough number is fine — I’ll compare it with what the role costs.', { pending: { intent: 'hire_whatif' } });
      return hireWhatIf(amount);
    }

    function hireInputs() {
      const h = calcs.hiring;
      if (h) return Object.assign({}, h.active === 'current' ? h.current : h.proposed);
      if (biz) return C.scenarioInputs('hiring', { values: v }, null).proposed;
      return null;
    }
    function hireWhatIf(inc, marginOverride) {
      const hi = hireInputs();
      if (!hi) return out('I can’t see any hiring numbers yet. What hourly wage and weekly hours are you considering? You can also open the Hiring calculator and I’ll use what you enter there.', { links: [calcLink('hiring')] });
      if (marginOverride) hi.margin = marginOverride;
      if (n(hi.margin) === null) return out('What is your contribution margin — the share of each sale left after product and other per-sale costs? I need it to see how much of the extra sales can pay for the role.', { pending: { intent: 'need_margin', then: { amount: inc } } });
      if (!(n(hi.hours) > 0)) hi.hours = n(v.hireHours) || 20;
      const r = runTool('hiring_what_if', { wage: hi.wage, hours_per_week: hi.hours, employer_cost_pct: hi.burden, contribution_margin_pct: hi.margin, sales_increase_per_month: inc }, rec);
      const marginSrc = biz && biz.estimates && biz.estimates.indexOf('cm') >= 0 ? ' (your margin is an estimate, so treat this as a rough check)' : '';
      let t;
      if (r.gap >= -0.5) {
        t = 'Yes, on these numbers. ' + money(inc) + ' more in monthly sales at your ' + pct(n(hi.margin)) + ' margin leaves about ' + money(r.contribution) + ' to put toward the role, which costs about ' + money(r.monthlyCost) + ' a month. That covers it with about ' + money(r.gap) + ' to spare' + marginSrc + '.\n\nBefore you commit, make sure the new hours land on your busiest times — that’s where the extra sales come from.';
      } else {
        const hrs = Math.floor(r.affordableHours);
        t = 'Not fully. ' + money(inc) + ' more in monthly sales at your ' + pct(n(hi.margin)) + ' margin leaves about ' + money(r.contribution) + ' to put toward the role. The role costs about ' + money(r.monthlyCost) + ' a month, so you’d be about ' + money(-r.gap) + ' short each month' + marginSrc + '.\n\nTo cover it fully, sales need to rise by about ' + money(r.salesNeeded) + ' — ' + money(r.salesShortfall) + ' more than you’re expecting. ' + (hrs >= 1 ? money(r.contribution) + ' a month pays for about ' + hrs + ' hours a week at this wage, not ' + one(n(hi.hours)) + '. A safer test: start at ' + hrs + ' hours and add hours as sales grow.' : 'That increase wouldn’t pay for even a few hours a week; look for the role’s value in time it frees for you.');
        if (hrs >= 1) runTool('propose_plan_task', { title: 'Test a ' + hrs + '-hour schedule for six weeks', next_action: 'Track weekly sales against the ' + money(r.salesNeeded / C.WPM) + ' a week the full role would need.', due_in_days: 42 }, rec);
      }
      rec.links.push(calcLink('hiring'));
      return out(t);
    }

    // 3) Add something to the plan
    const addMatch = text.match(/(?:add|put)\s+(?:a\s+task\s+)?(?:to\s+)?(.+?)\s+(?:to|in|on)\s+(?:my\s+)?(?:plan|list|to-?do)/i) || text.match(/remind me to\s+(.+)/i) || text.match(/^(?:task|todo|to-do)[:\s]+(.+)/i);
    if (addMatch) {
      const title = addMatch[1].replace(/[.?!]+$/, '').trim();
      const cap = title.charAt(0).toUpperCase() + title.slice(1);
      runTool('propose_plan_task', { title: cap, next_action: 'Decide the first step and block time for it.', due_in_days: 7 }, rec);
      return out('I can add “' + cap + '” to your plan, due in a week. Want me to add it?');
    }

    // 4) Compare scenarios on the current calculator
    const calcFromWords = /\b(hire|hiring|employee|wage)\b/.test(low) ? 'hiring' : /\b(inventory|order|stock|reorder|supplier)\b/.test(low) ? 'inventory' : /\b(space|lease|rent|location|hours open|extend)\b/.test(low) ? 'space' : /\b(campaign|marketing|ads?|leads?|flyer)\b/.test(low) ? 'marketing' : /\b(runway|cash|reserve|run out)\b/.test(low) ? 'runway' : null;
    const target = pageCalc || calcFromWords;
    if (/\b(compare|comparison|difference|versus|vs\.?|which is better|better option)\b/.test(low) && target && calcs[target]) {
      const c = calcs[target];
      const def = C.DEFS[target];
      const a = C.run(target, c.current), b = C.run(target, c.proposed);
      if (!a.ok || !b.ok) return out('One of the two scenarios is missing numbers, so I can’t compare them yet. Open the ' + def.title + ' calculator and fill in both.', { links: [calcLink(target)] });
      const f = (m, x) => m.f === 'money' ? money(x) : m.f === 'units' ? num(x) + ' units' : m.f === 'runway' ? (x === Infinity ? 'not limited' : one(x) + ' months') : one(x);
      const lines = def.compare.map(m => m.label + ': ' + f(m, a[m.key]) + ' → ' + f(m, b[m.key]));
      rec.calcs.push({ label: def.title + ' comparison', inputs: def.labels[0] + ' vs ' + def.labels[1], result: lines.join('; ') });
      const ex = C.explain(target, b, v, a);
      return out(def.labels[0] + ' vs. ' + def.labels[1] + ':\n' + lines.map(l => '• ' + l).join('\n') + '\n\n' + (ex.means[0] || ''), { links: [calcLink(target)] });
    }

    // 5) Explain the result on this page (or a named calculator)
    if (/\b(explain|mean|means|meaning|how did|how do you|calculat|walk me through|why|result|number)\b/.test(low) && target && (calcs[target] || biz)) {
      const c = calcs[target] || Object.assign({ active: 'proposed' }, C.scenarioInputs(target, { values: v }, null));
      const s = c.active === 'current' ? 'current' : 'proposed';
      const r = C.run(target, c[s]);
      const other = C.run(target, c[s === 'current' ? 'proposed' : 'current']);
      const ex = C.explain(target, r, v, other);
      if (!r.ok) return out(ex.means[0], { links: [calcLink(target)] });
      const how = ex.how.slice(0, 5).map(h => '• ' + h.label + ': ' + h.expr + ' = ' + h.value).join('\n');
      rec.calcs.push({ label: C.DEFS[target].title + ' (' + C.DEFS[target].labels[s === 'current' ? 0 : 1] + ')', inputs: 'your calculator inputs', result: ex.how.length ? ex.how[ex.how.length - 1].value : '' });
      return out(ex.means.slice(0, 2).join('\n\n') + '\n\nHow it’s calculated:\n' + how, { links: [calcLink(target)] });
    }

    // 6) Direct calculator questions
    if (/\b(how much|how many|when)\b/.test(low) && /\b(order|reorder|stock)\b/.test(low)) {
      const c = calcs.inventory || (biz ? C.scenarioInputs('inventory', { values: v }, null) : null);
      if (c) {
        const inp = c.active === 'current' ? c.current : c.proposed;
        const r = runTool('inventory_reorder', { daily_units: inp.daily, lead_time_days: inp.lead, safety_stock_units: inp.safety, on_hand_units: inp.stock, on_order_units: inp.onOrder, coverage_days: inp.coverage, unit_cost: inp.unitCost }, rec);
        const t = r.orderNow ? 'Order now: about ' + num(r.suggested) + ' units, roughly ' + money(r.cash) + '. You’re at or below your reorder point of ' + num(r.reorderPoint) + ' units.' : 'Not yet. You’re about ' + one(r.daysUntil) + ' days from your reorder point of ' + num(r.reorderPoint) + ' units. Then order about ' + num(r.suggested) + ' units (' + money(r.cash) + ').';
        rec.links.push(calcLink('inventory'));
        return out(t + '\n\nThe reorder point tells you when; the order quantity tells you how much to cover your target days once it arrives.');
      }
    }
    if (/\b(runway|run out|how long)\b/.test(low) && /\b(cash|money|last)\b/.test(low)) {
      const c = calcs.runway || (biz ? C.scenarioInputs('runway', { values: v, decision: biz.decision }, null) : null);
      if (c) {
        const inp = c.proposed;
        const r = runTool('cash_runway', { cash: inp.cash, monthly_inflows: inp.inflows, monthly_outflows: inp.outflows, expansion_expense: inp.expense, added_monthly_cost: inp.addedMonthly }, rec);
        const t = r.short ? 'The expense is larger than your available cash — you’d need financing, a smaller step or more time to save.' : r.generates_cash ? 'Your cash doesn’t run out on these numbers: you bring in about ' + money(r.net) + ' more than you spend each month, even after the expansion. You’d have ' + money(r.after) + ' right after the expense.' : 'After the expense you’d have ' + money(r.after) + ', and at ' + money(-r.net) + ' a month more going out than coming in, that lasts about ' + r.runway_months + ' months' + (r.runs_out_around ? ' (around ' + r.runs_out_around + ')' : '') + '.';
        rec.links.push(calcLink('runway'));
        return out(t);
      }
    }

    // 7) Definitions
    const def = K.GLOSSARY.find(g => g.words.some(w => low.includes(w)));
    if (def && /\b(what|define|meaning|mean|explain)\b/.test(low)) {
      rec.links.push({ type: def.link.type, id: def.link.id, title: titleFor(def.link), kind: def.link.type });
      return out(def.def.charAt(0).toUpperCase() + def.def.slice(1));
    }

    // 8) Lessons, guides, tools
    const hits = search(text, 3);
    if (hits.length) {
      hits.forEach(h => rec.links.push(h));
      return out((def ? def.def + '\n\n' : '') + 'Here’s what on the site fits that question best:');
    }
    return out('I can explain a calculator result, compare your two scenarios, check whether a sales increase covers a hire, define a term, find a lesson, or turn advice into a task for your plan. Try: “Could I afford this hire if sales only go up by $3,000 a month?”');
  }
  function titleFor(link) {
    if (link.type === 'lesson') { const l = K.LESSONS.find(x => x.id === link.id); return l ? l.title : link.id; }
    if (link.type === 'guide') { const g = K.GUIDES.find(x => x.id === link.id); return g ? g.question : link.id; }
    if (link.type === 'calc') return C.DEFS[link.id].title + ' calculator';
    return link.id;
  }

  return { TOOLS, RULES, runTool, buildPrompt, contextText, search, localAnswer, titleFor, parseMoney, moneyIn };
});
