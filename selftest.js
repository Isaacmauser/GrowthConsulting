#!/usr/bin/env node
/* Quick checks on the calculator math and the coach's guide-search answers. Run: npm test */
'use strict';
const assert = require('assert');
const C = require('../public/js/calc.js');
const K = require('../public/js/content.js');
const CO = require('../public/js/coach.js');
let passed = 0;
const near = (a, b, tol, msg) => { assert.ok(Math.abs(a - b) <= (tol || 0.01), msg + ': got ' + a + ', expected ' + b); passed++; };

// Hiring: $20/hr, 20 hrs/week, 15% employer costs, 40% margin -> ~$1,993 cost, ~$4,983 sales
const h = C.hiring({ wage: 20, hours: 20, burden: 15, margin: 40 });
near(h.monthlyCost, 1993.33, 0.01, 'hiring monthly cost');
near(h.salesNeeded, 4983.33, 0.01, 'hiring sales needed');
assert.strictEqual(C.hiring({ wage: 20, hours: 20, burden: 15, margin: 0 }).salesNeeded, null); passed++;
assert.deepStrictEqual(C.hiring({ wage: 20, hours: '', burden: 15, margin: 40 }).missing, ['hours']); passed++;

// Inventory: reorder point, never-negative order
const inv = C.inventory({ daily: 18, lead: 14, safety: 40, stock: 260, onOrder: 0, coverage: 30, unitCost: 9 });
assert.strictEqual(inv.reorderPoint, 292); assert.strictEqual(inv.orderNow, true); assert.strictEqual(inv.suggested, 572); near(inv.cash, 5148, 0, 'inventory cash');
const over = C.inventory({ daily: 5, lead: 7, safety: 10, stock: 900, onOrder: 0, coverage: 30, unitCost: 9 });
assert.strictEqual(over.orderToday, 0); passed += 5;

// Space and marketing
const sp = C.space({ rent: 2400, utilities: 450, staffing: 1400, setup: 22000, margin: 55 });
near(sp.salesNeeded, 7727.27, 0.01, 'space sales needed');
const mk = C.marketing({ spend: 300, leads: 80, conv: 45, aov: 14, margin: 62 });
assert.strictEqual(mk.breakEvenSales, 35); passed++;

// Runway: generates cash -> unlimited; burn -> months
assert.strictEqual(C.runway({ cash: 25000, inflows: 30000, outflows: 29000, expense: 10000 }).runwayMonths, Infinity); passed++;
near(C.runway({ cash: 25000, inflows: 30000, outflows: 29000, expense: 10000, addedMonthly: 1500 }).runwayMonths, 30, 0.001, 'runway months');

// Coach (guide-search mode) answers the example question with the saved numbers
const s = K.SAMPLES[0];
const ctx = { page: { calc: 'hiring' }, business: { values: s.values, estimates: [] }, calculators: { hiring: Object.assign({ active: 'proposed' }, C.scenarioInputs('hiring', { values: s.values }, null)) } };
const a = CO.localAnswer('Could I afford this hire if sales only go up by $3,000 a month?', ctx);
assert.ok(/\$793/.test(a.text) && /\$4,983/.test(a.text), 'coach answer uses the saved numbers'); passed++;
assert.ok(a.proposals.length === 1, 'coach proposes, but does not add, a task'); passed++;

// Every sample produces a recommendation with up to three steps
K.SAMPLES.forEach(sm => { const adv = C.advise({ type: sm.type, decision: sm.decision, values: sm.values, estimates: {} }); assert.ok(adv.title && adv.steps.length >= 1 && adv.steps.length <= 3, sm.id); passed++; });
// Missing inputs name the missing piece instead of scoring
const miss = C.advise({ type: 'retail', decision: 'hire', values: { sales: 40000, cm: 40, fixed: 12000 }, estimates: {} });
assert.strictEqual(miss.stage, null); assert.ok(/cash/.test(miss.title)); passed += 2;

// Redesign: hire projection example from the brief ($3,500 cost, 50% margin, $9,000 projected)
const hp = C.hiring({ wage: 3500 / (40 * C.WPM), hours: 40, burden: 0, margin: 50, projected: 9000 });
near(hp.monthlyCost, 3500, 0.01, 'hire cost'); near(hp.salesNeeded, 7000, 0.01, 'required revenue'); near(hp.extraProfit, 1000, 0.01, 'extra profit');
assert.ok(C.explain('hiring', hp, {}, null).means[0] === 'At your current margins, this hire could generate an additional $1,000 in monthly profit if you reach your sales projection.'); passed++;

// Growth engine: five stages, readiness, simulator, quick tools
const G = require('../public/js/growth.js');
const H = require('../public/js/hub.js');
const prof = (sm) => ({ type: sm.type, decision: sm.decision, values: sm.values, estimates: {} });
assert.deepStrictEqual(K.SAMPLES.map(sm => G.stage5(prof(sm)).stage), ['stability', 'stability', 'foundation', 'expansion']); passed++;
K.SAMPLES.forEach(sm => { const r = G.readiness(prof(sm)); assert.ok(r.score >= 0 && r.score <= 100 && r.parts.length === 4, sm.id + ' readiness'); passed++; });
assert.strictEqual(G.readiness({ type: 'retail', decision: 'hire', values: { sales: 40000 }, estimates: {} }).score, null, 'no score without core numbers'); passed++;
const base = G.simBase(prof(K.SAMPLES[0])); const defs = G.simDefaults(base);
['conservative', 'moderate', 'aggressive'].forEach(k => { const o = G.simulate(base, defs[k]); assert.ok(Number.isFinite(o.profit) && o.series.length === 13, k); passed++; });
const flat = G.simulate(base, { price: 0, volume: 0, mkt: 0, conv: 0, employees: base.employees, wage: base.wage, opex: base.fixed, rent: 0, inventory: 0, invest: 0 });
near(flat.dProfit, 0, 0.5, 'a scenario with no changes matches today');
G.MINI.forEach(m => { const r = G.runMini(m.id, G.miniDefaults(m.id, K.SAMPLES[0].values)); assert.ok(r.ok && r.big && r.rows.length, m.id); passed++; });

// Hub content: every link resolves; assessment builds a profile
const lessonIds = new Set(K.LESSONS.map(l => l.id)), guideIds = new Set(K.GUIDES.map(g => g.id)), tplIds = new Set(K.TEMPLATES.map(t => t.id)), miniIds = new Set(G.MINI.map(m => m.id));
H.HUB.forEach(h => { assert.strictEqual(h.topics.length, 6, h.id); h.topics.forEach(t => { const g = t.go; if (!g) return; const ok = g.type === 'calc' ? !!C.DEFS[g.id] : g.type === 'tool' ? miniIds.has(g.id) : g.type === 'lesson' ? lessonIds.has(g.id) : g.type === 'guide' ? guideIds.has(g.id) : g.type === 'template' ? tplIds.has(g.id) : true; assert.ok(ok, h.id + ' → ' + g.type + ':' + g.id); }); passed++; });
assert.strictEqual(H.DIRECTORY.length, 24); passed++;
const pa = H.profileFromAnswers({ industry: 'salon', sales: 30000, profit: 2400, cm: 50, employees: 4, custMonthly: 360, invValue: 6000, custSpend: 600, cash: 20000, expansionBudget: 8000, peakUtil: 90, painPoint: 'busy', goals: ['hire', 'customers'] }, { cm: true }, null);
assert.strictEqual(pa.values.fixed, 12600); assert.strictEqual(pa.decision, 'hire'); assert.ok(pa.estimates.cm && pa.estimates.fixed); passed += 3;
const rm = H.roadmap(pa); assert.strictEqual(rm.length, 3); assert.ok(rm.every(ph => ph.items.length >= 1)); passed += 2;

console.log('All ' + passed + ' checks passed.');
