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
  return { parseVizyon };
});
