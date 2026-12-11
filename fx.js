/* Expansion Guide — visual effects: metallic gold ribbons, the 3D hero, counters, rings,
   scroll reveals, parallax, gold line-art icons and custom illustrations. No libraries. */
(function () {
  'use strict';
  const FX = {};
  const mq = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  FX.reduce = () => mq.matches;

  // ---------- icons (24px gold line art; stroke uses the page's gold gradient) ----------
  const P = {
    home: '<path d="M3.5 11.5 12 4l8.5 7.5"/><path d="M6 10v9.5h12V10"/><path d="M10 19.5v-5h4v5"/>',
    gauge: '<path d="M4.2 16.5a8.5 8.5 0 1 1 15.6 0"/><path d="m12 13 3.6-4.6"/><circle cx="12" cy="13.2" r="1.3"/>',
    compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.6 8.4-2.2 5-5 2.2 2.2-5z"/>',
    sliders: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    play: '<circle cx="12" cy="12" r="8.5"/><path d="m10.2 8.6 5.2 3.4-5.2 3.4z"/>',
    map: '<path d="M4 6.5 9 4.5l6 2 5-2v13l-5 2-6-2-5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
    chat: '<path d="M4.5 5.5h15v10h-9l-4.5 3.5v-3.5h-1.5z"/><path d="M8.5 10.5h7"/>',
    people: '<circle cx="9" cy="8.5" r="3"/><path d="M3.5 19c.6-3.4 2.8-5 5.5-5s4.9 1.6 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.6 14.4c2.6-.4 4.4 1 4.9 4.1"/>',
    boxes: '<path d="M3.5 10.5h7v9h-7zM13.5 10.5h7v9h-7zM8.5 3.5h7v7h-7z"/>',
    megaphone: '<path d="M4 10v4h3l7 4V6L7 10z"/><path d="M17.5 9a4 4 0 0 1 0 6"/><path d="M7 14l1.5 5"/>',
    heart: '<path d="M12 19.5s-7.5-4.4-7.5-9.6A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.3c0 5.2-7.5 9.6-7.5 9.6z"/>',
    building: '<path d="M4 20.5V9l6-4.5v16M10 20.5V8.5l10 3v9"/><path d="M13.5 13.5h3M13.5 17h3M6.5 12h1M6.5 15.5h1M3 20.5h18"/>',
    coins: '<ellipse cx="9" cy="7" rx="5" ry="2.3"/><path d="M4 7v4c0 1.3 2.2 2.3 5 2.3s5-1 5-2.3V7"/><path d="M10 15.5c.6 1 2.4 1.8 5 1.8 2.8 0 5-1 5-2.3v-4c0-1.3-2.2-2.3-5-2.3"/><path d="M10 19.3c.6 1 2.4 1.7 5 1.7 2.8 0 5-1 5-2.3V15"/>',
    badge: '<rect x="5" y="3.5" width="14" height="17" rx="2"/><circle cx="12" cy="10" r="2.6"/><path d="M8 17c.6-2 2.1-3 4-3s3.4 1 4 3"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="1.5"/><path d="M10 3.5V7M14 3.5V7M10 17v3.5M14 17v3.5M3.5 10H7M3.5 14H7M17 10h3.5M17 14h3.5"/><path d="M10 10h4v4h-4z"/>',
    shop: '<path d="M4 9.5 5.5 4.5h13L20 9.5"/><path d="M4 9.5c0 1.4 1.1 2.5 2.7 2.5s2.6-1.1 2.6-2.5c0 1.4 1.1 2.5 2.7 2.5s2.6-1.1 2.6-2.5c0 1.4 1.2 2.5 2.7 2.5s2.7-1.1 2.7-2.5"/><path d="M5.5 12v8h13v-8M10 20v-4.5h4V20"/>',
    cup: '<path d="M5 8.5h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 0 1 0 5H16"/><path d="M8.5 3.5c-.8 1 .8 1.8 0 3M12 3.5c-.8 1 .8 1.8 0 3"/>',
    scissors: '<circle cx="6.5" cy="17" r="2.6"/><circle cx="6.5" cy="7" r="2.6"/><path d="m8.6 8.5 11 9M8.6 15.5l11-9"/>',
    wrench: '<path d="M14.5 4.5a4.5 4.5 0 0 0-4.3 5.8l-6 6a1.8 1.8 0 0 0 2.5 2.5l6-6a4.5 4.5 0 0 0 5.8-4.3l-2.6 1.6-2.4-.6-.6-2.4z"/>',
    spark: '<path d="M12 3.5 13.8 10l6.7 2-6.7 2L12 20.5 10.2 14l-6.7-2 6.7-2z"/>',
    clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    trend: '<path d="M3.5 16.5 9 11l3.5 3.5 8-8"/><path d="M15 6.5h5.5V12"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
    ext: '<path d="M14 5h5v5M19 5l-8 8M18 14v5H5V6h5"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.4"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 19.5h14"/>',
    copy: '<rect x="8" y="8" width="11.5" height="11.5" rx="2"/><path d="M15.5 8V5.5a1.5 1.5 0 0 0-1.5-1.5H5.5A1.5 1.5 0 0 0 4 5.5V14a1.5 1.5 0 0 0 1.5 1.5H8"/>',
    print: '<path d="M7 9V4h10v5M7 17H4.5v-7h15v7H17"/><path d="M7 14h10v6H7z"/>',
    flag: '<path d="M5.5 20.5V4M5.5 4.5h11l-2 4 2 4h-11"/>',
    target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1"/>',
    calendar: '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
    chart: '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>',
    bolt: '<path d="M13 3.5 5.5 13.5H12l-1 7 7.5-10H12z"/>',
    book: '<path d="M4 5.5C6.5 4 9.5 4 12 5.5v14C9.5 18 6.5 18 4 19.5zM20 5.5C17.5 4 14.5 4 12 5.5v14c2.5-1.5 5.5-1.5 8 0z"/>',
    star: '<path d="m12 4 2.4 5 5.4.6-4 3.7 1.1 5.3L12 16l-4.9 2.6 1.1-5.3-4-3.7 5.4-.6z"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    lock: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    pause: '<path d="M9 6.5v11M15 6.5v11"/>',
    tri: '<path d="M8.5 5.8v12.4L18.8 12z"/>',
    chev: '<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>',
    edit: '<path d="M4.5 19.5h4l10.2-10.2a2.1 2.1 0 0 0-4-4L4.5 15.5z"/><path d="m13.5 6.5 4 4"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>'
  };
  FX.icon = (name, cls) => '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="url(#gStroke)" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.spark) + '</svg>';
  FX.iconPlain = (name, cls) => '<svg class="ic' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[name] || P.spark) + '</svg>';

  // ---------- illustrations (custom gold line art) ----------
  const glow = '<radialGradient id="sg" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#D4AF37" stop-opacity=".22"/><stop offset="1" stop-color="#D4AF37" stop-opacity="0"/></radialGradient>';
  const base = (inner) => '<svg viewBox="0 0 400 260" class="scene" aria-hidden="true" preserveAspectRatio="xMidYMid meet"><defs>' + glow + '</defs><rect width="400" height="260" fill="url(#sg)"/><g fill="none" stroke="url(#gStrokeL)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' + inner + '</g><path d="M30 228 H370" stroke="url(#gStrokeL)" stroke-opacity=".45" stroke-width="1.4"/></svg>';
  const person = (x, y, s, fill) => '<circle cx="' + x + '" cy="' + (y - 34 * s) + '" r="' + 15 * s + '"' + (fill ? ' fill="url(#gMetal)" stroke="none"' : '') + '/><path d="M' + (x - 30 * s) + ' ' + (y + 22 * s) + 'c' + 4 * s + ' ' + (-28 * s) + ' ' + 16 * s + ' ' + (-40 * s) + ' ' + 30 * s + ' ' + (-40 * s) + 's' + 26 * s + ' ' + 12 * s + ' ' + 30 * s + ' ' + 40 * s + '"' + (fill ? ' fill="url(#gMetal)" stroke="none"' : '') + '/>';
  const SCENES = {
    hiring: base(person(140, 170, 1, false) + person(200, 160, 1.25, true) + person(262, 170, 1, false) + '<path d="M120 118 Q200 70 282 118" stroke-dasharray="4 7" stroke-opacity=".7"/><circle cx="292" cy="86" r="16"/><path d="M292 78v16M284 86h16"/>'),
    inventory: base('<path d="M70 228V70h160v158M70 120h160M70 172h160"/><rect x="86" y="84" width="40" height="36" fill="url(#gMetal)" stroke="none"/><rect x="134" y="94" width="30" height="26"/><rect x="172" y="88" width="44" height="32"/><rect x="88" y="136" width="54" height="36"/><rect x="150" y="142" width="34" height="30" fill="url(#gMetal)" stroke="none"/><rect x="92" y="186" width="30" height="42"/><rect x="132" y="190" width="58" height="38"/><path d="M262 200 300 160 326 176 360 120"/><path d="M342 120h18v18"/>'),
    marketing: base('<path d="M110 140v40h26l70 38V82l-70 38z" fill="url(#gMetal)" stroke="none"/><path d="M110 140v40h26l70 38V82l-70 38z"/><path d="M230 112a40 40 0 0 1 0 56M250 96a62 62 0 0 1 0 88M270 80a84 84 0 0 1 0 120" stroke-opacity=".8"/><path d="M136 180l12 44"/><path d="M300 228v-30M322 228v-52M344 228v-76"/>'),
    customers: base('<path d="M90 228V120h200v108"/><path d="M80 120l16-46h188l16 46"/><path d="M80 120c0 12 10 20 22 20s22-8 22-20c0 12 10 20 22 20s22-8 22-20c0 12 10 20 22 20s22-8 22-20c0 12 10 20 22 20s22-8 22-20" fill="url(#gMetal)" stroke="none" opacity=".9"/><rect x="120" y="160" width="50" height="40"/><path d="M200 228v-62h40v62"/><path d="M318 108s-26-15-26-33a14 14 0 0 1 26-7 14 14 0 0 1 26 7c0 18-26 33-26 33z" fill="url(#gMetal)" stroke="none"/>'),
    space: base('<path d="M60 228V140l50-30v118"/><path d="M110 228V128l40 12v88"/><path d="M220 228V70l120 34v124" fill="url(#gMetal)" fill-opacity=".18"/><path d="M240 110h80M240 140h80M240 170h80M240 200h80M270 92v136M300 100v128" stroke-opacity=".55" stroke-width="1.4"/><path d="M158 120 Q185 92 212 112" stroke-dasharray="5 6"/><path d="M204 102l10 10-12 6"/>'),
    finance: base('<ellipse cx="130" cy="200" rx="50" ry="14" fill="url(#gMetal)" stroke="none"/><path d="M80 200v-16c0 8 22 14 50 14s50-6 50-14v16"/><ellipse cx="130" cy="184" rx="50" ry="14"/><path d="M80 184v-16c0 8 22 14 50 14s50-6 50-14v16"/><ellipse cx="130" cy="168" rx="50" ry="14" fill="url(#gMetal)" stroke="none"/><path d="M220 210 262 170 292 186 352 112"/><circle cx="352" cy="112" r="7" fill="url(#gMetal)" stroke="none"/><path d="M220 228V96" stroke-opacity=".45" stroke-width="1.4"/>'),
    hr: base('<circle cx="200" cy="130" r="22" fill="url(#gMetal)" stroke="none"/><circle cx="200" cy="62" r="14"/><circle cx="266" cy="104" r="14"/><circle cx="246" cy="190" r="14"/><circle cx="154" cy="190" r="14"/><circle cx="134" cy="104" r="14"/><path d="M200 76v32M253 108l-32 12M238 178l-24-30M162 178l24-30M147 108l32 12" stroke-opacity=".8"/><path d="M200 62 266 104 246 190 154 190 134 104z" stroke-dasharray="3 7" stroke-opacity=".5"/>'),
    tech: base('<circle cx="150" cy="140" r="44"/><circle cx="150" cy="140" r="16" fill="url(#gMetal)" stroke="none"/><path d="M150 84v-14M150 210v-14M94 140H80M220 140h-14M110 100l-10-10M200 190l-10-10M110 180l-10 10M200 90l-10 10"/><rect x="246" y="96" width="70" height="70" rx="8" fill="url(#gMetal)" fill-opacity=".2"/><rect x="266" y="116" width="30" height="30" rx="3"/><path d="M262 96V78M300 96V78M262 166v18M300 166v18M246 116h-18M246 146h-18M316 116h18M316 146h18"/><path d="M194 140h34" stroke-dasharray="4 5"/>')
  };
  FX.scene = (id) => SCENES[id] || SCENES.finance;

  // Lesson cover art: abstract gold composition per topic (not a video frame).
  const COVER_ICON = { hiring: 'people', inventory: 'boxes', space: 'building', customers: 'heart', marketing: 'megaphone', finance: 'coins', operations: 'chip' };
  FX.cover = (topic, seed) => {
    const s = (seed || 1) * 37 % 100;
    const ic = COVER_ICON[topic] || 'spark';
    return '<svg class="cover-art" viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="cv' + s + '" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1b1710"/><stop offset=".55" stop-color="#0b0b0b"/><stop offset="1" stop-color="#16120a"/></linearGradient></defs><rect width="320" height="180" fill="url(#cv' + s + ')"/>' +
      '<path d="M-20 ' + (120 + s % 30) + ' C 80 ' + (60 + s % 40) + ', 170 ' + (170 - s % 30) + ', 340 ' + (70 + s % 30) + '" fill="none" stroke="url(#gArc)" stroke-width="18" stroke-opacity=".28"/><path d="M-20 ' + (128 + s % 30) + ' C 80 ' + (68 + s % 40) + ', 170 ' + (178 - s % 30) + ', 340 ' + (78 + s % 30) + '" fill="none" stroke="#F5D98B" stroke-width="1.2" stroke-opacity=".55"/>' +
      '<g transform="translate(232 26) scale(2.6)" fill="none" stroke="url(#gStroke)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round">' + (P[ic] || P.spark) + '</g></svg>';
  };

  // ---------- metallic ribbons ----------
  const RIBBON_SETS = {
    hero: [{ y: 770, amp: 70, w: 120, k: 0.0021, tw: 0.0042, tilt: -0.27, sp: 0.00022, ph: 0 }, { y: 830, amp: 55, w: 60, k: 0.0026, tw: 0.0055, tilt: -0.2, sp: 0.0003, ph: 2.1 }, { y: 700, amp: 50, w: 28, k: 0.003, tw: 0.007, tilt: -0.31, sp: 0.00026, ph: 4.2, o: 0.6 }],
    band: [{ y: 300, amp: 70, w: 70, k: 0.0024, tw: 0.005, tilt: -0.05, sp: 0.00024, ph: 1 }, { y: 340, amp: 50, w: 26, k: 0.003, tw: 0.007, tilt: -0.08, sp: 0.0003, ph: 3, o: 0.6 }],
    soft: [{ y: 120, amp: 40, w: 46, k: 0.0022, tw: 0.005, tilt: 0.02, sp: 0.0002, ph: 0.5, o: 0.55 }]
  };
  let rid = 0;
  const live = [];
  FX.ribbons = (host, set, opts) => {
    if (!host) return null;
    const cfg = RIBBON_SETS[set] || RIBBON_SETS.band;
    const W = 1600, H = (opts && opts.h) || (set === 'hero' ? 900 : set === 'soft' ? 240 : 600);
    const id = 'rb' + (++rid);
    let defs = '', paths = '';
    cfg.forEach((r, i) => {
      const per = Math.PI / r.tw;
      defs += '<linearGradient id="' + id + 'g' + i + '" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="' + per.toFixed(1) + '" y2="0" spreadMethod="repeat"><stop offset="0" stop-color="#F5D98B"/><stop offset=".18" stop-color="#D4AF37"/><stop offset=".42" stop-color="#6b4f17"/><stop offset=".5" stop-color="#3a2a0b"/><stop offset=".58" stop-color="#6b4f17"/><stop offset=".82" stop-color="#D4AF37"/><stop offset="1" stop-color="#F5D98B"/></linearGradient>';
      paths += '<g opacity="' + (r.o || 1) + '"><path class="rb-body" fill="url(#' + id + 'g' + i + ')"/><path class="rb-edge" fill="none" stroke="#F8E7B0" stroke-opacity=".55" stroke-width="1.1"/><path class="rb-light" fill="none" stroke="#FFF6D6" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="90 2600" stroke-opacity=".9"/></g>';
    });
    host.insertAdjacentHTML('beforeend', '<svg class="ribbons ribbons-' + set + '" viewBox="0 0 ' + W + ' ' + H + '" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs>' + defs + '<filter id="' + id + 'f" x="-5%" y="-20%" width="110%" height="140%"><feGaussianBlur stdDeviation="0.6"/></filter></defs>' + paths + '</svg>');
    const svg = host.lastElementChild;
    const groups = Array.from(svg.querySelectorAll('g[opacity]'));
    const grads = cfg.map((r, i) => svg.querySelector('#' + id + 'g' + i));
    const scale = H / 900;
    const state = { svg, t0: performance.now(), visible: true, scroll: 0, last: 0 };
    function frame(now) {
      const t = FX.reduce() ? 0 : now - state.t0;
      cfg.forEach((r, i) => {
        const top = [], bot = [], mid = [];
        const yb = r.y * scale + (state.scroll || 0) * (i + 1) * 0.06;
        for (let x = -120; x <= W + 120; x += 16) {
          const y = yb + r.amp * scale * Math.sin(x * r.k + t * r.sp + r.ph) + r.tilt * (x - W / 2) * scale;
          const h = (r.w * scale / 2) * Math.cos(x * r.tw + t * r.sp * 1.6 + r.ph);
          top.push(x + ',' + (y - h).toFixed(1)); bot.push(x + ',' + (y + h).toFixed(1)); mid.push(x + ',' + y.toFixed(1));
        }
        const g = groups[i];
        g.children[0].setAttribute('d', 'M' + top.join(' L') + ' L' + bot.reverse().join(' L') + 'Z');
        g.children[1].setAttribute('d', 'M' + top.join(' L'));
        g.children[2].setAttribute('d', 'M' + mid.join(' L'));
        if (!FX.reduce()) g.children[2].setAttribute('stroke-dashoffset', String(-((t * 0.18 + i * 700) % 2690)));
        else g.children[2].setAttribute('stroke-opacity', '0');
        grads[i].setAttribute('gradientTransform', 'translate(' + (-(t * r.sp * 1.6 + r.ph) / r.tw).toFixed(1) + ',0)');
      });
    }
    state.frame = frame;
    frame(performance.now());
    live.push(state);
    if ('IntersectionObserver' in window) { const io = new IntersectionObserver(es => es.forEach(e => { state.visible = e.isIntersecting; }), { rootMargin: '100px' }); io.observe(svg); state.io = io; }
    loop();
    return state;
  };
  let raf = 0;
  function loop() {
    if (raf) return;
    const tick = (now) => {
      raf = 0;
      for (let i = live.length - 1; i >= 0; i--) { const s = live[i]; if (!s.svg.isConnected) { if (s.io) s.io.disconnect(); live.splice(i, 1); continue; } if (s.visible && !document.hidden && now - s.last > 33) { s.last = now; s.frame(now); } }
      if (live.length && !FX.reduce()) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  }
  FX.scrollRibbons = (y) => { live.forEach(s => { s.scroll = FX.reduce() ? 0 : y; }); };

  // ---------- 3D hero: ascending gold bars, growth curve, reflection ----------
  FX.hero3d = (host) => {
    if (!host) return;
    const heights = [0.3, 0.45, 0.58, 0.76, 1];
    const bars = (cls) => '<div class="h3-scene ' + cls + '">' + '<div class="h3-floor"></div>' + heights.map((h, i) => '<div class="h3-bar" style="--i:' + i + ';--t:' + h + '"><i class="fc f-front"></i><i class="fc f-side"></i><i class="fc f-top"></i></div>').join('') + '</div>';
    host.innerHTML = '<div class="h3-stage">' + bars('main') + '</div><div class="h3-stage h3-reflect" aria-hidden="true">' + bars('mirror') + '</div>' +
      '<svg class="h3-curve" viewBox="0 0 600 420" aria-hidden="true"><defs><linearGradient id="h3c" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#997326"/><stop offset=".6" stop-color="#D4AF37"/><stop offset="1" stop-color="#F5D98B"/></linearGradient></defs><path id="h3path" class="h3-line" d="M40 330 C 150 320, 210 260, 290 220 S 430 120, 560 60" fill="none" stroke="url(#h3c)" stroke-width="3" stroke-linecap="round"/><circle class="h3-dot" r="7" fill="#F5D98B"/><circle class="h3-halo" r="16" fill="none" stroke="#F5D98B" stroke-opacity=".5"/></svg>';
    const scenes = host.querySelectorAll('.h3-scene');
    const path = host.querySelector('#h3path');
    const dot = host.querySelector('.h3-dot'), halo = host.querySelector('.h3-halo');
    const len = path.getTotalLength();
    path.style.strokeDasharray = len; path.style.strokeDashoffset = FX.reduce() ? 0 : len;
    let grow = FX.reduce() ? 1 : 0, rx = -16, ry = -32, tx = -16, ty = -32, start = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    function apply() {
      scenes.forEach(s => { s.style.setProperty('--grow', grow.toFixed(3)); s.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)'; });
      const p = path.getPointAtLength(len * Math.min(1, grow));
      dot.setAttribute('cx', p.x); dot.setAttribute('cy', p.y); halo.setAttribute('cx', p.x); halo.setAttribute('cy', p.y);
    }
    function step(now) {
      const k = Math.min(1, (now - start) / 1600);
      if (!FX.reduce()) { grow = ease(k); path.style.strokeDashoffset = (len * (1 - grow)).toFixed(1); }
      rx += (tx - rx) * 0.08; ry += (ty - ry) * 0.08;
      apply();
      if (host.isConnected && (k < 1 || Math.abs(tx - rx) > 0.05 || Math.abs(ty - ry) > 0.05)) requestAnimationFrame(step); else running = false;
    }
    let running = true;
    requestAnimationFrame(step);
    const zone = host.closest('section') || host;
    zone.addEventListener('pointermove', (e) => {
      if (FX.reduce()) return;
      const r = zone.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5, dy = (e.clientY - r.top) / r.height - 0.5;
      tx = -16 - dy * 8; ty = -32 + dx * 14;
      if (!running) { running = true; requestAnimationFrame(step); }
    });
    zone.addEventListener('pointerleave', () => { tx = -16; ty = -32; if (!running) { running = true; requestAnimationFrame(step); } });
    apply();
  };

  // ---------- counters, rings, reveal, parallax ----------
  FX.count = (el, to, fmt, dur, fromOverride) => {
    if (!el) return;
    const from = fromOverride !== undefined ? Number(fromOverride) : Number(el.dataset.v || 0);
    el.dataset.v = to;
    if (el._cu) { cancelAnimationFrame(el._cu); el._cu = 0; }
    if (FX.reduce() || !Number.isFinite(from) || !Number.isFinite(to) || from === to) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), d = dur || 650;
    const tick = (now) => { const k = Math.min(1, (now - t0) / d); const e = 1 - Math.pow(1 - k, 3); el.textContent = fmt(from + (to - from) * e); el._cu = k < 1 ? requestAnimationFrame(tick) : 0; };
    el._cu = requestAnimationFrame(tick);
  };
  FX.ring = (frac, size, stroke, cls) => {
    const r = (size - stroke) / 2, c = 2 * Math.PI * r, f = Math.max(0, Math.min(1, frac || 0));
    return '<svg class="ring ' + (cls || '') + '" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true"><circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="' + stroke + '"/><circle class="ring-arc" cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" fill="none" stroke="url(#gArc)" stroke-width="' + stroke + '" stroke-linecap="round" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + c.toFixed(1) + '" data-to="' + (c * (1 - f)).toFixed(1) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/></svg>';
  };
  FX.gauge = (frac, size) => {
    const r = size / 2 - 14, cx = size / 2, cy = size / 2;
    const a0 = Math.PI * 0.8, a1 = Math.PI * 2.2;
    const pt = (a) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
    const arc = (from, to) => { const [x0, y0] = pt(from), [x1, y1] = pt(to); return 'M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + (to - from > Math.PI ? 1 : 0) + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1); };
    const full = arc(a0, a1);
    const len = r * (a1 - a0);
    const f = Math.max(0, Math.min(1, frac || 0));
    const ticks = Array.from({ length: 11 }, (_, i) => { const a = a0 + (a1 - a0) * i / 10; const [x0, y0] = [cx + (r + 9) * Math.cos(a), cy + (r + 9) * Math.sin(a)]; const [x1, y1] = [cx + (r + 4) * Math.cos(a), cy + (r + 4) * Math.sin(a)]; return '<line x1="' + x0.toFixed(1) + '" y1="' + y0.toFixed(1) + '" x2="' + x1.toFixed(1) + '" y2="' + y1.toFixed(1) + '" stroke="rgba(245,217,139,.35)" stroke-width="1"/>'; }).join('');
    return '<svg class="gauge" viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true">' + ticks + '<path d="' + full + '" fill="none" stroke="rgba(255,255,255,.07)" stroke-width="12" stroke-linecap="round"/><path class="ring-arc" d="' + full + '" fill="none" stroke="url(#gArc)" stroke-width="12" stroke-linecap="round" stroke-dasharray="' + len.toFixed(1) + '" stroke-dashoffset="' + len.toFixed(1) + '" data-to="' + (len * (1 - f)).toFixed(1) + '"/></svg>';
  };
  FX.animateArcs = (root) => {
    (root || document).querySelectorAll('.ring-arc[data-to]').forEach(a => {
      if (a.closest('[data-reveal]:not(.in)')) return;
      const to = a.getAttribute('data-to');
      if (FX.reduce()) { a.style.strokeDashoffset = to; return; }
      requestAnimationFrame(() => requestAnimationFrame(() => { a.style.strokeDashoffset = to; }));
    });
  };
  let io = null;
  FX.reveal = (root) => {
    const els = (root || document).querySelectorAll('[data-reveal]:not(.in)');
    if (FX.reduce() || !('IntersectionObserver' in window)) { els.forEach(e => e.classList.add('in')); FX.animateArcs(root); if (FX.onReveal) FX.onReveal(root || document); return; }
    if (!io) io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); FX.animateArcs(e.target); if (FX.onReveal) FX.onReveal(e.target); io.unobserve(e.target); } }), { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    els.forEach(e => io.observe(e));
  };
  let ticking = false;
  FX.onScroll = () => {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const y = window.scrollY;
      FX.scrollRibbons(y);
      if (FX.reduce()) return;
      document.querySelectorAll('[data-parallax]').forEach(el => { const f = Number(el.dataset.parallax) || 0.1; el.style.transform = 'translate3d(0,' + (y * f).toFixed(1) + 'px,0)'; });
    });
  };
  window.addEventListener('scroll', FX.onScroll, { passive: true });
  if (mq.addEventListener) mq.addEventListener('change', () => { live.forEach(s => s.frame(performance.now())); loop(); });

  // Golden curve divider between sections, with light traveling along it.
  FX.curve = (flip) => '<div class="curve' + (flip ? ' flip' : '') + '" aria-hidden="true"><svg viewBox="0 0 1600 120" preserveAspectRatio="none"><path d="M0 80 C 300 10, 520 120, 820 64 S 1350 20, 1600 60" fill="none" stroke="url(#gStrokeH)" stroke-width="1.6"/><path class="curve-light" d="M0 80 C 300 10, 520 120, 820 64 S 1350 20, 1600 60" fill="none" stroke="#FFF3CC" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="70 1700"/></svg></div>';

  window.EGFX = FX;
})();
