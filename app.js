// Экран сайта: древо, документы, хроника, места, итог, рассказы, люди, админка.
const S = { base: [], arch: null, world: null, me: 'you', focus: '', find: '', ready: false };
const X = { mode: 'fan', gens: 0, fan: {}, cols: {}, map: {}, tab: 'story', gal: 'pics', chron: 'main', era: '', spot: -1, text: 'now', cmp: '', from: '', cv: null, tag: null };
let route = ['tree'], cache = null;
const LOC = [LANG, 'ru', 'lt', 'en'];
const say = t => { $('msg').textContent = T(t); clearTimeout(say.t); if (t) say.t = setTimeout(() => { $('msg').textContent = ''; }, 5000); };
const link = h => '#/' + h.map(encodeURIComponent).join('/');
const raw = t => `<span translate="no">${esc(t)}</span>`;

// ── Люди ──
const tree = () => { if (!cache) { cache = Core.build(S.base, Social.notes, SB.p, SB.uid); const y = cache.get('you'); if (y && S.me !== 'you') { y.name = T('Василий'); y.kin = ''; } } return cache; };
const kin = p => !p ? '' : p.id === S.me ? (p.id === 'you' ? p.kin : T('Это вы')) : S.me === 'you' && (p.base || p.near) || p.near ? p.kin : Kin.of(tree(), p.id, S.me);
const sorted = P => [...P.values()].sort((a, b) => a.name.localeCompare(b.name, LOC));
const withY = p => p.name + (p.years ? ', ' + p.years : '');
const options = (sel, first, skip) => (first !== undefined ? `<option value="">${esc(T(first))}</option>` : '') + sorted(tree()).filter(p => !skip || !skip(p)).map(p => `<option value="${esc(p.id)}"${p.id === sel ? ' selected' : ''}>${esc(withY(p))}</option>`).join('');
const P1 = p => `<a href="${link(['person', p.id])}"${p.own ? ' translate="no"' : ''}>${esc(p.name)}</a>`;
const whoIs = t => { const p = t.person && tree().get(t.person); return p ? p.name : t.name || T('Без имени'); };
function setMe() {
  cache = null; const p = SB.p, old = S.me; let id = ''; if (p && SB.uid) id = p.person || ([p.mother, p.father].some(Boolean) ? SB.uid : '');
  try { S.me = id || localStorage.getItem('me') || 'you'; } catch { S.me = id || 'you'; }
  if (S.base.length && !tree().has(S.me)) { S.me = 'you'; } cache = null; try { if (id) localStorage.setItem('me', S.me); } catch {}
  if (old !== S.me) { S.focus = ''; X.fan.for = X.cols.for = ''; }
}

let tones = null, tonesFor = null; const tone = id => tones?.get(id) || 'a';
function paint(P) {
  if (tonesFor === P) return; tonesFor = P; tones = new Map(); const mark = (i, t, n = 0) => { const p = P.get(i); if (!p || n > 40 || tones.has(i)) return; tones.set(i, t); p.parents.forEach(x => mark(x, t, n + 1)); }; const me = P.get(S.me); if (!me) return;
  me.parents.forEach((x, a) => (P.get(x)?.parents || []).forEach((y, b) => mark(y, 'abcd'[(a * 2 + b) % 4]))); me.parents.forEach((x, a) => tones.has(x) || tones.set(x, a ? 'c' : 'a'));
  for (let k = 0; k < 6; k++) for (const p of P.values()) if (!tones.has(p.id)) { const n = [...p.parents, ...p.spouses, p.near].find(x => tones.has(x)); if (n) tones.set(p.id, tones.get(n)); } else p.parents.forEach(x => tones.has(x) || tones.set(x, tones.get(p.id)));
}
// Кратчайшая дорога по древу от того, чьими глазами смотрим, до человека.
function way(P, to) {
  const a = S.me; if (!P.has(a) || !P.has(to) || a === to) return []; const next = new Map([...P.keys()].map(k => [k, []])); for (const p of P.values()) { for (const x of p.parents) { next.get(p.id).push(x); next.get(x).push(p.id); } next.get(p.id).push(...p.spouses); if (p.near) { next.get(p.id).push(p.near); next.get(p.near).push(p.id); } }
  const prev = new Map([[a, null]]); for (const i of prev.keys()) { if (i === to) break; for (const x of next.get(i)) if (!prev.has(x)) prev.set(x, i); } if (!prev.has(to)) return []; const out = []; for (let i = to; i; i = prev.get(i)) out.unshift(i); return out;
}

// ── Места ──
const CITY = 'Санкт-Петербург|Петербург|Петроград|Ленинград,30.3,59.9;Киев,30.5,50.45;Минск,27.56,53.9;Гомел,31,52.43;Одесс,30.7,46.5;Харьков,36.2,50;Львов,24,49.8;Рига|Риге,24.1,56.95;Таллин,24.75,59.4;Варшав,21,52.2;Берлин,13.4,52.5;Париж,2.35,48.86;Лондон,-.1,51.5;Прага|Праге,14.4,50.1;Вена|Вене,16.4,48.2;Рим|Риме,12.5,41.9;Нью-Йорк,-74,40.7;Иерусалим,35.2,31.8;Тель-Авив,34.8,32.1;Хайф,35,32.8;Тбилиси|Тифлис,44.8,41.7;Ереван,44.5,40.2;Баку,49.9,40.4;Ташкент,69.2,41.3;Самар|Куйбышев,50.1,53.2;Саратов,46,51.5;Воронеж,39.2,51.7;Ростов,39.7,47.2;Нижний Новгород|Горький,44,56.3;Пермь|Перми,56.2,58;Екатеринбург|Свердловск,60.6,56.8;Новосибирск,82.9,55;Красноярск,92.9,56;Иркутск,104.3,52.3;Архангельск,40.5,64.5;Ярославл,39.9,57.6;Смоленск,32,54.8;Клин,36.7,56.3;Бронниц,38.3,55.4;Твер|Калинин,35.9,56.9;Витебск,30.2,55.2;Могил,30.3,53.9;Гродн,23.8,53.7;Брест,23.7,52.1;Бердичев,28.6,49.9;Клайпед,21.1,55.7;Шяуля,23.3,55.9;Паневеж,24.4,55.7;Калининград|Кёнигсберг,20.5,54.7;Воркут,64,67.5;Магадан,150.8,59.6'.split(';').map(x => { const a = x.split(','); return [a[0].split('|'), +a[1], +a[2]]; });
const STEM = { mos: /Москв|Moscow|Maskv|Павшин|Лефортов|Арбат/i, zhi: /Житомир|Zh[iy]tom[iy]r|Žitomir/i, nej: /Кологрив/i, kaz: /Казан[ьи]/i, koln: /К[ёе]льн|Cologne|Köln/i, vil: /Вильнюс|Вильн|Vilni/i, kau: /Каунас|Ковн|Kaun/i, ved: /Ведера|Ариогал|Vedera|Ariogal/i, ani: /Аникщ|Anykšč/i, vya: /Вязьм/i, kol: /Колым/i, kam: /Каменск/i, tel: /Тельш|Telši/i, ukm: /Укмерг|Ukmerg/i, tam: /Тамбов/i, stg: /Сталинград|Волгоград/i, kaz2: /Казахстан/i, one: /Онеж/i, oze: /^Оз[ёе]ры/i };
function spot(t) { if (!t) return null; for (const [k, r] of Object.entries(STEM)) if (r.test(t) && S.arch.places[k]) return k; const c = CITY.find(c => c[0].some(w => new RegExp('(^|[^а-яё])' + w, 'i').test(t))); return c ? 'c:' + t.trim() : null; }
const place = k => { if (!k) return null; if (!k.startsWith('c:')) return S.arch.places[k]; const t = k.slice(2), c = CITY.find(c => c[0].some(w => new RegExp('(^|[^а-яё])' + w, 'i').test(t))); return c && [c[1], c[2], t]; };

// ── Одна лента событий: архив, даты жизни, записи родных ──
const cutT = t => t.length < 260 ? t : t.slice(0, 250).replace(/\s\S*$/, '') + '…';
function events(P) {
  if (P.ev) return P.ev; const out = [], has = (y, id) => out.some(e => e.y === y && e.w.includes(id));
  for (const e of S.arch.events) { const w = [...new Set(e.w)].filter(i => P.has(i)); if (w.length) out.push({ ...e, w, big: true }); }
  for (const p of P.values()) { const m = String(p.yr).match(/^(?:(род|ум|ок)\. )?(\d{4})(?:[–-](\d{4}))?$/); if (!m) continue; const a = m[1] !== 'ум' && +m[2], b = +m[3] || (m[1] === 'ум' && +m[2]);
    if (a && !has(a, p.id)) out.push({ y: a, ap: m[1] === 'ок', t: p.name + '. ' + T('Рождение'), d: kin(p), w: [p.id], k: 'born' }); if (b && !has(b, p.id)) out.push({ y: b, t: p.name + '. ' + T('Смерть'), d: '', w: [p.id], k: 'died' }); }
  for (const p of P.values()) for (const f of p.facts) out.push({ y: f.year, p: spot(f.place), at: f.place, t: p.name, d: cutT(f.text), by: f.n.who, w: [p.id], big: true, own: true });
  return P.ev = out.sort((a, b) => a.y - b.y);
}

// ── Документы и фотографии в одном ряду ──
const phN = f => S.arch.photos.indexOf(f) + 1;
function items(P) {
  if (P.it) return P.it; const A = S.arch, seen = new Set(), tags = f => Social.tg[f] || [], who = f => tags(f).map(t => P.get(t.person)).filter(Boolean), cap = f => tags(f).map(whoIs).join(', ');
  const ph = (f, src, size, k, more = {}) => ({ id: f, src, size, k, photo: f, who: who(f), t: cap(f) || T('Кто на снимке?'), anon: !tags(f).length, date: '', own: !!tags(f).length, ...more });
  const up = []; for (const n of Social.notes) for (const m of media(n)) if (!/^(audio|video)/.test(m.type) && !seen.has(m.key)) { seen.add(m.key); const w = who(m.key), about = P.get(n.name ? Core.noteId(n) : n.person); if (about && !w.includes(about)) w.push(about); up.push(ph(m.key, mUrl(m.key), null, T('Фото из рассказа'), { note: n, who: w, ...(tags(m.key).length ? {} : { t: about ? about.name : T('Без подписи'), anon: false, own: true }) })); }
  return P.it = [...A.docs.map(d => ({ id: d.id, src: `img/${d.id}.webp`, size: A.size[d.id], date: d.date, k: d.k, t: d.t, doc: d, who: d.who.map(i => P.get(i)).filter(Boolean) })), ...up, ...A.photos.map(f => ph(f, `img/${f}.webp`, A.size[f], TF('Фотография {0}', phN(f))))];
}

// ── Куски страниц ──
const nb = (a, t, d = {}, c = '') => `<button type="button" data-n="${a}"${c ? ` class="${c}"` : ''}${Object.entries(d).map(([k, v]) => ` data-${k}="${esc(v)}"`).join('')}>${esc(t)}</button>`;
const icon = { x: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3 3 10 10M13 3 3 13"/></svg>', l: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2.5 4.5 8l5.5 5.5"/></svg>', r: '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 2.5 11.5 8 6 13.5"/></svg>' };
const ib = (a, i, t) => `<button type="button" class="ic" data-n="${a}" aria-label="${t}" title="${t}">${icon[i]}</button>`;
const seg = (a, now, l) => `<div class="seg">${l.map(([k, t]) => `<button type="button" data-n="${a}" data-k="${k}" aria-pressed="${k === now}">${t}</button>`).join('')}</div>`;
const shutB = `<button type="button" class="x" data-n="shut" aria-label="Закрыть">${icon.x}</button>`;
const av = (p, big = '', tag = true) => { const i = esc(Atlas.initials(p.name)); return tag ? `<a class="av ${big} t${tone(p.id)}" href="${link(['person', p.id])}" title="${esc(p.name)}" aria-label="${esc(p.name)}" translate="no">${i}</a>` : `<span class="av ${big} t${tone(p.id)}" translate="no">${i}</span>`; };
const med = n => { const l = media(n); return l.length ? `<div class="pics">${l.map(m => { const u = esc(mUrl(m.key)); return /^audio/.test(m.type) ? `<audio controls preload="none" src="${u}"></audio>` : /^video/.test(m.type) ? `<video controls playsinline preload="metadata" src="${u}"></video>` : `<a href="${link(['doc', m.key])}"><img loading="lazy" src="${u}" alt="Фотография к рассказу"></a>`; }).join('')}</div>` : ''; };
const noteCard = (n, P, head) => { const p = P.get(n.name ? Core.noteId(n) : n.person); return `<div class="note">${head && p ? `<b>${P1(p)}</b>` : ''}${n.text ? `<p class="say" translate="no">${esc(n.text)}</p>` : ''}${med(n)}<div class="m">${[n.who || T('без имени'), dt(n.created_at), n.place, n.year, n.src].filter(Boolean).map(raw).join(' · ')}${waitOf(n)}${delOf('notes', n)}</div>${head ? Social.box('note', n.id) : ''}</div>`; };

// ── Разделы ──
const V = {
  tree(P) {
    const id = P.has(S.focus) ? S.focus : S.me; S.focus = id; const pid = route[0] === 'person' && P.has(route[1]) ? route[1] : '', w = pid ? new Set(way(P, pid)) : null, root = P.get(id);
    for (const p of P.values()) p.kin = p.near || p.id === 'you' ? p.kin : kin(p);
    const D = X.mode === 'fan' ? Atlas.fan(P, id, X.gens || 99, w) : Atlas.cols(P, id, w); X.box = D.box;
    return `<svg class="stage${pid ? ' dim' : ''}" role="group" aria-label="Семейное древо"><g class="world">${D.svg}</g></svg>`; },
  person(P) { return V.tree(P); },
  people(P) { const f = Core.norm(S.find), R = sorted(P).filter(p => !f || Core.norm([p.name, kin(p), p.bio, p.years, ...p.facts.map(x => x.text)].join(' ')).includes(f));
    return `<h1>Люди</h1><p><label>Найти по имени, году или слову <input id="find" value="${esc(S.find)}"></label></p><div class="plist">${R.map(p => `<div class="kin">${av(p)}<div>${P1(p)}<div class="m">${esc([p.years, kin(p)].filter(Boolean).join('. '))}</div></div></div>`).join('') || '<p>Никого не нашлось.</p>'}</div>`; },
  docs(P) { const L = items(P);
    if (X.gal === 'list') return `<div class="sheet"><table class="idx">${L.map(x => `<tr><td><a href="${link(['doc', x.id])}" tabindex="-1" aria-hidden="true"><img loading="lazy" src="${esc(x.src)}" alt=""></a></td><td><a href="${link(['doc', x.id])}">${esc(x.t)}</a><div class="m">${esc(x.k)}</div></td><td class="m">${esc(x.date)}</td><td class="hide m">${x.doc ? x.who.slice(0, 2).map(P1).join(', ') : ''}</td></tr>`).join('')}</table></div>`;
    return `<div class="gal">${L.map((x, i) => { const r = x.size ? x.size[0] / x.size[1] : 1, w = Math.min(470, Math.round(Math.sqrt((x.doc ? 92000 : 56000) * [1, .72, 1.2, .85][i % 4] * r))), c = (Social.cm['photo|' + x.id] || []).length; return `<a href="${link(['doc', x.id])}" style="width:${w}px"><img${i > 8 ? ' loading="lazy"' : ''} src="${esc(x.src)}" alt="${esc(x.k + '. ' + x.t)}"${x.size ? ` width="${x.size[0]}" height="${x.size[1]}"` : ''}><span${x.anon ? ' class="q"' : ''}><em${x.own ? ' translate="no"' : ''}>${esc(x.t)}</em>${esc(x.date)}${c ? `<small><b>Комментарии</b> ${c}</small>` : ''}</span></a>`; }).join('')}</div>`; },
  doc(P) { return V.docs(P); },
  chron(P) { const L = events(P).filter(e => X.chron === 'all' || e.big); let py = 0;
    return `<div class="chron">${L.map(e => { const c = place(e.p), d = e.doc && S.arch.docs.find(x => x.id === e.doc), y = e.y === py ? '' : e.y; py = e.y;
      return `<article class="ev${e.big ? '' : ' sm'}"><div class="y">${y && e.ap ? '<small>около</small>' : ''}${y}</div><div class="ln"></div><div class="tx"><div style="flex:1"><h3${e.own ? ' translate="no"' : ''}>${esc(e.t)}</h3>${e.d ? `<p${e.own ? ' translate="no"' : ''}>${esc(e.d)}</p>` : ''}${e.by ? `<p class="m"><span>Рассказывает</span> ${raw(e.by)}</p>` : ''}<div class="who">${e.w.slice(0, 6).map(i => av(P.get(i))).join('')}${c ? `<a class="pl" href="${link(['place', e.p])}">${esc(c[2])}</a>` : e.at ? `<span class="m" translate="no">${esc(e.at)}</span>` : ''}</div></div>${d ? `<a class="th" href="${link(['doc', d.id])}" aria-label="${esc(d.t)}"><img loading="lazy" src="img/${d.id}.webp" alt=""></a>` : ''}</div></article>`; }).join('')}</div>`; },
  places() { return `<svg class="stage sea" role="group" aria-label="Карта мест семьи"><g class="world"><path class="land" d="${S.world?.land || ''}"/><path class="bor" d="${S.world?.bor || ''}"/><g id="dots"></g></g></svg>`; },
  place(P) { return V.places(P); },
  // Итог складывается из карточек людей: четыре линии от бабушек и дедушек вглубь.
  itog(P) {
    const me = P.get(S.me), deep = Atlas.fan(P, S.me, 99).deep, its = items(P), used = new Set(), old = Math.min(...events(P).map(e => e.y), ...[...P.values()].map(p => +(String(p.yr).match(/\d{4}/) || [])[0] || 9999)), docN = its.filter(x => x.doc).length, phs = its.length - docN;
    const up = (i, d = 0, m = new Map()) => { if (!P.has(i) || m.has(i)) return m; m.set(i, d); P.get(i).parents.forEach(x => up(x, d + 1, m)); return m; };
    let roots = me.parents.flatMap(x => P.get(x).parents.length ? P.get(x).parents : [x]); if (!roots.length) roots = [S.me];
    const word = ['первая', 'вторая', 'третья', 'четвёртая'], ch = roots.map(r => { const m = up(r), L = [...m].sort((a, b) => b[1] - a[1]).map(([i]) => P.get(i)).filter(p => p.bio && !p.own); return [P.get(r), L]; }).filter(c => c[1].length); X.ch = ch.length;
    const nums = [[P.size, noun(P.size, 'person')], [deep, noun(deep, 'gen')], [docN, noun(docN, 'doc')], [phs, noun(phs, 'photo')], [old, T('самая ранняя дата')]];
    return `<nav class="ticks" aria-label="Главы">${ch.map((c, i) => `<a href="#ch${i}" data-n="chap" data-i="${i}"><span>${esc(c[0].name)}</span></a>`).join('')}</nav><div class="long"><header><h1>История семьи</h1><p>Четыре линии, от самых дальних предков к бабушкам и дедушкам.</p><div class="nums">${nums.map(([b, t]) => `<div><b>${b}</b>${esc(t)}</div>`).join('')}</div></header>${ch.map(([r, L], i) => `<section id="ch${i}"><i>Глава ${word[i] || i + 1}</i><h2>${esc(r.name)}</h2>${L.map(p => { const f = S.arch.docs.filter(d => !used.has(d.id) && d.who.includes(p.id)); f.forEach(d => used.add(d.id)); return `<h3>${P1(p)}</h3><div class="m">${esc([p.years, kin(p)].filter(Boolean).join('. '))}</div><p>${esc(p.bio)}</p>${f.map(d => `<figure><a href="${link(['doc', d.id])}"><img loading="lazy" src="img/${d.id}.webp" alt="${esc(d.k)}"></a><figcaption>${esc(d.k)}, ${esc(d.date)}</figcaption></figure>`).join('')}`; }).join('')}</section>`).join('')}</div>`; },
  tell(P) { const L = Social.notes; return `<h1>Рассказы родных</h1><p>Истории, поправки, фотографии и голос. Всё, что вы добавите, появится на древе, в хронике и на карте.</p><div class="bar"><button type="button" class="dark" data-say="">Рассказать</button></div>${Social.fail ? '<p class="warn">Рассказы не загрузились. Проверьте связь и обновите страницу.</p>' : ''}${L.map(n => `<div class="box">${noteCard(n, P, true)}</div>`).join('') || (Social.fail ? '' : '<p>Пока пусто. Будьте первым.</p>')}`; },
  admin() { return `<h1>Админка</h1>${SB.owner ? Social.adminHTML() : '<p>Этот раздел видит только хозяин сайта.</p><div class="bar"><button type="button" class="dark" data-auth>Войти</button></div>'}`; },
};
for (const k of ['people', 'tell', 'admin']) { const f = V[k]; V[k] = P => `<div class="sheet">${f(P)}</div>`; }

// ── Карточка человека ──
function sideP(P, id) {
  const p = P.get(id); if (!p) return shutB + '<h1>Такого человека на древе нет</h1><p><a href="#/people">Все люди</a></p>';
  const kids = [...P.values()].filter(x => x.parents.includes(id)), sib = p.parents.length ? [...P.values()].filter(x => x !== p && x.parents.some(a => p.parents.includes(a))) : [], near = [...P.values()].filter(x => x.near === id || p.near === x.id), w = way(P, id), its = items(P).filter(x => x.who.includes(p)), src = p.src.split(' ').map(k => S.arch.src[k]).filter(Boolean), more = S.arch.more[id] || [], t = X.tab;
  const fam = (c, l) => l.length ? `<h3>${c}</h3>${l.map(x => `<div class="kin">${av(x)}<div>${P1(x)}<div class="m">${esc(x.years)}</div></div></div>`).join('')}` : '', get = l => [...l].map(i => P.get(i)).filter(Boolean), cap = s => s[0].toUpperCase() + s.slice(1);
  const life = [...events(P).filter(e => e.w.includes(id) && !e.own).map(e => ({ y: e.y, when: (e.ap ? '≈' : '') + e.y, b: e.t.replace(p.name + '. ', ''), d: e.d === kin(p) ? '' : e.d, p: e.p, doc: e.doc })), ...(S.arch.life[id] || []).map(l => ({ y: l[0] + .5, when: l[0] === l[1] ? l[0] : l[0] + '–' + l[1], b: l[3], p: l[2] }))].sort((a, b) => a.y - b.y);
  const body = {
    story: () => `${p.bio ? `<p class="bio"${p.own ? ' translate="no"' : ''}>${esc(p.bio)}</p>` : ''}${its.length ? `<h3>Документы и фотографии</h3><div class="strip">${its.map(x => `<a href="${link(['doc', x.id])}"><img loading="lazy" src="${esc(x.src)}" alt="">${x.doc ? esc(x.t) + `<br><span class="m">${esc(x.date)}</span>` : esc(x.k)}</a>`).join('')}</div>` : ''}${life.length ? `<h3>Жизнь по годам</h3><ul class="tl">${life.map(e => `<li><time>${esc(e.when)}${place(e.p) ? `, <a href="${link(['place', e.p])}">${esc(place(e.p)[2])}</a>` : ''}</time>${e.b ? `<b>${esc(cap(e.b))}</b>` : ''}${e.d ? `<div>${esc(e.d)}</div>` : ''}${e.doc ? `<a href="${link(['doc', e.doc])}">Открыть документ</a>` : ''}</li>`).join('')}</ul>` : ''}${more.length ? `<h3>Ещё известно</h3>${more.map(x => `<p>${esc(x)}</p>`).join('')}` : ''}${p.notes.length ? `<h3>Рассказывают родные</h3>${p.notes.map(n => noteCard(n, P)).join('')}` : ''}${p.bio || life.length || more.length || p.notes.length ? '' : '<p>Об этом человеке пока ничего не записано.</p>'}${p.id === SB.uid ? '' : Social.box('person', id)}`,
    family: () => fam('Родители', get(p.parents)) + fam('Супруги и родители общих детей', get(p.spouses)) + fam('Дети', kids) + fam('Братья и сёстры', sib) + fam('Рядом', near) || '<p>Родные этого человека пока не записаны.</p>',
    source: () => `${src.map(s => `<div class="src"><a href="${esc(s[0])}" target="_blank" rel="noopener noreferrer">${esc(s[1])}</a></div>`).join('')}${its.filter(x => x.doc).map(x => `<div class="src"><a href="${link(['doc', x.id])}">${esc(x.k)}, ${esc(x.date)}</a><div class="m">${esc(x.doc.ref)}</div></div>`).join('')}${p.todo ? `<h3>Что проверить</h3><p>${esc(p.todo)}</p>` : ''}` || '<p>Источников пока нет.</p>',
  };
  return `${shutB}${av(p, 'big', false)}<h1${p.own ? ' translate="no"' : ''}>${esc(p.name)}</h1><div class="m">${esc([p.years, kin(p)].filter(Boolean).join('. '))}</div><div class="bar"><button type="button" class="dark" data-say="${esc(id)}">Рассказать</button>${nb('show', 'Показать на древе', { p: id })}${p.base ? `<a class="btn" href="mir.html#w=${esc(id)}">Найти в мире</a>` : ''}</div>${w.length > 2 ? `<details><summary>Как вы связаны</summary><div class="way">${w.map(i => P1(P.get(i))).join('<span aria-hidden="true">→</span>')}</div></details>` : ''}${S.focus !== id ? `<p>${nb('root', 'Построить древо от этого человека', { p: id }, 'lnk')}</p>` : ''}
  <div class="tabs">${[['story', 'История'], ['family', 'Семья'], ['source', 'Источники']].map(([k, l]) => `<button type="button" data-n="tab" data-k="${k}" aria-pressed="${k === t}">${l}</button>`).join('')}</div>${body[t]()}`;
}

// ── Карта ──
const ERA = { '': 'Все годы', '0-1899': 'До 1900', '1900-1920': '1900–1920', '1921-1940': '1921–1940', '1941-1945': '1941–1945', '1946-1970': '1946–1970', '1971-2100': 'После 1970' };
function atlas(P) {
  const [a, b] = X.era ? X.era.split('-').map(Number) : [0, 9999], M = new Map(), g = k => M.get(k) || M.set(k, { who: new Set(), ev: [] }).get(k);
  for (const e of events(P)) if (e.p && place(e.p) && e.y >= a && e.y <= b) { const m = g(e.p); e.w.forEach(w => m.who.add(w)); m.ev.push(e); }
  for (const [k, l] of Object.entries(S.arch.life)) if (P.has(k)) for (const x of l) if (place(x[2]) && x[1] >= a && x[0] <= b) { const m = g(x[2]); m.who.add(k); m.ev.push({ y: x[0], when: x[0] === x[1] ? '' : x[0] + '–' + x[1], t: P.get(k).name, d: x[3][0].toUpperCase() + x[3].slice(1), w: [k] }); }
  return M;
}
function sideL(P, k) { const c = place(k), m = atlas(P).get(k); if (!c) return shutB + '<h1>Такого места на карте нет</h1>';
  return `${shutB}<div class="m">Место</div><h1${k.startsWith('c:') ? ' translate="no"' : ''}>${esc(c[2])}</h1>${m ? `<div class="m">${count(m.who.size, 'person')}, ${count(m.ev.length, 'record')}${X.era ? '. ' + T(ERA[X.era]) : ''}</div><div class="who">${[...m.who].map(i => av(P.get(i))).join('')}</div><h3>Что здесь было</h3><ul class="tl">${m.ev.sort((a, b) => a.y - b.y).map(e => `<li><time>${esc(e.when || e.y)}</time><b>${e.w.length === 1 && P.get(e.w[0]).name === e.t ? P1(P.get(e.w[0])) : esc(e.t)}</b>${e.d ? `<div${e.own ? ' translate="no"' : ''}>${esc(e.d)}</div>` : ''}${e.doc ? `<a href="${link(['doc', e.doc])}">Открыть документ</a>` : ''}</li>`).join('')}</ul>` : '<p>За эти годы записей нет.</p>'}`; }
// Точки на карте собираются в одну, когда стоят слишком близко.
let dotK = 0, dotM = null;
function dots(P, k, force) {
  const box = $('dots'); if (!box || (!force && !dotM) || (!force && Math.abs(k / dotK - 1) < .04)) return; if (force) dotM = atlas(P); dotK = k; const G = [];
  for (const [id, m] of [...dotM].sort((a, b) => b[1].who.size - a[1].who.size)) { const c = place(id), x = Atlas.YX(c[0]), y = Atlas.YY(c[1]), h = G.find(g => Math.abs(g.x - x) * k < 96 && Math.abs(g.y - y) * k < 50); if (h) { h.ids.push(id); m.who.forEach(w => h.who.add(w)); } else G.push({ x, y, ids: [id], who: new Set(m.who), n: c[2] }); }
  const sel = route[0] === 'place' ? route[1] : ''; box.innerHTML = G.map(g => { const r = 13 + Math.min(15, Math.sqrt(g.who.size) * 3), l = g.n + (g.ids.length > 1 ? ' +' + (g.ids.length - 1) : ''); return `<g class="dot${g.ids.includes(sel) ? ' sel' : ''}" transform="translate(${g.x.toFixed(2)} ${g.y.toFixed(2)}) scale(${(1 / k).toFixed(4)})" tabindex="0" role="button" aria-label="${esc(l)}, ${count(g.who.size, 'person')}" ${g.ids.length > 1 ? `data-n="near" data-ids="${esc(g.ids.join('|'))}"` : `data-n="place" data-p="${esc(g.ids[0])}"`}><circle r="${r.toFixed(1)}"/><text class="c" dy="5">${g.who.size}</text><text class="l" y="${(r + 19).toFixed(1)}">${esc(l)}</text></g>`; }).join('');
}

// ── Просмотр документа или фотографии ──
let scans = [];
const tagList = x => { const a = Social.tg[x.photo] || []; let n = 0; return a.length ? `<ul class="tagl">${a.map(t => `<li data-tag="${t.id}"><i>${t.x === null ? '·' : ++n}</i><div>${t.person && tree().get(t.person) ? P1(tree().get(t.person)) : raw(whoIs(t))}${waitOf(t)}</div>${delOf('photo_tags', t)}</li>`).join('')}</ul>` : '<p>Пока никто не отмечен.</p>'; };
const tagForm = () => X.tag ? `<form id="tag-f"><p>Нажмите на лицо на снимке, потом выберите, кто это.</p><label>Кто это<select id="tag-who">${options('', 'Выберите', p => p.id === SB.uid)}</select></label><label>Или имя, если человека нет на древе<input id="tag-name" maxlength="60" autocomplete="off"></label><p class="warn" id="tag-note" role="status" hidden></p><div class="bar"><button class="dark" id="tag-go">Отметить</button>${nb('untag', 'Отмена')}</div></form>` : `<div class="bar">${nb('tagon', 'Отметить человека', {}, 'dark')}</div>`;
function openDoc(P) {
  const box = $('viewer'), on = route[0] === 'doc', L = on ? items(P) : [], n = L.findIndex(x => x.id === route[1]); if (n < 0) { box.hidden = true; box.innerHTML = ''; X.shown = ''; X.tag = null; return; }
  const x = L[n], d = x.doc, key = [x.id, X.cmp, L.length].join(), keep = X.shown === key, sc = keep ? box.querySelector('.info').scrollTop : 0; if (!keep) X.tag = null;
  const tr = s => esc(s).replace(/\[[^\]]+\]/g, m => `<u>${m}</u>`), bad = d ? (d.x.match(/\[неясно\]/g) || []).length : 0;
  const info = d ? `<time>${esc(d.k)}, ${esc(d.date)}${place(d.p) ? `, <a href="${link(['place', d.p])}">${esc(place(d.p)[2])}</a>` : ''}</time><h1>${esc(d.t)}</h1><p>${esc(d.d)}</p><h2>На что смотреть</h2><div class="spots">${d.h.map((h, i) => `<button type="button" data-n="spot" data-i="${i}" aria-pressed="${X.spot === i}">${esc(h[0])}</button>`).join('')}</div>${d.c ? `<h2>Сравнить</h2><div class="spots">${d.c.map(c => { const o = S.arch.docs.find(q => q.id === c); return `<button type="button" data-n="cmp" data-k="${c}" aria-pressed="${X.cmp === c}">${esc(o.k)}, ${o.y}</button>`; }).join('')}</div>` : ''}
    <h2>Что написано</h2><div class="tabs">${[['now', 'Простыми словами'], ['old', 'Как в документе']].map(([k, t]) => `<button type="button" data-n="txt" data-k="${k}" aria-pressed="${X.text === k}">${t}</button>`).join('')}</div>${X.text === 'old' ? `<div class="tr" translate="no" lang="ru">${tr(d.x)}</div><p class="m">${bad ? 'Места, прочитанные неуверенно, подчёркнуты.' : 'Текст прочитан без сомнительных мест.'}</p>` : `<div class="tr">${esc(d.s)}</div>`}
    <h2>Кто здесь</h2><div class="who">${x.who.map(p => av(p)).join('')}</div><p>${x.who.map(P1).join(', ')}</p><h2>Где хранится</h2><p>${esc(d.ref)}</p>${d.u ? `<p><a href="${esc(d.u)}" target="_blank" rel="noopener noreferrer">Открыть в архиве</a></p>` : ''}${Social.box('photo', d.id)}`
    : `<time>${esc(x.k)}</time><h1>Кто на снимке</h1><div id="tags">${tagList(x)}</div><div id="tagbox">${tagForm()}</div>${x.note?.text ? `<h2>Из рассказа</h2><p class="tr" translate="no">${esc(x.note.text)}</p>` : ''}${Social.box('photo', x.photo)}`;
  if (keep) { box.querySelector('.info').innerHTML = info; box.querySelector('.info').scrollTop = sc; pins(); } else {
    const two = [x, X.cmp && L.find(q => q.id === X.cmp)].filter(Boolean); X.shown = key; box.hidden = false; scans = [];
    box.innerHTML = `<div class="area"><div class="vtop"><span class="cnt">${n + 1} / ${L.length}</span>${ib('older', 'l', 'Предыдущий')}${ib('newer', 'r', 'Следующий')}<button type="button" class="ic" data-n="vz" data-k="-1" aria-label="Мельче">−</button><button type="button" class="ic" data-n="vz" data-k="1" aria-label="Крупнее">+</button>${ib('shut', 'x', 'Закрыть')}</div>${two.map(() => '<svg class="scan"><g class="world"></g></svg>').join('')}${d ? `<div class="cap">${esc(x.t)}<small>${esc(d.ref)}</small></div>` : ''}</div><div class="info">${info}</div>`;
    box.querySelectorAll('svg.scan').forEach((sv, i) => { const it = two[i], mount = ([w, h]) => { if (X.shown !== key) return; sv.querySelector('.world').innerHTML = `<image href="${esc(it.src)}" width="${w}" height="${h}"/>${i ? '' : '<rect class="hot" style="display:none"/><g class="pins"></g>'}`; const m = innerWidth <= 820, c = Atlas.canvas(sv, {}, [0, 0, w, h], { min: .05, max: 8, pad: m ? [62, 12, 12, 12] : [80, 50, 90, 50], onview: v => sv.querySelectorAll('.pin').forEach(p => p.setAttribute('transform', `translate(${p.dataset.x} ${p.dataset.y}) scale(${1 / v.k})`)) }); scans[i] = { c, w, h, sv }; c.fit(); if (!i) { lit(d); pins(); } };
      if (it.size) mount(it.size); else { const im = new Image(); im.onload = () => mount([im.naturalWidth, im.naturalHeight]); im.src = it.src; } });
    box.querySelector('[data-n=shut]').focus({ preventScroll: true });
  }
  lit(d);
}
function lit(d) { const s = scans[0], r = s?.sv.querySelector('.hot'); if (!r) return; const h = d?.h[X.spot]; if (!h) { r.style.display = 'none'; if (X.wasHot) s.c.fit(); X.wasHot = false; return; } r.style.display = ''; const b = [h[1] / 100 * s.w, h[2] / 100 * s.h, h[3] / 100 * s.w, h[4] / 100 * s.h]; ['x', 'y', 'width', 'height'].forEach((k, i) => r.setAttribute(k, b[i])); X.wasHot = true; s.c.fit(b, 0, innerWidth <= 820 ? [64, 20, 24, 20] : [120, 90, 120, 90]); }
// Отметки стоят прямо на снимке и не растут при увеличении.
function pins() {
  const s = scans[0], g = s?.sv.querySelector('.pins'), f = route[1]; if (!g) return; let n = 0; const L = (Social.tg[f] || []).filter(t => t.x !== null).map(t => [t.x, t.y, ++n, whoIs(t), t.id]); if (X.tag?.at) L.push([...X.tag.at, '?', '', 'new']);
  g.innerHTML = L.map(([x, y, k, t, id]) => `<g class="pin${id === 'new' ? ' new' : ''}" data-id="${id}" data-x="${(x * s.w).toFixed(1)}" data-y="${(y * s.h).toFixed(1)}"${t ? ` data-tip="${esc(t)}"` : ''} translate="no"><circle r="14"/><text dy="5">${k}</text></g>`).join(''); s.sv.classList.toggle('aim', !!X.tag); s.c.apply();
}
$('viewer').addEventListener('click', e => { const s = scans[0]; if (!X.tag || !s?.sv.contains(e.target)) return; const m = s.sv.querySelector('image').getBoundingClientRect(), c = v => Math.min(1, Math.max(0, v)); X.tag.at = [c((e.clientX - m.left) / m.width), c((e.clientY - m.top) / m.height)]; pins(); if (innerWidth <= 820) $('tag-who').scrollIntoView({ block: 'center' }); });
$('viewer').addEventListener('pointerover', e => { const l = e.target.closest('[data-tag]'); $('viewer').querySelectorAll('.pin').forEach(p => p.classList.toggle('hot', !!l && p.dataset.id === l.dataset.tag)); });
$('viewer').addEventListener('submit', async e => { if (e.target.id !== 'tag-f') return; e.preventDefault(); const w = $('tag-who').value, nm = $('tag-name').value.trim(), f = route[1], at = X.tag.at, no = t => { $('tag-note').textContent = t; $('tag-note').hidden = false; }, L = Social.tg[f] || [];
  if (!w && !nm) return no('Выберите человека или впишите имя.'); if (w && L.some(t => t.person === w && (t.x !== null || !at))) return no('Этот человек здесь уже отмечен.');
  $('tag-go').disabled = true; const old = L.find(t => w && t.person === w && t.x === null && t.author === SB.uid); if (old) await Social.untag(old.id);
  X.tag.busy = true; if (await Social.tag({ photo: f, ...(w ? { person: w } : { name: nm }), ...(at ? { x: +at[0].toFixed(4), y: +at[1].toFixed(4) } : {}) })) { X.tag = null; draw(); } else { X.tag.busy = false; $('tag-go').disabled = false; no('Не получилось сохранить. Попробуйте ещё раз.'); } });

// ── Поиск ──
function hits(P) {
  const f = Core.norm($('q').value), out = []; if (f.length < 2) return '<p class="m">Начните писать имя, город или год.</p>'; const ok = (...a) => { const t = Core.norm(a.filter(Boolean).join(' ')); return f.split(' ').every(w => t.includes(w)); }, row = (h, l, a, b, own) => `<a href="${h}">${l}<span${own ? ' translate="no"' : ''}>${esc(a)}</span><small>${esc(b || '')}</small></a>`, grp = (t, l) => l.length && out.push(`<h3>${t}</h3>` + l.slice(0, 7).join(''));
  const pp = sorted(P); grp('Люди', [...pp.filter(p => ok(p.name, p.rn)), ...pp.filter(p => !ok(p.name, p.rn) && ok(p.name, p.rn, kin(p), p.bio, p.years, ...p.facts.map(x => x.text)))].map(p => row(link(['person', p.id]), av(p, '', false), p.name, p.years, p.own)));
  grp('Документы и фотографии', items(P).filter(x => !x.anon && ok(x.t, x.k, x.date, x.doc?.x, x.doc?.s, x.doc?.d, ...x.who.map(p => p.name))).map(x => row(link(['doc', x.id]), '', x.t, x.date || x.k, x.own)));
  grp('Места', [...atlas(P)].filter(([k]) => ok(place(k)[2])).map(([k, m]) => row(link(['place', k]), '', place(k)[2], count(m.who.size, 'person'))));
  grp('Рассказы родных', Social.notes.filter(n => n.text && ok(n.text)).map(n => row('#/tell', '', n.text.slice(0, 70), dt(n.created_at), true))); return out.join('') || '<p>Ничего не нашлось.</p>';
}

// ── Экран ──
const NAV = [['tree', 'Древо'], ['docs', 'Документы'], ['chron', 'Хроника'], ['places', 'Места'], ['itog', 'Итог']], GROUP = { person: 'tree', place: 'places', doc: 'docs' };
function draw(soft) {
  if (!S.ready) return; const a = document.activeElement; if (soft && (X.tag && !X.tag.busy || a && ['main', 'side', 'viewer'].some(i => $(i).contains(a)) && /^(TEXTAREA|INPUT)$/.test(a.tagName))) return;
  const P = tree(), group = GROUP[route[0]] || route[0], keep = S.drawn === group, y = scrollY; paint(P); const wait = SB.owner ? Social.waiting() : 0;
  $('nav').innerHTML = NAV.map(([k, t]) => `<a href="#/${k}"${k === group ? ' aria-current="page"' : ''}>${t}</a>`).join('');
  $('more').innerHTML = [['#/tell', 'Рассказы родных', Social.notes.length || ''], ['#/people', 'Люди', P.size], ...(SB.owner ? [['#/admin', 'Админка', wait || '']] : []), ['mir.html#years', 'Линейка века'], ['mir.html#cut', 'Срезы'], ['mir.html#world', 'Трёхмерный мир']].map(([h, t, n = '']) => `<a href="${h}"${h === '#/' + group ? ' aria-current="page"' : ''}><b>${t}</b><span>${n}</span></a>`).join('');
  $('qn').hidden = !wait; $('qn').textContent = wait; $('qn').title = T('Заявки'); $('me').innerHTML = options(S.me); $('me').disabled = !!(SB.p && SB.uid && (SB.p.person || SB.p.mother || SB.p.father));
  $('who-b').textContent = SB.p?.name && SB.uid ? SB.p.name.split(' ')[0] : T('Войти');
  // Галерея под открытым документом остаётся на месте.
  if (!(keep && !cacheNew && route[0] === 'doc')) $('main').innerHTML = V[route[0]](P); cacheNew = false; S.drawn = group; around(P); if (keep && scrollY !== y) scrollTo(0, y);
}
let cacheNew = false;
function around(P) {
  const r = route[0], group = GROUP[r] || r, small = innerWidth <= 820; let t = '', s = '';
  if (group === 'tree') { s = seg('mode', X.mode, [['fan', 'Предки'], ['cols', 'Все родные']]); t = `${X.mode === 'fan' ? `<div class="pill"><select data-g="gens" aria-label="Сколько поколений показать">${[0, 3, 4, 5, 7].map(v => `<option value="${v}"${v === X.gens ? ' selected' : ''}>${v ? count(v, 'gen') : T('Все поколения')}</option>`).join('')}</select></div>` : ''}${S.focus !== S.me ? nb('root', 'Вернуть меня в центр', { p: S.me }, 'solo') : ''}`; }
  if (group === 'places') t = `<div class="pill"><select data-g="era" aria-label="За какие годы">${Object.entries(ERA).map(([k, l]) => `<option value="${k}"${k === X.era ? ' selected' : ''}>${l}</option>`).join('')}</select></div>`;
  if (t) t += `<div class="pill">${nb('zoom', '−', { k: -1 })}<span class="pc" id="pc"></span>${nb('zoom', '+', { k: 1 })}${nb('zoom', 'Целиком', { k: 0 })}</div>`;
  if (group === 'docs') s = seg('gal', X.gal, [['pics', 'Галерея'], ['list', 'Список']]); if (group === 'chron') s = seg('chron', X.chron, [['main', 'Истории'], ['all', 'Все события']]);
  $('tools').innerHTML = t; $('seg').innerHTML = s; $('tools').hidden = small && (r === 'person' || r === 'place'); document.body.className = group === 'tree' || group === 'places' ? 'canvas' : group === 'itog' ? 'sum' : '';
  const st = $('main').querySelector('.stage'), pc = v => { const e = $('pc'); if (e) e.textContent = Math.round(v.k * 100) + '%'; }; X.cv = null;
  if (st && group === 'tree') { const v = X[X.mode], k = [X.mode, S.focus, X.gens].join(); X.cv = Atlas.canvas(st, v, X.box, { pad: small ? [128, 10, 130, 10] : [84, 30, 84, 30], onview: pc }); if (v.for !== k) { v.for = k; if (small) X.cv.center(0, X.mode === 'fan' ? -90 : 0, .62); else if (X.mode === 'fan') X.cv.fit(); else { X.cv.fit(X.box, .62); X.cv.center(480, 0, v.k); } } else X.cv.apply();
    const id = r === 'person' && route[1], el = id && st.querySelector(`[data-p="${CSS.escape(id)}"][data-n=person]`); if (el) { el.classList.add('sel'); if (X.seenP !== id) { X.seenP = id; aim(el, X.want); X.want = 0; } } else X.seenP = ''; }
  if (st && group === 'places') { if (!S.world) fetch('world.json').then(r => r.json()).then(w => { S.world = w; if (GROUP[route[0]] === 'places' || route[0] === 'places') draw(); }).catch(() => say('Карта не загрузилась. Обновите страницу.'));
    X.cv = Atlas.canvas(st, X.map, [180, -760, 290, 170], { min: .25, max: 60, pad: small ? [110, 10, 130, 10] : [90, 40, 90, 40], onview: v => { pc({ k: v.k / 3 }); dots(P, v.k); } }); if (!X.map.set) X.cv.fit(); X.cv.apply(); dots(P, X.map.k, true); const c = r === 'place' && place(route[1]); if (c && X.seenL !== route[1]) { X.cv.center(Atlas.YX(c[0]), Atlas.YY(c[1]) + (small ? 300 / Math.max(X.map.k, 9) : 0), Math.max(X.map.k, 9), small ? 0 : -210); dots(P, X.map.k, true); } X.seenL = r === 'place' ? route[1] : ''; }
  const sd = $('side'), top = sd.scrollTop, k = r + route[1]; sd.hidden = !(r === 'person' || r === 'place'); if (!sd.hidden) { sd.innerHTML = r === 'person' ? sideP(P, route[1]) : sideL(P, route[1]); sd.scrollTop = X.sideFor === k ? top : 0; } X.sideFor = sd.hidden ? '' : k; openDoc(P);
}
function aim(el, k) { const b = el.getBBox(), m = el.transform?.baseVal.consolidate()?.matrix, x = b.x + b.width / 2 + (m?.e || 0), y = b.y + b.height / 2 + (m?.f || 0), v = X[X.mode], w = innerWidth, small = w <= 820, sx = x * v.k + v.x, sy = y * v.k + v.y; if (k || sx < 40 || sy < 90 || sx > w - (small ? 40 : 500) || sy > innerHeight * (small ? .25 : .9)) X.cv.center(x, small ? y + innerHeight * .33 / (k || v.k) : y, k || 0, small ? 0 : -220); }
function go(h, push = true) {
  const was = route, side = r => !!GROUP[r[0]]; $('search').hidden = true; $('menu').hidden = true; route = h.replace(/^#?\/?/, '').split('/').map(x => { try { return decodeURIComponent(x); } catch { return x; } }); if (!Object.hasOwn(V, route[0])) route = ['tree']; if (push) try { history.pushState(null, '', link(route)); } catch {}
  if (!side(was) && side(route)) X.from = was.map(encodeURIComponent).join('/'); if (!side(route)) X.from = ''; if (route[0] !== 'doc' || was[1] !== route[1]) { X.spot = -1; X.cmp = ''; }
  const y = scrollY; draw(); if (route[0] === 'doc') X.y ??= y; else if (was[0] === 'doc' && X.y !== undefined && route[0] === 'docs') scrollTo(0, X.y); else if (was[0] !== route[0] && (GROUP[was[0]] || was[0]) !== (GROUP[route[0]] || route[0]) || !side(route)) scrollTo(0, 0); if (route[0] !== 'doc') X.y = undefined;
}

const N = {
  menu: () => { const m = $('menu'); m.hidden = !m.hidden; $('logo').setAttribute('aria-expanded', !m.hidden); }, search: () => { $('search').hidden = false; $('q').value = ''; $('hits').innerHTML = hits(tree()); $('q').focus(); },
  person: d => go('person/' + encodeURIComponent(d.p)), place: d => go('place/' + encodeURIComponent(d.p)), who: d => Social.say(d.p, TF('Родители: {0}. ', tree().get(d.p)?.name)),
  near: d => { const c = d.ids.split('|').map(place), x = c.map(p => Atlas.YX(p[0])), y = c.map(p => Atlas.YY(p[1])), a = Math.min(...x), b = Math.min(...y); X.cv.fit([a, b, Math.max(...x) - a + .5, Math.max(...y) - b + .5], X.map.k * 1.5, innerWidth <= 820 ? [150, 70, 170, 70] : [160, 160, 160, 160]); dots(tree(), X.map.k, true); },
  shut: () => go(X.from && X.from !== route.join('/') ? X.from : GROUP[route[0]] || 'tree'), tab: d => { X.tab = d.k; draw(); $('side').querySelector(`[data-k=${d.k}]`)?.focus(); }, mode: d => { X.mode = d.k; X.seenP = ''; draw(); }, gal: d => { X.gal = d.k; draw(); scrollTo(0, 0); }, chron: d => { X.chron = d.k; draw(); scrollTo(0, 0); },
  root: d => { S.focus = d.p; X.fan.for = X.cols.for = ''; go('tree'); }, show: d => { X.want = 1; X.seenP = ''; if (!document.querySelector(`.stage [data-p="${CSS.escape(d.p)}"][data-n=person]`)) { X.mode = 'cols'; say('Этого человека нет среди прямых предков, поэтому открыты все родные.'); } draw(); if (innerWidth <= 820) go('tree'); },
  zoom: d => +d.k ? X.cv?.zoom(+d.k > 0 ? 1.35 : 1 / 1.35) : X.cv?.fit(), chap: d => $('ch' + d.i).scrollIntoView(), lang: d => I18N_SET(d.k),
  spot: d => { X.spot = X.spot === +d.i ? -1 : +d.i; openDoc(tree()); }, txt: d => { X.text = d.k; openDoc(tree()); }, cmp: d => { X.cmp = X.cmp === d.k ? '' : d.k; X.spot = -1; openDoc(tree()); }, vz: d => scans.forEach(s => s.c.zoom(+d.k > 0 ? 1.4 : 1 / 1.4)),
  tagon: () => { if (!can()) return Social.auth(); X.tag = { at: null }; $('tagbox').innerHTML = tagForm(); pins(); }, untag: () => { X.tag = null; $('tagbox').innerHTML = tagForm(); pins(); },
  step: n => { const L = items(tree()), i = L.findIndex(x => x.id === route[1]); go('doc/' + encodeURIComponent(L[(i + n + L.length) % L.length].id)); }, older: () => N.step(-1), newer: () => N.step(1),
};
document.addEventListener('click', e => { const b = e.target.closest?.('[data-n]'), a = e.target.closest?.('a[href^="#/"]'); if (!e.target.closest?.('.left')) $('menu').hidden = true; if (e.target.id === 'search') $('search').hidden = true; if (b) { e.preventDefault(); $('tip').hidden = true; N[b.dataset.n]?.(b.dataset); } else if (a && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go(a.getAttribute('href')); } });
document.addEventListener('change', e => { const g = e.target.dataset?.g; if (g === 'gens') { X.gens = +e.target.value; draw(); } if (g === 'era') { X.era = e.target.value; draw(); } if (e.target.id === 'me') { S.me = e.target.value; try { localStorage.setItem('me', S.me); } catch {} S.focus = ''; cache = null; X.fan.for = X.cols.for = ''; go('tree'); } });
$('main').addEventListener('input', e => { if (e.target.id === 'find') { const v = S.find = e.target.value, p = e.target.selectionStart; draw(); const f = $('find'); f.focus(); f.setSelectionRange(p, p); } });
$('q').oninput = () => { $('hits').innerHTML = hits(tree()); };
document.addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return; if ((e.metaKey || e.ctrlKey) && e.code === 'KeyK') { e.preventDefault(); return N.search(); } const s = $('search');
  if (e.key === 'Escape') { if (!s.hidden) { s.hidden = true; $('find-open').focus(); } else if (!$('menu').hidden) N.menu(); else if (GROUP[route[0]]) N.shut(); return; }
  if (!s.hidden) { const L = [...$('hits').querySelectorAll('a')], i = L.findIndex(a => a.classList.contains('on')); if (/^Arrow(Up|Down)$/.test(e.key) && L.length) { e.preventDefault(); L[i]?.classList.remove('on'); const n = L[(i + (e.key === 'ArrowDown' ? 1 : -1) + L.length) % L.length]; n.classList.add('on'); n.scrollIntoView({ block: 'nearest' }); } if (e.key === 'Enter' && document.activeElement === $('q')) (L[i] || L[0])?.click(); if (e.key === 'Tab') { const F = [$('q'), ...L]; if (document.activeElement === F[e.shiftKey ? 0 : F.length - 1]) { e.preventDefault(); F[e.shiftKey ? F.length - 1 : 0].focus(); } } return; }
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (route[0] === 'doc' && /^Arrow(Left|Right)$/.test(e.key)) N.step(e.key === 'ArrowLeft' ? -1 : 1);
  if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('g[data-n]')) { e.preventDefault(); N[e.target.dataset.n](e.target.dataset); } });
document.addEventListener('pointermove', e => { const g = e.pointerType === 'mouse' && !e.buttons && e.target.closest?.('[data-tip]'), t = $('tip'); if (!g) { t.hidden = true; return; } if (X.tip !== g || t.hidden) { X.tip = g; t.innerHTML = esc(g.dataset.tip) + (g.dataset.tip2 ? `<small>${esc(g.dataset.tip2)}</small>` : ''); t.hidden = false; } t.style.left = Math.min(innerWidth - t.offsetWidth - 8, e.clientX + 14) + 'px'; t.style.top = Math.min(innerHeight - t.offsetHeight - 8, e.clientY + 18) + 'px'; });
addEventListener('scroll', () => { if (route[0] !== 'itog') return; const L = [...document.querySelectorAll('.ticks a')]; let n = 0; L.forEach((a, i) => { if ($('ch' + i).getBoundingClientRect().top < innerHeight * .5) n = i; }); L.forEach((a, i) => a.classList.toggle('on', i === n)); }, { passive: true });
addEventListener('popstate', () => { if (S.ready) go(location.hash, false); });

// ── Связь с общей базой ──
Object.assign(Social, {
  people: (sel, first) => options(sel, first, p => p.id === SB.uid), person: id => tree().get(id)?.name || '',
  me: () => { setMe(); cacheNew = true; draw(true); }, changed: () => { cache = null; cacheNew = true; draw(true); },
  said: rec => { const id = rec.person; if (id && !rec.name) { X.tab = 'story'; go('person/' + encodeURIComponent(id)); } else go('tell'); say('Спасибо, рассказ записан.'); },
});
(async () => {
  $('langs').innerHTML = [['ru', 'Русский'], ['en', 'English'], ['lt', 'Lietuvių']].map(([k, t]) => `<button type="button" data-n="lang" data-k="${k}" aria-pressed="${k === LANG}" lang="${k}">${t}</button>`).join('');
  try { [S.base, S.arch] = await Promise.all(['family.json', 'archive.json'].map(async f => (await fetch(f)).json())); } catch { $('main').innerHTML = '<p class="wait">Древо не загрузилось. Проверьте связь и обновите страницу.</p>'; return; }
  const A = S.arch; for (const e of A.events) { e.t = T(e.t); e.d = T(e.d); } for (const l of Object.values(A.life)) for (const x of l) x[3] = T(x[3]); for (const k in A.more) A.more[k] = A.more[k].map(T); for (const p of Object.values(A.places)) p[2] = T(p[2]); for (const s of Object.values(A.src)) s[1] = T(s[1]);
  for (const d of A.docs) { for (const k of ['k', 'date', 't', 'd', 's', 'ref']) d[k] = T(d[k]); d.h.forEach(h => { h[0] = T(h[0]); }); }
  $('say-places').innerHTML = Object.values(A.places).map(p => `<option value="${esc(p[2])}">`).join('');
  setMe(); S.ready = true; go(location.hash, false); Social.start();
})();
