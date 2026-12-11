/* Expansion Guide — My Plan: animated checklist, saved scenarios and lessons, exports and backups. */
(() => {
  'use strict';
  const EG = window.EG;
  const { C, K, G, H, FX, $, $$, esc, money, pct, one, num, n, I, IP, S } = EG;
  const main = EG.main;
  let editing = null, lastRemoved = null;
  const sortItems = (arr) => arr.slice().sort((a, b) => (a.done - b.done) || String(a.due || '9').localeCompare(String(b.due || '9')));
  function itemHTML(it, i) {
    const late = it.due && !it.done && it.due < EG.today();
    const kindTag = it.kind === 'scenario' ? '<span class="tag gold">Calculator scenario</span>' : it.kind === 'sim' ? '<span class="tag gold">Simulator scenario</span>' : it.kind === 'lesson' ? '<span class="tag">Lesson</span>' : '';
    const lines = EG.itemLines(it);
    let extra = lines.length ? '<ul class="it-lines">' + lines.map(x => '<li>' + esc(x) + '</li>').join('') + '</ul>' : '';
    if (it.kind === 'scenario' && it.scenario) { const def = C.DEFS[it.scenario.calc]; extra += '<button class="btn sm ghost" data-act="plan-open-scn" data-id="' + it.id + '">Open in the ' + esc(def ? def.title.toLowerCase() : '') + ' calculator' + IP('arrow') + '</button>'; }
    if (it.kind === 'sim') extra += '<a class="btn sm ghost" href="#simulator">Open the simulator' + IP('arrow') + '</a>';
    if (it.kind === 'lesson' && it.lesson) extra += '<a class="btn sm ghost" href="#lesson-' + esc(it.lesson) + '">Open the lesson' + IP('arrow') + '</a>';
    if (editing === it.id) {
      return '<li class="item editing glass" data-id="' + it.id + '"><div class="edit-grid"><label class="full">Task<input type="text" data-pe="title" value="' + esc(it.title) + '" maxlength="140"></label><label>Next action<input type="text" data-pe="nextAction" value="' + esc(it.nextAction) + '" maxlength="240"></label><label>Due date<input type="date" data-pe="due" value="' + esc(it.due || '') + '"></label></div><div class="row"><button class="btn sm gold" data-act="plan-edit-save" data-id="' + it.id + '">Save</button><button class="btn sm ghost" data-act="plan-edit-cancel">Cancel</button></div></li>';
    }
    return '<li class="item glass' + (it.done ? ' done' : '') + '" data-id="' + it.id + '" style="--d:' + i * 40 + 'ms"><label class="ck"><input type="checkbox" data-act="plan-toggle" data-id="' + it.id + '"' + (it.done ? ' checked' : '') + ' aria-label="Mark “' + esc(it.title) + '” as done"><span class="ck-box">' + IP('check') + '</span></label><div class="it-main"><div class="t">' + esc(it.title) + '</div>' + (it.nextAction ? '<div class="na">Next: ' + esc(it.nextAction) + '</div>' : '') + '<div class="meta">' + kindTag + (it.due ? '<span class="due' + (late ? ' late' : '') + '">' + IP('calendar') + (late ? 'Overdue · ' : 'Due ') + esc(EG.niceDate(it.due)) + '</span>' : '<span>No due date</span>') + '</div>' + extra + '</div><div class="acts"><button class="icon-btn sm" data-act="plan-edit" data-id="' + it.id + '" aria-label="Edit ' + esc(it.title) + '">' + IP('sliders') + '</button><button class="icon-btn sm" data-act="plan-del" data-id="' + it.id + '" aria-label="Remove ' + esc(it.title) + '">' + IP('close') + '</button></div></li>';
  }
  function group(title, arr, empty, id) { return '<section class="sect" id="' + id + '" data-reveal><h2 class="h3">' + esc(title) + ' <span class="count">' + arr.length + '</span></h2>' + (arr.length ? '<ul class="items">' + sortItems(arr).map(itemHTML).join('') + '</ul>' : '<p class="muted">' + empty + '</p>') + '</section>'; }
  function render() {
    const w = EG.W();
    if (!w) { main.innerHTML = '<div class="page narrow"><div class="empty glass" data-reveal>' + I('map', 'xl') + '<h1>Your growth plan lives here</h1><p>Save recommendations, scenarios, lessons and tasks in one plan you can edit, print and export.</p><div class="row center"><button class="btn gold" data-act="start-own">Build My Growth Plan</button><button class="btn line" data-act="sample-pick">Explore a sample business</button></div></div></div>'; return; }
    const p = w.profile; const adv = EG.hasProfile(p) ? C.advise(p) : null;
    const items = w.plan.items;
    const tasks = items.filter(i => i.kind === 'task'), scns = items.filter(i => i.kind === 'scenario' || i.kind === 'sim'), less = items.filter(i => i.kind === 'lesson');
    const done = items.filter(i => i.done).length, open = items.length - done;
    const st = EG.hasProfile(p) ? G.stage5(p) : null;
    const RT = EG.RT;
    let rmHTML = '';
    if (EG.hasProfile(p)) { const rm = H.roadmap(p); const all = rm.reduce((a, ph) => a.concat(ph.items), []); const rd = all.filter(x => w.roadmap[x.id] === 'done').length; rmHTML = '<a class="rm-link glass" href="#roadmap">' + FX.ring(all.length ? rd / all.length : 0, 52, 5) + '<span><b>90-day roadmap</b><small>' + rd + ' of ' + all.length + ' milestones done</small></span>' + IP('arrow') + '</a>'; }
    main.innerHTML = '<div class="page"><header class="plan-head" data-reveal><div><p class="eyebrow">' + esc(EG.wsLabel(S.active)) + '</p><h1>My Plan</h1><p class="muted">' + open + ' open · ' + done + ' done</p></div><div class="plan-prog">' + FX.ring(items.length ? done / items.length : 0, 96, 8) + '<div><b>' + (items.length ? Math.round(done / items.length * 100) : 0) + '%</b><small>complete</small></div></div></header>' +
      '<div class="plan-bar glass" data-reveal><div class="row">' + (RT.canPrint ? '<button class="btn gold sm" data-act="plan-print">' + IP('print') + 'Print or save as PDF</button>' : '') + '<button class="btn ' + (RT.canPrint ? 'line' : 'gold') + ' sm" data-act="plan-dl-html">' + IP('download') + 'One-page plan</button><button class="btn line sm" data-act="plan-dl-txt">' + IP('download') + 'Text</button><button class="btn ghost sm" data-act="plan-copy">' + IP('copy') + 'Copy</button></div><button class="btn ghost sm" data-act="ws-menu">Switch business</button></div>' +
      (adv ? '<section class="plan-focus glass" data-reveal><p class="eyebrow">Focus' + (st && st.index >= 0 ? ' · ' + esc(G.STAGES[st.index].name) : '') + '</p><h2>' + esc(adv.title) + '</h2><p class="muted">' + esc(adv.why) + '</p></section>' : '<div class="note">' + IP('info') + '<span>Take the Growth Assessment to add a focus to this plan.</span><button class="btn sm line" data-act="start-own">Start</button></div>') + rmHTML +
      group('Tasks', tasks, 'No tasks yet. Add one below, or use “Add to Growth Plan” anywhere on the site.', 'plan-tasks') +
      '<form class="add-task glass" id="add-task" novalidate><label>New task<input type="text" name="taskTitle" maxlength="140" placeholder="e.g., Ask supplier about 30-day terms"></label><label>Next action<input type="text" name="taskNext" maxlength="240" placeholder="The very next step"></label><label>Due date<input type="date" name="taskDue" value="' + EG.plusDays(7) + '"></label><button class="btn gold" type="submit">' + IP('plus') + 'Add task</button></form>' +
      group('Saved scenarios', scns, 'Nothing saved yet. Use “Add to Growth Plan” in a calculator or “Save This Scenario” in the simulator.', 'plan-scn') +
      group('Saved lessons', less, 'No lessons saved yet. Open the <a href="#academy">Academy</a> and choose “Save lesson to My Plan.”', 'plan-less') +
      '<div class="note device">' + IP('lock') + '<span>' + (EG.storageOK() ? 'Saved in this browser on this device only. Clearing browsing data removes it, and it won’t appear on your other devices. Download a backup to keep a copy or move it.' : 'This browser isn’t saving your plan. Download it before you close the tab.') + '</span></div>' +
      '<div class="row"><button class="btn sm ghost" data-act="plan-backup">' + IP('download') + 'Download backup (.json)</button><button class="btn sm ghost" data-act="plan-import">Import a backup</button>' + (items.some(x => x.done) ? '<button class="btn sm ghost" data-act="plan-clear-done">Remove completed items</button>' : '') + '</div><input type="file" id="import-file" accept="application/json,.json" hidden></div>';
    FX.reveal(main); FX.animateArcs(main);
  }
  EG.page('plan', () => { editing = null; render(); return 'My Plan'; });
  EG.on('plan', () => { if (EG.current.route === 'plan') render(); });
  function planData() {
    const w = EG.W(); const p = w.profile;
    const adv = EG.hasProfile(p) ? C.advise(p) : null;
    const st = EG.hasProfile(p) ? G.stage5(p) : null;
    return { name: EG.wsLabel(S.active), adv, stage: st && st.index >= 0 ? G.STAGES[st.index] : null, items: sortItems(w.plan.items) };
  }
  function planText() {
    const d = planData(); const L = [];
    L.push('GROWTH PLAN — ' + d.name.toUpperCase(), 'Prepared ' + EG.longDate(), '');
    if (d.adv) { if (d.stage) L.push('Stage: ' + d.stage.name); L.push('Focus: ' + d.adv.title, 'Why: ' + d.adv.why, ''); }
    const tasks = d.items.filter(i => i.kind === 'task');
    L.push('TASKS'); if (!tasks.length) L.push('(none yet)');
    tasks.forEach(t => { L.push((t.done ? '[x] ' : '[ ] ') + t.title + (t.nextAction ? ' — Next: ' + t.nextAction : '') + (t.due ? ' — Due ' + EG.niceDate(t.due) : '')); EG.itemLines(t).forEach(x => L.push('    ' + x)); });
    const sc = d.items.filter(i => i.kind === 'scenario' || i.kind === 'sim');
    if (sc.length) { L.push('', 'SAVED SCENARIOS'); sc.forEach(s => { L.push((s.done ? '[x] ' : '[ ] ') + s.title); EG.itemLines(s).forEach(x => L.push('    ' + x.replace('→', '->'))); if (s.nextAction) L.push('    Next: ' + s.nextAction + (s.due ? ' — Due ' + EG.niceDate(s.due) : '')); }); }
    const ls = d.items.filter(i => i.kind === 'lesson');
    if (ls.length) { L.push('', 'LESSONS'); ls.forEach(l => L.push((l.done ? '[x] ' : '[ ] ') + l.title)); }
    const w = EG.W();
    if (EG.hasProfile(w.profile)) { const rm = H.roadmap(w.profile); L.push('', '90-DAY ROADMAP'); rm.forEach(ph => { L.push(ph.days + ': ' + ph.title); ph.items.forEach(it => L.push('  ' + (w.roadmap[it.id] === 'done' ? '[x] ' : w.roadmap[it.id] === 'doing' ? '[~] ' : '[ ] ') + it.a + ' — Target: ' + it.target)); }); }
    L.push('', 'Made with Expansion Guide. Planning help, not legal, tax or financial advice.');
    return L.join('\n') + '\n';
  }
  function planSheetHTML() {
    const d = planData();
    const rows = d.items.filter(i => i.kind === 'task').map(t => '<tr><td><span class="box">' + (t.done ? '✓' : '') + '</span>' + esc(t.title) + '</td><td>' + esc(t.nextAction || '') + '</td><td>' + esc(EG.niceDate(t.due)) + '</td></tr>').join('') || '<tr><td colspan="3">No tasks yet.</td></tr>';
    const sc = d.items.filter(i => i.kind === 'scenario' || i.kind === 'sim').map(s => '<p><b>' + esc(s.title) + '</b> — ' + EG.itemLines(s).map(esc).join('; ') + '</p>').join('');
    const ls = d.items.filter(i => i.kind === 'lesson').map(l => '<p>' + (l.done ? '✓ ' : '') + esc(l.title) + '</p>').join('');
    const w = EG.W(); let rm = '';
    if (EG.hasProfile(w.profile)) rm = '<h2>90-day roadmap</h2>' + H.roadmap(w.profile).map(ph => '<p><b>' + esc(ph.days) + ' — ' + esc(ph.title) + '</b></p><ul>' + ph.items.map(it => '<li>' + (w.roadmap[it.id] === 'done' ? '✓ ' : '') + esc(it.a) + ' <span style="color:#666">(target: ' + esc(it.target) + ')</span></li>').join('') + '</ul>').join('');
    return '<div class="ps"><h1>Growth plan — ' + esc(d.name) + '</h1><div class="meta">Prepared ' + esc(EG.longDate()) + (d.stage ? ' · Stage: ' + esc(d.stage.name) : '') + '</div>' + (d.adv ? '<h2>Focus</h2><p><b>' + esc(d.adv.title) + '</b></p><p>' + esc(d.adv.why) + '</p>' : '') + '<h2>Tasks</h2><table><thead><tr><th>Task</th><th>Next action</th><th>Due</th></tr></thead><tbody>' + rows + '</tbody></table>' + (sc ? '<h2>Saved scenarios</h2>' + sc : '') + (ls ? '<h2>Lessons</h2>' + ls : '') + rm + '<p class="foot-n">Made with Expansion Guide. Planning help, not legal, tax or financial advice.</p></div>';
  }
  function planHTMLDoc() { return '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Growth plan</title><style>body{font:11pt/1.5 Georgia,serif;color:#111;max-width:760px;margin:32px auto;padding:0 20px}h1{font-size:22pt;margin:0 0 4pt}h2{font:700 11pt/1.3 Arial,sans-serif;border-bottom:1px solid #bbb;padding-bottom:2pt;margin:14pt 0 4pt}.meta{color:#555;font:9.5pt Arial,sans-serif;margin-bottom:10pt}table{width:100%;border-collapse:collapse;font:10pt Arial,sans-serif}td,th{text-align:left;padding:4pt;border-bottom:1px solid #ddd;vertical-align:top}.box{display:inline-block;width:9pt;height:9pt;border:1px solid #333;margin-right:4pt;font-size:8pt;line-height:9pt;text-align:center}.foot-n{color:#777;font:8.5pt Arial,sans-serif;margin-top:12pt}ul{margin:2pt 0 6pt 16pt;padding:0}@page{margin:14mm}</style></head><body>' + planSheetHTML() + '</body></html>'; }
  EG.planText = planText;
  EG.act('plan-toggle', (t) => { const w = EG.W(); const it = w.plan.items.find(x => x.id === t.dataset.id); if (!it) return; it.done = t.checked; EG.save(); if (it.kind === 'lesson' && it.lesson) S.progress[it.lesson] = it.done ? 'done' : null; const li = t.closest('.item'); if (li) { li.classList.toggle('done', it.done); if (it.done && !FX.reduce()) { li.classList.add('just-done'); setTimeout(() => li.classList.remove('just-done'), 700); } } updateProgress(); });
  function updateProgress() { const w = EG.W(); const items = w.plan.items; const done = items.filter(i => i.done).length; const arc = $('.plan-prog .ring-arc'); if (arc) { const c = Number(arc.getAttribute('stroke-dasharray')); arc.style.strokeDashoffset = (c * (1 - (items.length ? done / items.length : 0))).toFixed(1); } const b = $('.plan-prog b'); if (b) b.textContent = (items.length ? Math.round(done / items.length * 100) : 0) + '%'; const m = $('.plan-head .muted'); if (m) m.textContent = (items.length - done) + ' open · ' + done + ' done'; }
  EG.act('plan-edit', (t) => { editing = t.dataset.id; render(); const ed = $('.item[data-id="' + t.dataset.id + '"] input[data-pe=title]'); if (ed) ed.focus(); });
  EG.act('plan-edit-cancel', () => { editing = null; render(); });
  EG.act('plan-edit-save', (t) => { const w = EG.W(); const it = w.plan.items.find(x => x.id === t.dataset.id); const li = t.closest('.item'); const title = $('[data-pe=title]', li).value.trim(); if (!title) { EG.toast('A task needs a title'); return; } it.title = title; it.nextAction = $('[data-pe=nextAction]', li).value.trim(); it.due = $('[data-pe=due]', li).value || null; editing = null; EG.save(); render(); EG.toast('Saved'); });
  EG.act('plan-del', (t) => { const w = EG.W(); const idx = w.plan.items.findIndex(x => x.id === t.dataset.id); if (idx >= 0) { const removed = w.plan.items.splice(idx, 1)[0]; EG.save(); render(); lastRemoved = { item: removed, idx }; EG.toastAction('Removed “' + removed.title.slice(0, 40) + '”', 'Undo', 'plan-undo'); } });
  EG.act('plan-undo', () => { const w = EG.W(); if (lastRemoved && w) { w.plan.items.splice(lastRemoved.idx, 0, lastRemoved.item); lastRemoved = null; EG.save(); if (EG.current.route === 'plan') render(); $('#toast').classList.remove('on'); } });
  EG.act('plan-clear-done', () => { const w = EG.W(); w.plan.items = w.plan.items.filter(x => !x.done); EG.save(); render(); EG.toast('Completed items removed'); });
  EG.act('plan-open-scn', (t) => { const w = EG.W(); const it = w.plan.items.find(x => x.id === t.dataset.id); if (!it || !it.scenario) return; const sc = it.scenario; const prev = w.calcs[sc.calc] ? EG.clone(w.calcs[sc.calc]) : null; w.calcs[sc.calc] = { current: EG.clone(sc.current), overrides: EG.clone(sc.proposed), active: sc.active || 'proposed', fromPlan: true, backup: prev }; EG.save(); EG.go('calc-' + sc.calc); });
  let lastPrint = 0;
  EG.act('plan-print', () => { if (Date.now() - lastPrint < 1500) return; lastPrint = Date.now(); $('#print-root').innerHTML = planSheetHTML(); setTimeout(() => window.print(), 50); });
  EG.act('plan-dl-txt', () => EG.download('growth-plan-' + EG.fileSlug(EG.wsLabel(S.active)) + '.txt', planText(), 'text/plain;charset=utf-8'));
  EG.act('plan-dl-html', () => EG.download('growth-plan-' + EG.fileSlug(EG.wsLabel(S.active)) + '.html', planHTMLDoc(), 'text/html;charset=utf-8'));
  EG.act('plan-copy', () => EG.copyText(planText(), 'plan'));
  EG.act('plan-backup', () => EG.download('expansion-guide-backup-' + EG.fileSlug(EG.wsLabel(S.active)) + '.json', JSON.stringify({ app: 'expansion-guide', v: 1, exportedAt: new Date().toISOString(), key: S.active, workspace: EG.W() }, null, 2), 'application/json'));
  EG.act('plan-import', () => { const f = $('#import-file'); if (f) f.click(); });
  EG.onSubmit('add-task', (f) => {
    const el = (nm) => f.elements.namedItem(nm);
    const title = el('taskTitle').value.trim();
    if (!title) { el('taskTitle').focus(); EG.toast('Give the task a title'); return; }
    EG.addPlanItem({ kind: 'task', title, nextAction: el('taskNext').value.trim(), due: el('taskDue').value || null, source: 'manual' }, true);
    render(); EG.toast('Task added'); const ti = $('#add-task input[name=taskTitle]'); if (ti) ti.focus();
  });
  EG.onChange((ev) => {
    const t = ev.target;
    if (t.id !== 'import-file' || !t.files || !t.files[0]) return false;
    const rd = new FileReader();
    rd.onload = () => {
      try {
        const d = JSON.parse(rd.result);
        if (!d || d.app !== 'expansion-guide' || !d.workspace || !d.workspace.profile || !d.workspace.plan) throw new Error('bad');
        const key = d.key && String(d.key).indexOf('sample:') === 0 ? d.key : 'own';
        const go2 = () => { S.ws[key] = EG.normWs(d.workspace); S.active = key; EG.save(true); EG.emit('ws'); EG.closeDialog(); EG.rerender(); EG.toast('Backup imported'); };
        if (S.ws[key] && S.ws[key].plan.items.length) EG.dialog('<h2>Replace your current plan?</h2><p class="muted">Importing replaces “' + esc(EG.wsLabel(key)) + '” in this browser with the backup from ' + esc(new Date(d.exportedAt || Date.now()).toLocaleDateString()) + '.</p><div class="row end"><button class="btn ghost" data-act="dlg-close">Cancel</button><button class="btn gold" id="imp-go">Replace</button></div>', (dl) => { $('#imp-go', dl).addEventListener('click', go2); });
        else go2();
      } catch (e) { EG.toast('That file isn’t an Expansion Guide backup'); }
      t.value = '';
    };
    rd.readAsText(t.files[0]);
    return true;
  });
})();
