/* Expansion Guide — growth engine: five-stage roadmap, readiness score, growth analysis,
   the Growth Simulator model and the mini calculators. Pure functions (browser + Node). */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory(require('./calc.js'));
  else root.EGGrowth = factory(root.EGCalc);
})(typeof globalThis !== 'undefined' ? globalThis : this, function (C) {
  'use strict';
  const { money, pct, one, num, monthsLabel } = C.fmt;
  const n = C.n;
  const WPM = C.WPM;
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const AOV = { retail: 45, food: 14, salon: 85, service: 240, other: 60 };

  // ---------- five stages ----------
  const STAGES = [
    { id: 'foundation', name: 'Foundation', focus: 'Establish reliable operations' },
    { id: 'stability', name: 'Stability', focus: 'Improve profitability and cash flow' },
    { id: 'optimization', name: 'Optimization', focus: 'Increase efficiency and capacity' },
    { id: 'expansion', name: 'Expansion', focus: 'Add employees, customers and resources' },
    { id: 'scaling', name: 'Scaling', focus: 'Build repeatable systems and enter new markets' }
  ];
  function metrics(p) {
    const a = C.assess(p);
    const v = (p && p.values) || {};
    const m = Object.assign({}, a.metrics);
    m.employees = n(v.employees);
    m.customers = n(v.custMonthly);
    m.inventory = n(v.invValue);
    m.marketing = n(v.custSpend);
    m.budget = n(v.expansionBudget);
    if (m.sales !== null && m.cm !== null) {
      m.cogs = m.sales * (1 - m.cm / 100);
      if (m.inventory !== null && m.cogs > 0) m.invDays = m.inventory / (m.cogs / 30);
    }
    if (m.sales !== null && m.customers) m.aov = m.sales / m.customers;
    if (m.sales !== null && m.employees) m.revPerEmployee = m.sales / m.employees;
    return { a, m, v };
  }
  function stage5(p) {
    const { a, m } = metrics(p);
    if (a.missing.length) return { stage: null, index: -1, missing: a.missing, groups: [], next: [], m };
    const pk = m.peak;
    const groups = [
      { to: 'stability', reqs: [
        { label: 'Profitable each month', ok: m.profit >= 0, value: money(m.profit) + '/mo', gap: m.profit < 0 ? 'Close a ' + money(-m.profit) + ' monthly gap' : '' },
        { label: 'Cash covers 1 month of fixed costs', ok: m.cashMonths >= 1, value: monthsLabel(m.cashMonths), gap: m.cashMonths < 1 ? money(m.fixed - m.cash) + ' to go' : '' }] },
      { to: 'optimization', reqs: [
        { label: 'Profit margin of 10% or more', ok: m.profitMargin >= 10, value: pct(m.profitMargin), gap: m.profitMargin < 10 ? money(0.1 * m.sales - m.profit) + ' more profit a month' : '' },
        { label: 'Cash covers 3 months of fixed costs', ok: m.cashMonths >= 3, value: monthsLabel(m.cashMonths), gap: m.cashMonths < 3 ? money(3 * m.fixed - m.cash) + ' to go' : '' }] },
      { to: 'expansion', reqs: [
        { label: 'Busy times at least 85% full', ok: pk !== null && pk >= 85, value: pk === null ? 'not answered' : pct(pk, 0), gap: pk === null ? 'Add how full you are' : pk < 85 ? Math.round(85 - pk) + ' points to go' : '' }] },
      { to: 'scaling', reqs: [
        { label: 'Profit margin of 15% or more', ok: m.profitMargin >= 15, value: pct(m.profitMargin), gap: m.profitMargin < 15 ? money(0.15 * m.sales - m.profit) + ' more profit a month' : '' },
        { label: 'Cash covers 6 months of fixed costs', ok: m.cashMonths >= 6, value: monthsLabel(m.cashMonths), gap: m.cashMonths < 6 ? money(6 * m.fixed - m.cash) + ' to go' : '' },
        { label: 'A team of 6 or more', ok: m.employees !== null && m.employees >= 6, value: m.employees === null ? 'not answered' : num(m.employees), gap: m.employees === null ? 'Add your team size' : m.employees < 6 ? (6 - m.employees) + ' more people' : '' }] }
    ];
    let idx = 0;
    for (let i = 0; i < groups.length; i++) { if (groups[i].reqs.every(r => r.ok)) idx = i + 1; else break; }
    const next = idx < 4 ? groups[idx].reqs.filter(r => !r.ok) : [];
    const why = idx === 0 ? (m.profit < 0 ? 'You’re spending more each month than you bring in.' : 'Your cash covers less than a month of fixed costs.')
      : idx === 1 ? 'You’re profitable, but margin or cash isn’t yet strong enough for a big step.'
      : idx === 2 ? 'Margin and cash are healthy, but you still have open capacity to fill.'
      : idx === 3 ? 'Healthy margin, a solid cushion, and busy times that are close to full.'
      : 'Strong margin, deep reserves and a team in place.';
    return { stage: STAGES[idx].id, index: idx, groups, next, why, m };
  }

  // ---------- readiness score (transparent, out of 100) ----------
  function readiness(p) {
    const { a, m } = metrics(p);
    const parts = [];
    const missing = a.missing.slice();
    if (m.cashMonths === undefined) parts.push({ key: 'cash', label: 'Cash cushion', max: 30, pts: null, value: '—' });
    else parts.push({ key: 'cash', label: 'Cash cushion', max: 30, pts: Math.round(clamp(m.cashMonths / 6, 0, 1) * 30), value: monthsLabel(m.cashMonths), rule: '6 months of fixed costs earns all 30 points' });
    if (m.profitMargin === undefined || m.profitMargin === null) parts.push({ key: 'margin', label: 'Profit margin', max: 30, pts: null, value: '—' });
    else parts.push({ key: 'margin', label: 'Profit margin', max: 30, pts: Math.round(clamp(m.profitMargin / 20, 0, 1) * 30), value: pct(m.profitMargin), rule: '20% margin earns all 30 points; 0% or below earns none' });
    if (m.peak === null) { parts.push({ key: 'demand', label: 'Demand', max: 25, pts: null, value: '—' }); missing.push('peakUtil'); }
    else parts.push({ key: 'demand', label: 'Demand', max: 25, pts: Math.round(clamp((m.peak - 50) / 40, 0, 1) * 25), value: pct(m.peak, 0) + ' full', rule: '90% full at busy times earns all 25 points; 50% earns none' });
    if (m.budget === null || m.fixed === null || m.fixed === undefined) parts.push({ key: 'budget', label: 'Expansion budget', max: 15, pts: null, value: '—' });
    else parts.push({ key: 'budget', label: 'Expansion budget', max: 15, pts: Math.round(clamp(m.budget / (2 * Math.max(m.fixed, 1)), 0, 1) * 15), value: money(m.budget), rule: 'A budget of 2 months of fixed costs earns all 15 points' });
    const known = parts.filter(x => x.pts !== null);
    const score = a.missing.length ? null : known.reduce((s, x) => s + x.pts, 0);
    const maxKnown = known.reduce((s, x) => s + x.max, 0);
    return { score, parts, missing, maxKnown, label: score === null ? 'Needs your numbers' : score >= 75 ? 'Ready to grow' : score >= 50 ? 'Getting ready' : score >= 30 ? 'Building the base' : 'Protect the base' };
  }

  // ---------- growth analysis ----------
  function analysis(p) {
    const { m } = metrics(p);
    const S = [], W = [], O = [], P = [];
    const pm = m.profitMargin, cashM = m.cashMonths, pk = m.peak;
    if (pm !== undefined && pm !== null && pm >= 10) S.push({ t: 'Healthy profit margin', d: 'You keep ' + pct(pm) + ' of sales as profit.' });
    if (cashM !== undefined && cashM >= 3) S.push({ t: 'Solid cash cushion', d: monthsLabel(cashM) + ' of fixed costs in the bank.' });
    if (pk !== null && pk >= 85) S.push({ t: 'Strong demand', d: 'Busy times are ' + pct(pk, 0) + ' full.' });
    if (m.cm !== null && m.cm >= 55) S.push({ t: 'High margin on each sale', d: 'You keep ' + pct(m.cm) + ' of every sales dollar.' });
    if (m.invDays !== undefined && m.invDays >= 20 && m.invDays <= 60) S.push({ t: 'Lean inventory', d: 'About ' + Math.round(m.invDays) + ' days of stock on hand.' });
    if (!S.length) S.push({ t: 'You know your numbers', d: 'That alone puts you ahead of most owners.' });
    if (m.profit !== undefined && m.profit < 0) W.push({ t: 'Losing money each month', d: 'A gap of ' + money(-m.profit) + ' a month.' });
    else if (pm !== undefined && pm !== null && pm < 10) W.push({ t: 'Thin profit margin', d: 'Only ' + pct(pm) + ' of sales becomes profit.' });
    if (cashM !== undefined && cashM < 1) W.push({ t: 'Little cash cushion', d: 'Under a month of fixed costs in the bank.' });
    else if (cashM !== undefined && cashM < 3) W.push({ t: 'Cushion still building', d: monthsLabel(cashM) + ' of fixed costs; aim for 3.' });
    if (pk !== null && pk < 60) W.push({ t: 'Unused capacity', d: 'Busy times are only ' + pct(pk, 0) + ' full.' });
    if (pk !== null && pk >= 95) W.push({ t: 'No room at peak', d: 'Customers may be waiting or leaving.' });
    if (m.invDays !== undefined && m.invDays > 75) W.push({ t: 'Cash tied up in stock', d: 'About ' + Math.round(m.invDays) + ' days of inventory.' });
    if (!W.length) W.push({ t: 'Few weak spots', d: 'Keep watching cash as you grow.' });
    if (pk !== null && pk < 85 && m.aov && m.customers) {
      const extra = m.customers * ((85 - pk) / Math.max(pk, 1)) * m.aov * (m.cm || 0) / 100;
      if (extra > 0) O.push({ t: 'Fill open hours', d: 'Reaching 85% full could add about ' + money(extra) + ' a month in contribution.', link: { type: 'calc', id: 'marketing' } });
    }
    if (m.sales) O.push({ t: 'A small price increase', d: 'A 3% increase is about ' + money(m.sales * 0.03) + ' a month if customers stay.', link: { type: 'tool', id: 'pricing' } });
    if (m.invDays !== undefined && m.invDays > 60 && m.cogs) O.push({ t: 'Free up cash from stock', d: 'Trimming to 45 days frees about ' + money(m.inventory - m.cogs / 30 * 45) + '.', link: { type: 'tool', id: 'turnover' } });
    if (m.customers && m.aov && m.cm) O.push({ t: 'Win more repeat visits', d: '5% more returning customers ≈ ' + money(m.customers * 0.05 * m.aov * m.cm / 100) + ' a month.', link: { type: 'tool', id: 'retention' } });
    const adv = C.advise(p);
    adv.steps.forEach(s => P.push({ t: s.type === 'task' ? s.title : s.label, d: s.type === 'task' ? s.nextAction : '', step: s }));
    return { strengths: S.slice(0, 3), weaknesses: W.slice(0, 3), opportunities: O.slice(0, 3), priorities: P.slice(0, 3), focus: adv };
  }

  // ---------- Growth Simulator ----------
  const ASSUME = { costPerLead: 25, hireHours: 20, burden: 12, elasticity: 0.5, spaceCapacity: 30, rampMonths: 3, invSellMonths: 3 };
  function simBase(p) {
    const v = (p && p.values) || {};
    const type = (p && p.type) || 'other';
    const sales = n(v.sales) !== null ? n(v.sales) : 30000;
    const cm = n(v.cm) !== null ? n(v.cm) : 50;
    let fixed = n(v.fixed);
    if (fixed === null) fixed = Math.max(0, sales * cm / 100 - (n(v.profit) !== null ? n(v.profit) : sales * 0.08));
    const customers = n(v.custMonthly) || Math.max(1, Math.round(sales / (AOV[type] || 60)));
    const est = { customers: !n(v.custMonthly), employees: !n(v.employees) };
    const employees = n(v.employees) || 3;
    return {
      sales, cm, fixed, cash: n(v.cash) !== null ? n(v.cash) : sales * 0.5, customers, price: sales / customers, varCost: (sales / customers) * (1 - cm / 100),
      employees, peak: n(v.peakUtil) !== null ? n(v.peakUtil) : 75, wage: n(v.hireWage) || 18, marketing: n(v.custSpend) || 0, est
    };
  }
  function simDefaults(b) {
    const r10 = (x) => Math.max(0, Math.round(x / 10) * 10);
    return {
      conservative: { price: 2, volume: 0, mkt: r10(b.sales * 0.01), conv: 15, employees: b.employees, wage: b.wage, opex: Math.round(b.fixed), rent: 0, inventory: 0, invest: 0 },
      moderate: { price: 4, volume: 8, mkt: r10(b.sales * 0.02), conv: 15, employees: b.employees + 1, wage: b.wage, opex: Math.round(b.fixed), rent: 0, inventory: 0, invest: r10(b.sales * 0.05) },
      aggressive: { price: 5, volume: 15, mkt: r10(b.sales * 0.06), conv: 15, employees: b.employees + 2, wage: b.wage, opex: Math.round(b.fixed), rent: r10(b.sales * 0.06), inventory: r10(b.sales * 0.2), invest: r10(b.sales * 0.5) }
    };
  }
  function simulate(b, L, A) {
    A = Object.assign({}, ASSUME, A || {});
    const price = b.price * (1 + (L.price || 0) / 100);
    const baseDemand = b.customers * (1 + (L.volume || 0) / 100) * Math.max(0, 1 - A.elasticity * (L.price || 0) / 100);
    const leads = (L.mkt || 0) / Math.max(A.costPerLead, 0.01);
    const mktCustomers = leads * (L.conv || 0) / 100;
    const demand = baseDemand + mktCustomers;
    const cap0 = b.customers / Math.max(b.peak / 100, 0.05);
    const capacity = cap0 * (Math.max(L.employees, 0) / Math.max(b.employees, 1)) * (1 + ((L.rent || 0) > 0 ? A.spaceCapacity / 100 : 0));
    const served = Math.min(demand, capacity);
    const unmet = Math.max(0, demand - capacity);
    const revenue = served * price;
    const variable = served * b.varCost;
    const staff = ((L.employees || 0) - b.employees) * (L.wage || 0) * A.hireHours * WPM * (1 + A.burden / 100);
    const fixed = (L.opex !== undefined ? L.opex : b.fixed) + (L.rent || 0) + staff + (L.mkt || 0);
    const profit = revenue - variable - fixed;
    const baseProfit = b.sales - b.customers * b.varCost - b.fixed;
    const dProfit = profit - baseProfit;
    const unitMargin = price - b.varCost;
    const cmNew = price > 0 ? unitMargin / price : 0;
    const breakEven = cmNew > 0 ? fixed / cmNew : null;
    const breakEvenCustomers = unitMargin > 0 ? fixed / unitMargin : null;
    const newCosts = fixed - b.fixed;
    const salesRequired = newCosts > 0 && cmNew > 0 ? newCosts / cmNew : 0;
    const invest = L.invest || 0, inv = L.inventory || 0;
    const series = [];
    let cash = b.cash - invest - inv, cum = 0, payback = null, minCash = cash, minMonth = 0;
    series.push({ m: 0, cash });
    for (let mth = 1; mth <= 12; mth++) {
      const r = Math.min(1, mth / Math.max(A.rampMonths, 1));
      const rev = b.sales + (revenue - b.sales) * r;
      const vc = b.customers * b.varCost + (variable - b.customers * b.varCost) * r;
      const pm = rev - vc - fixed;
      const recover = mth <= A.invSellMonths ? inv / Math.max(A.invSellMonths, 1) : 0;
      cash += pm + recover;
      cum += pm - baseProfit;
      if (payback === null && invest > 0 && cum >= invest) payback = mth;
      if (cash < minCash) { minCash = cash; minMonth = mth; }
      series.push({ m: mth, cash });
    }
    const firstYearGain = cum;
    const roi = invest > 0 ? (firstYearGain - invest) / invest * 100 : null;
    if (payback === null && invest > 0 && dProfit > 0) payback = Math.ceil(A.rampMonths / 2 + invest / dProfit);
    return { price, demand, served, unmet, capacity, capacityUse: capacity > 0 ? demand / capacity * 100 : null, revenue, annualRevenue: revenue * 12, variable, staff, fixed, operatingCosts: variable + fixed, profit, baseProfit, dProfit, cmNew: cmNew * 100, breakEven, breakEvenCustomers, salesRequired, invest, inventory: inv, cash12: series[12].cash, minCash, minMonth, payback, roi, series, mktCustomers, leads, firstYearGain };
  }

  // ---------- mini calculators ----------
  const f = (k, l, u, min, max, step, d) => ({ k, l, u, min, max, step, d });
  const pv = (key, fb) => (v) => (n(v[key]) !== null ? n(v[key]) : fb);
  const MINI = [
    { id: 'clv', area: 'customers', title: 'Customer lifetime value', q: 'What is a customer worth?', fields: [f('aov', 'Average sale', '$', 5, 1000, 1, (v) => (n(v.sales) && n(v.custMonthly) ? Math.round(n(v.sales) / n(v.custMonthly)) : 50)), f('visits', 'Purchases per year', '/yr', 1, 52, 1, 6), f('years', 'Years they stay', 'yrs', 1, 10, 0.5, 3), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 50)), f('cac', 'Cost to win a customer', '$', 0, 1000, 5, 40)],
      run: (x) => { const life = x.aov * x.visits * x.years, contrib = life * x.margin / 100; return { big: ['Lifetime contribution', money(contrib)], rows: [['Lifetime sales', money(life)], ['Contribution per year', money(contrib / x.years)], ['Cost to win them', money(x.cac)], ['Pays back after', x.aov * x.margin / 100 > 0 ? one(x.cac / (x.aov * x.margin / 100)) + ' purchases' : '—']], bars: [['Cost to win', x.cac, 0], ['Lifetime contribution', contrib, 1]], verdict: contrib >= x.cac * 3 ? ['good', 'Each customer is worth well over what they cost to win'] : contrib >= x.cac ? ['watch', 'Customers pay back, but slowly'] : ['risk', 'Customers cost more to win than they bring in'] }; } },
    { id: 'turnover', area: 'inventory', title: 'Inventory turnover', q: 'How fast does stock sell?', fields: [f('sales', 'Monthly sales', '$', 1000, 500000, 500, pv('sales', 40000)), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 45)), f('inv', 'Inventory value at cost', '$', 0, 500000, 500, pv('invValue', 30000)), f('target', 'Your target days of stock', 'days', 7, 180, 1, 45)],
      run: (x) => { const cogs = x.sales * (1 - x.margin / 100); const days = cogs > 0 ? x.inv / (cogs / 30) : 0; const turns = x.inv > 0 ? cogs * 12 / x.inv : 0; const excess = Math.max(0, x.inv - cogs / 30 * x.target); return { big: ['Days of stock on hand', one(days) + ' days'], rows: [['Turns per year', one(turns)], ['Monthly cost of goods', money(cogs)], ['Above your target', money(excess)]], bars: [['Your stock', days, 1], ['Your target', x.target, 0]], verdict: days > x.target * 1.3 ? ['watch', 'About ' + money(excess) + ' of cash is tied up above your target'] : days < x.target * 0.5 ? ['risk', 'Stock is thin — watch for stockouts'] : ['good', 'Stock is close to your target'] }; } },
    { id: 'payroll', area: 'hiring', title: 'Payroll projection', q: 'What will new hires cost this year?', fields: [f('hires', 'New hires', 'people', 1, 10, 1, 1), f('wage', 'Hourly wage', '$/hr', 8, 60, 0.5, pv('hireWage', 18)), f('hours', 'Hours per week each', 'hrs', 5, 40, 1, 25), f('burden', 'Employer costs', '%', 0, 40, 0.5, 12), f('start', 'Start in month', 'mo', 1, 12, 1, 2)],
      run: (x) => { const mo = x.hires * x.wage * x.hours * WPM * (1 + x.burden / 100); const months = 12 - x.start + 1; return { big: ['Monthly payroll added', money(mo)], rows: [['This year (from month ' + x.start + ')', money(mo * months)], ['Full year', money(mo * 12)], ['Per hour worked', money(x.wage * (1 + x.burden / 100), 2)]], series: Array.from({ length: 12 }, (_, i) => i + 1 >= x.start ? mo : 0) }; } },
    { id: 'rent', area: 'space', title: 'Rent affordability', q: 'How much rent can you carry?', fields: [f('sales', 'Monthly sales', '$', 1000, 500000, 500, pv('sales', 40000)), f('rent', 'Current rent', '$/mo', 0, 50000, 50, pv('spaceRentNow', 3000)), f('newRent', 'Proposed rent', '$/mo', 0, 60000, 50, 5000), f('target', 'Your rent target', '% of sales', 2, 30, 0.5, 10), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 50))],
      run: (x) => { const share = x.newRent / x.sales * 100, maxRent = x.sales * x.target / 100, need = x.margin > 0 ? (x.newRent - x.rent) / (x.margin / 100) : 0; return { big: ['Proposed rent share', pct(share)], rows: [['Current share', pct(x.rent / x.sales * 100)], ['Most rent at your target', money(maxRent)], ['Extra sales to cover the increase', money(Math.max(0, need))]], bars: [['Proposed rent', x.newRent, 1], ['Your target limit', maxRent, 0]], verdict: share <= x.target ? ['good', 'Within your rent target'] : ['watch', 'Above your target by ' + money(x.newRent - maxRent) + ' a month'] }; } },
    { id: 'pricing', area: 'finance', title: 'Price change impact', q: 'What happens if you raise prices?', fields: [f('price', 'Average price', '$', 1, 2000, 1, (v) => (n(v.sales) && n(v.custMonthly) ? Math.round(n(v.sales) / n(v.custMonthly)) : 50)), f('units', 'Sales per month', 'sales', 10, 20000, 10, (v) => n(v.custMonthly) || 800), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 45)), f('change', 'Price change', '%', -20, 30, 0.5, 5), f('lost', 'Customers you might lose', '%', 0, 50, 0.5, 2)],
      run: (x) => { const vc = x.price * (1 - x.margin / 100); const before = x.units * (x.price - vc); const np = x.price * (1 + x.change / 100); const nu = x.units * (1 - x.lost / 100); const after = nu * (np - vc); const breakLoss = np - vc > 0 ? (1 - before / ((np - vc) * x.units)) * 100 : 0; return { big: ['Monthly contribution change', (after - before >= 0 ? '+' : '') + money(after - before)], rows: [['Before', money(before)], ['After', money(after)], ['You could lose up to', pct(Math.max(0, breakLoss)) + ' of customers and still break even']], bars: [['Before', before, 0], ['After', after, 1]], verdict: after >= before ? ['good', 'Worth testing on a few products first'] : ['risk', 'You’d lose more than the price rise brings in'] }; } },
    { id: 'roas', area: 'marketing', title: 'Advertising return', q: 'Did your ads pay off?', fields: [f('spend', 'Ad spend', '$', 0, 50000, 25, pv('custSpend', 1000)), f('revenue', 'Sales from the ads', '$', 0, 300000, 50, 3000), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 50))],
      run: (x) => { const roas = x.spend > 0 ? x.revenue / x.spend : 0; const profit = x.revenue * x.margin / 100 - x.spend; const be = x.margin > 0 ? 100 / x.margin : 0; return { big: ['Return on ad spend', one(roas) + '×'], rows: [['Profit after ads', money(profit)], ['Break-even return', one(be) + '×'], ['Sales needed to break even', money(x.spend * be)]], bars: [['Ad spend', x.spend, 0], ['Contribution from sales', x.revenue * x.margin / 100, 1]], verdict: roas >= be ? ['good', 'The ads paid for themselves'] : ['risk', 'Below break-even — adjust or pause'] }; } },
    { id: 'referral', area: 'customers', title: 'Referral program', q: 'What would referrals bring in?', fields: [f('customers', 'Customers per month', 'people', 10, 20000, 10, (v) => n(v.custMonthly) || 400), f('share', 'Customers who refer someone', '%', 0, 30, 0.5, 5), f('convert', 'Referred friends who buy', '%', 5, 100, 1, 40), f('reward', 'Reward per new customer (both sides)', '$', 0, 200, 1, 20), f('aov', 'Average sale', '$', 5, 1000, 1, 50), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 50))],
      run: (x) => { const newC = x.customers * x.share / 100 * x.convert / 100; const cost = newC * x.reward; const contrib = newC * x.aov * x.margin / 100 - cost; return { big: ['New customers a month', one(newC)], rows: [['Reward cost a month', money(cost)], ['Cost per new customer', money(x.reward)], ['Contribution after rewards', money(contrib)]], verdict: contrib >= 0 ? ['good', 'Pays for itself on the first sale'] : ['watch', 'Needs repeat visits to pay back'] }; } },
    { id: 'supplier', area: 'inventory', title: 'Supplier comparison', q: 'Which supplier costs less overall?', fields: [f('units', 'Units you sell per month', 'units', 10, 20000, 10, 300), f('costA', 'Supplier A: cost per unit', '$', 0.1, 500, 0.1, 9), f('leadA', 'Supplier A: lead time', 'days', 1, 120, 1, 14), f('minA', 'Supplier A: minimum order', 'units', 0, 10000, 10, 200), f('costB', 'Supplier B: cost per unit', '$', 0.1, 500, 0.1, 8.4), f('leadB', 'Supplier B: lead time', 'days', 1, 120, 1, 35), f('minB', 'Supplier B: minimum order', 'units', 0, 10000, 10, 600)],
      run: (x) => { const d = x.units / 30; const tie = (c, lead, mn) => Math.max(mn, d * lead) * c; const mA = x.units * x.costA, mB = x.units * x.costB; return { big: ['Monthly saving with B', money(mA - mB)], rows: [['Supplier A per month', money(mA)], ['Supplier B per month', money(mB)], ['Cash tied up, A', money(tie(x.costA, x.leadA, x.minA))], ['Cash tied up, B', money(tie(x.costB, x.leadB, x.minB))]], bars: [['Cash tied up, A', tie(x.costA, x.leadA, x.minA), 0], ['Cash tied up, B', tie(x.costB, x.leadB, x.minB), 1]], verdict: mB < mA && tie(x.costB, x.leadB, x.minB) > tie(x.costA, x.leadA, x.minA) * 1.5 ? ['watch', 'B is cheaper per unit but ties up much more cash'] : mB < mA ? ['good', 'B costs less overall'] : ['good', 'A costs less overall'] }; } },
    { id: 'forecast', area: 'inventory', title: 'Demand forecast', q: 'How much will you sell next?', fields: [f('units', 'Average units per month', 'units', 10, 20000, 10, 360), f('growth', 'Monthly growth', '%', -10, 20, 0.5, 2), f('peak', 'Busy-season lift', '%', 0, 150, 5, 50), f('peakMonth', 'Busy season starts in', 'months', 1, 6, 1, 3)],
      run: (x) => { const s = Array.from({ length: 6 }, (_, i) => { const base = x.units * Math.pow(1 + x.growth / 100, i + 1); return i + 1 >= x.peakMonth && i + 1 < x.peakMonth + 2 ? base * (1 + x.peak / 100) : base; }); return { big: ['Next 6 months', num(Math.round(s.reduce((a, b) => a + b, 0))) + ' units'], rows: s.map((u, i) => ['Month ' + (i + 1), num(Math.round(u)) + ' units']), series: s }; } },
    { id: 'expense', area: 'finance', title: 'Expense optimization', q: 'Where can you save each month?', fields: [f('rent', 'Rent and utilities', '$/mo', 0, 50000, 50, 4000), f('rentCut', 'Could save on rent and utilities', '%', 0, 30, 1, 3), f('soft', 'Software and subscriptions', '$/mo', 0, 10000, 10, 600), f('softCut', 'Could save on software', '%', 0, 60, 1, 20), f('supplies', 'Supplies and packaging', '$/mo', 0, 50000, 50, 2500), f('supCut', 'Could save on supplies', '%', 0, 40, 1, 8), f('other', 'Other overhead', '$/mo', 0, 50000, 50, 1500), f('otherCut', 'Could save on other', '%', 0, 40, 1, 5)],
      run: (x) => { const lines = [['Rent and utilities', x.rent * x.rentCut / 100], ['Software', x.soft * x.softCut / 100], ['Supplies', x.supplies * x.supCut / 100], ['Other', x.other * x.otherCut / 100]]; const tot = lines.reduce((a, b) => a + b[1], 0); return { big: ['Monthly savings', money(tot)], rows: [['Per year', money(tot * 12)]].concat(lines.map(l => [l[0], money(l[1])])), bars: lines.map((l, i) => [l[0], l[1], i === lines.reduce((bi, ll, j) => ll[1] > lines[bi][1] ? j : bi, 0) ? 1 : 0]) }; } },
    { id: 'productivity', area: 'hiring', title: 'Team productivity', q: 'How much does each person bring in?', fields: [f('sales', 'Monthly sales', '$', 1000, 500000, 500, pv('sales', 40000)), f('people', 'People on the team', 'people', 1, 100, 1, pv('employees', 4)), f('hours', 'Average hours per person', 'hrs/wk', 5, 60, 1, 32), f('labor', 'Monthly labor cost', '$', 0, 300000, 100, 12000)],
      run: (x) => { const hrs = x.people * x.hours * WPM; return { big: ['Sales per person', money(x.sales / x.people)], rows: [['Sales per labor hour', money(x.sales / Math.max(hrs, 1), 2)], ['Labor cost share of sales', pct(x.labor / x.sales * 100)], ['Labor hours a month', num(Math.round(hrs))]], verdict: x.labor / x.sales > 0.4 ? ['watch', 'Labor takes a large share of sales'] : null }; } },
    { id: 'funnel', area: 'marketing', title: 'Customer acquisition funnel', q: 'Where do prospects drop off?', fields: [f('reach', 'People who see your marketing', 'people', 100, 200000, 100, 8000), f('leadRate', 'Who respond or inquire', '%', 0.1, 30, 0.1, 3), f('closeRate', 'Inquiries who buy', '%', 1, 90, 1, 25), f('spend', 'Marketing spend', '$', 0, 50000, 25, pv('custSpend', 800))],
      run: (x) => { const leads = x.reach * x.leadRate / 100, cust = leads * x.closeRate / 100; return { big: ['New customers', one(cust)], rows: [['Leads', one(leads)], ['Cost per lead', leads > 0 ? money(x.spend / leads, 2) : '—'], ['Cost per customer', cust > 0 ? money(x.spend / cust, 2) : '—']], funnel: [['Reached', x.reach], ['Responded', leads], ['Bought', cust]] }; } },
    { id: 'retention', area: 'customers', title: 'Customer retention', q: 'What are repeat customers worth?', fields: [f('customers', 'Customers per month', 'people', 10, 20000, 10, (v) => n(v.custMonthly) || 400), f('repeat', 'Share who come back', '%', 0, 95, 1, pv('custRepeat', 35)), f('lift', 'Improvement you aim for', 'points', 0, 30, 1, 5), f('aov', 'Average sale', '$', 5, 1000, 1, (v) => (n(v.sales) && n(v.custMonthly) ? Math.round(n(v.sales) / n(v.custMonthly)) : 50)), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 50))],
      run: (x) => { const extra = x.customers * x.lift / 100; const gain = extra * x.aov * x.margin / 100; return { big: ['Extra contribution a month', money(gain)], rows: [['Returning customers now', num(Math.round(x.customers * x.repeat / 100))], ['Extra returning customers', one(extra)], ['Per year', money(gain * 12)]], bars: [['Returning now', x.customers * x.repeat / 100, 0], ['With improvement', x.customers * (x.repeat + x.lift) / 100, 1]] }; } },
    { id: 'utilization', area: 'space', title: 'Space utilization', q: 'Is space really your limit?', fields: [f('booked', 'Booked per week', 'slots', 0, 2000, 1, pv('booked', 110)), f('capacity', 'Available per week', 'slots', 1, 2000, 1, pv('capacity', 140)), f('peak', 'Busiest days full', '%', 0, 100, 1, pv('peakUtil', 95))],
      run: (x) => { const u = x.booked / x.capacity * 100; return { big: ['Booked across the week', pct(u, 0)], rows: [['Open slots per week', num(Math.max(0, x.capacity - x.booked))], ['Busiest days', pct(x.peak, 0)]], bars: [['Whole week', u, 0], ['Busiest days', x.peak, 1]], verdict: x.peak >= 90 && u < 85 ? ['watch', 'Full at peak but open elsewhere — shift demand first'] : u >= 90 ? ['good', 'Space may truly be the limit'] : ['good', 'You still have room to fill'] }; } },
    { id: 'margin', area: 'finance', title: 'Profit margin', q: 'What do you keep from each sale?', fields: [f('price', 'Selling price', '$', 1, 2000, 0.5, 40), f('cost', 'Cost of the item or service', '$', 0, 2000, 0.5, 18), f('fees', 'Card fees and commissions', '%', 0, 30, 0.5, 3)],
      run: (x) => { const fee = x.price * x.fees / 100; const keep = x.price - x.cost - fee; return { big: ['Contribution margin', pct(keep / x.price * 100)], rows: [['Kept per sale', money(keep, 2)], ['Markup on cost', x.cost > 0 ? pct((x.price - x.cost) / x.cost * 100) : '—'], ['Gross margin (before fees)', pct((x.price - x.cost) / x.price * 100)]], bars: [['Cost', x.cost, 0], ['Fees', fee, 0], ['Kept', keep, 1]] }; } },
    { id: 'breakeven', area: 'finance', title: 'Break-even', q: 'How much must you sell?', fields: [f('fixed', 'Monthly fixed costs', '$', 0, 300000, 100, pv('fixed', 12000)), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 50)), f('days', 'Days open per month', 'days', 1, 31, 1, 26)],
      run: (x) => { const be = x.fixed / (x.margin / 100); return { big: ['Break-even sales a month', money(be)], rows: [['Per day open', money(be / x.days)], ['Per week', money(be / WPM)]] }; } },
    { id: 'payback', area: 'finance', title: 'Investment payback', q: 'When does an investment pay back?', fields: [f('invest', 'Investment', '$', 0, 500000, 500, 15000), f('gain', 'Extra monthly profit it brings', '$', 0, 50000, 50, 1200), f('ramp', 'Months to reach that profit', 'months', 0, 12, 1, 3)],
      run: (x) => { const months = x.gain > 0 ? x.ramp / 2 + x.invest / x.gain : null; const y1 = x.gain * Math.max(0, 12 - x.ramp / 2); return { big: ['Pays back in', months === null ? 'never at $0' : one(months) + ' months'], rows: [['First-year profit from it', money(y1)], ['First-year return', x.invest > 0 ? pct((y1 - x.invest) / x.invest * 100) : '—']], verdict: months !== null && months <= 12 ? ['good', 'Pays back within a year'] : ['watch', 'Takes longer than a year — keep the downside small'] }; } },
    { id: 'raise', area: 'hr', title: 'Compensation planning', q: 'What would a raise cost?', fields: [f('people', 'People getting a raise', 'people', 1, 100, 1, 4), f('wage', 'Average hourly wage', '$/hr', 8, 80, 0.5, 18), f('hours', 'Hours per week each', 'hrs', 5, 45, 1, 32), f('raise', 'Raise', '%', 0, 25, 0.5, 5), f('margin', 'Contribution margin', '%', 5, 95, 1, pv('cm', 50))],
      run: (x) => { const cost = x.people * x.wage * x.raise / 100 * x.hours * WPM * 1.1; return { big: ['Added cost a month', money(cost)], rows: [['Per year', money(cost * 12)], ['Sales needed to cover it', money(cost / (x.margin / 100))], ['New average wage', money(x.wage * (1 + x.raise / 100), 2)]] }; } },
    { id: 'turnoverCost', area: 'hr', title: 'Cost of replacing someone', q: 'What does losing an employee cost?', fields: [f('wage', 'Hourly wage', '$/hr', 8, 80, 0.5, 18), f('hours', 'Hours per week', 'hrs', 5, 45, 1, 30), f('ads', 'Job ads and recruiting', '$', 0, 5000, 25, 300), f('weeks', 'Weeks to get a new hire up to speed', 'weeks', 1, 26, 1, 6), f('ownerHrs', 'Your hours spent hiring and training', 'hrs', 0, 200, 1, 25), f('ownerRate', 'Value of your hour', '$/hr', 10, 300, 5, 60)],
      run: (x) => { const ramp = x.wage * x.hours * x.weeks * 0.5; const owner = x.ownerHrs * x.ownerRate; const tot = x.ads + ramp + owner; return { big: ['Cost to replace one person', money(tot)], rows: [['Recruiting', money(x.ads)], ['Half-productive weeks', money(ramp)], ['Your time', money(owner)]], bars: [['Recruiting', x.ads, 0], ['Ramp-up', ramp, 0], ['Your time', owner, 1]] }; } },
    { id: 'automation', area: 'tech', title: 'Automation savings', q: 'Is automating worth it?', fields: [f('hours', 'Hours a week the task takes', 'hrs', 0, 40, 0.5, 5), f('auto', 'Share automation could handle', '%', 0, 100, 5, 70), f('rate', 'Cost of an hour of that work', '$/hr', 10, 200, 1, 22), f('tool', 'Tool cost', '$/mo', 0, 1000, 5, 30), f('setup', 'Setup hours', 'hrs', 0, 80, 1, 6)],
      run: (x) => { const saved = x.hours * x.auto / 100 * WPM; const value = saved * x.rate; const net = value - x.tool; const pay = net > 0 ? x.setup * x.rate / net : null; return { big: ['Net value a month', money(net)], rows: [['Hours saved a month', one(saved)], ['Setup pays back in', pay === null ? '—' : one(pay) + ' months']], bars: [['Tool cost', x.tool, 0], ['Time value saved', value, 1]], verdict: net > 0 ? ['good', 'Worth setting up'] : ['risk', 'Costs more than the time it saves'] }; } }
  ];
  const MINI_BY = {}; MINI.forEach(m => { MINI_BY[m.id] = m; });
  function miniDefaults(id, values) {
    const m = MINI_BY[id]; const o = {};
    m.fields.forEach(fl => { let d = typeof fl.d === 'function' ? fl.d(values || {}) : fl.d; if (d === null || d === undefined || !Number.isFinite(Number(d))) d = fl.min; o[fl.k] = Math.max(fl.min, Math.min(fl.max * 10, Number(d))); });
    return o;
  }
  function runMini(id, x) {
    const m = MINI_BY[id];
    for (const fl of m.fields) { const v = n(x[fl.k]); if (v === null) return { ok: false, missing: fl.l }; if (v < 0 && fl.min >= 0) return { ok: false, bad: fl.l }; }
    const y = {}; m.fields.forEach(fl => { y[fl.k] = n(x[fl.k]); });
    try { return Object.assign({ ok: true }, m.run(y)); } catch (e) { return { ok: false, bad: 'these numbers' }; }
  }

  return { STAGES, stage5, readiness, analysis, metrics, ASSUME, simBase, simDefaults, simulate, MINI, MINI_BY, miniDefaults, runMini, AOV };
});
