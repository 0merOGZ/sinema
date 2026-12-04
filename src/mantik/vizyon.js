/* Haftalık vizyon listesi çözümleyici (arayüzden bağımsız). Tarayıcıda MANTIK.vizyon, Node'da require("./vizyon.js") */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const m = factory(node ? require("./tarih.js") : root.MANTIK.tarih);
  if (node) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.vizyon = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function (TT) {
  const { normT } = TT;
  /** [{hall, name, dur, lang, times[]}] — salon bulunamazsa hall = {missing: no} */
  function parseVizyon(txt, halls) {
    const LANG = /(?<![\p{L}\d])(tr\s*dublaj|türkçe\s*dublaj|dublaj|türkçe|altyazılı|altyazı|orijinal|orj\.?|dub\.?|alt\.?|2d|3d|imax|4dx)(?![\p{L}\d])/giu;
    const hallFor = n => halls.find(h => h.no === n) || halls.find(h => new RegExp(`\\b${n}\\b`).test(h.name));
    const out = []; let curHall = null, curFilm = null;
    for (let raw of String(txt).split(/\r?\n/)) {
      let line = raw.trim(); if (!line) continue;
      const hm = line.match(/^(?:salon\s*)?(\d{1,2})\s*[|;\t:.)-]\s*(.*)$/i), sm = line.match(/^salon\s*(\d{1,2})\b\s*[:\-–|]?\s*(.*)$/i);
      if (sm) { curHall = hallFor(+sm[1]) || { missing: +sm[1] }; line = sm[2].trim(); curFilm = null; if (!line) continue; }
      else if (hm && /\d{1,2}[:.]\d{2}/.test(hm[2]) && !/^\d{1,2}[:.]\d{2}/.test(line)) { curHall = hallFor(+hm[1]) || { missing: +hm[1] }; line = hm[2].trim(); }
      const times = (line.match(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/g) || []).map(normT).filter(Boolean);
      let rest = line.replace(/\b([01]?\d|2[0-3])[:.]([0-5]\d)\b/g, " ");
      const durM = rest.match(/(\d{2,3})\s*(?:dk|dak|dakika|min|')\b|\|\s*(\d{2,3})\s*\|/i); let dur = durM ? +(durM[1] || durM[2]) : 0; if (durM) rest = rest.replace(durM[0], " ");
      const langs = [...new Set((rest.match(LANG) || []).map(x => x.trim()).filter(x => !/^2d$/i.test(x)))]; rest = rest.replace(LANG, " ");
      let name = rest.replace(/[()\[\]|]+/g, " ").replace(/\s[-–—]\s/g, " ").replace(/\s+/g, " ").replace(/^[\s\-–—:,.]+|[\s\-–—:,.]+$/g, "").trim();
      if (!times.length) { if (name) curFilm = { name, dur, lang: langs.join(" ") }; continue; }
      if (!name && curFilm) { name = curFilm.name; dur = dur || curFilm.dur; if (!langs.length && curFilm.lang) langs.push(curFilm.lang); }
      out.push({ hall: curHall, name, dur, lang: langs.join(" "), times });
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
  return { parseVizyon, FRI, LATE_DEF, fridayOf, covers, progFor, isLate, rowTimes, daySchedule, copyFrom, checks, posterRows, weekText };
});
