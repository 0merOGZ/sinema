/* Salon ve koltuk hesapları (arayüzden bağımsız): koltuk kimlikleri, sıralar, koltuk tipleri, çift koltuk, ek ücret.
   Tarayıcıda MANTIK.koltuk, Node'da require("./koltuk.js") */
(function (root, factory) {
  const m = factory();
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.koltuk = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const SEAT_TAGS = ["vip", "bed", "dis"];                 // bir koltukta en fazla biri
  const SEAT_TYPE_DEF = { vip: { name: "VIP", extra: 0 }, bed: { name: "Yataklı", extra: 0 }, pair: { name: "Çift koltuk", extra: 0 }, dis: { name: "Engelli", extra: 0 } };

  const sid = (r, n) => /\d$/.test(r) ? `${r}-${n}` : `${r}${n}`;
  /** koltuk kimliğini sıra + numaraya ayırır: "AA12" → {r:"AA", n:12}, "3-7" → {r:"3", n:7} */
  function parseSid(id) {
    let m = String(id).match(/^(.*\d)-(\d+)$/); if (m) return { r: m[1], n: +m[2] };
    m = String(id).match(/^(.*\D)(\d+)$/); return m ? { r: m[1], n: +m[2] } : null;
  }
  /** salonun satırları: [{r, cells:[{n,id}|null], gapAfter}] — numaralar yöne göre sırayla */
  function hallRows(h) {
    return h.rows.map(row => {
      const cs = row.cells.split(""), out = cs.map(() => null);
      const idx = cs.map((c, i) => i).filter(i => cs[i] === "1"); if (h.dir === "RTL") idx.reverse();
      idx.forEach((i, k) => out[i] = { n: k + 1, id: sid(row.r, k + 1) });
      return { r: row.r, cells: out, gapAfter: (h.gaps || []).includes(row.r) };
    });
  }
  const hallSeatCount = h => h.rows.reduce((a, r) => a + r.cells.split("").filter(c => c === "1").length, 0) - (h.blocked || []).length;
  function seatSort(h, ids) { const order = {}; hallRows(h).forEach((r, ri) => r.cells.forEach(c => { if (c) order[c.id] = ri * 1000 + c.n; })); return [...ids].sort((a, b) => (order[a] ?? 1e9) - (order[b] ?? 1e9)); }
  /** sıra adları değişince işaretleri ve çiftleri yeni adlara taşır. map: {eskiAd: yeniAd} */
  function renameRowIds(h, map) {
    const mv = id => { const p = parseSid(id); return p && map[p.r] !== undefined ? sid(map[p.r], p.n) : id; };
    for (const k of ["blocked", ...SEAT_TAGS]) h[k] = (h[k] || []).map(mv);
    h.pairs = (h.pairs || []).map(p => p.map(mv));
    h.gaps = (h.gaps || []).map(g => map[g] !== undefined ? map[g] : g);
  }
  /** geçersiz işaretleri temizler: artık koltuk olmayanlar, kapalı koltuk içeren çiftler */
  function cleanHall(h) {
    const ids = new Set(); hallRows(h).forEach(r => r.cells.forEach(c => c && ids.add(c.id)));
    for (const k of ["blocked", ...SEAT_TAGS]) h[k] = (h[k] || []).filter(x => ids.has(x));
    const blk = new Set(h.blocked);
    h.pairs = (h.pairs || []).filter(p => p.length === 2 && ids.has(p[0]) && ids.has(p[1]) && !blk.has(p[0]) && !blk.has(p[1]));
    h.gaps = (h.gaps || []).filter(g => h.rows.some(r => r.r === g));
    return h;
  }

  function seatMeta(h) {
    const tag = {}, pair = {};
    for (const k of SEAT_TAGS) (h[k] || []).forEach(id => tag[id] = k);
    (h.pairs || []).forEach(([a, b]) => { pair[a] = b; pair[b] = a; });
    return { tag, pair };
  }
  const fee = x => Math.max(0, +x || 0);                 // negatif ek ücret yok sayılır
  /** koltuğun ek ücreti: etiketi (VIP / yataklı / engelli) + çift koltuk farkı */
  function seatExtra(id, meta, T = SEAT_TYPE_DEF) { let e = 0; const t = meta.tag[id]; if (t && T[t]) e += fee(T[t].extra); if (meta.pair[id] && T.pair) e += fee(T.pair.extra); return e; }
  function seatTypeName(id, meta, T = SEAT_TYPE_DEF) { const p = []; if (meta.tag[id] && T[meta.tag[id]]) p.push(T[meta.tag[id]].name); if (meta.pair[id]) p.push(T.pair.name); return p.join(" + "); }
  /** koltuk farkları. paid: ücretli bilet sayısı — davetiyeyle girenler farksız koltuklara düşer, fark en pahalı koltuklardan alınır */
  function seatExtras(h, ids, paid, T = SEAT_TYPE_DEF) {
    const meta = seatMeta(h);
    const list = ids.map(id => ({ id, e: seatExtra(id, meta, T), n: seatTypeName(id, meta, T) })).filter(x => x.e > 0).sort((a, b) => b.e - a.e).slice(0, Math.max(0, paid));
    const g = {}; for (const x of list) { const k = x.n + "|" + x.e; (g[k] = g[k] || { name: x.n, unit: x.e, n: 0 }).n++; }
    const lines = Object.values(g); return { total: lines.reduce((a, l) => a + l.n * l.unit, 0), lines };
  }
  /** bir koltuğa dokununca seçilecek koltuklar: çift koltukta ikisi birlikte */
  function seatGroup(h, id) { const p = seatMeta(h).pair[id]; return p ? [id, p] : [id]; }
  /** fişteki koltuk tipi satırı: "Çift koltuk: J1-J2 · Yataklı: I3" */
  function seatTypeText(h, ids, T = SEAT_TYPE_DEF) {
    const meta = seatMeta(h), g = {}, done = new Set();
    for (const id of seatSort(h, ids)) { if (done.has(id)) continue; const p = meta.pair[id], t = meta.tag[id];
      if (p && ids.includes(p)) { done.add(p); (g[T.pair.name] = g[T.pair.name] || []).push(`${id}-${p}`); } else if (p) (g[T.pair.name] = g[T.pair.name] || []).push(id);
      if (t && t !== "dis") (g[T[t].name] = g[T[t].name] || []).push(p && ids.includes(p) && meta.tag[p] === t ? `${id}-${p}` : id); }
    return Object.entries(g).map(([k, v]) => `${k}: ${v.join(" ")}`).join(" · ");
  }

  /** düzenleyici, çift koltuk aracı: koltuğu sağındaki komşusuyla birleştirir; çiftteyse ayırır. true ya da hata metni */
  function togglePair(h, ri, ci) {
    const rows = hallRows(h), c = rows[ri].cells[ci]; if (!c) return "Önce burayı koltuk yapın";
    const P = h.pairs = h.pairs || [], i = P.findIndex(p => p.includes(c.id)); if (i >= 0) { P.splice(i, 1); return true; }
    const blk = new Set(h.blocked || []); if (blk.has(c.id)) return `${c.id} kapalı koltuk; önce kapalılığı kaldırın`;
    const nb = rows[ri].cells[ci + 1]; if (!nb) return "Çift koltuk için sağındaki hücre de koltuk olmalı (koridor olmamalı)";
    if (blk.has(nb.id)) return `${nb.id} kapalı koltuk`;
    if (P.some(p => p.includes(nb.id))) return `${nb.id} başka bir çift koltukta`;
    P.push([c.id, nb.id]); return true;
  }
  /** sıranın koltuklarını soldan ikişer ikişer çift yapar; sıranın çiftleri zaten tam bu düzendeyse hepsini çözer.
      Koridor ve kapalı koltuk çifti böler; tek kalan koltuk çiftsiz kalır. */
  function pairRow(h, ri) {
    const rows = hallRows(h), cells = rows[ri].cells, blk = new Set(h.blocked || []), want = [];
    for (let ci = 0; ci < cells.length - 1; ci++) { const a = cells[ci], b = cells[ci + 1];
      if (a && b && !blk.has(a.id) && !blk.has(b.id)) { want.push([a.id, b.id]); ci++; } }
    const ids = new Set(cells.filter(Boolean).map(c => c.id)), P = h.pairs || [];
    const mine = P.filter(p => ids.has(p[0]) || ids.has(p[1])), same = mine.length === want.length && want.every(w => mine.some(p => p[0] === w[0] && p[1] === w[1]));
    h.pairs = P.filter(p => !ids.has(p[0]) && !ids.has(p[1]));
    if (!same) h.pairs.push(...want);
    return !same;                                         // true: çiftler kuruldu, false: çözüldü
  }
  return { SEAT_TAGS, SEAT_TYPE_DEF, sid, parseSid, hallRows, hallSeatCount, seatSort, renameRowIds, cleanHall,
    seatMeta, seatExtra, seatTypeName, seatExtras, seatGroup, seatTypeText, togglePair, pairRow };
});
