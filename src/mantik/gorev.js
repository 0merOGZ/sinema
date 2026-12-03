/* Görev listesi hesapları (arayüzden bağımsız): sıklık, liste süresi, adil sıralı dağıtım.
   Tarayıcıda MANTIK.gorev, Node'da require("./gorev.js") */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const m = factory(node ? require("./tarih.js") : root.MANTIK.tarih);
  if (node) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.gorev = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function (TT) {
  const { addDays, addMonths, dow, monthDays, weeksBetween } = TT;
  const WEEK = [1, 2, 3, 4, 5, 6, 0];                     // Pazartesi başlangıçlı
  function weeklyDays(n) { const o = []; for (let i = 0; i < n; i++) o.push(WEEK[Math.round(i * 7 / n) % 7]); return o; }
  /* sıklık: daily · days(days[]) · weekly(n) · biweekly(day, anchor) · monthly(dom: 1–28 | "L" = ayın son günü) */
  function isDue(t, d) {
    const f = t.freq || { type: "daily" }, w = dow(d);
    switch (f.type) {
      case "daily": return true;
      case "days": return (f.days || []).includes(w);
      case "biweekly": return w === (f.day ?? 1) && ((weeksBetween(f.anchor || d, d) % 2) + 2) % 2 === 0;
      case "monthly": { const dom = +d.slice(8, 10), last = monthDays(d); return f.dom === "L" ? dom === last : dom === Math.min(+f.dom || 1, last); }
      default: return weeklyDays(Math.max(1, Math.min(7, f.n || 1))).includes(w);
    }
  }
  /** liste bitişi: "m" = 1 ay, "m2" = 2 ay (ay sonu taşmaz), aksi hâlde gün sayısı */
  function listEnd(from, len) { const mm = /^m(\d*)$/.exec(len); return mm ? addDays(addMonths(from, +(mm[1] || 1)), -1) : addDays(from, +len - 1); }
  /** yüke göre adil seçim (v5): avail = sıradaki kişiler (sıra = eşitlikte öncelik), need kişi seçilir.
      Önce o gün görevi olmayanlar, sonra dönem boyunca topladığı yük puanı en az olanlar; eşitlikte sıradaki ilk kişi. */
  function pickFair(avail, need, dayLoad, total) {
    const idx = new Map(avail.map((id, i) => [id, i]));
    return [...avail].sort((a, b) => ((dayLoad[a] || 0) > 0) - ((dayLoad[b] || 0) > 0) || (total[a] || 0) - (total[b] || 0) || idx.get(a) - idx.get(b)).slice(0, Math.max(1, need));
  }
  return { WEEK, weeklyDays, isDue, listEnd, pickFair };
});
