// Общее для всех: аккаунты, записи родных, комментарии и отметки на фотографиях. Живёт в Supabase, права проверяет база.
const SUPA = { url: 'https://hghefyizgitnojqbrdde.supabase.co', key: 'sb_publishable_-Yp8rphFMNJitzh5CqLE1A_vQo2iqp8', bucket: 'media' };
const $ = i => document.getElementById(i), esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = (k, v) => { try { v === undefined || v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); } catch {} };
const stored = k => { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch { return null; } };
let renewing = null;
const SB = {
  uid: '', mail: '', owner: false,
  get s() { return stored('sb'); }, set s(v) { store('sb', v); },
  get p() { return stored('prof'); }, set p(v) { store('prof', v); },
  drop() { SB.s = null; SB.p = null; SB.uid = ''; SB.owner = false; },
  head() { const h = { apikey: SUPA.key, 'Content-Type': 'application/json' }, s = SB.s; if (s?.access_token) h.Authorization = 'Bearer ' + s.access_token; return h; },
  keep(t) { SB.s = { access_token: t.access_token, refresh_token: t.refresh_token, expires_at: Math.floor(Date.now() / 1000) + (+t.expires_in || 3600) }; },
  // Пропуск живёт час: продлеваем заранее, чтобы человек оставался внутри.
  fresh() { const s = SB.s; if (!s?.access_token || (s.expires_at || 0) * 1000 > Date.now() + 60000) return Promise.resolve();
    return renewing = renewing || SB.auth('token?grant_type=refresh_token', { refresh_token: s.refresh_token })
      .then(async r => { if (r.ok) SB.keep(await r.json()); else if (r.status < 500 && r.status !== 429) { SB.drop(); Social.changed(); } }).catch(() => {}).finally(() => { renewing = null; }); },
  auth(path, body) { return fetch(SUPA.url + '/auth/v1/' + path, { method: 'POST', headers: { apikey: SUPA.key, 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); },
  async api(path, o = {}) { await SB.fresh(); return fetch(SUPA.url + path, { ...o, headers: { ...SB.head(), ...(o.headers || {}) } }); },
  async all(table) { const out = []; for (let k = 0; k < 20; k++) { const r = await SB.api(`/rest/v1/${table}?select=*&order=created_at.desc,id.desc&limit=1000&offset=${k * 1000}`); if (!r.ok) throw Error(table + ' ' + r.status); const a = await r.json(); out.push(...a); if (a.length < 1000) break; } return out; },
  async add(table, rec) { const r = await SB.api('/rest/v1/' + table, { method: 'POST', headers: { Prefer: 'return=representation' }, body: JSON.stringify(rec) }); if (!r.ok) throw Object.assign(Error(table), { status: r.status }); return (await r.json())[0]; },
  async rpc(name, args) { const r = await SB.api('/rest/v1/rpc/' + name, { method: 'POST', body: JSON.stringify(args) }); if (!r.ok) throw Error(name + ' ' + r.status); return r.status === 204 ? null : r.json(); },
  async load() {
    const h = new URLSearchParams(location.hash.slice(1)); if (h.get('access_token')) { SB.keep(Object.fromEntries(h)); history.replaceState(null, '', location.pathname + location.search); }
    if (!SB.s?.access_token) { SB.drop(); return null; }
    try { const r = await SB.api('/auth/v1/user'); if (!r.ok) { if (r.status === 401 || r.status === 403) SB.drop(); return SB.p; }
      const u = await r.json(); SB.uid = u.id; SB.mail = u.email;
      const [q, a] = await Promise.all([SB.api('/rest/v1/profiles?select=*&id=eq.' + u.id), SB.api('/rest/v1/family_admins?select=user_id')]);
      if (q.ok) SB.p = (await q.json())[0] || null; if (a.ok) SB.owner = (await a.json()).length > 0; } catch {}
    return SB.p; },
  async signIn(email, password) { const r = await SB.auth('token?grant_type=password', { email, password }); if (!r.ok) return r.status === 429 ? 'busy' : r.status < 500 ? 'wrong' : 'server'; SB.keep(await r.json()); await SB.load(); return ''; },
  family(body) { return SB.api('/functions/v1/family', { method: 'POST', body: JSON.stringify(body) }); },
  async join(email, password) { const r = await SB.family({ action: 'join', email, password }); if (!r.ok) return (await r.json().catch(() => ({}))).error || 'server'; return SB.signIn(email, password); },
  async out() { try { await SB.api('/auth/v1/logout?scope=local', { method: 'POST' }); } catch {} SB.drop(); try { localStorage.removeItem('me'); localStorage.removeItem('mode'); } catch {} location.reload(); },
};
const can = () => !!(SB.s && SB.uid && SB.p && SB.p.status !== 'refused');
const dt = t => t ? String(t).slice(0, 10).split('-').reverse().join('.') : '';
const waitOf = n => n.author && n.author === SB.uid && SB.p?.status === 'pending' ? ' <span class="m">видно только вам, пока Василий не подтвердит</span>' : '';
const delOf = (t, n) => n.author && n.author === SB.uid || SB.owner ? `<button type="button" class="lnk" data-del="${t}|${n.id}">Удалить</button>` : '';
const mUrl = k => `${SUPA.url}/storage/v1/object/public/${SUPA.bucket}/${k}`;
const media = n => { const a = Array.isArray(n.media) ? n.media.slice() : []; if (n.photo && !/^ph\d\d$/.test(n.photo)) a.push({ key: n.photo, type: 'image/jpeg' }); return a.filter(m => m?.key).map(m => ({ key: String(m.key), type: String(m.type || '') })); };

const Social = (() => {
  const D = { notes: [], cm: {}, tg: {}, changed: () => {}, people: () => '', name: id => id, person: () => '' };
  D.load = async () => {
    const [n, c, t, m] = await Promise.allSettled([SB.all('notes'), SB.all('comments'), SB.all('photo_tags'), SB.owner ? SB.all('profiles') : null]);
    D.members = m.status === 'fulfilled' ? m.value : null;
    if (n.status === 'fulfilled') D.notes = n.value;
    if (c.status === 'fulfilled') { D.cm = {}; for (const x of c.value) (D.cm[x.kind + '|' + x.target] ||= []).unshift(x); }
    // Одного человека на одном снимке могли отметить двое: показываем того, у кого есть место на снимке.
    if (t.status === 'fulfilled') { D.tg = {}; for (const x of t.value) (D.tg[x.photo] ||= []).unshift(x);
      for (const f in D.tg) { const seen = new Set(), l = D.tg[f]; D.tg[f] = [...l.filter(x => !x.person || x.x !== null), ...l.filter(x => x.person && x.x === null)].filter(x => !x.person || !seen.has(x.person) && seen.add(x.person)); } }
    D.fail = [n, c, t].some(x => x.status === 'rejected'); D.changed();
  };
  const note = (e, t) => { e.textContent = t || ''; e.hidden = !t; };

  // ── Комментарии ──
  const inner = (key, open) => { const a = D.cm[key] || [];
    return `${a.length || key[0] === 'p' ? `<h3>Комментарии${a.length ? `<span class="n">${a.length}</span>` : ''}</h3>` : ''}${a.map(c => `<div class="c1"><p translate="no">${esc(c.body)}</p><div class="m"><span translate="no">${esc(c.author_name)}</span> · ${dt(c.created_at)}${waitOf(c)}${delOf('comments', c)}</div></div>`).join('')}
    ${open ? `<textarea maxlength="2000" rows="3" aria-label="Ваш комментарий" placeholder="Ваш комментарий"></textarea><p class="warn" role="status" hidden></p><div class="bar"><button type="button" class="dark" data-cmsend>Отправить</button><button type="button" data-cmopen="">Отмена</button></div>` : `<div class="bar"><button type="button" data-cmopen="1">Комментировать</button></div>`}`; };
  D.box = (kind, id) => `<div class="cm" data-cm="${kind}|${esc(id)}">${inner(kind + '|' + id)}</div>`;
  const drawCm = (e, open) => { e.innerHTML = inner(e.dataset.cm, open); if (open) e.querySelector('textarea').focus(); };
  async function sendCm(box) {
    const t = box.querySelector('textarea'), n = box.querySelector('.warn'), body = t.value.trim(); if (!body) return note(n, 'Напишите пару слов.');
    const key = box.dataset.cm, k = key.indexOf('|'), b = box.querySelector('[data-cmsend]'); b.disabled = true;
    try { const c = await SB.add('comments', { kind: key.slice(0, k), target: key.slice(k + 1), body }); (D.cm[key] ||= []).push(c); for (const e of document.querySelectorAll('[data-cm]')) if (e.dataset.cm === key) drawCm(e, false); }
    catch { note(n, 'Не отправилось. Проверьте связь и попробуйте ещё раз.'); b.disabled = false; }
  }
  D.tag = async t => { try { await SB.add('photo_tags', t); } catch (e) { if (e.status !== 409) return false; } await D.load(); return true; };
  D.untag = id => SB.api('/rest/v1/photo_tags?id=eq.' + id, { method: 'DELETE' }).catch(() => {});

  document.addEventListener('click', async e => {
    const b = e.target.closest?.('[data-cmopen],[data-cmsend],[data-del],[data-close],[data-say],[data-auth],[data-copy]'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); const d = b.dataset;
    if ('close' in d) b.closest('dialog').close();
    else if ('auth' in d) D.auth();
    else if ('say' in d) D.say(d.say, d.txt);
    else if ('copy' in d) { try { await navigator.clipboard.writeText(d.copy); b.textContent = T('Скопировано'); } catch {} }
    else if ('cmsend' in d) sendCm(b.closest('[data-cm]'));
    else if ('cmopen' in d) { if (d.cmopen && !can()) return D.auth(); drawCm(b.closest('[data-cm]'), !!d.cmopen); }
    else if (!d.sure) { d.sure = 1; b.textContent = T('Точно удалить?'); }
    else { b.disabled = true; const [t, id] = d.del.split('|'); try { const r = await SB.api(`/rest/v1/${t}?id=eq.${id}`, { method: 'DELETE' }); if (!r.ok) throw 0; await D.load(); } catch { b.textContent = T('Не удалилось'); b.disabled = false; } }
  }, true);

  // ── Рассказать ──
  let files = []; const LIM = { image: 8, audio: 20, video: 50 };
  D.say = (id, txt) => { if (!can()) return D.auth(); $('say-who2').innerHTML = D.people('', 'Человека нет на древе'); $('say-who2').value = id || '';
    for (const k of ['new', 'years', 'kin', 'place', 'year', 'txt', 'src']) $('say-' + k).value = ''; if (txt) $('say-txt').value = txt; files = []; $('say-prev').innerHTML = ''; $('say-img').value = ''; note($('say-note')); newOne(); $('say').showModal(); $('say-txt').focus(); };
  const newOne = () => { $('say-more').open = !$('say-who2').value; };
  $('say-who2').onchange = newOne;
  $('say-img').onchange = e => { files = []; const bad = [];
    for (const f of [...e.target.files].slice(0, 5)) { const k = f.type.split('/')[0]; if (!LIM[k]) bad.push(f.name + ': ' + T('не фотография, не звук и не видео')); else if (f.size > LIM[k] * 1048576) bad.push(f.name + ': ' + TF('больше {0} МБ', LIM[k])); else files.push(f); }
    note($('say-note'), bad.join('; ')); $('say-prev').innerHTML = files.map(f => { const u = URL.createObjectURL(f), k = f.type.split('/')[0]; return k === 'image' ? `<img src="${u}" alt="">` : k === 'audio' ? `<audio controls src="${u}"></audio>` : `<video controls playsinline src="${u}"></video>`; }).join(''); };
  async function upload(f) { const ext = (f.name.split('.').pop() || 'jpg').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin', key = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
    const r = await SB.api(`/storage/v1/object/${SUPA.bucket}/${key}`, { method: 'POST', headers: { 'Content-Type': f.type || 'application/octet-stream', 'x-upsert': 'false' }, body: f }); if (!r.ok) throw 0; return key; }
  $('say-f').onsubmit = async e => { e.preventDefault(); const g = k => $('say-' + k).value.trim() || null, y = +g('year') || null;
    const rec = { person: g('who2'), name: g('new'), years: g('years'), kin: g('kin'), place: g('place'), year: y, text: g('txt'), src: g('src') };
    if (!rec.text && !files.length) return note($('say-note'), 'Напишите пару слов или приложите файл.');
    $('say-send').disabled = true; note($('say-note'), files.length ? 'Отправляю файлы…' : 'Отправляю…');
    try { if (files.length) { rec.media = []; for (const f of files) rec.media.push({ key: await upload(f), type: f.type, name: f.name.slice(0, 80) }); }
      await SB.add('notes', rec); $('say').close(); await D.load(); D.said(rec); }
    catch { note($('say-note'), 'Не отправилось. Проверьте связь и попробуйте ещё раз.'); } finally { $('say-send').disabled = false; } };

  // ── Вход и профиль ──
  let join = true, asked = false; const warn = t => note($('auth-note2'), t);
  const tab = j => { join = j; $('auth-tnew').setAttribute('aria-pressed', j); $('auth-tin').setAttribute('aria-pressed', !j); $('auth-go').textContent = T(j ? 'Создать аккаунт' : 'Войти'); $('auth-pass').autocomplete = j ? 'new-password' : 'current-password'; $('auth-lost').hidden = j; note($('auth-note')); };
  D.auth = () => { const on = !!(SB.s && SB.uid); $('auth-step1').hidden = on; $('auth-step2').hidden = !on; warn();
    if (on) fill(); else { tab(!stored('had')); if (!asked) { asked = true; SB.api('/auth/v1/settings').then(async r => { if (r.ok && (await r.json()).external?.google) $('auth-gw').hidden = false; }).catch(() => {}); } }
    if (!$('auth').open) $('auth').showModal(); };
  function fill() { const p = SB.p || {}; $('auth-h').textContent = T('Ваш профиль');
    $('auth-me').innerHTML = D.people(p.person, 'Меня там ещё нет'); $('auth-mom').innerHTML = D.people(p.mother, 'Не из этой семьи'); $('auth-dad').innerHTML = D.people(p.father, 'Не из этой семьи');
    $('auth-name').value = p.name || ''; $('auth-par').hidden = !!$('auth-me').value; $('auth-inv').value = stored('inv') || '';
    if (p.status === 'pending') warn('Василий ещё не подтвердил вас: пока ваши записи видите только вы.'); if (p.status === 'refused') warn('Василий не подтвердил этот аккаунт: писать с него нельзя.'); }
  $('auth-tnew').onclick = () => tab(true); $('auth-tin').onclick = () => tab(false); $('auth-out').onclick = () => SB.out();
  $('auth-me').onchange = () => { $('auth-par').hidden = !!$('auth-me').value; };
  $('auth-google').onclick = () => { location.href = `${SUPA.url}/auth/v1/authorize?provider=google&redirect_to=${encodeURIComponent(location.origin + '/')}`; };
  $('auth').querySelector('form').onsubmit = e => { e.preventDefault(); $($('auth-step1').hidden ? 'auth-save' : 'auth-go').click(); };
  $('auth-go').onclick = async () => { const m = $('auth-mail').value.trim(), w = $('auth-pass').value, no = t => note($('auth-note'), t);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) return no('Проверьте адрес почты.'); if (w.length < 8) return no('Пароль короче 8 знаков.');
    no(); $('auth-go').disabled = true; let r = 'server'; try { r = await (join ? SB.join(m, w) : SB.signIn(m, w)); } catch {} $('auth-go').disabled = false;
    if (r) return no({ exists: 'Аккаунт с этой почтой уже есть: нажмите «Войти» выше.', wrong: 'Почта или пароль не подошли.', password: 'Этот пароль слишком простой, придумайте другой.', email: 'Проверьте адрес почты.', busy: 'Слишком много попыток. Попробуйте позже.' }[r] || 'Не получилось. Проверьте связь и попробуйте ещё раз.');
    $('auth-pass').value = ''; store('had', 1); const inv = stored('inv') && (SB.p?.status === 'pending' || !SB.owner); if (SB.p) { D.me(); await D.load(); if (inv) D.auth(); else $('auth').close(); } else D.auth(); };
  $('auth-save').onclick = async () => { const name = $('auth-name').value.trim(); if (name.length < 2) return warn('Впишите, как вас зовут.'); const me = $('auth-me').value; $('auth-save').disabled = true;
    try { const p = await SB.rpc('save_profile', { p_name: name, p_person: me, p_mother: me ? '' : $('auth-mom').value, p_father: me ? '' : $('auth-dad').value, p_invite: $('auth-inv').value.trim(), p_lang: LANG });
      store('inv', null); await SB.load(); D.me(); await D.load(); if (p.status === 'approved') $('auth').close(); else warn('Готово, аккаунт создан. Ваши записи увидят все, как только Василий вас подтвердит.'); }
    catch { warn('Не получилось сохранить. Попробуйте ещё раз.'); } $('auth-save').disabled = false; };

  // ── Админка ──
  D.members = null;
  D.waiting = () => (D.members || []).filter(p => p.status === 'pending').length;
  D.adminHTML = () => { const L = D.members; if (!L) return '<p>Список не загрузился. Обновите страницу.</p>';
    const b = (k, id, t, c = '') => `<button type="button" class="${c}" data-adm="${k}" data-id="${id}">${t}</button>`, bit = (t, id) => { const n = id && D.person(id); return n ? ` <span>${t}</span> <span>${esc(n)}</span>.` : ''; };
    const row = (p, x) => `<div class="box"><b translate="no">${esc(p.name)}</b><div class="m"><span translate="no">${esc(p.email || '')}</span> · <span>${dt(p.created_at)}</span></div><div class="m">${bit('На древе:', p.person)}${bit('Мама:', p.mother)}${bit('Папа:', p.father)}</div><div class="bar">${x}</div></div>`;
    const w = L.filter(p => p.status === 'pending'), r = L.filter(p => p.status !== 'pending');
    return `<h2>Просятся на сайт<span class="n">${w.length}</span></h2>${w.map(p => row(p, b('ok', p.id, 'Принять', 'dark') + b('no', p.id, 'Отклонить'))).join('') || '<p>Заявок нет.</p>'}
    <h2>Пригласить родных</h2><p>Ссылка-приглашение действует 30 дней и подходит до 50 человек: её можно послать в семейный чат. Все, кто придёт по ней, приняты сразу.</p><div class="bar">${b('inv', '', 'Создать приглашение', 'dark')}${b('stop', '', 'Отключить все ссылки')}</div><p id="inv-out" class="m"></p>
    <h2>Уже зарегистрированы<span class="n">${r.length}</span></h2>${r.map(p => row(p, p.id === SB.uid ? '<span class="m">Это вы</span>' : p.status === 'refused' ? '<span class="m">Отклонён</span>' + b('ok', p.id, 'Принять') : b('no', p.id, 'Отклонить') + b('pw', p.id, 'Новый пароль'))).join('')}`; };
  document.addEventListener('click', async e => { const b = e.target.closest?.('[data-adm]'); if (!b) return; const k = b.dataset.adm, id = b.dataset.id, old = b.textContent; b.disabled = true;
    try {
      if (k === 'ok' || k === 'no') { await SB.rpc('decide', { p_id: id, p_ok: k === 'ok' }); return D.load(); }
      if (k === 'inv') { const c = [...crypto.getRandomValues(new Uint8Array(14))].map(v => 'abcdefghjkmnpqrstuvwxyz23456789'[v % 31]).join(''); const r = await SB.api('/rest/v1/invites', { method: 'POST', body: JSON.stringify({ code: c, created_by: SB.mail }) }); if (!r.ok) throw 0;
        const u = location.origin + '/?invite=' + c; $('inv-out').innerHTML = `<code>${esc(u)}</code> <button type="button" class="lnk" data-copy="${esc(u)}">Скопировать</button>`; }
      if (k === 'stop') { const r = await SB.api('/rest/v1/invites?role=eq.member', { method: 'DELETE' }); if (!r.ok) throw 0; $('inv-out').textContent = T('Старые ссылки больше не работают.'); }
      if (k === 'pw') { const r = await SB.family({ action: 'reset', id }); if (!r.ok) throw 0; const w = (await r.json()).password; b.outerHTML = `<span>Новый пароль:</span> <code>${esc(w)}</code>`; }
    } catch { b.textContent = T('Не получилось'); setTimeout(() => { b.textContent = old; }, 3000); } b.disabled = false; });

  D.start = async () => { const inv = new URLSearchParams(location.search).get('invite'); if (inv) { store('inv', inv.slice(0, 24)); history.replaceState(null, '', location.pathname + location.hash); }
    const p = await SB.load(); D.me(); await D.load(); if (stored('inv') && !(p?.status === 'approved' && !inv) || SB.uid && !p) D.auth(); };
  return D;
})();
