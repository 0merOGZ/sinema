/* Satış hesapları (arayüzden bağımsız): yan yana boş koltuk, kısmi iade bölme, kapanış fişi toplamları,
   seans çakışması, ısı haritası. Tarayıcıda MANTIK.satis, Node'da require("./satis.js") */
(function (root, factory) {
  const K = typeof module === "object" && module.exports ? require("./koltuk.js") : root.MANTIK.koltuk;
  const m = factory(K);
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.satis = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function (K) {
  const PAY = { nakit: "Nakit", kart: "Kart", havale: "Havale" };

  /** n kişilik yan yana boş koltuk blokları, en iyiden başlayarak. Koridor ve kapalı koltuk bloğu böler;
      çift koltuğun yarısı bloğun dışında kalamaz. taken: dolu koltuklar (Set). Tercih: salonun ortası, arkadan ~%40. */
  function findBlocks(h, n, taken) {
    const rows = K.hallRows(h), blk = new Set(h.blocked || []), pair = K.seatMeta(h).pair, out = [];
    if (!n || n < 1) return out;
    const ideal = Math.round((rows.length - 1) * 0.4), mid = (h.width - 1) / 2;
    rows.forEach((r, ri) => {
      let run = [];
      const flush = () => {
        for (let i = 0; i + n <= run.length; i++) {
          const win = run.slice(i, i + n), ids = win.map(x => x.c.id), set = new Set(ids);
          if (win.some(x => taken.has(x.c.id) || blk.has(x.c.id))) continue;
          if (ids.some(id => pair[id] && !set.has(pair[id]))) continue;           // çift koltuk bölünmez
          const center = (win[0].ci + win[win.length - 1].ci) / 2;
          out.push({ ids, score: Math.abs(ri - ideal) * 10 + Math.abs(center - mid) / Math.max(1, h.width) * 10 });
        }
        run = [];
      };
      r.cells.forEach((c, ci) => { if (c) run.push({ c, ci }); else flush(); });
      flush();
    });
    return out.sort((a, b) => a.score - b.score).map(x => x.ids);
  }

  /** kısmi iade: satış ikiye bölünür. Kalan kayıt aynı kimlikle sürer; iade edilen kısım ayrı bir "iade" kaydı olur.
      r = { seats:[], counts:{}, dav, amount, extra } — sayılar satıştakinden büyük olamaz. Döner: { keep, part } (kopyalar) */
  function splitSale(s, r, at, reason, newId) {
    const counts = {}, keepCounts = {};
    for (const [k, v] of Object.entries(s.counts || {})) { const x = Math.max(0, Math.min(v, +((r.counts || {})[k]) || 0)); if (x) counts[k] = x; if (v - x) keepCounts[k] = v - x; }
    const dav = Math.max(0, Math.min(s.dav || 0, +r.dav || 0)), seats = (s.seats || []).filter(x => (r.seats || []).includes(x));
    const amount = Math.max(0, Math.min(+s.total || 0, +r.amount || 0)), extra = Math.max(0, Math.min(+s.extra || 0, +r.extra || 0));
    const part = { ...JSON.parse(JSON.stringify(s)), id: newId, seats, counts, dav, total: amount, extra, extras: [], refundedAt: at, refundReason: reason, partOf: s.id };
    delete part.no;
    const keep = { ...JSON.parse(JSON.stringify(s)), seats: (s.seats || []).filter(x => !seats.includes(x)), counts: keepCounts, dav: (s.dav || 0) - dav,
      total: Math.round(((+s.total || 0) - amount) * 100) / 100, extra: Math.max(0, (+s.extra || 0) - extra) };
    if (!keep.extra) { delete keep.extra; delete keep.extras; }
    if (!keep.dav) keep.davCode = "";
    return { keep, part };
  }
  /** iade edilen kısmın önerilen tutarı: bilet türü birim fiyatları + koltuk farkı */
  const refundAmount = (s, counts, extra) => Object.entries(counts || {}).reduce((a, [k, v]) => a + v * (+((s.unit || {})[k]) || 0), 0) + (+extra || 0);

  /** kapanış fişi: gün (iş günü) içinde kesilen satışlar ve yapılan iadeler. day(iso) → iş günü */
  function closeSummary(sales, d, day, from, to) {
    const inT = iso => { if (!iso || day(iso) !== d) return false; if (!from && !to) return true; const t = new Date(iso), hm = t.getHours() * 60 + t.getMinutes();
      const f = from ? toMin(from) : -1, e = to ? toMin(to) : 1e9; return f <= e ? hm >= f && hm <= e : hm >= f || hm <= e; };
    const sold = sales.filter(s => inT(s.at) && !s.partOf), refunds = sales.filter(s => s.refundedAt && inT(s.refundedAt));
    // kısmi iadeden kalan parça kesildiği günün satışına geri eklenir (satış o gün tam tutarla yapılmıştı)
    const parts = sales.filter(s => s.partOf && inT(s.at));
    const P = {}, add = (k, field, v) => { const x = P[k || "-"] = P[k || "-"] || { sold: 0, ref: 0 }; x[field] += v; };
    const counts = {}; let dav = 0, bilet = 0, total = 0, adv = 0, advSum = 0, exch = 0, exchDiff = 0;
    for (const s of [...sold, ...parts]) {
      total += +s.total || 0; add(s.pay, "sold", +s.total || 0);
      for (const [k, v] of Object.entries(s.counts || {})) counts[k] = (counts[k] || 0) + v; dav += s.dav || 0; bilet += Object.values(s.counts || {}).reduce((a, b) => a + b, 0) + (s.dav || 0);
      if (!s.partOf && s.bday > d) { adv++; advSum += +s.total || 0; }
      if (s.exchangeOf) { exch++; exchDiff += (+s.total || 0) - (+s.exchangeFrom || 0); }
    }
    let refSum = 0; for (const s of refunds) { refSum += +s.total || 0; add(s.pay, "ref", +s.total || 0); }
    const pays = Object.entries(P).map(([k, x]) => ({ pay: k, name: PAY[k] || "Belirtilmemiş", sold: x.sold, ref: x.ref, net: x.sold - x.ref }));
    return { day: d, from: from || "", to: to || "", fis: sold.length, bilet, counts, dav, total, refN: refunds.filter(s => !s.exchangedTo).length, exN: refunds.filter(s => s.exchangedTo).length,
      refSum, net: total - refSum, pays, adv, advSum, exch, exchDiff };
  }
  const toMin = t => { const [h, m] = String(t).split(":").map(Number); return h * 60 + (m || 0); };

  /** seans çakışması: başlangıç + reklam/fragman + film + mola + temizlik payı > sonraki seans */
  function conflicts(list, info, order) {
    const L = [...list].sort((a, b) => order(a.t) - order(b.t));
    return L.map((s, i) => { const x = info(s); if (!x) return { t: s.t, end: null, clash: false };
      const end = order(s.t) + x.pre + x.dur + x.mola, free = end - (+x.credits || 0), ready = free + (+x.clean || 0), nx = L[i + 1], gap = nx ? order(nx.t) - free : null;
      return { t: s.t, end, free, ready, next: nx ? nx.t : null, gap, clash: gap != null && gap < 0, short: gap != null && gap >= 0 && x.warn !== false && gap < (+x.clean || 0) }; });
  }

  /** ısı haritası: hafta günü (Pzt..Paz) × seans saati. seans: [{bday, time, taken, cap, bilet}] ; dow(ymd) 0=Paz */
  function heatmap(seans, dow, order) {
    const times = [...new Set(seans.map(x => x.time))].sort((a, b) => order(a) - order(b)), g = {};
    for (const x of seans) { if (!x.cap) continue; const k = ((dow(x.bday) + 6) % 7) + "|" + x.time, c = g[k] = g[k] || { taken: 0, cap: 0, bilet: 0, n: 0 }; c.taken += x.taken; c.cap += x.cap; c.bilet += x.bilet || 0; c.n++; }
    return { times, cell: (wd, t) => g[wd + "|" + t] || null };
  }
  return { PAY, findBlocks, splitSale, refundAmount, closeSummary, conflicts, heatmap };
});
