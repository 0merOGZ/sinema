/* Haftalık vizyon listesi çözümleyici (arayüzden bağımsız). Tarayıcıda MANTIK.vizyon, Node'da require("./vizyon.js") */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const m = factory(node ? require("./tarih.js") : root.MANTIK.tarih);
  if (node) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.vizyon = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function (TT) {
  const { normT } = TT;
  const low = s => String(s ?? "").toLocaleLowerCase("tr-TR");
  /* ---------- v5.8: film kimliği — "2 Aile Arasında", "Aile Arasında 2", "2 AİLE ARASINDA" aynı film ---------- */
  const ROMAN = { ii: "2", iii: "3", iv: "4", v: "5", vi: "6" };
  /** karşılaştırma anahtarı: küçük harf, Türkçe harfler sade (ç→c, ı→i…), noktalama yok, kelimeler sıralı */
  function filmKey(n) {
    const s = low(n).normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/ı/g, "i").replace(/&/g, " ve ").replace(/[^a-z0-9]+/g, " ").trim();
    return s ? s.split(" ").map(w => ROMAN[w] || w).sort().join(" ") : "";
  }
  /** iki adın benzerliği 0–1 (harf ikilileri, Dice) */
  function filmSim(a, b) {
    const x = filmKey(a).replace(/ /g, ""), y = filmKey(b).replace(/ /g, ""); if (!x || !y) return 0; if (x === y) return 1;
    const bg = s => { const m = new Map(); for (let i = 0; i < s.length - 1; i++) { const k = s.slice(i, i + 2); m.set(k, (m.get(k) || 0) + 1); } return m; };
    const A = bg(x), B = bg(y); let n = 0; for (const [k, v] of A) n += Math.min(v, B.get(k) || 0);
    return (2 * n) / Math.max(1, x.length - 1 + y.length - 1);
  }
  /** katalogda eşleşme: { f, exact } ya da benzer aday { f, score } ya da null */
  function matchFilm(name, films, min = .8) {
    const k = filmKey(name); if (!k) return null;
    const ex = (films || []).find(f => filmKey(f.name) === k); if (ex) return { f: ex, exact: true, score: 1 };
    let best = null; for (const f of films || []) { const sc = filmSim(name, f.name); if (sc >= min && (!best || sc > best.score)) best = { f, exact: false, score: sc }; }
    return best;
  }
  /** katalogdaki olası çift kayıtlar: [[film, film…]] */
  function dupGroups(films, min = .88) {
    const L = films || [], seen = new Set(), out = [], nm = f => cleanName(f.name).name || f.name;
    L.forEach((f, i) => { if (seen.has(f.id)) return; const g = [f]; for (let j = i + 1; j < L.length; j++) if (!seen.has(L[j].id) && filmSim(nm(f), nm(L[j])) >= min) { g.push(L[j]); seen.add(L[j].id); }
      if (g.length > 1) { seen.add(f.id); out.push(g); } });
    return out;
  }
  /** afiş için kısa dil etiketi: TÜRKÇE DUBLAJ → DUBLAJ, ALTYAZI → ALTYAZILI */
  function langShort(s) {
    const t = low(s).trim(); if (!t) return "";
    const d3 = /\b3d\b/.test(t) ? "3D " : "";
    if (/dubla|\bdub\b/.test(t)) return d3 + "DUBLAJ";
    if (/altyaz|\balt\b/.test(t)) return d3 + "ALTYAZILI";
    if (/orijinal|\borj\b|original/.test(t)) return d3 + "ORİJİNAL";
    if (/türkçe|turkce|\btr\b/.test(t)) return d3 + "TÜRKÇE";
    return String(s).trim().toLocaleUpperCase("tr-TR");
  }

  const LANG = /(?<![\p{L}\d])(tr\s*dublaj|türkçe\s*dublaj|dublaj|türkçe|altyazılı|altyazı|orijinal|orj\.?|dub\.?|alt\.?|2d|3d|imax|4dx)(?![\p{L}\d])/gu;
  const WEEK = /(?<![\p{L}\d])(\d{1,2})\s*\.?\s*hafta(?![\p{L}])/u;
  const TIME = /\b([01]?\d|2[0-3])[:.]([0-5]\d)(?::\d{2})?\b/g;
  /** küçük harfe çevrilmiş kopyada arar, bulunanları asıl metinden çıkarır (Türkçe İ/ı uzunluğu korunur) */
  function takeAll(rest, re) {
    const lw = low(rest), found = []; let out = rest;
    if (lw.length !== rest.length) { const m = lw.match(re) || []; return { found: m, rest: low(rest).replace(re, " ") }; }
    for (const m of lw.matchAll(re)) { found.push(rest.substr(m.index, m[0].length)); out = out.slice(0, m.index) + " ".repeat(m[0].length) + out.slice(m.index + m[0].length); }
    return { found, rest: out };
  }
  const TIME1 = /\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/;
  const timesIn = s => [...String(s).matchAll(TIME)].map(m => TT.normT(m[1] + ":" + m[2])).filter(Boolean);
  /** film hücresinden hafta ve dil sözcüklerini ayıklar */
  function cleanName(txt) {
    let rest = String(txt || ""); const wm = low(rest).match(WEEK); let week = 0;
    if (wm) { week = +wm[1]; const i = low(rest).indexOf(wm[0]); rest = rest.slice(0, i) + " " + rest.slice(i + wm[0].length); }
    const lg = takeAll(rest, LANG); rest = lg.rest;
    const langs = [...new Set(lg.found.map(x => x.trim()).filter(x => !/^2d$/i.test(x)))];
    const name = rest.replace(/[()\[\]|]+/g, " ").replace(/\s[-–—]\s/g, " ").replace(/\s+/g, " ").replace(/^[\s\-–—:,.]+|[\s\-–—:,.]+$/g, "").trim();
    return { name, week, langs };
  }
  /* ---------- v5.8: Excel tablosu (başlık satırlı) ---------- */
  function headerRoles(cells) {
    const L = cells.map(c => low(c).trim()), isFilm = x => /^film(\s*ad[ıi])?$/.test(x);
    if (!L.some(isFilm) || !L.some(x => x.includes("salon") || x.includes("seans"))) return null;
    let prev = ""; return L.map(x => {
      let r = !x ? (prev === "t" || prev === "l" ? prev : "") : isFilm(x) ? "f" : x.includes("şirket") || x.includes("dağıtım") ? "co" : x.includes("salon") ? "h" : x.includes("süre") ? "d"
        : x.includes("hafta") ? "w" : x === "dil" || x.startsWith("dil ") ? "lg" : x.includes("format") ? "fm" : x.includes("seans") || x.includes("saat") ? "t" : /cum|ctesi|cmt|gece/.test(x) ? "l" : "";
      prev = r; return r; });
  }
  function parseTable(lines, roles, hallFor) {
    const out = []; let curHall = null;
    for (const raw of lines) {
      if (!raw.trim()) continue; const c = raw.split("\t"), get = k => c.filter((_, i) => roles[i] === k).join(" ").trim();
      if (headerRoles(c)) continue;
      const hc = get("h"); if (hc) { const m = hc.match(/(\d{1,2})/); curHall = m ? hallFor(+m[1]) || { missing: +m[1] } : { missing: hc }; }
      const fc = get("f"); if (!fc) continue; const cn = cleanName(fc); if (!cn.name) continue;
      const times = [...new Set(c.filter((_, i) => roles[i] === "t").flatMap(timesIn))], late = [...new Set(c.filter((_, i) => roles[i] === "l").flatMap(timesIn))].filter(t => !times.includes(t));
      const dm = get("d").match(/(\d{2,3})/), wm = get("w").match(/(\d{1,2})/), lang = get("lg") || cn.langs.join(" ");
      out.push({ hall: curHall, name: cn.name, dur: dm ? +dm[1] : 0, lang, times, late, week: wm ? +wm[1] : cn.week, format: get("fm").toLocaleUpperCase("tr-TR"), company: get("co").toLocaleUpperCase("tr-TR") });
    }
    return out;
  }
  /** [{hall, name, dur, lang, times[], late[], week, format, company}] — salon bulunamazsa hall = {missing: no}.
      Biçimler: dağıtımdan gelen Excel tablosu (başlık satırıyla), "SALON 1" başlıklı satırlar, "3 | Film | 120 | 12:00" */
  function parseVizyon(txt, halls) {
    const hallFor = n => halls.find(h => h.no === n) || halls.find(h => new RegExp(`\\b${n}\\b`).test(h.name));
    const lines = String(txt).split(/\r?\n/), hi = lines.findIndex(l => l.includes("\t") && headerRoles(l.split("\t")));
    if (hi >= 0) return parseTable(lines.slice(hi + 1), headerRoles(lines[hi].split("\t")), hallFor);
    const out = []; let curHall = null, curFilm = null;
    for (let raw of lines) {
      let line = raw.trim(); if (!line) continue;
      const sh = line.match(/^s\s*(\d{1,2})(?:\s*\/\s*[\p{L}\d]+)?(?:\s*[|;\t:,]\s*|\s+)(.*)$/iu);
      const hm = line.match(/^(?:salon\s*)?(\d{1,2})\s*[|;\t:.)-]\s*(.*)$/i), sm = line.match(/^salon\s*(\d{1,2})\b\s*[:\-–|]?\s*(.*)$/i);
      if (sm) { curHall = hallFor(+sm[1]) || { missing: +sm[1] }; line = sm[2].trim(); curFilm = null; if (!line) continue; }
      else if (sh) { curHall = hallFor(+sh[1]) || { missing: +sh[1] }; line = sh[2].trim(); if (!line) continue; }
      else if (hm && /\d{1,2}[:.]\d{2}/.test(hm[2]) && !/^\d{1,2}[:.]\d{2}/.test(line)) { curHall = hallFor(+hm[1]) || { missing: +hm[1] }; line = hm[2].trim(); }
      // sekmeli satır (başlıksız Excel): kapasite gibi yalın sayılar ve filmden sonraki yazılar (şirket) atılır
      if (line.includes("\t")) { let named = false; line = line.split("\t").map(x => x.trim()).filter(x => {
          if (!x) return false; if (/^\d{1,4}$/.test(x) && !/^\d{1,2}[:.]\d{2}$/.test(x)) return false;
          if (TIME1.test(x) || /\d\s*(dk|dak)/i.test(x) || WEEK.test(low(x)) || /^(2d|3d|imax|4dx)$/i.test(x) || cleanName(x).langs.length && !cleanName(x).name) return true;
          if (named) return false; named = true; return true; }).join(" | "); }
      const times = timesIn(line);
      let rest = line.replace(TIME, " ");
      const durM = rest.match(/(\d{2,3})\s*(?:dk|dak|dakika|min|')(?![\p{L}])|\|\s*(\d{2,3})\s*\|/iu); let dur = durM ? +(durM[1] || durM[2]) : 0; if (durM) rest = rest.replace(durM[0], " | ");
      const cn = cleanName(rest), langs = cn.langs; let name = cn.name.replace(/\s*\|\s*/g, " ").replace(/\s+/g, " ").trim();
      if (!times.length) { if (name) curFilm = { name, dur, lang: langs.join(" "), week: cn.week }; continue; }
      let week = cn.week;
      if (!name && curFilm) { name = curFilm.name; dur = dur || curFilm.dur; week = week || curFilm.week; if (!langs.length && curFilm.lang) langs.push(curFilm.lang); }
      out.push({ hall: curHall, name, dur, lang: langs.join(" "), times, late: [], week, format: "", company: "" });
    }
    return out;
  }

  /* ---------- v5.3: vizyon programı (Cuma–Perşembe ya da tek gün) ----------
     prog = { id, a, b (ymd), active, lateDays: [5, 6] (0 = Pazar), notes,
              films: [{ f (film id), week, files: [hallId] }],
              rows: [{ id, hall, f, lang, times: [], late: [] }] }   late: yalnızca lateDays günlerinde (ör. Cuma–Cumartesi gece seansı) */
  const { addDays, dow, seansOrder } = TT;
  const FRI = 5, LATE_DEF = [5, 6];
  /** verilen günden önceki (ya da aynı) Cuma: vizyon haftasının ilk günü */
  const fridayOf = d => addDays(d, -((dow(d) - FRI + 7) % 7));
  const covers = (p, d) => !!p && p.a <= d && d <= p.b;
  const span = p => Math.round((new Date(p.b + "T12:00") - new Date(p.a + "T12:00")) / 864e5);
  /** o gün satışta olan program: kapsayan aktif programlardan en kısası (tek günlük program haftalığı ezer), eşitse en son kaydedilen */
  function progFor(progs, d) {
    const L = (progs || []).filter(p => p.active && covers(p, d));
    L.sort((x, y) => span(x) - span(y) || String(y.upd || y.at || "").localeCompare(String(x.upd || x.at || "")));
    return L[0] || null;
  }
  const isLate = (p, d) => (p.lateDays || LATE_DEF).includes(dow(d));
  /** satırın o günkü saatleri (gece seansı yalnızca seçili günlerde), sıralı ve tekrarsız */
  function rowTimes(p, r, d, hour = 4) {
    const ts = [...(r.times || []), ...(d == null || isLate(p, d) ? r.late || [] : [])];
    return [...new Set(ts.filter(Boolean))].sort((a, b) => seansOrder(a, hour) - seansOrder(b, hour));
  }
  /** günün seans programı: { salonId: [{ t, film, lang }] } (eski ST().schedule biçimi) */
  function daySchedule(p, d, filmLang = () => "", hour = 4) {
    const out = {};
    for (const r of p.rows || []) { if (!r.hall) continue; const L = out[r.hall] = out[r.hall] || [];
      for (const t of rowTimes(p, r, d, hour)) { const x = L.find(s => s.t === t); const v = { t, film: r.f || "", lang: r.lang || filmLang(r.f) || "" }; if (x) Object.assign(x, v); else L.push(v); } }
    for (const k of Object.keys(out)) out[k].sort((a, b) => seansOrder(a.t, hour) - seansOrder(b.t, hour));
    return out;
  }
  /** önceki programdan filmler: hafta bir artar, dosya işaretleri kalır; withRows ise salon ve seanslar da gelir */
  function copyFrom(prev, withRows, newId) {
    const films = (prev.films || []).map(x => ({ f: x.f, week: (+x.week || 0) + 1, files: [...(x.files || [])] }));
    const rows = withRows ? (prev.rows || []).map(r => ({ ...r, id: newId(), times: [...(r.times || [])], late: [...(r.late || [])] })) : [];
    return { films, rows };
  }
  /** kontroller: çakışma (salon hazır değilken başlayan seans), dosyası işaretlenmemiş salon, saatsiz satır, programda olmayan film.
      info(filmId, t) → { pre, dur, mola, clean } ya da null */
  function checks(p, info, hour = 4) {
    const out = [], order = t => seansOrder(t, hour), F = new Map((p.films || []).map(x => [x.f, x]));
    for (const r of p.rows || []) {
      if (!r.hall) out.push({ k: "salon", row: r.id, msg: "salon seçilmemiş" });
      if (!r.f) out.push({ k: "film", row: r.id, msg: "film seçilmemiş" });
      else if (!F.has(r.f)) out.push({ k: "film", row: r.id, msg: "film programın film listesinde yok" });
      if (!(r.times || []).length && !(r.late || []).length) out.push({ k: "saat", row: r.id, msg: "seans saati yok" });
      if (r.f && r.hall && F.has(r.f) && !(F.get(r.f).files || []).includes(r.hall)) out.push({ k: "dosya", row: r.id, hall: r.hall, f: r.f, msg: "bu salonda filmin dosyası işaretli değil" });
    }
    // çakışma: normal gün ve gece seanslı gün ayrı ayrı (aynı uyarı bir kez)
    const seen = new Set();
    for (const late of [false, true]) {
      const by = {}; for (const r of p.rows || []) { if (!r.hall) continue; const ts = [...(r.times || []), ...(late ? r.late || [] : [])];
        for (const t of ts) (by[r.hall] = by[r.hall] || []).push({ t, f: r.f, row: r.id }); }
      for (const [hall, L] of Object.entries(by)) {
        L.sort((a, b) => order(a.t) - order(b.t));
        L.forEach((s, i) => { const nx = L[i + 1]; if (!nx) return; const k = `${hall}|${s.t}|${nx.t}`; if (seen.has(k)) return;
          if (nx.t === s.t) { seen.add(k); out.push({ k: "cakisma", row: nx.row, hall, t: nx.t, msg: `${s.t} saati iki kez girilmiş` }); return; }
          const x = info(s.f, s.t); if (!x) return; const free = order(s.t) + x.pre + x.dur + x.mola - (+x.credits || 0), gap = order(nx.t) - free, hm = m => String(Math.floor((m % 1440) / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0"), tag = late ? " (gece seanslı gün)" : "";
          if (gap < 0) { seen.add(k); out.push({ k: "cakisma", row: nx.row, hall, t: nx.t, prev: s.t, free: free % 1440, gap, msg: `çakışma: ${s.t} seansı ${hm(free)}'de bitiyor, ${nx.t} seansı ${-gap} dk önce başlıyor${tag}` }); }
          else if (x.warn !== false && gap < (+x.clean || 0)) { seen.add(k); out.push({ k: "temizlik", row: nx.row, hall, t: nx.t, prev: s.t, free: free % 1440, gap, msg: `${nx.t} seansına ${gap} dk kalıyor (salon ${hm(free)}'de boşalıyor; temizlik için ${x.clean} dk)${tag}` }); } });
      }
    }
    return out;
  }
  /** afiş / ekran için: film başına salon satırları; d verilirse o günün saatleri, verilmezse gece seansları ayrı (late) */
  function posterRows(p, d, hour = 4) {
    const out = [];
    for (const x of p.films || []) {
      const groups = [];
      for (const r of p.rows || []) { if (r.f !== x.f || !r.hall) continue;
        const times = d ? rowTimes(p, r, d, hour) : rowTimes(p, { times: r.times }, null, hour), late = d ? [] : rowTimes(p, { times: r.late }, null, hour).filter(t => !times.includes(t));
        if (times.length || late.length) groups.push({ hall: r.hall, lang: r.lang || "", times, late }); }
      if (groups.length) out.push({ f: x.f, week: x.week, groups });
    }
    return out;
  }
  const weekText = n => +n > 0 ? `${+n}. HAFTA` : "";
  /** v5.8.2: salon bilgisi gizlenince bir filmin saatleri dile göre birleşir (S1 + S2 → tek liste; gece yarısı sonrası sona). groups: [{hall, short, lang, times, late}] */
  const tOrd = t => { const m = /^(\d{1,2})[:.](\d{2})/.exec(t || ""); if (!m) return 1e9; const v = +m[1] * 60 + +m[2]; return v < 300 ? v + 1440 : v; };
  function mergeHalls(groups) {
    const by = new Map();
    for (const r of groups || []) { const k = langShort(r.lang || ""); if (!by.has(k)) by.set(k, { hall: "", short: "", lang: r.lang || "", times: [], late: [] });
      const o = by.get(k); o.times.push(...(r.times || [])); o.late.push(...(r.late || [])); }
    const srt = a => [...new Set(a)].sort((x, y) => tOrd(x) - tOrd(y));
    return [...by.values()].map(o => ({ ...o, times: srt(o.times), late: srt(o.late).filter(t => !o.times.includes(t)) })).filter(o => o.times.length || o.late.length);
  }
  return { mergeHalls, parseVizyon, cleanName, filmKey, filmSim, matchFilm, dupGroups, langShort, FRI, LATE_DEF, fridayOf, covers, progFor, isLate, rowTimes, daySchedule, copyFrom, checks, posterRows, weekText };
});
