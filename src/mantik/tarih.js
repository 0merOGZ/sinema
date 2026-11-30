/* Tarih ve saat hesapları (arayüzden bağımsız). Tarayıcıda MANTIK.tarih, Node'da require("./tarih.js") */
(function (root, factory) {
  const m = factory();
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.tarih = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const toMin = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
  const fromMin = m => { m = ((m % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ":" + pad(m % 60); };
  /** "9.30", "0930", "9:30" → "09:30"; geçersizse null */
  const normT = s => { const m = String(s).trim().replace(".", ":").match(/^(\d{1,2}):?(\d{2})$/); if (!m) return null; const h = +m[1], mi = +m[2]; if (h > 23 || mi > 59) return null; return pad(h) + ":" + pad(mi); };
  function isoWeek(d = new Date()) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn); const y = t.getUTCFullYear(); return `${y}-H${pad(Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7))}`; }
  const addDays = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return ymd(d); };
  /** ay ekleme: ayın 29–31'i kısa aya taşmaz, ayın son gününe sabitlenir (31 Ocak + 1 ay = 28/29 Şubat) */
  function addMonths(s, n) {
    const [y, m, d] = s.split("-").map(Number), t = new Date(y, m - 1 + n, 1, 12);
    const last = new Date(t.getFullYear(), t.getMonth() + 1, 0).getDate(); t.setDate(Math.min(d, last)); return ymd(t);
  }
  const dow = s => new Date(s + "T12:00").getDay();
  const monthDays = s => new Date(+s.slice(0, 4), +s.slice(5, 7), 0).getDate();
  const mondayOf = d => addDays(d, -((dow(d) + 6) % 7));
  const weeksBetween = (a, b) => Math.round((new Date(mondayOf(b) + "T12:00") - new Date(mondayOf(a) + "T12:00")) / (7 * 864e5));
  /** iş günü: gece hour'a (varsayılan 04:00) kadar önceki gün sayılır */
  function bdayOf(date, hour = 4) { const d = new Date(date); if (d.getHours() < hour) d.setDate(d.getDate() - 1); return ymd(d); }
  /** gece yarısından sonraki seanslar (00:00–03:59) iş gününün sonuna sıralanır */
  const seansOrder = (t, hour = 4) => { const m = toMin(t); return m < hour * 60 ? m + 1440 : m; };
  return { pad, ymd, toMin, fromMin, normT, isoWeek, addDays, addMonths, dow, monthDays, mondayOf, weeksBetween, bdayOf, seansOrder };
});
