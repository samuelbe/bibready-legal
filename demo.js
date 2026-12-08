// Interaktive Demos auf der Startseite (DE und EN), umgesetzt 06.12.2026.
// Erfundenes Beispielrennen, bewusst vereinfachte Rechnung (Zeit je Abschnitt nach km + Hm/100).
(function () {
  const EN = document.documentElement.lang === 'en';
  const T = EN ? {
    of: n => 'of ' + n, missing: 'Still missing: ', more: n => ' and ' + n + ' more', ready: 'All packed. Ready to race!',
    vps: ['Alpine hut', 'Valley village', 'Top station', 'Lake hut', 'Finish'], suffix: '', race: 'Race time ', after: 'after ',
    gels: n => n + '× gel', bottles: n => n + '× drink mix', carbs: g => g + ' g carbs in total',
    sofar: (g, b) => g + '× gel' + (b ? ', ' + b + '× drink mix' : ''),
    items: ['Emergency blanket', 'Phone', 'Water bottles', 'Rain jacket with hood', 'Headlamp', 'Whistle', 'Warm hat', 'Gloves', 'Long running tights'],
    vp: n => 'AS ' + n, tipKm: 'km'
  } : {
    of: n => 'von ' + n, missing: 'Es fehlen noch: ', more: n => ' und ' + n + ' weitere', ready: 'Alles dabei. Bereit für den Start!',
    vps: ['Almhütte', 'Talort', 'Bergstation', 'Seealm', 'Ziel'], suffix: ' Uhr', race: 'Rennzeit ', after: 'nach ',
    gels: n => n + '× Gel', bottles: n => n + '× Drinkmix', carbs: g => g + ' g Kohlenhydrate gesamt',
    sofar: (g, b) => g + '× Gel' + (b ? ', ' + b + '× Drinkmix' : ''),
    items: ['Rettungsdecke', 'Handy', 'Trinkflaschen', 'Regenjacke mit Kapuze', 'Stirnlampe', 'Pfeife', 'Mütze', 'Handschuhe', 'Lange Laufhose'],
    vp: n => 'VP ' + n, tipKm: 'km'
  };

  // ---------- Pflichtausrüstung ----------
  const pa = document.getElementById('pa');
  if (pa) {
    // Index in T.items: 0 Rettungsdecke, 1 Handy, 2 Trinkflaschen, 3 Regenjacke, 4 Stirnlampe, 5 Pfeife, 6 Mütze, 7 Handschuhe, 8 Lange Laufhose
    const D = { '30 km': [0, 1, 3], '60 km': [0, 1, 2, 3, 4, 7], '110 km': [0, 1, 2, 3, 4, 5, 6, 7, 8] };
    const keys = Object.keys(D); let cur = keys[0]; const checked = {}; keys.forEach(k => checked[k] = new Set());
    const seg = pa.querySelector('.pa-seg'), list = pa.querySelector('.pa-list');
    const arc = pa.querySelector('.fg'), num = pa.querySelector('.n'), msg = pa.querySelector('.pa-msg');
    const C = 2 * Math.PI * 34;
    arc.style.strokeDasharray = C;
    keys.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = k;
      b.onclick = () => { cur = k; render(); }; seg.appendChild(b); });
    function render() {
      [...seg.children].forEach(b => b.classList.toggle('on', b.textContent === cur));
      const idx = D[cur], items = idx.map(j => T.items[j]), have = checked[cur];
      list.innerHTML = '';
      items.forEach((n, i) => {
        const el = document.createElement('div'); el.className = 'pa-item' + (have.has(i) ? ' on' : '');
        el.setAttribute('role', 'checkbox'); el.setAttribute('aria-checked', have.has(i)); el.tabIndex = 0;
        el.innerHTML = '<span class="pa-box">✓</span><span class="nm">' + n + '</span>';
        const toggle = () => { have.has(i) ? have.delete(i) : have.add(i); render(); };
        el.onclick = toggle; el.onkeydown = e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); toggle(); } };
        list.appendChild(el);
      });
      const done = items.filter((_, i) => have.has(i)).length, miss = items.filter((_, i) => !have.has(i));
      num.textContent = done + '/' + items.length;
      arc.style.strokeDashoffset = C * (1 - done / items.length);
      msg.innerHTML = miss.length === 0 ? '<span class="ok">' + T.ready + '</span>'
        : T.missing + '<b>' + miss.slice(0, 2).join(', ') + (miss.length > 2 ? T.more(miss.length - 2) : '') + '</b>';
    }
    render();
  }

  // ---------- Rennplan ----------
  const rp = document.getElementById('rp');
  if (!rp) return;
  const ctrl = [[0,700],[4,1050],[8,1600],[11,1450],[14,1900],[17,1300],[21,900],[25,1250],[29,1800],[32,2150],[35,1700],[39,1200],[43,1550],[47,1100],[51,1350],[55,900],[58,700]];
  const VPKM = [11, 21, 35, 47, 58];
  const P = [];
  for (let i = 0; i <= 580; i++) {
    const km = i / 10; let j = 0; while (j < ctrl.length - 2 && ctrl[j + 1][0] < km) j++;
    const [k0, e0] = ctrl[j], [k1, e1] = ctrl[j + 1], s = (1 - Math.cos(Math.PI * (km - k0) / (k1 - k0))) / 2;
    P.push({ km, e: e0 + (e1 - e0) * s + Math.sin(km * 2.3) * 18 + Math.sin(km * 5.1) * 9 });
  }
  let eff = 0; P.forEach((p, i) => { if (i) eff += 0.1 + Math.max(0, p.e - P[i - 1].e) / 100; p.eff = eff; });
  const EFF = eff;
  const W = 760, H = 290, pl = 6, pr = 6, pt = 26, base = 214, rug1 = 228, rug2 = 246, lab = 278, minE = 500, maxE = 2300;
  const X = km => pl + km / 58 * (W - pl - pr), Y = e => pt + 12 + (1 - (e - minE) / (maxE - minE)) * (base - pt - 12);
  const svg = rp.querySelector('svg'), tip = rp.querySelector('.rp-tip'), prof = rp.querySelector('.rp-prof');
  const inT = rp.querySelector('#rpT'), inC = rp.querySelector('#rpC');
  const at = km => P[Math.max(0, Math.min(580, Math.round(km * 10)))];
  const minAt = (km, t) => at(km).eff / EFF * t;
  const kmAt = (m, t) => { const e = m / t * EFF; let i = 0; while (i < 580 && P[i].eff < e) i++; return P[i].km; };
  const hm = m => Math.floor(m / 60) + ':' + String(Math.round(m % 60)).padStart(2, '0');
  const clock = m => { const t = (360 + Math.round(m)) % 1440; return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0') + T.suffix; };
  let plan = null;

  function draw() {
    const t = +inT.value, c = +inC.value;
    rp.querySelector('#rpTv').textContent = hm(t) + ' h';
    rp.querySelector('#rpCv').textContent = c + ' g/h';
    // Annahme: die Hälfte der Kohlenhydrate aus Gels (40 g), die andere aus Drinkmix (Flasche 60 g)
    const gelEvery = 40 / (c / 2) * 60, bottleEvery = 60 / (c / 2) * 60;
    const gels = [], bottles = [];
    for (let m = gelEvery * 0.75; m < t - 10; m += gelEvery) gels.push(m);
    for (let m = 0; m < t - 20; m += bottleEvery) bottles.push(m);
    plan = { t, gels, bottles };
    rp.querySelector('#rpS').textContent = T.gels(gels.length) + ', ' + T.bottles(bottles.length);
    rp.querySelector('#rpS2').textContent = T.carbs(Math.round(c * t / 60));

    let s = '<defs><linearGradient id="rpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F2552C" stop-opacity=".32"/><stop offset="1" stop-color="#F2552C" stop-opacity=".03"/></linearGradient></defs>';
    [1000, 1500, 2000].forEach(e => { s += '<line class="grid" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + Y(e) + '" y2="' + Y(e) + '"/><text class="axis" x="' + (W - pr) + '" y="' + (Y(e) - 4) + '" text-anchor="end">' + e + ' m</text>'; });
    const line = P.map((p, i) => (i ? 'L' : 'M') + X(p.km).toFixed(1) + ',' + Y(p.e).toFixed(1)).join('');
    s += '<path d="' + line + 'L' + X(58) + ',' + base + 'L' + X(0) + ',' + base + 'Z" fill="url(#rpG)"/><path class="line" d="' + line + '"/>';
    VPKM.forEach((k, i) => { s += '<line class="vpl" data-i="' + i + '" x1="' + X(k) + '" x2="' + X(k) + '" y1="' + (pt - 6) + '" y2="' + base + '"/><circle class="vpd" data-i="' + i + '" cx="' + X(k) + '" cy="' + (pt - 10) + '" r="7"/>'; });
    // Strichleiste unter dem Profil wie in der App: eine Zeile Gels, eine Zeile Drinkmix
    [[rug1, gels, 'gel'], [rug2, bottles, 'drink']].forEach(([y, arr, cls]) => {
      s += '<line class="rug" x1="' + pl + '" x2="' + (W - pr) + '" y1="' + y + '" y2="' + y + '"/>';
      arr.forEach(m => { const x = X(Math.min(57.8, Math.max(0.2, kmAt(m, t)))); s += '<line class="' + cls + '" x1="' + x + '" x2="' + x + '" y1="' + (y - 6) + '" y2="' + (y + 6) + '"/>'; });
    });
    for (let k = 0; k <= 58; k += 10) s += '<text class="axis" x="' + X(k) + '" y="' + lab + '" text-anchor="middle">' + k + ' km</text>';
    s += '<line class="cur" id="rpCur" x1="0" x2="0" y1="' + pt + '" y2="' + base + '" opacity="0"/>';
    svg.innerHTML = s;

    const box = rp.querySelector('.rp-vps'); box.innerHTML = ''; let last = -1;
    VPKM.forEach((k, i) => {
      const m = minAt(k, t), g = gels.filter(x => x > last && x <= m).length, b = bottles.filter(x => x > last && x <= m).length;
      box.innerHTML += '<div class="rp-vp" role="button" tabindex="0" data-i="' + i + '"><span class="vpn">' + (i < VPKM.length - 1 ? T.vp(i + 1) : T.vps[i]) + '<span class="km">km ' + k + '</span></span><b>' + (i < VPKM.length - 1 ? T.vps[i] : '&nbsp;') + '</b><div class="clk">' + clock(m) + '</div>' + T.after + hm(m) + ' h<br>' + T.sofar(g, b) + '</div>';
      last = m;
    });
    mark();
  }

  // Ausgewählte VP: Punkt und Linie im Profil hervorheben, Karte markieren, Hinweis an der VP
  let sel = null;
  const vpLabel = i => i < VPKM.length - 1 ? T.vp(i + 1) + ' ' + T.vps[i] : T.vps[i];
  function mark() {
    svg.querySelectorAll('.vpd, .vpl').forEach(e => { const on = +e.dataset.i === sel; e.classList.toggle('on', on); if (e.tagName === 'circle') e.setAttribute('r', on ? 10 : 7); });
    rp.querySelectorAll('.rp-vp').forEach(e => { const on = +e.dataset.i === sel; e.classList.toggle('on', on); e.setAttribute('aria-pressed', on); });
    if (sel === null) hide(); else showAt(VPKM[sel], vpLabel(sel));
  }
  function showAt(km, label) {
    const p = at(km), t = plan.t, cur = svg.querySelector('#rpCur');
    cur.setAttribute('x1', X(p.km)); cur.setAttribute('x2', X(p.km)); cur.setAttribute('opacity', label ? 0 : 1);
    const sc = prof.getBoundingClientRect().width / W;
    tip.style.left = X(p.km) * sc + 'px'; tip.style.top = Y(p.e) * sc + 'px'; tip.style.opacity = 1;
    const m = minAt(p.km, t);
    tip.innerHTML = (label ? '<b>' + label + '</b><br>' : '') + T.tipKm + ' ' + p.km.toFixed(1).replace('.', EN ? '.' : ',') + ', ' + Math.round(p.e) + ' m<br>' + T.race + hm(m) + ' h, ' + clock(m);
  }
  function hide() { tip.style.opacity = 0; const c = svg.querySelector('#rpCur'); if (c) c.setAttribute('opacity', 0); }

  inT.oninput = draw; inC.oninput = draw; draw();
  svg.addEventListener('pointermove', ev => { const r = svg.getBoundingClientRect(); showAt(((ev.clientX - r.left) / r.width * W - pl) / (W - pl - pr) * 58); });
  svg.addEventListener('pointerleave', mark);
  window.addEventListener('resize', mark);
  rp.querySelector('.rp-vps').addEventListener('click', e => { const c = e.target.closest('.rp-vp'); if (!c) return; const i = +c.dataset.i; sel = sel === i ? null : i; mark(); });
  rp.querySelector('.rp-vps').addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.rp-vp')) { e.preventDefault(); e.target.click(); } });

  // Info-Hinweis per Antippen öffnen und schließen
  document.querySelectorAll('.info button').forEach(b => b.addEventListener('click', e => {
    e.stopPropagation(); const i = b.parentElement; i.classList.toggle('open'); b.setAttribute('aria-expanded', i.classList.contains('open'));
  }));
  document.addEventListener('click', () => document.querySelectorAll('.info.open').forEach(i => i.classList.remove('open')));
})();

// ---------- Rennplan auf die Uhr (umgesetzt 08.12.2026) ----------
// Gleiches Beispielrennen wie die Rennplan-Demo (58 km, VPs bei 11, 21, 35, 47). Die Uhr zeigt die nächsten Punkte,
// kurz vor einem Punkt den Hinweis. Darstellung bewusst neutral, keine Oberfläche eines Herstellers.
(function () {
  const wd = document.getElementById('wd');
  if (!wd) return;
  const EN = document.documentElement.lang === 'en';
  const T = EN ? { vps: ['Alpine hut', 'Valley village', 'Top station', 'Lake hut'], vp: n => 'Aid ' + n, finish: 'Finish',
                   gel: 'Gel 40g', drink: 'Drink 30g', next: 'Up next', now: 'now', in: m => 'in ' + m + ' m', dec: '.' }
               : { vps: ['Almhütte', 'Talort', 'Bergstation', 'Seealm'], vp: n => 'VP ' + n, finish: 'Ziel',
                   gel: 'Gel 40g', drink: 'Trinken 30g', next: 'Als Nächstes', now: 'jetzt', in: m => 'in ' + m + ' m', dec: ',' };
  const ctrl = [[0,700],[4,1050],[8,1600],[11,1450],[14,1900],[17,1300],[21,900],[25,1250],[29,1800],[32,2150],[35,1700],[39,1200],[43,1550],[47,1100],[51,1350],[55,900],[58,700]];
  const ele = km => { let j = 0; while (j < ctrl.length - 2 && ctrl[j + 1][0] < km) j++;
    const [k0, e0] = ctrl[j], [k1, e1] = ctrl[j + 1], s = (1 - Math.cos(Math.PI * (km - k0) / (k1 - k0))) / 2;
    return e0 + (e1 - e0) * s + Math.sin(km * 2.3) * 18 + Math.sin(km * 5.1) * 9; };
  const pts = [
    [5.2, 'g'], [11, 'v', 0], [15, 'g'], [18.4, 'd'], [21, 'v', 1], [25, 'g'], [29.5, 'd'], [35, 'v', 2],
    [39, 'g'], [43, 'd'], [47, 'v', 3], [51.5, 'g'], [58, 'f']
  ].map(([km, k, i]) => ({ km, k, n: k === 'g' ? T.gel : k === 'd' ? T.drink : k === 'f' ? T.finish : T.vp(i + 1) + ' ' + T.vps[i] }));
  const col = { g: '#F2552C', d: '#4aa3ff', v: '#ffffff', f: '#ffffff' };
  const W = 600, H = 150, X = km => 8 + km / 58 * (W - 16), Y = e => H - 12 - (e - 550) / 1700 * (H - 36);
  const svg = wd.querySelector('svg'), r = wd.querySelector('input'), face = document.getElementById('wf');
  let d = ''; for (let k = 0; k <= 58.001; k += 0.2) d += (d ? 'L' : 'M') + X(k).toFixed(1) + ',' + Y(ele(k)).toFixed(1);
  svg.innerHTML = '<path d="' + d + 'L' + X(58) + ',' + (H - 4) + 'L' + X(0) + ',' + (H - 4) + 'Z" fill="rgba(242,85,44,.2)"/>' +
    '<path d="' + d + '" fill="none" stroke="#F2552C" stroke-width="2"/>' +
    pts.map(p => '<circle cx="' + X(p.km).toFixed(1) + '" cy="' + (Y(ele(p.km)) - 9).toFixed(1) + '" r="' + (p.k === 'g' || p.k === 'd' ? 4 : 5) + '" fill="' + col[p.k] + '"/>').join('') +
    '<line id="wCur" y1="4" y2="' + (H - 4) + '" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3"/><circle id="wDot" r="5.5" fill="#fff" stroke="#F2552C" stroke-width="2.5"/>';
  const gel = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M8 3h8l-1 3v2.5a5 5 0 0 1 2 4V19a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-6.5a5 5 0 0 1 2-4V6z"/></svg>';
  const flag = '<svg viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H7v9z"/></svg>';
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function render() {
    const km = +r.value;
    svg.querySelector('#wCur').setAttribute('x1', X(km)); svg.querySelector('#wCur').setAttribute('x2', X(km));
    svg.querySelector('#wDot').setAttribute('cx', X(km)); svg.querySelector('#wDot').setAttribute('cy', Y(ele(km)));
    const next = pts.filter(p => p.km >= km - 0.05);
    if (next.length && next[0].km - km <= 0.4) {
      const p = next[0], m = Math.max(0, Math.round((p.km - km) * 1000 / 50) * 50);
      face.className = 'face alert';
      face.innerHTML = '<div class="bar"></div><div class="ico" style="background:' + (p.k === 'g' || p.k === 'd' ? col[p.k] : '#3a3a40') + '">' +
        (p.k === 'g' || p.k === 'd' ? gel : flag) + '</div><div class="t1">' + esc(p.n) + '</div><div class="t2">' + (m === 0 ? T.now : T.in(m)) + '</div>';
    } else {
      face.className = 'face';
      face.innerHTML = '<div class="top">' + T.next + '</div><div class="list">' + next.slice(0, 3).map(p =>
        '<div class="row"><i style="background:' + col[p.k] + '"></i><span>' + esc(p.n) + '</span><em>' + (p.km - km).toFixed(1).replace('.', T.dec) + '</em></div>').join('') +
        '</div><div class="unit">km</div>';
    }
  }
  r.addEventListener('input', render);
  // Auf dem Profil tippen oder ziehen setzt die Position
  const fromPointer = ev => { const b = svg.getBoundingClientRect(); r.value = Math.max(0, Math.min(58, ((ev.clientX - b.left) / b.width * W - 8) / (W - 16) * 58)).toFixed(1); render(); };
  svg.addEventListener('pointerdown', ev => { fromPointer(ev); svg.setPointerCapture(ev.pointerId); });
  svg.addEventListener('pointermove', ev => { if (ev.buttons) fromPointer(ev); });
  render();
})();
