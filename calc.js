/* Expansion Guide — calculator engine.
   Pure functions shared by the browser (window.EGCalc) and the server (require).
   Every money figure is monthly unless a name says otherwise. Months use 52/12 weeks. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EGCalc = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const WPM = 52 / 12; // weeks per month

  // ---------- helpers ----------
  function n(v) {
    if (v === null || v === undefined || v === '') return null;
    if (typeof v === 'number') return Number.isFinite(v) ? v : null;
    const s = String(v).replace(/[$,%\s]/g, '');
    if (s === '' || s === '-' || s === '.') return null;
    const x = Number(s);
    return Number.isFinite(x) ? x : null;
  }
  function money(x, digits) {
    if (x === null || x === undefined || !Number.isFinite(x)) return '—';
    const d = digits === undefined ? 0 : digits;
    const s = Math.abs(x).toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    return (x < -0.004 ? '-$' : '$') + s;
  }
  function rate(x) { // $/hr style: two decimals unless whole
    if (x === null || !Number.isFinite(x)) return '—';
    return money(x, Math.round(x * 100) % 100 === 0 ? 0 : 2);
  }
  function pct(x, d) {
    if (x === null || x === undefined || !Number.isFinite(x)) return '—';
    const digits = d === undefined ? (Math.abs(x) < 10 && Math.round(x) !== x ? 1 : 0) : d;
    return x.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }) + '%';
  }
  function num(x, d) {
    if (x === null || x === undefined || !Number.isFinite(x)) return '—';
    return x.toLocaleString('en-US', { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  }
  function one(x) { return num(x, Math.abs(x) < 10 && Math.round(x * 10) % 10 !== 0 ? 1 : 0); }
  function monthsLabel(m) {
    if (!Number.isFinite(m)) return '—';
    if (m < 1) { const w = m * WPM; return one(w) + (Math.abs(w - 1) < 0.05 ? ' week' : ' weeks'); }
    return one(m) + (Math.abs(m - 1) < 0.05 ? ' month' : ' months');
  }
  function addMonthsLabel(m) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() + Math.floor(m));
    return d.toLocaleString('en-US', { month: 'long', year: 'numeric' });
  }
  const fmt = { money, rate, pct, num, one, monthsLabel };

  function missingOf(values, keys) { return keys.filter(k => n(values[k]) === null); }
  function negOf(values, keys) { return keys.filter(k => n(values[k]) !== null && n(values[k]) < 0); }

  // ---------- calculator definitions (inputs, units, ranges) ----------
  const DEFS = {
    hiring: {
      id: 'hiring', title: 'Hiring', question: 'Can I afford to hire?',
      blurb: 'Monthly cost of a new role and the extra sales it takes to pay for it.',
      labels: ['Current setup', 'Proposed change'],
      fields: [
        { key: 'wage', label: 'Hourly wage', unit: '$/hour', kind: 'money', min: 7, max: 60, step: 0.25, help: 'What you would pay per hour, before taxes.' },
        { key: 'hours', label: 'Hours per week', unit: 'hours/week', kind: 'number', min: 0, max: 60, step: 1, help: 'Scheduled hours for the new role. Your current setup is usually 0 added hours.' },
        { key: 'burden', label: 'Employer costs on top of wages', unit: '%', kind: 'pct', min: 0, max: 40, step: 0.5, help: 'Payroll taxes, workers’ comp, unemployment insurance and any benefits, as a share of wages. Your payroll provider can give you the exact rate.' },
        { key: 'margin', label: 'Contribution margin', unit: '%', kind: 'pct', min: 1, max: 95, step: 1, help: 'The share of each sales dollar left after costs that rise with each sale: product, supplies, card fees, commissions.' },
        { key: 'projected', label: 'Extra sales you expect from the hire', unit: '$/month', kind: 'money', min: 0, max: 40000, step: 100, optional: true, help: 'Your estimate of added monthly sales once the new person is up to speed. Leave blank if unsure.' }
      ],
      defaults: { current: { wage: 18, hours: 0, burden: 12, margin: 45, projected: null }, proposed: { hours: 20 } },
      compare: [
        { key: 'monthlyCost', label: 'Monthly cost', f: 'money', better: 'lower' },
        { key: 'salesNeeded', label: 'Extra sales needed each month', f: 'money', better: 'lower' },
        { key: 'extraProfit', label: 'Extra profit at your projection', f: 'money', better: 'higher' }
      ]
    },
    inventory: {
      id: 'inventory', title: 'Inventory', question: 'How much should I order, and when?',
      blurb: 'Reorder point, a suggested order and the cash it ties up.',
      labels: ['Current setup', 'Proposed change'],
      fields: [
        { key: 'daily', label: 'Average units sold per day', unit: 'units/day', kind: 'number', min: 0, max: 200, step: 0.5, help: 'Last 30 days of unit sales divided by 30. Use your busy-season rate if you are ordering for a busy month.' },
        { key: 'lead', label: 'Supplier lead time', unit: 'days', kind: 'number', min: 0, max: 120, step: 1, help: 'Days from placing an order to having it on the shelf.' },
        { key: 'safety', label: 'Safety stock', unit: 'units', kind: 'number', min: 0, max: 2000, step: 1, help: 'A cushion you plan never to sell into. A week of sales is a common place to start; raise it if your supplier is often late.' },
        { key: 'stock', label: 'Units on hand now', unit: 'units', kind: 'number', min: 0, max: 5000, step: 1, help: 'Count or check your POS inventory report.' },
        { key: 'onOrder', label: 'Units already on order', unit: 'units', kind: 'number', min: 0, max: 5000, step: 1, help: 'Ordered but not yet received.' },
        { key: 'coverage', label: 'Days of sales the order should cover', unit: 'days', kind: 'number', min: 1, max: 120, step: 1, help: 'How long you want this order to last once it arrives. Longer coverage means bigger, less frequent orders and more cash tied up.' },
        { key: 'unitCost', label: 'Cost per unit', unit: '$/unit', kind: 'money', min: 0, max: 200, step: 0.25, help: 'What you pay the supplier per unit, including freight if you pay it.' }
      ],
      defaults: { current: { daily: 10, lead: 14, safety: 40, stock: 200, onOrder: 0, coverage: 30, unitCost: 8 }, proposed: { coverage: 45 } },
      compare: [
        { key: 'reorderPoint', label: 'Reorder point', f: 'units', better: 'none' },
        { key: 'suggested', label: 'Suggested order', f: 'units', better: 'none' },
        { key: 'cash', label: 'Cash for the order', f: 'money', better: 'lower' }
      ]
    },
    space: {
      id: 'space', title: 'Space', question: 'Extend hours or move to a bigger space?',
      blurb: 'Sales needed to cover new recurring costs, with upfront cash shown separately.',
      labels: ['Extend hours here', 'Move to a larger space'],
      fields: [
        { key: 'rent', label: 'Additional rent', unit: '$/month', kind: 'money', min: 0, max: 15000, step: 50, help: 'Extra rent compared with today. Extending hours at your current location is usually $0.' },
        { key: 'utilities', label: 'Additional utilities', unit: '$/month', kind: 'money', min: 0, max: 3000, step: 10, help: 'Power, water, internet and cleaning for the extra hours or space.' },
        { key: 'staffing', label: 'Additional staffing', unit: '$/month', kind: 'money', min: 0, max: 20000, step: 50, help: 'Wages plus employer costs for the extra hours. The Hiring calculator can estimate this.' },
        { key: 'setup', label: 'One-time setup costs', unit: '$', kind: 'money', min: 0, max: 150000, step: 250, help: 'Deposit, build-out, equipment, signage and moving. Paid once, before the extra sales arrive.' },
        { key: 'margin', label: 'Contribution margin', unit: '%', kind: 'pct', min: 1, max: 95, step: 1, help: 'The share of each sales dollar left after costs that rise with each sale.' },
        { key: 'expected', label: 'Extra monthly sales you expect (optional)', unit: '$/month', kind: 'money', min: 0, max: 60000, step: 100, optional: true, help: 'Leave blank if you are not sure. With it, we show the monthly cushion and how long the setup cost takes to earn back.' }
      ],
      defaults: { current: { rent: 0, utilities: 150, staffing: 1400, setup: 500, margin: 55, expected: null }, proposed: { rent: 2400, utilities: 450, setup: 22000 } },
      compare: [
        { key: 'recurring', label: 'New recurring costs', f: 'money', better: 'lower' },
        { key: 'salesNeeded', label: 'Extra sales needed each month', f: 'money', better: 'lower' },
        { key: 'upfront', label: 'Upfront cash', f: 'money', better: 'lower' }
      ]
    },
    marketing: {
      id: 'marketing', title: 'Marketing', question: 'Will this campaign pay for itself?',
      blurb: 'Expected customers, cost per customer and contribution after spend.',
      labels: ['Current setup', 'Proposed change'],
      fields: [
        { key: 'spend', label: 'Campaign spend', unit: '$', kind: 'money', min: 0, max: 20000, step: 25, help: 'Everything the campaign costs: ads, printing, discounts you fund, design.' },
        { key: 'leads', label: 'Leads', unit: 'people', kind: 'number', min: 0, max: 5000, step: 1, help: 'People who respond: calls, form fills, coupon redemptions, booking clicks.' },
        { key: 'conv', label: 'Expected conversion rate', unit: '%', kind: 'pct', min: 0, max: 100, step: 0.5, help: 'Share of leads you expect to become paying customers. Use your past results if you have them.' },
        { key: 'aov', label: 'Average order value', unit: '$/order', kind: 'money', min: 0, max: 2000, step: 1, help: 'Average first purchase from a new customer.' },
        { key: 'margin', label: 'Contribution margin', unit: '%', kind: 'pct', min: 1, max: 95, step: 1, help: 'The share of each sales dollar left after costs that rise with each sale.' },
        { key: 'actualCustomers', label: 'Actual new customers', unit: 'customers', kind: 'number', min: 0, max: 5000, step: 1, optional: true, actual: true, help: 'After the campaign: customers you can trace to it.' },
        { key: 'actualRevenue', label: 'Actual sales from those customers', unit: '$', kind: 'money', min: 0, max: 500000, step: 10, optional: true, actual: true, help: 'After the campaign: their first-purchase sales. Leave blank to use customers × average order value.' }
      ],
      defaults: { current: { spend: 600, leads: 40, conv: 25, aov: 180, margin: 55, actualCustomers: null, actualRevenue: null }, proposed: { spend: 1200, leads: 65 } },
      compare: [
        { key: 'customers', label: 'Expected customers', f: 'one', better: 'higher' },
        { key: 'cac', label: 'Cost per customer', f: 'money', better: 'lower' },
        { key: 'contribution', label: 'Contribution after spend', f: 'money', better: 'higher' }
      ]
    },
    runway: {
      id: 'runway', title: 'Cash runway', question: 'Can my cash carry this expansion?',
      blurb: 'Cash left after an expansion expense and how long it lasts.',
      labels: ['Without the expansion', 'With the expansion'],
      fields: [
        { key: 'cash', label: 'Cash available now', unit: '$', kind: 'money', min: 0, max: 500000, step: 500, help: 'Business checking and savings you could use, minus money already owed this month (taxes, payroll).' },
        { key: 'inflows', label: 'Expected monthly cash in', unit: '$/month', kind: 'money', min: 0, max: 300000, step: 250, help: 'Money that actually lands in the bank each month — usually close to monthly sales.' },
        { key: 'outflows', label: 'Monthly cash out', unit: '$/month', kind: 'money', min: 0, max: 300000, step: 250, help: 'Everything you pay each month: product, payroll, rent, loan payments, your own pay.' },
        { key: 'expense', label: 'Expansion expense (one-time)', unit: '$', kind: 'money', min: 0, max: 250000, step: 250, help: 'What the expansion costs upfront: deposit, equipment, first inventory, hiring costs.' },
        { key: 'addedMonthly', label: 'Added monthly cost (optional)', unit: '$/month', kind: 'money', min: 0, max: 50000, step: 50, help: 'New monthly costs the expansion brings, before any new sales: rent, wages.' }
      ],
      defaults: { current: { cash: 25000, inflows: 30000, outflows: 29000, expense: 0, addedMonthly: 0 }, proposed: { expense: 10000, addedMonthly: 1500 } },
      compare: [
        { key: 'after', label: 'Cash after the expense', f: 'money', better: 'higher' },
        { key: 'net', label: 'Monthly cash flow', f: 'money', better: 'higher' },
        { key: 'runwayMonths', label: 'Runway', f: 'runway', better: 'higher' }
      ]
    }
  };

  // ---------- calculators ----------
  function hiring(i) {
    const keys = ['wage', 'hours', 'burden', 'margin'];
    const missing = missingOf(i, keys);
    if (missing.length) return { ok: false, missing };
    const neg = negOf(i, keys);
    if (neg.length) return { ok: false, missing: [], errors: ['Wage, hours, employer costs and margin can’t be negative.'] };
    const wage = n(i.wage), hours = n(i.hours), burden = n(i.burden), margin = n(i.margin);
    const weeklyWages = wage * hours;
    const monthlyWages = weeklyWages * WPM;
    const employerCosts = monthlyWages * burden / 100;
    const monthlyCost = monthlyWages + employerCosts;
    const loadedRate = wage * (1 + burden / 100);
    const salesNeeded = margin > 0 ? monthlyCost / (margin / 100) : null;
    const projected = n(i.projected);
    const extraProfit = projected !== null && projected >= 0 ? projected * margin / 100 - monthlyCost : null;
    return {
      ok: true, wage, hours, burden, margin, weeklyWages, monthlyWages, employerCosts, monthlyCost, projected, extraProfit,
      loadedRate, salesNeeded, variableShare: salesNeeded !== null ? salesNeeded - monthlyCost : null,
      annualCost: monthlyCost * 12, hoursPerMonth: hours * WPM, marginZero: !(margin > 0)
    };
  }

  function hiringWhatIf(i) {
    const r = hiring(i);
    if (!r.ok) return r;
    const inc = n(i.salesIncrease);
    if (inc === null) return { ok: false, missing: ['salesIncrease'] };
    const contribution = inc * r.margin / 100;
    const gap = contribution - r.monthlyCost;
    const salesShortfall = r.salesNeeded !== null ? r.salesNeeded - inc : null;
    const affordableHours = r.loadedRate > 0 ? contribution / (r.loadedRate * WPM) : null;
    return Object.assign({}, r, { salesIncrease: inc, contribution, gap, covered: gap >= -0.5, salesShortfall, affordableHours });
  }

  function inventory(i) {
    const keys = ['daily', 'lead', 'safety', 'stock', 'coverage', 'unitCost'];
    const missing = missingOf(i, keys);
    if (missing.length) return { ok: false, missing };
    const neg = negOf(i, keys.concat(['onOrder']));
    if (neg.length) return { ok: false, missing: [], errors: ['Inventory numbers can’t be negative.'] };
    const daily = n(i.daily), lead = n(i.lead), safety = n(i.safety), stock = n(i.stock);
    const onOrder = n(i.onOrder) || 0, coverage = n(i.coverage), unitCost = n(i.unitCost);
    const leadDemand = daily * lead;
    const reorderPoint = Math.ceil(leadDemand + safety - 1e-9);
    const position = stock + onOrder;
    const orderUpTo = Math.ceil(daily * (lead + coverage) + safety - 1e-9);
    const orderTodayRaw = orderUpTo - position;
    const orderToday = Math.max(0, Math.ceil(orderTodayRaw - 1e-9));
    const noSales = !(daily > 0);
    const orderNow = !noSales && position <= reorderPoint;
    const daysUntil = noSales ? null : Math.max(0, (position - reorderPoint) / daily);
    const orderAtRop = Math.ceil(daily * coverage - 1e-9);
    const suggested = noSales ? 0 : (orderNow ? orderToday : orderAtRop);
    const cash = suggested * unitCost;
    const daysOnHand = noSales ? null : stock / daily;
    const daysPosition = noSales ? null : position / daily;
    const stockoutRisk = !noSales && stock < leadDemand && onOrder < leadDemand - stock + 1e-9;
    const excess = Math.max(0, position - orderUpTo);
    return {
      ok: true, daily, lead, safety, stock, onOrder, coverage, unitCost, leadDemand, reorderPoint, position,
      orderUpTo, orderToday, orderTodayRaw, orderNow, daysUntil, orderAtRop, suggested, cash, daysOnHand,
      daysPosition, stockoutRisk, noSales, excess, clampedToZero: orderTodayRaw < 0
    };
  }

  function space(i) {
    const keys = ['rent', 'utilities', 'staffing', 'setup', 'margin'];
    const missing = missingOf(i, keys);
    if (missing.length) return { ok: false, missing };
    const neg = negOf(i, keys.concat(['expected']));
    if (neg.length) return { ok: false, missing: [], errors: ['Costs, margin and expected sales can’t be negative.'] };
    const rent = n(i.rent), utilities = n(i.utilities), staffing = n(i.staffing), setup = n(i.setup), margin = n(i.margin);
    const expected = n(i.expected);
    const recurring = rent + utilities + staffing;
    const salesNeeded = margin > 0 ? recurring / (margin / 100) : null;
    let cushion = null, payback = null;
    if (expected !== null && margin > 0) {
      cushion = expected * margin / 100 - recurring;
      payback = cushion > 0 ? setup / cushion : null;
    }
    return { ok: true, rent, utilities, staffing, setup, margin, expected, recurring, salesNeeded, upfront: setup, cushion, payback, marginZero: !(margin > 0) };
  }

  function marketing(i) {
    const keys = ['spend', 'leads', 'conv', 'aov', 'margin'];
    const missing = missingOf(i, keys);
    if (missing.length) return { ok: false, missing };
    const neg = negOf(i, keys.concat(['actualCustomers', 'actualRevenue']));
    if (neg.length) return { ok: false, missing: [], errors: ['Campaign numbers can’t be negative.'] };
    const spend = n(i.spend), leads = n(i.leads), conv = n(i.conv), aov = n(i.aov), margin = n(i.margin);
    if (conv > 100) return { ok: false, missing: [], errors: ['Conversion rate can’t be more than 100%.'] };
    const customers = leads * conv / 100;
    const revenue = customers * aov;
    const perCustomer = aov * margin / 100;
    const contribution = revenue * margin / 100 - spend;
    const cac = customers > 0 ? spend / customers : null;
    const breakEvenSales = perCustomer > 0 ? Math.ceil(spend / perCustomer - 1e-9) : null;
    const breakEvenRevenue = margin > 0 ? spend / (margin / 100) : null;
    const visitsToPayBack = perCustomer > 0 && cac !== null ? cac / perCustomer : null;
    const ac = n(i.actualCustomers), ar = n(i.actualRevenue);
    let actual = null;
    if (ac !== null) {
      const rev = ar !== null ? ar : ac * aov;
      actual = { customers: ac, revenue: rev, revenueFromInput: ar !== null, cac: ac > 0 ? spend / ac : null, contribution: rev * margin / 100 - spend };
    }
    return { ok: true, spend, leads, conv, aov, margin, customers, revenue, perCustomer, contribution, cac, breakEvenSales, breakEvenRevenue, visitsToPayBack, actual };
  }

  function runway(i) {
    const keys = ['cash', 'inflows', 'outflows'];
    const missing = missingOf(i, keys);
    if (missing.length) return { ok: false, missing };
    const neg = negOf(i, keys.concat(['expense', 'addedMonthly']));
    if (neg.length) return { ok: false, missing: [], errors: ['Cash, inflows, outflows and costs can’t be negative.'] };
    const cash = n(i.cash), inflows = n(i.inflows), outflows = n(i.outflows);
    const expense = n(i.expense) || 0, addedMonthly = n(i.addedMonthly) || 0;
    const after = cash - expense;
    const totalOut = outflows + addedMonthly;
    const net = inflows - totalOut;
    const short = after < 0;
    let runwayMonths;
    if (short) runwayMonths = 0;
    else if (net >= 0) runwayMonths = Infinity;
    else runwayMonths = after / -net;
    const reserveMonths = totalOut > 0 ? Math.max(0, after) / totalOut : null;
    const horizon = 12;
    const series = [];
    for (let m = 0; m <= horizon; m++) series.push({ m, cash: after + net * m });
    return { ok: true, cash, inflows, outflows, expense, addedMonthly, after, totalOut, net, short, runwayMonths, reserveMonths, generatesCash: net >= 0, series, runsOutLabel: Number.isFinite(runwayMonths) && runwayMonths > 0 ? addMonthsLabel(runwayMonths) : null };
  }

  const RUN = { hiring, inventory, space, marketing, runway };
  function run(id, inputs) { return RUN[id] ? RUN[id](inputs || {}) : { ok: false, missing: [], errors: ['Unknown calculator'] }; }

  // ---------- explanations: "How we calculated this" + "What this means" ----------
  function fieldLabel(id, key) {
    const f = (DEFS[id] && DEFS[id].fields.find(x => x.key === key));
    return f ? f.label.toLowerCase() : key;
  }
  function missingText(id, r) {
    if (r.errors && r.errors.length) return r.errors[0];
    const names = r.missing.map(k => fieldLabel(id, k));
    return 'Add ' + names.join(', ') + ' to see this result.';
  }

  function explain(id, r, ctx, other) {
    ctx = ctx || {};
    if (!r || !r.ok) return { how: [], means: [r ? missingText(id, r) : 'Add your numbers to see this result.'], check: [] };
    const E = EXPLAIN[id];
    return E ? E(r, ctx, other) : { how: [], means: [], check: [] };
  }

  const EXPLAIN = {
    hiring(r, ctx, other) {
      const how = [
        { label: 'Weekly wages', expr: rate(r.wage) + ' × ' + one(r.hours) + ' hours', value: money(r.weeklyWages, 2) },
        { label: 'Monthly wages', expr: money(r.weeklyWages, 2) + ' × 52 ÷ 12 weeks', value: money(r.monthlyWages, 2) },
        { label: 'Employer costs', expr: money(r.monthlyWages, 2) + ' × ' + pct(r.burden), value: money(r.employerCosts, 2) },
        { label: 'Monthly hiring cost', expr: 'wages + employer costs', value: money(r.monthlyCost) },
        { label: 'Extra sales needed', expr: r.marginZero ? 'margin is 0%, so no amount of sales covers it' : money(r.monthlyCost) + ' ÷ ' + pct(r.margin) + ' contribution margin', value: r.marginZero ? '—' : money(r.salesNeeded) }
      ];
      const means = [];
      if (r.hours === 0) {
        means.push('No added hours means no added cost. Switch to “' + DEFS.hiring.labels[1] + '” to price the role you are considering.');
        return { how, means, check: [] };
      }
      if (r.marginZero) {
        means.push('With a 0% contribution margin, extra sales don’t cover anything. Check your margin before deciding on this hire.');
      } else {
        means.push('This role costs about ' + money(r.monthlyCost) + ' a month — ' + rate(r.loadedRate) + ' for every hour worked once employer costs are added. At a ' + pct(r.margin) + ' contribution margin, sales need to rise by about ' + money(r.salesNeeded) + ' a month just to cover it.');
        const sales = n(ctx.sales);
        if (sales && sales > 0) {
          const lift = r.salesNeeded / sales * 100;
          let judge;
          if (lift <= 5) judge = 'That’s a small lift, realistic if the new hours serve customers you are turning away today.';
          else if (lift <= 15) judge = 'That’s a real lift. Make sure the new hours land on your busiest times, where customers wait or leave.';
          else judge = 'That’s a big lift to expect from one role. Consider fewer hours to start, or a role that frees you to sell more.';
          means.push('That’s ' + pct(lift) + ' on top of your ' + money(sales) + ' in monthly sales. ' + judge);
        }
      }
      if (other && other.ok && other.hours !== r.hours && other.monthlyCost !== r.monthlyCost) {
        const d = r.monthlyCost - other.monthlyCost;
        means.push('Compared with the other scenario, this one costs ' + money(Math.abs(d)) + (d >= 0 ? ' more' : ' less') + ' a month.');
      }
      if (r.extraProfit !== null && !r.marginZero) {
        how.push({ label: 'Extra profit at your projection', expr: money(r.projected) + ' × ' + pct(r.margin) + ' − ' + money(r.monthlyCost), value: (r.extraProfit >= 0 ? '+' : '') + money(r.extraProfit) });
        means.unshift(r.extraProfit >= 0 ? 'At your current margins, this hire could generate an additional ' + money(r.extraProfit) + ' in monthly profit if you reach your sales projection.' : 'Even at your sales projection, this hire would cost about ' + money(-r.extraProfit) + ' a month more than it brings in.');
      }
      const cash = n(ctx.cash), fixed = n(ctx.fixed);
      if (cash !== null && fixed && fixed > 0) {
        means.push('Your cash covers ' + monthsLabel(cash / fixed) + ' of fixed costs today; with this role added it would cover ' + monthsLabel(cash / (fixed + r.monthlyCost)) + '.');
      }
      const check = [
        'Are your busiest hours actually full? Look at two weeks of sales or bookings by hour.',
        'Will the new hours land where customers wait or leave, not on quiet afternoons?',
        'Can your cash carry about three months of this role (' + money(r.monthlyCost * 3) + ') while sales catch up?',
        'Ask your payroll provider for your real employer-cost rate and any benefits your state requires.'
      ];
      return { how, means, check };
    },

    inventory(r, ctx, other) {
      const how = [
        { label: 'Sales during lead time', expr: one(r.daily) + ' units/day × ' + one(r.lead) + ' days', value: num(Math.round(r.leadDemand)) + ' units' },
        { label: 'Reorder point', expr: 'lead-time sales + ' + num(r.safety) + ' safety stock', value: num(r.reorderPoint) + ' units' },
        { label: 'Stock you can count on', expr: num(r.stock) + ' on hand + ' + num(r.onOrder) + ' on order', value: num(r.position) + ' units' },
        { label: 'Target level', expr: one(r.daily) + ' × (' + one(r.lead) + ' + ' + one(r.coverage) + ' days) + ' + num(r.safety), value: num(r.orderUpTo) + ' units' }
      ];
      if (r.orderNow) how.push({ label: 'Suggested order', expr: 'target − stock you can count on (never below 0)', value: num(r.suggested) + ' units' });
      else how.push({ label: 'Order at the reorder point', expr: one(r.daily) + ' units/day × ' + one(r.coverage) + ' days', value: num(r.suggested) + ' units' });
      how.push({ label: 'Cash required', expr: num(r.suggested) + ' × ' + rate(r.unitCost), value: money(r.cash) });
      const means = [];
      if (r.noSales) {
        means.push('With zero daily sales entered there is nothing to reorder. Add your average daily unit sales.');
        return { how, means, check: [] };
      }
      if (r.orderNow) {
        means.push('Order now. You have ' + num(r.position) + ' units on hand and on order — about ' + one(r.daysPosition) + ' days of sales — and your supplier needs ' + one(r.lead) + ' days. That puts you at or below your reorder point of ' + num(r.reorderPoint) + ' units.');
        means.push('Ordering ' + num(r.suggested) + ' units should leave you about ' + one(r.coverage) + ' days of sales plus your ' + num(r.safety) + '-unit cushion when it arrives. It ties up about ' + money(r.cash) + '.');
      } else {
        means.push('No order needed yet. You are about ' + one(r.daysUntil) + ' days from your reorder point of ' + num(r.reorderPoint) + ' units. When you reach it, order about ' + num(r.suggested) + ' units (' + money(r.cash) + ').');
        if (r.orderToday > 0) means.push('If you would rather order today, ' + num(r.orderToday) + ' units reaches the same target.');
        else if (r.clampedToZero) means.push('You hold about ' + num(r.excess) + ' units more than your target, so the order-today amount is zero, not negative.');
      }
      if (r.stockoutRisk) means.push('Watch out: your ' + num(r.stock) + ' units on hand last about ' + one(r.daysOnHand) + ' days, but a new order takes ' + one(r.lead) + ' days to arrive. Ask the supplier to rush it or sell down slower items first.');
      const cash = n(ctx.cash);
      if (cash && cash > 0 && r.cash > 0) {
        const share = r.cash / cash * 100;
        means.push('This order uses ' + pct(share) + ' of your ' + money(cash) + ' in cash.' + (share > 40 ? ' That is a large share. Consider two smaller deliveries or ask for 30-day payment terms.' : ''));
      }
      means.push('The reorder point tells you when to order: the stock you need to get through the supplier’s lead time, plus a cushion. The order quantity tells you how much: enough to cover your target days once it arrives.');
      if (other && other.ok && other.cash !== r.cash) {
        const d = r.cash - other.cash;
        means.push('Compared with the other scenario, this plan ties up ' + money(Math.abs(d)) + (d >= 0 ? ' more' : ' less') + ' cash.');
      }
      const check = [
        'Are any of these units slow movers you could sell down first?',
        'Has your supplier been on time lately? A late supplier needs more safety stock.',
        'Will this order arrive before your busy days start?'
      ];
      return { how, means, check };
    },

    space(r, ctx, other, labels) {
      const how = [
        { label: 'New recurring costs', expr: money(r.rent) + ' rent + ' + money(r.utilities) + ' utilities + ' + money(r.staffing) + ' staffing', value: money(r.recurring) + '/month' },
        { label: 'Extra sales needed', expr: r.marginZero ? 'margin is 0%' : money(r.recurring) + ' ÷ ' + pct(r.margin), value: r.marginZero ? '—' : money(r.salesNeeded) + '/month' },
        { label: 'Upfront cash (separate)', expr: 'one-time setup costs', value: money(r.upfront) }
      ];
      if (r.expected !== null && !r.marginZero) {
        how.push({ label: 'Monthly cushion', expr: money(r.expected) + ' × ' + pct(r.margin) + ' − ' + money(r.recurring), value: money(r.cushion) });
        if (r.payback !== null) how.push({ label: 'Months to earn back setup', expr: money(r.upfront) + ' ÷ ' + money(r.cushion), value: one(r.payback) + ' months' });
      }
      const means = [];
      if (r.marginZero) means.push('With a 0% contribution margin, extra sales can’t cover new costs. Check your margin first.');
      else means.push('This option adds ' + money(r.recurring) + ' a month in recurring costs, so sales need to rise by about ' + money(r.salesNeeded) + ' a month before it pays for itself. You also need ' + money(r.upfront) + ' in cash upfront, before any of those sales arrive.');
      if (other && other.ok && !r.marginZero && !other.marginZero) {
        const lowerSales = r.salesNeeded <= other.salesNeeded;
        means.push('The other option needs ' + money(other.salesNeeded) + ' a month and ' + money(other.upfront) + ' upfront. ' + (lowerSales ? 'This one asks for less new revenue.' : 'This one asks for more new revenue, so it only makes sense if it unlocks clearly more sales.'));
      }
      const sales = n(ctx.sales);
      if (sales && sales > 0 && !r.marginZero) means.push('That’s a ' + pct(r.salesNeeded / sales * 100) + ' increase on your ' + money(sales) + ' in monthly sales, just to break even on this step.');
      if (r.expected !== null && !r.marginZero) {
        if (r.cushion > 0) means.push('At ' + money(r.expected) + ' in extra sales you’d keep about ' + money(r.cushion) + ' a month after the new costs, and earn back the setup in about ' + one(r.payback) + ' months.');
        else means.push('At ' + money(r.expected) + ' in extra sales the new costs aren’t covered: you’d be ' + money(-r.cushion) + ' a month short.');
      }
      const check = [
        'Is space really the limit? Check whether your busiest hours are full while quieter hours still have openings.',
        'Get written quotes for build-out and moving; first estimates usually run low.',
        'Read the lease term and personal guarantee before you sign.'
      ];
      return { how, means, check };
    },

    marketing(r, ctx, other) {
      const how = [
        { label: 'Expected customers', expr: num(r.leads) + ' leads × ' + pct(r.conv), value: one(r.customers) },
        { label: 'Cost per acquired customer', expr: r.cac === null ? 'no customers expected' : money(r.spend) + ' ÷ ' + one(r.customers), value: r.cac === null ? '—' : money(r.cac, 2) },
        { label: 'Contribution per first sale', expr: money(r.aov, 2) + ' × ' + pct(r.margin), value: money(r.perCustomer, 2) },
        { label: 'Contribution after spend', expr: one(r.customers) + ' × ' + money(r.perCustomer, 2) + ' − ' + money(r.spend), value: money(r.contribution) },
        { label: 'Sales needed to break even', expr: r.breakEvenSales === null ? 'margin or order value is 0' : money(r.spend) + ' ÷ ' + money(r.perCustomer, 2), value: r.breakEvenSales === null ? '—' : num(r.breakEvenSales) + ' sales' }
      ];
      if (r.actual) {
        how.push({ label: 'Actual cost per customer', expr: r.actual.cac === null ? 'no customers' : money(r.spend) + ' ÷ ' + num(r.actual.customers), value: r.actual.cac === null ? '—' : money(r.actual.cac, 2) });
        how.push({ label: 'Actual contribution after spend', expr: money(r.actual.revenue) + ' × ' + pct(r.margin) + ' − ' + money(r.spend), value: money(r.actual.contribution) });
      }
      const means = [];
      if (r.customers <= 0) means.push('With these numbers the campaign brings no customers, so it can’t pay back. Check the lead count and conversion rate.');
      else {
        means.push('Estimate: if ' + num(r.leads) + ' leads convert at ' + pct(r.conv) + ', you’d win about ' + one(r.customers) + ' customers at ' + money(r.cac, 2) + ' each. Each first sale leaves about ' + money(r.perCustomer, 2) + ' after variable costs, so the campaign ' + (r.contribution >= 0 ? 'earns about ' + money(r.contribution) + ' after its cost.' : 'falls ' + money(-r.contribution) + ' short of paying for itself on first purchases.'));
        if (r.breakEvenSales !== null) means.push('To break even on first purchases you need ' + num(r.breakEvenSales) + ' sales (' + money(r.breakEvenRevenue) + ' in revenue).');
        if (r.contribution < 0 && r.visitsToPayBack !== null) means.push('It can still be worth running if customers come back: at your average order, each new customer needs about ' + one(r.visitsToPayBack) + ' visits to earn back what it cost to win them.');
      }
      if (r.actual) {
        const a = r.actual;
        means.push('Actual result: ' + num(a.customers) + ' customers' + (a.cac !== null ? ' at ' + money(a.cac, 2) + ' each' : '') + ', ' + (a.contribution >= 0 ? 'earning ' + money(a.contribution) + ' after the campaign cost.' : money(-a.contribution) + ' short of the campaign cost.') + ' ' + (a.customers >= r.customers ? 'That beat the estimate.' : 'That came in under the estimate.'));
      } else means.push('These are estimates. After the campaign, enter actual customers below to see what it really earned.');
      if (other && other.ok && other.cac !== null && r.cac !== null && Math.abs(other.cac - r.cac) > 0.005) {
        means.push('The other scenario costs ' + money(other.cac, 2) + ' per customer. ' + (r.cac > other.cac ? 'Spending more here buys customers at a higher cost each.' : 'This scenario wins customers more cheaply.'));
      }
      const check = [
        'Can you trace each customer to this campaign? Use a code, a landing page or ask at checkout.',
        'Do you have room to serve the extra customers at the times they will come?',
        'Decide before you start what result means “run it again.”'
      ];
      return { how, means, check };
    },

    runway(r, ctx, other) {
      const how = [
        { label: 'Cash after the expense', expr: money(r.cash) + ' − ' + money(r.expense), value: money(r.after) },
        { label: 'Monthly cash flow', expr: money(r.inflows) + ' in − ' + money(r.outflows) + ' out' + (r.addedMonthly ? ' − ' + money(r.addedMonthly) + ' added' : ''), value: money(r.net) }
      ];
      if (r.short) how.push({ label: 'Runway', expr: 'expense is larger than available cash', value: 'none' });
      else if (r.generatesCash) how.push({ label: 'Runway', expr: 'cash in covers cash out, so no countdown', value: 'not limited' });
      else how.push({ label: 'Runway', expr: money(r.after) + ' ÷ ' + money(-r.net) + ' a month', value: one(r.runwayMonths) + ' months' });
      const means = [];
      if (r.short) means.push('This expense is ' + money(-r.after) + ' more than the cash you have. You would need financing, a smaller first step, or time to save before going ahead.');
      else if (r.generatesCash) {
        if (r.expense > 0) means.push('Good news: your business brings in about ' + money(r.net) + ' more than it spends each month, so this expense does not start a countdown. After paying it you’d have ' + money(r.after) + ', about ' + monthsLabel(r.reserveMonths) + ' of total monthly cash out in reserve, and cash keeps building from there.');
        else means.push('Your business brings in about ' + money(r.net) + ' more than it spends each month, so your cash grows rather than runs down. You hold about ' + monthsLabel(r.reserveMonths) + ' of total monthly cash out in reserve.');
        if (r.reserveMonths !== null && r.reserveMonths < 1) means.push('Still, a reserve under one month leaves little room for a slow month or a surprise bill.');
      } else {
        means.push('After the expense you’d have ' + money(r.after) + '. Spending ' + money(-r.net) + ' more than you bring in each month, that lasts about ' + one(r.runwayMonths) + ' months' + (r.runsOutLabel ? ', until around ' + r.runsOutLabel : '') + '.');
        if (r.runwayMonths < 3) means.push('That’s tight: less than three months leaves little time for the expansion to start paying off. Look for a smaller first step or lower monthly costs.');
        else if (r.runwayMonths < 6) means.push('That gives you a few months for the expansion to start paying off. Set a check-in date before the cash gets close to zero.');
        else means.push('That’s a reasonable buffer, as long as the new sales arrive within it.');
      }
      if (other && other.ok && other.after !== r.after) {
        means.push('The other scenario leaves ' + money(other.after) + (other.generatesCash ? ' and still adds cash each month.' : ', lasting about ' + one(other.runwayMonths) + ' months.'));
      }
      const check = [
        'Is “cash in” what actually lands in the bank, after card fees and late payers?',
        'Have you included taxes and loan payments in cash out?',
        'What happens if the new sales take twice as long as you expect?'
      ];
      return { how, means, check };
    }
  };

  // ---------- profile → calculator inputs ----------
  function profileInputs(id, p) {
    const v = (p && p.values) || {};
    const pick = (obj) => { const o = {}; Object.keys(obj).forEach(k => { if (n(obj[k]) !== null) o[k] = n(obj[k]); }); return o; };
    if (id === 'hiring') return { current: pick({ wage: v.hireWage, burden: v.hireBurden, margin: v.cm }), proposed: pick({ hours: v.hireHours }) };
    if (id === 'inventory') return { current: pick({ daily: v.invDaily, lead: v.invLead, safety: v.invSafety, stock: v.invStock, onOrder: v.invOnOrder, coverage: v.invCoverage, unitCost: v.invUnitCost }), proposed: {} };
    if (id === 'space') return { current: pick({ margin: v.cm }), proposed: pick({ rent: v.spaceExtraRent, setup: v.spaceSetup }) };
    if (id === 'marketing') return { current: pick({ aov: v.custAov, margin: v.cm, spend: n(v.custSpend) > 0 ? v.custSpend : null }), proposed: {} };
    if (id === 'runway') {
      const sales = n(v.sales), cm = n(v.cm), fixed = n(v.fixed);
      const cur = pick({ cash: v.cash, inflows: sales });
      if (sales !== null && cm !== null && fixed !== null) cur.outflows = Math.round(sales * (1 - cm / 100) + fixed);
      cur.expense = 0; cur.addedMonthly = 0;
      const prop = {};
      const d = p && p.decision;
      if (d === 'hire') {
        const h = hiring({ wage: v.hireWage, hours: v.hireHours, burden: v.hireBurden, margin: v.cm });
        if (h.ok) { prop.addedMonthly = Math.round(h.monthlyCost); prop.expense = 0; }
      } else if (d === 'space') {
        if (n(v.spaceSetup) !== null) prop.expense = n(v.spaceSetup);
        if (n(v.spaceExtraRent) !== null) prop.addedMonthly = n(v.spaceExtraRent);
      } else if (d === 'inventory') {
        const iv = inventory({ daily: v.invDaily, lead: v.invLead, safety: v.invSafety, stock: v.invStock, onOrder: v.invOnOrder, coverage: v.invCoverage, unitCost: v.invUnitCost });
        if (iv.ok) { prop.expense = Math.round(iv.cash); prop.addedMonthly = 0; }
      }
      return { current: cur, proposed: prop };
    }
    return { current: {}, proposed: {} };
  }

  // Effective scenario inputs: defaults ← profile ← owner edits.
  function scenarioInputs(id, profile, state) {
    const def = DEFS[id];
    const fromP = profileInputs(id, profile);
    const st = state || {};
    const current = Object.assign({}, def.defaults.current, fromP.current, st.current || {});
    const proposed = Object.assign({}, current, def.defaults.proposed, fromP.proposed, st.overrides || {});
    return { current, proposed };
  }

  // ---------- readiness: stage, signals, what's missing ----------
  const CORE = ['sales', 'cm', 'fixed', 'cash'];
  const CORE_LABEL = { sales: 'average monthly sales', cm: 'contribution margin', fixed: 'monthly fixed costs', cash: 'cash on hand', peakUtil: 'how full your busiest times are' };

  function peakOf(v) {
    const p = n(v.peakUtil);
    if (p !== null) return Math.max(0, Math.min(100, p));
    return null;
  }
  function overallUtil(v) {
    const b = n(v.booked), c = n(v.capacity);
    if (b !== null && c && c > 0) return Math.max(0, Math.min(100, b / c * 100));
    return null;
  }

  function assess(p) {
    const v = (p && p.values) || {};
    const est = (p && p.estimates) || {};
    const sales = n(v.sales), cm = n(v.cm), fixed = n(v.fixed), cash = n(v.cash);
    const type = p && p.type;
    // Food service answers busy-day guests vs capacity, which is itself the busy-time measure.
    let peak = peakOf(v);
    if (peak === null && type === 'food') peak = overallUtil(v);
    const overall = (type === 'salon' || type === 'service') ? overallUtil(v) : null;
    const owner = n(v.ownerHours);
    const missing = CORE.filter(k => n(v[k]) === null);
    const m = { sales, cm, fixed, cash, peak, overall, owner };
    if (sales !== null && cm !== null) m.contribution = sales * cm / 100;
    if (m.contribution !== undefined && fixed !== null) {
      m.profit = m.contribution - fixed;
      m.profitMargin = sales > 0 ? m.profit / sales * 100 : null;
    }
    if (cash !== null && fixed !== null) m.cashMonths = fixed > 0 ? cash / fixed : (cash > 0 ? Infinity : 0);

    const signals = [];
    const st = (cond3) => cond3;
    // cash cushion
    if (m.cashMonths === undefined) signals.push({ key: 'cash', label: 'Cash cushion', status: 'missing', value: '—', note: 'Add ' + missingOf(v, ['cash', 'fixed']).map(k => CORE_LABEL[k]).join(' and ') + '.', fix: missingOf(v, ['cash', 'fixed'])[0] });
    else signals.push({ key: 'cash', label: 'Cash cushion', status: m.cashMonths < 1 ? 'risk' : m.cashMonths < 3 ? 'watch' : 'good', value: monthsLabel(m.cashMonths), note: 'of fixed costs, if sales stalled' + (est.cash || est.fixed ? ' (uses an estimate)' : ''), meter: Math.min(1, m.cashMonths / 6) });
    // profit margin
    if (m.profitMargin === undefined || m.profitMargin === null) signals.push({ key: 'margin', label: 'Profit margin', status: 'missing', value: '—', note: 'Add ' + missingOf(v, ['sales', 'cm', 'fixed']).map(k => CORE_LABEL[k]).join(', ') + '.', fix: missingOf(v, ['sales', 'cm', 'fixed'])[0] });
    else signals.push({ key: 'margin', label: 'Profit margin', status: m.profit < 0 ? 'risk' : m.profitMargin < 10 ? 'watch' : 'good', value: pct(m.profitMargin), note: money(m.profit) + ' a month after fixed costs' + (est.cm ? ' (margin is an estimate)' : ''), meter: Math.max(0, Math.min(1, m.profitMargin / 25)) });
    // demand
    if (peak === null) signals.push({ key: 'demand', label: 'Demand at busy times', status: 'missing', value: '—', note: 'Add how full your busiest times are.', fix: 'peakUtil' });
    else signals.push({ key: 'demand', label: 'Demand at busy times', status: peak >= 85 ? 'good' : peak >= 60 ? 'watch' : 'room', value: pct(peak, 0) + ' full', note: peak >= 85 ? 'Busy times are close to full' : peak >= 60 ? 'Some room left at busy times' : 'Plenty of open capacity', meter: peak / 100 });
    // staffing capacity
    if (owner === null && overall === null) signals.push({ key: 'capacity', label: 'Staffing capacity', status: 'missing', value: '—', note: 'Add the hours you work each week.', fix: 'ownerHours' });
    else {
      const strained = (owner !== null && owner >= 55) || (overall !== null && overall >= 90);
      const val = owner !== null ? one(owner) + ' hrs/week' : pct(overall, 0) + ' booked';
      signals.push({ key: 'capacity', label: 'Staffing capacity', status: strained ? 'watch' : 'good', value: val, note: strained ? 'Stretched — little slack for growth' : 'Some slack in the schedule', meter: owner !== null ? Math.min(1, owner / 70) : overall / 100 });
    }

    let stage = null, stageWhy = [], change = [];
    if (!missing.length) {
      const fixedNow = fixed;
      if (m.profit < 0 || m.cashMonths < 1) {
        stage = 'stabilize';
        if (m.profit < 0) stageWhy.push('Your contribution (' + money(m.contribution) + ') is less than your fixed costs (' + money(fixed) + '), a gap of ' + money(-m.profit) + ' a month.');
        if (m.cashMonths < 1) stageWhy.push('Your cash covers ' + monthsLabel(m.cashMonths) + ' of fixed costs — under one month.');
        if (m.profit < 0) change.push('Close the ' + money(-m.profit) + ' monthly gap — about ' + money(-m.profit / (cm / 100)) + ' more in sales or that much less in fixed costs — and you move to Prepare to Grow.');
        if (m.cashMonths < 1) change.push('Build cash to one month of fixed costs (' + money(fixedNow) + ', ' + money(fixedNow - cash) + ' to go) and you move to Prepare to Grow.');
      } else {
        const needs = [];
        if (m.cashMonths < 3) needs.push('cash covering 3 months of fixed costs (' + money(3 * fixedNow) + '; you have ' + money(cash) + ')');
        if (m.profitMargin < 10) needs.push('a profit margin of 10% (about ' + money(0.1 * sales - m.profit) + ' more profit a month)');
        if (peak === null) needs.push('evidence that busy times are full (add how full your busiest times are)');
        else if (peak < 85) needs.push('busy times at least 85% full (you are at ' + pct(peak, 0) + ')');
        if (!needs.length) {
          stage = 'test';
          stageWhy.push('Cash covers ' + monthsLabel(m.cashMonths) + ' of fixed costs, your profit margin is ' + pct(m.profitMargin) + ', and busy times are ' + pct(peak, 0) + ' full.');
          change.push('If cash fell below 3 months of fixed costs (' + money(3 * fixedNow) + '), or busy times dropped under 85% full, we would move you back to Prepare to Grow.');
        } else {
          stage = 'prepare';
          stageWhy.push('You are covering your costs (profit margin ' + pct(m.profitMargin) + ') with ' + monthsLabel(m.cashMonths) + ' of fixed costs in cash.');
          change.push('To reach Test Expansion we would want to see ' + needs.join('; ') + '.');
        }
      }
    }
    return { metrics: m, signals, stage, stageWhy, change, missing, estimates: Object.keys(est).filter(k => est[k]) };
  }

  const STAGES = [
    { id: 'stabilize', name: 'Stabilize', short: 'Protect cash and margin before adding costs.' },
    { id: 'prepare', name: 'Prepare to Grow', short: 'Covering costs; build the cushion and evidence for a bigger step.' },
    { id: 'test', name: 'Test Expansion', short: 'Ready to try a measured growth step.' }
  ];

  // ---------- the one recommendation ----------
  const TYPE_WORDS = {
    salon: { unit: 'appointments', people: 'clients', slots: 'appointments' },
    service: { unit: 'jobs', people: 'customers', slots: 'jobs' },
    food: { unit: 'covers', people: 'guests', slots: 'reservations and orders' },
    retail: { unit: 'sales', people: 'customers', slots: 'customers' },
    other: { unit: 'sales', people: 'customers', slots: 'customers' }
  };
  function daysText(days) {
    const names = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
    const list = (days || []).map(d => names[d] || d);
    if (!list.length) return '';
    if (list.length === 1) return list[0];
    return list.slice(0, -1).join(', ') + ' and ' + list[list.length - 1];
  }

  function advise(p) {
    const a = assess(p);
    const v = (p && p.values) || {};
    const d = (p && p.decision) || 'unsure';
    const t = (p && p.type) || 'other';
    const w = TYPE_WORDS[t] || TYPE_WORDS.other;
    const m = a.metrics;
    const out = { stage: a.stage, title: '', why: '', steps: [], basis: [], assessment: a };
    const basis = (label, value, source) => out.basis.push({ label, value, source });
    if (m.sales !== null) basis('Monthly sales', money(m.sales), p.estimates && p.estimates.sales ? 'estimate' : 'your answer');
    if (m.cm !== null) basis('Contribution margin', pct(m.cm), p.estimates && p.estimates.cm ? 'estimate' : 'your answer');
    if (m.fixed !== null) basis('Fixed costs', money(m.fixed) + '/month', p.estimates && p.estimates.fixed ? 'estimate' : 'your answer');
    if (m.cash !== null) basis('Cash on hand', money(m.cash), p.estimates && p.estimates.cash ? 'estimate' : 'your answer');
    if (m.peak !== null) basis('Busy times', pct(m.peak, 0) + ' full', 'your answer');

    const hire = hiring({ wage: v.hireWage, hours: v.hireHours, burden: v.hireBurden, margin: v.cm });
    const inv = inventory({ daily: v.invDaily, lead: v.invLead, safety: v.invSafety, stock: v.invStock, onOrder: v.invOnOrder, coverage: v.invCoverage, unitCost: v.invUnitCost });
    const step = (label, action) => out.steps.push(Object.assign({ label }, action));
    const calc = (id, label) => step(label, { type: 'calc', id });
    const guide = (id, label) => step(label, { type: 'guide', id });
    const lesson = (id, label) => step(label, { type: 'lesson', id });
    const task = (title, nextAction, dueDays, label) => step(label || 'Add to my plan', { type: 'task', title, nextAction, dueDays: dueDays || 7 });

    // Nothing to go on yet
    if (a.missing.length === CORE.length && m.peak === null) {
      out.title = 'Start with four numbers';
      out.why = 'Revenue alone can’t tell us whether you are ready to grow. We need your monthly sales, how much of each sale you keep, your fixed costs and your cash. It takes about two minutes.';
      step('Add my numbers', { type: 'start' });
      step('Explore a sample business', { type: 'sample' });
      guide('margin-breakeven', 'Read: what is contribution margin?');
      return out;
    }

    // Missing pieces: name them instead of scoring
    if (a.stage === null) {
      const names = a.missing.map(k => CORE_LABEL[k]);
      const first = a.missing[0];
      if (first === 'cm') {
        out.title = 'Find your contribution margin first';
        out.why = 'Every decision here — a hire, a lease, a campaign — depends on how much of each sale you keep after product, supplies, card fees and commissions. Without it we can’t tell how much new sales a new cost needs.' + (names.length > 1 ? ' We’re also missing your ' + names.slice(1).join(' and ') + '.' : '');
        step('Add my margin', { type: 'start', focus: 'cm' });
        guide('margin-breakeven', 'Read: how to find your margin');
        task('Find my contribution margin', 'Take last month’s sales, subtract product/ingredient costs, card fees and commissions, then divide by sales.', 7);
      } else {
        out.title = 'Add your ' + names[0] + ' before deciding';
        out.why = 'We can’t place you in a growth stage without your ' + names.join(' and ') + '. A confident score built on missing numbers would be a guess. ' + (first === 'cash' ? 'Cash decides how long you can carry a new cost while it starts paying off.' : first === 'fixed' ? 'Fixed costs tell us what you owe every month no matter how sales go.' : 'Sales anchor every other number.');
        step('Add the missing number', { type: 'start', focus: first });
        if (d === 'hire') calc('hiring', 'Run the hiring numbers');
        else if (d === 'inventory') calc('inventory', 'Run the inventory numbers');
        else if (d === 'space') calc('space', 'Run the space numbers');
        else if (d === 'customers') calc('marketing', 'Run the marketing numbers');
        else calc('runway', 'Run the cash runway numbers');
        guide('cash-reserve', 'Read: how much cash to keep before growing');
      }
      return out;
    }

    const cashM = m.cashMonths, pm = m.profitMargin, peak = m.peak;

    if (a.stage === 'stabilize') {
      if (m.profit < 0) {
        out.title = 'Close the monthly gap before adding costs';
        out.why = 'Each month you keep about ' + money(m.contribution) + ' from sales after variable costs, but fixed costs run ' + money(m.fixed) + '. That ' + money(-m.profit) + ' gap is coming out of your cash. ' +
          (d === 'hire' && hire.ok ? 'A new hire would add about ' + money(hire.monthlyCost) + ' more each month.' : d === 'space' ? 'A bigger lease would widen the gap before it helps.' : d === 'inventory' ? 'Buy only what sells in the next few weeks.' : d === 'customers' ? 'More customers help only if each sale keeps enough margin — check your prices first.' : 'Fix the gap first; growth on top of it uses up cash faster.');
        calc('runway', 'Run the cash runway numbers');
        guide('margin-breakeven', 'Read: find your break-even');
        task('List my five biggest monthly costs', 'Mark one to cut or renegotiate this week.', 7);
      } else {
        const weeks = cashM * WPM;
        out.title = 'Build a one-month cash cushion first';
        let clause = '';
        if (d === 'hire' && hire.ok) clause = ' Adding a ' + one(hire.hours) + '-hour role (' + money(hire.monthlyCost) + ' a month) would cut that to about ' + one(m.cash / (m.fixed + hire.monthlyCost) * WPM) + ' weeks.';
        else if (d === 'customers') clause = ' Any marketing spend should be small, tracked and stopped quickly if it doesn’t bring customers.';
        else if (d === 'space') clause = ' A deposit and build-out would leave you almost nothing for a slow month.';
        else if (d === 'inventory' && inv.ok && inv.cash > 0) clause = ' An order of ' + money(inv.cash) + ' would use ' + pct(inv.cash / m.cash * 100) + ' of it.';
        out.why = 'You’re making money — about ' + money(m.profit) + ' a month after fixed costs — but your ' + money(m.cash) + ' in cash covers only about ' + one(weeks) + ' weeks of fixed costs (' + money(m.fixed) + ' a month). One slow month would squeeze rent and payroll.' + clause;
        const weekly = Math.max(50, Math.round(m.profit * 0.5 / WPM / 50) * 50);
        calc('runway', 'Run the cash runway numbers');
        guide('cash-reserve', 'Read: how much cash to keep');
        task('Move ' + money(weekly) + ' a week into a reserve account', 'Open a separate savings account and set up an automatic weekly transfer.', 7);
      }
      return out;
    }

    const words = w;
    const quiet = Array.isArray(v.quietDays) ? v.quietDays : [];
    const owner = m.owner;

    function hirePlan(testing) {
      if (peak !== null && peak < 60) {
        out.title = 'Fill the hours you already have before hiring';
        out.why = 'Your busiest times are only about ' + pct(peak, 0) + ' full, so a new person would mostly add cost. More ' + words.people + ' would use capacity you already pay for' + (hire.ok ? ', while a ' + one(hire.hours) + '-hour role costs about ' + money(hire.monthlyCost) + ' a month.' : '.');
        calc('marketing', 'Run the marketing numbers');
        guide('customer-sources', 'Read: where customers come from');
        task('Ask the next 20 ' + words.people + ' how they found you', 'Keep a tally by the register or in your booking notes.', 14);
        return;
      }
      out.title = testing ? 'Your numbers support testing a hire' : 'Test the hire with a part-time role first';
      let s = 'Your busiest times are ' + (peak !== null ? pct(peak, 0) + ' full' : 'busy') + (owner !== null ? ' and you’re working ' + one(owner) + ' hours a week' : '') + '. ';
      if (hire.ok && hire.hours > 0 && !hire.marginZero) {
        s += 'A ' + one(hire.hours) + '-hour role at ' + rate(hire.wage) + ' an hour costs about ' + money(hire.monthlyCost) + ' a month with employer costs, so you’d need about ' + money(hire.salesNeeded) + ' in extra monthly sales to pay for it at your ' + pct(m.cm) + ' margin. ';
        basis('Hiring cost', money(hire.monthlyCost) + '/month', 'Hiring calculator');
        basis('Extra sales needed', money(hire.salesNeeded) + '/month', 'Hiring calculator');
      } else s += 'Add the wage and hours you have in mind to see what the role costs. ';
      s += testing ? 'Your cash covers ' + monthsLabel(cashM) + ' of fixed costs, so you can carry the role while sales catch up. Set a 90-day check before adding more hours.' : 'Your cash covers ' + monthsLabel(cashM) + ' of fixed costs — enough for a careful test, not a big commitment.';
      out.why = s;
      calc('hiring', 'Run the hiring numbers');
      if (testing) guide('which-role', 'Read: which role to fill first');
      else lesson('afford-first-employee', 'Watch the lesson');
      task(testing ? 'Write the job post for the new role' : 'List the 10 tasks I’d hand off first', testing ? 'Use the hiring guide’s job description outline; post it by Friday.' : 'Mark which ones happen during your busiest hours.', 7);
    }

    function inventoryPlan(testing) {
      const item = v.invItem ? String(v.invItem) : 'this item';
      if (!inv.ok) {
        out.title = 'Add your unit sales and lead time to size the order';
        out.why = 'To tell you when to reorder and how much, we need ' + inv.missing.map(k => fieldLabel('inventory', k)).join(', ') + '.';
        step('Add the inventory numbers', { type: 'start', focus: 'invDaily' });
        calc('inventory', 'Open the inventory calculator');
        guide('order-busy-month', 'Read: ordering before a busy month');
        return;
      }
      basis('Reorder point', num(inv.reorderPoint) + ' units', 'Inventory calculator');
      basis('Suggested order', num(inv.suggested) + ' units', 'Inventory calculator');
      const share = m.cash > 0 ? inv.cash / m.cash * 100 : null;
      if (inv.orderNow) {
        out.title = 'Reorder ' + item + ' now: about ' + num(inv.suggested) + ' units';
        out.why = 'You have ' + num(inv.position) + ' units on hand and on order, about ' + one(inv.daysPosition) + ' days of sales, and your supplier takes ' + one(inv.lead) + ' days. That’s at or below your reorder point of ' + num(inv.reorderPoint) + '. The order ties up about ' + money(inv.cash) + (share !== null ? ', ' + pct(share) + ' of your cash' : '') + '.' + (share !== null && share > 40 ? ' That’s a big share — ask for split deliveries or 30-day terms.' : '');
      } else {
        out.title = 'Hold the ' + item + ' order for about ' + one(inv.daysUntil) + ' days';
        out.why = 'You have ' + num(inv.position) + ' units on hand and on order, above your reorder point of ' + num(inv.reorderPoint) + '. Ordering early ties up cash you don’t need to spend yet. When you reach the reorder point, order about ' + num(inv.suggested) + ' units (' + money(inv.cash) + ').';
      }
      calc('inventory', 'Run the inventory numbers');
      lesson('busy-month-inventory', 'Watch the lesson');
      task('Check sell-through on my 10 slowest items', 'Before ordering, mark anything that hasn’t sold in 60 days.', 5);
    }

    function customersPlan() {
      if (peak !== null && peak >= 85) {
        out.title = 'You’re nearly full: raise prices or add capacity before buying more customers';
        out.why = 'Your busiest times are ' + pct(peak, 0) + ' full. New ' + words.people + ' would mostly arrive when you can’t serve them. A small price increase on your busiest ' + words.slots + ', or more capacity, will do more than more marketing.';
        calc('hiring', 'Run the hiring numbers');
        guide('busy-vs-space', 'Read: is space your bottleneck?');
        task('Test a 5% price increase on peak-time ' + words.slots, 'Track how many customers book or buy over the next four weeks.', 14);
        return;
      }
      out.title = 'Run one small, measurable marketing test';
      const rep = n(v.custRepeat);
      out.why = (peak !== null ? 'Your busiest times are about ' + pct(peak, 0) + ' full, so you have room for more ' + words.people + '. ' : '') +
        (rep !== null ? 'About ' + pct(rep, 0) + ' of customers come back within 90 days' + (rep < 30 ? ' — winning second visits may be cheaper than finding new people. ' : ', a good base for referrals. ') : '') +
        'Spend a fixed amount on one channel, track every customer it brings and decide in advance what result means “run it again.”';
      calc('marketing', 'Run the marketing numbers');
      guide('test-budget', 'Read: setting a test budget');
      task('Ask the next 20 ' + words.people + ' how they found you', 'Keep a tally so you know which channel to test.', 14);
    }

    function spacePlan(testing) {
      const extraRent = n(v.spaceExtraRent);
      if (peak !== null && peak < 85) {
        out.title = 'Space isn’t your bottleneck yet';
        out.why = 'Your busiest times are ' + pct(peak, 0) + ' full' + (extraRent !== null ? ', and a bigger space would add about ' + money(extraRent) + ' a month in rent' : '') + '. You still have open time to sell, so focus on filling it before paying for more room.';
        calc('space', 'Compare extra hours with a bigger space');
        guide('busy-vs-space', 'Read: is space your bottleneck?');
        task('Track ' + words.people + ' turned away for two weeks', 'Note the day and time each one happens.', 14);
        return;
      }
      const ov = m.overall;
      if (quiet.length || (ov !== null && ov < 80)) {
        const dt = daysText(quiet);
        out.title = dt ? 'Fill ' + dt + ' before you take on a bigger lease' : 'Fill your quieter hours before you take on a bigger lease';
        out.why = 'Your busiest hours are already ' + (peak >= 95 ? 'fully booked' : pct(peak, 0) + ' full') + ', but ' + (dt ? dt + ' still ' + (quiet.length > 1 ? 'have' : 'has') + ' openings' : 'quieter hours still have openings') + (ov !== null ? ' (you’re ' + pct(ov, 0) + ' booked across the whole week)' : '') + '. Before you take on another lease, try moving some ' + words.slots + ' into those quieter ' + (dt ? 'days' : 'hours') + '. Track how many ' + words.people + ' accept the switch over the next two weeks.';
        calc('space', 'Compare extra hours with a bigger space');
        guide('busy-vs-space', 'Read: is space your bottleneck?');
        task('Offer quieter-day ' + words.slots + ' to 20 regulars', 'Track how many accept the switch over two weeks.', 14);
        return;
      }
      out.title = testing ? 'Test the next step small: longer hours before a second lease' : 'Price out longer hours before a bigger lease';
      out.why = 'You’re full at busy times and most of the week, so space may really be the limit. Longer hours use the room you already pay for; a bigger space adds rent' + (extraRent !== null ? ' of about ' + money(extraRent) + ' a month' : '') + ' and upfront cash' + (n(v.spaceSetup) !== null ? ' of about ' + money(n(v.spaceSetup)) : '') + '. Compare both before you sign anything.';
      calc('space', 'Compare extra hours with a bigger space');
      calc('runway', 'Check the cash runway');
      task('Get written quotes for the bigger space', 'Rent, deposit, build-out and moving — in writing.', 14);
    }

    function unsurePlan(testing) {
      const pain = v.painPoint;
      if (pm < 5) {
        out.title = 'Your margin is what’s holding you back';
        out.why = 'You keep ' + pct(pm) + ' of sales as profit after fixed costs — about ' + money(m.profit) + ' a month. At that margin, any slow month or new cost wipes out the profit. Pricing and your biggest costs come before growth.';
        guide('margin-breakeven', 'Read: find your real margin');
        calc('runway', 'Run the cash runway numbers');
        task('Review prices on my 10 best sellers', 'Compare each with what it costs you today, not last year.', 7);
        return;
      }
      if (peak !== null && peak < 60) { customersPlan(); out.title = 'Your constraint is demand: ' + out.title.charAt(0).toLowerCase() + out.title.slice(1); return; }
      if ((peak !== null && peak >= 90) || (owner !== null && owner >= 55) || pain === 'busy') {
        out.title = 'Your constraint is capacity: ' + (testing ? 'test a hire' : 'test a part-time hire');
        out.why = (peak !== null ? 'Busy times are ' + pct(peak, 0) + ' full' : 'You’re stretched') + (owner !== null ? ' and you’re working ' + one(owner) + ' hours a week' : '') + '. More marketing would bring customers you can’t serve. Freeing your time, or adding hours, is the next lever. Your cash covers ' + monthsLabel(cashM) + ' of fixed costs.';
        calc('hiring', 'Run the hiring numbers');
        guide('afford-first-employee', 'Read: can I afford my first employee?');
        task('Track where my hours go for one week', 'Note anything someone else could do.', 7);
        return;
      }
      if (cashM < 3) {
        out.title = 'Build reserves before your next big step';
        out.why = 'Your business covers its costs with a ' + pct(pm) + ' profit margin, but cash covers ' + monthsLabel(cashM) + ' of fixed costs. Getting to three months (' + money(3 * m.fixed) + ') gives you room to test growth without risking payroll.';
        calc('runway', 'Run the cash runway numbers');
        guide('cash-reserve', 'Read: how much cash to keep');
        task('Set a weekly transfer into a reserve account', 'Start with half of a normal week’s profit.', 7);
        return;
      }
      out.title = 'You’re steady: pick one growth test';
      out.why = 'Cash covers ' + monthsLabel(cashM) + ' of fixed costs and you keep ' + pct(pm) + ' of sales as profit. Nothing is forcing your hand, so choose one measured test — a part-time hire, a marketing test or longer hours — and judge it after 90 days.';
      calc('marketing', 'Run the marketing numbers');
      calc('hiring', 'Run the hiring numbers');
      task('Pick one growth test and a 90-day check date', 'Write down what result would make you keep going.', 7);
    }

    const testing = a.stage === 'test';
    if (d === 'hire') hirePlan(testing);
    else if (d === 'inventory') inventoryPlan(testing);
    else if (d === 'customers') customersPlan();
    else if (d === 'space') spacePlan(testing);
    else unsurePlan(testing);
    out.steps = out.steps.slice(0, 3);
    return out;
  }

  return { WPM, n, fmt, DEFS, run, hiring, hiringWhatIf, inventory, space, marketing, runway, explain, profileInputs, scenarioInputs, assess, advise, STAGES, CORE, CORE_LABEL, overallUtil, daysText };
});
