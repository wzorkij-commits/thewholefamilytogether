// Древо собирается каждый раз заново: люди из family.json, записи родных из общей базы, сам вошедший.
const LANG = window.LANG || 'ru';
const T = s => { if (!s || LANG === 'ru' || !window.TR) return s || ''; const r = TR(s); if (r !== s) return r; const c = s.replace(/[.]+$/, ''), q = TR(c); return q !== c ? q + s.slice(c.length) : s; };
const TF = (s, ...a) => T(s).replace(/\{(\d)\}/g, (m, i) => a[i]);
// Существительное при числе: три формы для русского и литовского, две для английского.
const NOUN = {
  person: { ru: ['человек', 'человека', 'человек'], en: ['person', 'people'], lt: ['žmogus', 'žmonės', 'žmonių'] },
  record: { ru: ['запись', 'записи', 'записей'], en: ['record', 'records'], lt: ['įrašas', 'įrašai', 'įrašų'] },
  gen: { ru: ['поколение', 'поколения', 'поколений'], en: ['generation', 'generations'], lt: ['karta', 'kartos', 'kartų'] },
  doc: { ru: ['документ', 'документа', 'документов'], en: ['document', 'documents'], lt: ['dokumentas', 'dokumentai', 'dokumentų'] },
  photo: { ru: ['фотография', 'фотографии', 'фотографий'], en: ['photo', 'photos'], lt: ['nuotrauka', 'nuotraukos', 'nuotraukų'] },
  tag: { ru: ['отметка', 'отметки', 'отметок'], en: ['tag', 'tags'], lt: ['žyma', 'žymos', 'žymų'] },
};
const noun = (n, k) => { const f = NOUN[k][LANG]; if (LANG === 'en') return f[n === 1 ? 0 : 1]; const a = n % 10, b = n % 100; if (a === 1 && b !== 11) return f[0]; if (LANG === 'lt') return a > 1 && (b < 10 || b > 20) ? f[1] : f[2]; return a > 1 && a < 5 && (b < 10 || b > 20) ? f[1] : f[2]; };
const count = (n, k) => n + ' ' + noun(n, k);

const Core = (() => {
  const norm = s => String(s || '').toLowerCase().replace(/ё/g, 'е').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const add = (P, p) => P.set(p.id, { name: '', kin: '', years: '', yr: '', bio: '', src: '', todo: '', parents: [], spouses: new Set(), facts: [], notes: [], ...p });
  function build(base, notes, prof, uid) {
    const P = new Map(), ids = new Set(base.map(b => b.id));
    for (const b of base) add(P, { ...b, yr: b.years, name: T(b.name), kin: T(b.kin), years: T(b.years), bio: T(b.bio), todo: T(b.todo), rk: b.kin, rn: b.name, base: true, parents: b.parents.filter(x => ids.has(x)) });
    for (const p of P.values()) for (const a of p.parents) for (const b of p.parents) if (a !== b) P.get(a).spouses.add(b);
    // Вошедший, которого на древе нет, встаёт к маме и папе, которых выбрал. Видит это только он сам.
    if (prof && uid && !(prof.person && P.has(prof.person)) && [prof.mother, prof.father].some(x => P.has(x))) add(P, { id: uid, name: prof.name, rn: prof.name, rk: '', own: true, parents: [prof.mother, prof.father].filter(x => P.has(x)) });
    for (const n of [...notes].reverse()) {
      let id = n.person && P.has(n.person) ? n.person : '';
      if (n.name) { const near = id; id = noteId(n); if (!P.has(id)) add(P, { id, name: n.name, rn: n.name, kin: n.kin || T('Из семейной копилки'), rk: n.kin || '', years: n.years || '', yr: n.years || '', bio: n.text || '', near, own: true }); }
      if (!id) continue;
      const p = P.get(id); p.notes.unshift(n); if (+n.year) p.facts.push({ year: +n.year, place: n.place || '', text: n.text || '', n });
    }
    return P;
  }
  // Тот же номер, что давала прежняя версия сайта: на него ссылаются уже сделанные отметки.
  const noteId = n => 'v' + String(n.id || (n.created_at || '') + '|' + (n.text || '').slice(0, 24)).replace(/\W/g, '').slice(-10);
  return { build, norm, noteId, years: p => p.years || '' };
})();

// Кем человек приходится тому, от чьего лица открыт сайт.
const Kin = (() => {
  const MUZH = new Set(['Илья', 'Никита', 'Фома', 'Миша', 'Гриша', 'Саша', 'Лёша', 'Алёша', 'Юра', 'Дима', 'Кузьма', 'Матас', 'Теодорас', 'Юргис', 'Витя', 'Серёжа']);
  const fem = p => /(бабушк|мать|матери|сестра|дочь|тёт|племянниц|жена|супруга|внучка|правнучка|прабабушк)/i.test(p.rk) ? true : /(дед|отец|брат|сын|дядя|племянник|муж|внук|правнук|прадед)/i.test(p.rk) ? false : (n => /[аяей]$/.test(n) && !MUZH.has(n))((p.rn || p.name).split(' ')[0]);
  const CO = { 2: 'двоюродн', 3: 'троюродн', 4: 'четвероюродн', 5: 'пятиюродн', 6: 'шестиюродн' }, cap = s => s.replace(/^./, m => m.toUpperCase());
  const up = (P, x) => { const m = new Map([[x, 0]]); for (const [a, d] of m) for (const b of P.get(a)?.parents || []) if (!m.has(b)) m.set(b, d + 1); return m; };
  function ru(P, i, me) {
    const p = P.get(i), f = fem(p), A = up(P, me), B = up(P, i), c = n => (CO[n] || 'дальн') + (f ? 'ая ' : 'ый ');
    if (A.has(i)) { const d = A.get(i), l = f ? ['Мать', 'Бабушка', 'Прабабушка', 'Прапрабабушка', 'Прапрапрабабушка'] : ['Отец', 'Дед', 'Прадед', 'Прапрадед', 'Прапрапрадед']; return l[d - 1] || `Предок в ${d}-м поколении`; }
    if (B.has(me)) { const d = B.get(me), l = f ? ['Дочь', 'Внучка', 'Правнучка', 'Праправнучка'] : ['Сын', 'Внук', 'Правнук', 'Праправнук']; return l[d - 1] || `Потомок в ${d}-м поколении`; }
    let a = 99, b = 99; for (const [k, d] of A) if (B.has(k) && d + B.get(k) < a + b) { a = d; b = B.get(k); }
    if (a < 99) {
      if (a === 1 && b === 1) return f ? 'Сестра' : 'Брат';
      if (a === b) return cap(c(a) + (f ? 'сестра' : 'брат'));
      if (a > b) { const k = a - b, n = k === 1 ? b : b + 1; return cap((n > 1 ? c(n) : '') + (k === 1 ? (f ? 'тётя' : 'дядя') : k === 2 ? (f ? 'бабушка' : 'дед') : k === 3 ? (f ? 'прабабушка' : 'прадед') : f ? 'прапрабабушка' : 'прапрадед')); }
      const k = b - a, e = f ? 'ая ' : 'ый '; return cap((a > 1 ? c(a) : '') + (k === 2 ? 'внучат' + e : k >= 3 ? 'правнучат' + e : '') + (f ? 'племянница' : 'племянник'));
    }
    return P.get(me).spouses.has(i) ? (f ? 'Жена' : 'Муж') : 'Родня по браку';
  }
  return { of: (P, i, me) => T(ru(P, i, me)) };
})();
