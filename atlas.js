// Рисунки сайта: веер предков, колонки поколений, карта и общий холст с перетаскиванием и масштабом.
const Atlas = (() => {
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
  const TONE = ['a', 'b', 'c', 'd'];
  const initials = n => { const w = String(n).replace(/\(.*?\)/g, '').split(/\s+/).filter(x => /^[\p{L}]/u.test(x)); return /^(Вы|Я)$/.test(n) || !w.length ? n.slice(0, 2) : (w[0][0] + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase(); };
  const years = p => Core.years(p).replace(/^(род|ум|упом)\. /, m => ({ 'род. ': 'р. ', 'ум. ': 'ум. ', 'упом. ': 'упом. ' })[m]);
  // Веер: угол делится между родителями по числу известных линий, поэтому длинные ветви остаются читаемыми.
  function fan(P, id, max, path) {
    const root = P.get(id), cells = [], leaf = new Map(), R0 = 78, W = 112, A0 = -195, A1 = 15; let deep = 0;
    const count = (i, d, s) => { const p = P.get(i); if (!p || d > 40 || s.has(i)) return 1; const n = new Set(s).add(i), q = p.parents.filter(x => P.has(x)); const r = q.length && d < max ? q.reduce((a, x) => a + count(x, d + 1, n), 0) : 1; leaf.set(i, Math.max(leaf.get(i) || 0, r)); return r; }; count(id, 0, new Set());
    const lone = (p, x) => /а$|я$|те$|не$|на$/.test(p.name.split(' ').pop()) ? 1 : 0;
    const go = (p, a, b, d, tone, seen) => { if (d >= max) return; const q = p.parents.map(x => P.get(x)).filter(Boolean); if (!q.length) return; if (q.length === 1) q.push(null);
      const w = q.map(x => x ? Math.pow(leaf.get(x.id) || 1, .85) : .8), s = w.reduce((x, y) => x + y, 0); let t = a;
      q.forEach((x, i) => { const e = t + (b - a) * w[i] / s, tn = d === 0 ? i * 2 : d === 1 ? tone + (i % 2) : tone; deep = Math.max(deep, d + 1); cells.push({ p: x, of: p, a: t, b: e, d: d + 1, tone: tn }); if (x && !seen.has(x.id)) go(x, t, e, d + 1, tn, new Set(seen).add(x.id)); t = e; }); };
    go(root, A0, A1, 0, 0, new Set([id]));
    const pt = (r, a) => { const t = a * Math.PI / 180; return (r * Math.cos(t)).toFixed(2) + ' ' + (r * Math.sin(t)).toFixed(2); };
    const sector = (r1, r2, a, b) => { const g = 1.6, k1 = g / r1 * 57.3, k2 = g / r2 * 57.3, L = b - a > 180 ? 1 : 0; return `M${pt(r1, a + k1)}A${r1} ${r1} 0 ${L} 1 ${pt(r1, b - k1)}L${pt(r2, b - k2)}A${r2} ${r2} 0 ${L} 0 ${pt(r2, a + k2)}Z`; };
    const wrap = (n, room, size) => { const out = []; for (const w of n.replace(/\s*\(.*?\)/g, '').split(/\s+/)) { const l = out.length - 1; if (l >= 0 && (out[l] + ' ' + w).length * size * .6 <= room) out[l] += ' ' + w; else out.push(w); } return out; };
    let defs = '', body = ''; const RR = [0]; for (let d = 1; d <= deep + 1; d++) RR.push(RR[d - 1] + (d > 5 ? 84 : W)); const B = [-R0, -R0, R0, R0], grow = (r1, r2, a, b) => { for (let k = 0; k <= 8; k++) for (const r of [r1, r2]) { const t = (a + (b - a) * k / 8) * Math.PI / 180, x = r * Math.cos(t), y = r * Math.sin(t); B[0] = Math.min(B[0], x); B[1] = Math.min(B[1], y); B[2] = Math.max(B[2], x); B[3] = Math.max(B[3], y); } };
    const draw = (c, r1, r2, i, extra = '') => { grow(r1, r2, c.a, c.b); const m = (c.a + c.b) / 2, rm = (r1 + r2) / 2, arc = (c.b - c.a) * Math.PI / 180 * rm, y = c.p ? years(c.p) : ''; let tx = '';
      if (c.p) { let size = 15; const along = arc > 118 || arc > 84 && c.p.name.length < 14, room = along ? arc - 14 : r2 - r1 - 12, high = along ? r2 - r1 - 10 : arc - 6; let ls = wrap(c.p.name, room, size);
        const worst = Math.max(...ls.map(x => x.length)) * size * .59; if (worst > room) { size = Math.max(7, size * room / worst); }
        let tot = ls.length * size * 1.14 + (y ? 14 : 0); const sy = y && tot <= high; if (!sy) tot = ls.length * size * 1.14; if (tot > high) { size *= Math.max(.42, high / tot); tot = high; }
        const lines = ls.map(t => [t, size, 'nm']); if (sy) lines.push([y, 11, 'yr']);
        if (along) { const flip = Math.sin(m * Math.PI / 180) > .35; let r = rm + (flip ? -1 : 1) * tot / 2; lines.forEach(([t, z, k], n) => { r += (flip ? 1 : -1) * z * .92; const rr = flip ? r : r, id2 = `f${i}_${n}`; defs += `<path id="${id2}" d="${flip ? `M${pt(rr, c.b)}A${rr} ${rr} 0 0 0 ${pt(rr, c.a)}` : `M${pt(rr, c.a)}A${rr} ${rr} 0 ${c.b - c.a > 180 ? 1 : 0} 1 ${pt(rr, c.b)}`}"/>`; tx += `<text class="${k}" font-size="${z.toFixed(1)}"><textPath href="#${id2}" startOffset="50%">${esc(t)}</textPath></text>`; r += (flip ? 1 : -1) * z * .24; }); }
        else { const left = Math.cos(m * Math.PI / 180) < 0; let yy = -tot / 2; tx = `<g transform="rotate(${m.toFixed(2)}) translate(${rm} 0)${left ? ' rotate(180)' : ''}">` + lines.map(([t, z, k]) => { yy += z * .9; const o = `<text class="${k}" y="${yy.toFixed(1)}" font-size="${z.toFixed(1)}">${esc(t)}</text>`; yy += z * .24; return o; }).join('') + '</g>'; } }
      else tx = `<text class="no" font-size="15" transform="rotate(${m.toFixed(2)}) translate(${rm} 0)" dy="5">?</text>`;
      const l = c.p ? c.p.name + (Core.years(c.p) ? ', ' + Core.years(c.p) : '') : 'Родитель пока неизвестен';
      body += `<g class="cell ${c.p ? 't' + TONE[c.tone % 4] : 'none'}${c.d > 5 ? ' far' : ''}${c.p && path?.has(c.p.id) ? ' path' : ''}${extra}" tabindex="0" role="button" aria-label="${esc(l)}" ${c.p ? `data-n="person" data-p="${esc(c.p.id)}"` : `data-n="who" data-p="${esc(c.of.id)}"`} data-tip="${esc(l)}"${c.p?.kin ? ` data-tip2="${esc(c.p.kin)}"` : ''}><path d="${sector(r1, r2, c.a, c.b)}"/>${tx}</g>`; };
    cells.forEach((c, i) => draw(c, R0 + 3 + RR[c.d - 1], R0 + RR[c.d], i));
    // Снизу небольшой веер: дети, а рядом супруги.
    const kids = [...P.values()].filter(x => x.parents.includes(id)), mate = [...root.spouses].map(x => P.get(x)).filter(Boolean), low = [...kids.map(p => [p, ' kid']), ...mate.map(p => [p, ' mate'])];
    if (low.length) { const span = Math.min(120, low.length * 40), st = span / low.length; low.forEach(([p, k], i) => draw({ p, a: 90 + span / 2 - (i + 1) * st, b: 90 + span / 2 - i * st, d: 1, tone: 0 }, R0 + 3, R0 + W, 'k' + i, k)); }
    const me = Math.min(28, 340 / Math.max(5, root.name.split(' ')[0].length));
    body += `<g class="core" tabindex="0" role="button" aria-label="${esc(root.name)}" data-n="person" data-p="${esc(id)}" data-tip="${esc(root.name)}"><circle r="${R0 - 2}"/>${root.pic ? `<clipPath id="cc"><circle r="${R0 - 8}"/></clipPath><image href="${esc(root.pic)}" x="${-R0}" y="${-R0}" width="${2 * R0}" height="${2 * R0}" preserveAspectRatio="xMidYMid slice" clip-path="url(#cc)"/>` : `<text class="ini" font-size="44" dy="${root.name.length > 3 ? 4 : 15}">${esc(initials(root.name))}</text>${root.name.length > 3 ? `<text class="nm" font-size="${Math.min(15, me)}" dy="34">${esc(root.name.split(' ')[0])}</text>` : ''}`}</g>`;
    return { svg: `<defs>${defs}</defs>${body}`, box: [B[0], B[1], B[2] - B[0], B[3] - B[1]], deep };
  }
  // Колонки поколений: все родные, не только прямые предки.
  function cols(P, id, path) {
    const gen = new Map([[id, 0]]), q = [id], kids = new Map(), near = new Map(); for (const p of P.values()) if (p.near) { (near.get(p.near) || near.set(p.near, []).get(p.near)).push(p.id); near.set(p.id, [p.near]); } for (const p of P.values()) for (const a of p.parents) (kids.get(a) || kids.set(a, []).get(a)).push(p.id);
    while (q.length) { const i = q.shift(), p = P.get(i), g = gen.get(i); for (const [l, d] of [[p.parents, 1], [kids.get(i) || [], -1], [[...p.spouses], 0], [near.get(i) || [], 0]]) for (const x of l) if (P.has(x) && !gen.has(x)) { gen.set(x, g + d); q.push(x); } }
    const G = new Map(); for (const [i, g] of gen) (G.get(g) || G.set(g, []).get(g)).push(i); const gs = [...G.keys()].sort((a, b) => a - b), Y = new Map(), H = 46, W = 270;
    const tone = new Map(); { const mark = (i, t, s = new Set()) => { if (s.has(i) || !P.has(i)) return; s.add(i); tone.has(i) || tone.set(i, t); P.get(i).parents.forEach(x => mark(x, t, s)); }; P.get(id).parents.forEach((x, a) => (P.get(x)?.parents || []).forEach((y, b) => mark(y, a * 2 + b))); P.get(id).parents.forEach((x, a) => tone.set(x, a * 2)); }
    for (const [i] of [...gen].sort((a, b) => b[1] - a[1])) if (!tone.has(i)) { const p = P.get(i), n = [...p.parents, ...p.spouses, ...(kids.get(i) || []), ...(near.get(i) || [])].find(x => tone.has(x)); if (n) tone.set(i, tone.get(n)); }
    gs.forEach(g => { const L = G.get(g); L.sort((a, b) => (tone.get(a) ?? 9) - (tone.get(b) ?? 9)); L.forEach((i, n) => Y.set(i, (n - (L.length - 1) / 2) * H)); });
    for (let k = 0; k < 8; k++) for (const g of k % 2 ? gs : [...gs].reverse()) { const L = G.get(g), m = i => { const p = P.get(i), n = [...p.parents, ...(kids.get(i) || []), ...p.spouses, ...(near.get(i) || [])].filter(x => Y.has(x)); return n.length ? n.reduce((a, x) => a + Y.get(x), 0) / n.length : Y.get(i); }, want = new Map(L.map(i => [i, m(i)])); L.sort((a, b) => want.get(a) - want.get(b)); let y = -1e9; const pos = L.map(i => y = Math.max(y + H, want.get(i))); const sh = L.reduce((a, i, n) => a + want.get(i) - pos[n], 0) / L.length; L.forEach((i, n) => Y.set(i, pos[n] + sh)); }
    let ln = '', nd = ''; const X = i => gen.get(i) * W;
    for (const i of gen.keys()) for (const a of P.get(i).parents) if (gen.has(a)) { const x1 = X(i) + 210, x2 = X(a), y1 = Y.get(i), y2 = Y.get(a); ln += `<path class="${path?.has(i) && path.has(a) ? 'path' : ''}" d="M${x1} ${y1.toFixed(1)}C${x1 + 34} ${y1.toFixed(1)} ${x2 - 34} ${y2.toFixed(1)} ${x2} ${y2.toFixed(1)}"/>`; }
    for (const i of gen.keys()) { const p = P.get(i), n = p.name.length > 25 ? p.name.slice(0, 24) + '…' : p.name; nd += `<g class="chip t${TONE[(tone.get(i) ?? 0) % 4]}${path?.has(i) ? ' path' : ''}${i === id ? ' me' : ''}" transform="translate(${X(i)} ${Y.get(i).toFixed(1)})" tabindex="0" role="button" aria-label="${esc(p.name)}" data-n="person" data-p="${esc(i)}" data-tip="${esc(p.name)}"${p.kin ? ` data-tip2="${esc(p.kin)}"` : ''}><rect x="0" y="-19" width="210" height="38" rx="10"/><text class="nm" x="12" y="${Core.years(p) ? -2 : 5}" font-size="14">${esc(n)}</text><text class="yr" x="12" y="12" font-size="11">${esc(years(p))}</text></g>`; }
    const ys = [...Y.values()], a = Math.min(...ys) - 40, b = Math.max(...ys) + 40; return { svg: `<g class="wires">${ln}</g>${nd}`, box: [gs[0] * W - 20, a, (gs[gs.length - 1] - gs[0]) * W + 250, b - a], deep: gs[gs.length - 1], n: gen.size };
  }
  const YX = l => l * 10, YY = l => -Math.log(Math.tan(Math.PI / 4 + l * Math.PI / 360)) * 1800 / Math.PI;
  // Холст: перетаскивание, колесо, щипок, кнопки. Вид хранится снаружи, чтобы не сбиваться при перерисовке.
  function canvas(svg, view, box, { min = .08, max = 9, pad = [90, 40, 100, 40], onview } = {}) {
    const g = svg.querySelector('.world'), pts = new Map(); let moved = 0, last = null;
    const apply = () => { g.setAttribute('transform', `translate(${view.x.toFixed(2)} ${view.y.toFixed(2)}) scale(${view.k.toFixed(4)})`); svg.style.setProperty('--k', view.k); onview?.(view); };
    const lim = k => Math.max(min, Math.min(max, k));
    const zoom = (f, cx = svg.clientWidth / 2, cy = svg.clientHeight / 2) => { const k = lim(view.k * f), r = k / view.k; view.x = cx - (cx - view.x) * r; view.y = cy - (cy - view.y) * r; view.k = k; apply(); };
    const fit = (b = box, least = 0, p = pad) => { const w = svg.clientWidth - p[1] - p[3], h = svg.clientHeight - p[0] - p[2]; view.k = lim(Math.max(least, Math.min(w / b[2], h / b[3]))); view.x = p[3] + w / 2 - (b[0] + b[2] / 2) * view.k; view.y = p[0] + h / 2 - (b[1] + b[3] / 2) * view.k; view.set = true; apply(); };
    svg.onpointerdown = e => { if (e.button) return; pts.set(e.pointerId, [e.clientX, e.clientY]); if (pts.size === 1) moved = 0; last = null; };
    svg.onpointermove = e => { const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; pts.set(e.pointerId, [e.clientX, e.clientY]); moved += Math.abs(dx) + Math.abs(dy); if (moved > 6 && !svg.hasPointerCapture(e.pointerId)) try { svg.setPointerCapture(e.pointerId); svg.classList.add('drag'); } catch {}
      if (pts.size === 1) { if (moved > 6) { view.x += dx; view.y += dy; apply(); } } else { const [a, b] = [...pts.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), r = svg.getBoundingClientRect(); if (last) zoom(d / last, (a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top); last = d; } };
    svg.onpointerup = svg.onpointercancel = e => { pts.delete(e.pointerId); last = null; svg.classList.remove('drag'); };
    svg.addEventListener('click', e => { if (moved > 6) { e.stopPropagation(); e.preventDefault(); moved = 0; } }, true);
    svg.addEventListener('wheel', e => { e.preventDefault(); const r = svg.getBoundingClientRect(); if (e.ctrlKey || !e.shiftKey) zoom(Math.exp(-e.deltaY * (e.ctrlKey ? .01 : .0016)), e.clientX - r.left, e.clientY - r.top); else { view.x -= e.deltaY; apply(); } }, { passive: false });
    const c = { zoom, fit, apply, center(x, y, k, dx = 0) { if (k) view.k = lim(k); view.x = svg.clientWidth / 2 + dx - x * view.k; view.y = svg.clientHeight / 2 - y * view.k; apply(); } }; return c;
  }
  return { fan, cols, canvas, initials, YX, YY, years };
})();
