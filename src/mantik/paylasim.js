/* v5.6 Paylaşım programı: hangi tür sosyal medya paylaşımının vizyon haftasının (Cuma–Perşembe) hangi günü yapılacağı (arayüzden bağımsız).
   Tarayıcıda MANTIK.paylasim, Node'da require("./paylasim.js") */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const m = factory();
  if (node) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.paylasim = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const pad = n => String(n).padStart(2, "0");
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const addDays = (s, n) => { const d = new Date(s + "T12:00"); d.setDate(d.getDate() + n); return ymd(d); };
  const dow = s => new Date(s + "T12:00").getDay();
  /** tarihi içeren vizyon haftası (Cuma–Perşembe) */
  const weekOf = s => { const a = addDays(s, -((dow(s) + 2) % 7)); return { a, b: addDays(a, 6) }; };
  const DAYN = ["Pazar", "Pazartesi", "Salı", "Çarşamba", "Perşembe", "Cuma", "Cumartesi"];

  /** fikir envanteri: anahtar → [ad, açıklama, varsayılan {days, time, kind, size}] */
  const STYLES = {
    vizyon: ["Haftanın vizyonu", "Cuma: haftanın bütün filmleri ve saatleri", { days: [5], time: "10:00", kind: "haftalik", size: "kare" }],
    yeni: ["Yeni giren film", "Bu hafta vizyona giren film (her biri ayrı)", { days: [5], time: "13:00", kind: "film", size: "dikey" }],
    etkinlik: ["Hafta sonu tiyatro / etkinlik", "Önümüzdeki 1–4 gün içindeki etkinlik duyurusu", { days: [4], time: "18:00", kind: "etkinlik", size: "kare" }],
    bugun: ["Bugünün seansları", "Seçilen günlerde günün seansları (hikâye)", { days: [6, 0], time: "11:00", kind: "bugun", size: "hikaye" }],
    yakinda: ["Yakında", "Gelecek filmler", { days: [3], time: "12:00", kind: "yakinda", size: "kare" }],
    sonhafta: ["Son hafta / kaçırmayın", "Gelecek hafta programda olmayan filmler", { days: [2], time: "12:00", kind: "hatirlatma", size: "hikaye" }],
    konu: ["Film konusu", "Konusu girilmiş bir film", { days: [3], time: "15:00", kind: "konu", size: "dikey" }],
    aile: ["Çocuk ve aile seansları", "Genel izleyici / 6 yaş filmleri", { days: [6], time: "09:30", kind: "hatirlatma", size: "hikaye" }],
    gece: ["Gece seansı", "Gece seansı olan günlerde", { days: [5, 6], time: "17:00", kind: "hatirlatma", size: "hikaye" }],
    sonkoltuk: ["Son koltuklar", "Bugün %80'i dolan seans olursa (gün içinde)", { days: [0, 1, 2, 3, 4, 5, 6], time: "", kind: "hatirlatma", size: "hikaye" }],
    bayram: ["Bayram / özel gün", "Gününde kutlama görseli", { days: [], time: "09:00", kind: "bayram", size: "kare" }],
    halkgunu: ["Halk günü", "Halk günü sabahı", { days: [], time: "10:00", kind: "hatirlatma", size: "kare" }],
  };
  const PRESETS = { sade: ["Sade", ["vizyon", "etkinlik", "yakinda"]], dengeli: ["Dengeli", ["vizyon", "yeni", "etkinlik", "sonhafta", "bayram"]], yogun: ["Yoğun", ["vizyon", "yeni", "etkinlik", "bugun", "sonhafta", "gece", "sonkoltuk"]] };
  /** sabit tarihli özel günler (dini bayramlar her yıl değişir: elle Bayram görseliyle) */
  const SPECIAL = [["01-01", "yilbasi"], ["04-23", "23nisan"], ["05-19", "19mayis"], ["08-30", "30agustos"], ["10-29", "29ekim"]];
  const specialOn = s => (SPECIAL.find(x => x[0] === s.slice(5)) || [])[1] || "";

  const DEF = () => ({ on: false, preset: "dengeli", styles: {}, done: {} });
  /** ayarı tamamlar (yerinde) */
  function norm(c) {
    const d = DEF(), r = c && typeof c === "object" ? c : {};
    for (const k of Object.keys(d)) if (r[k] === undefined) r[k] = d[k];
    if (!PRESETS[r.preset] && r.preset !== "ozel") r.preset = "dengeli";
    if (!r.styles || typeof r.styles !== "object") r.styles = {}; if (!r.done || typeof r.done !== "object") r.done = {};
    return r;
  }
  /** tarzın geçerli ayarı (hazır seçim + kişisel değişiklik) */
  function styleOf(c, k) {
    const S = STYLES[k]; if (!S) return null; const o = (c.styles || {})[k] || {}, P = PRESETS[c.preset];
    const on = o.on != null ? !!o.on : P ? P[1].includes(k) : false;
    return { key: k, name: S[0], on, days: Array.isArray(o.days) ? o.days.filter(d => d >= 0 && d <= 6) : S[2].days, time: /^\d{2}:\d{2}$/.test(o.time || "") ? o.time : S[2].time, kind: S[2].kind, size: o.size || S[2].size };
  }
  const timeOrder = t => t ? +t.slice(0, 2) * 60 + +t.slice(3) : 24 * 60;

  /**
   * haftanın paylaşım listesi.
   * ctx = { films:[{id, name, age, isNew, last, late, konu}], showDays:{tarih:true}, lateDays:[gün], events:[{id, title, dates:[tarih]}],
   *         soon:[ad], halkDays:[gün], hot:{tarih:[{film, hall, t, pct}]}, today }
   * → [{ id, key, name, date, time, kind, size, ref, refName, note }] tarihe ve saate göre
   */
  function plan(week, ctx, cfg) {
    const c = norm(cfg), out = [], F = ctx.films || [], days = []; for (let i = 0; i < 7; i++) days.push(addDays(week.a, i));
    const add = (st, date, ref, refName, note) => out.push({ id: `${week.a}|${st.key}|${date}|${ref || ""}`, key: st.key, name: st.name, date, time: st.time, kind: st.kind, size: st.size, ref: ref || "", refName: refName || "", note: note || "" });
    for (const k of Object.keys(STYLES)) {
      const st = styleOf(c, k); if (!st || !st.on) continue;
      const on = days.filter(d => st.days.includes(dow(d)));
      if (k === "vizyon") { if (F.length) for (const d of on) add(st, d); }
      else if (k === "yeni") { for (const d of on) for (const f of F.filter(x => x.isNew).slice(0, 3)) add(st, d, f.id, f.name); }
      else if (k === "etkinlik") { for (const d of on) for (const e of (ctx.events || [])) { const nx = (e.dates || []).filter(x => x > d && x <= addDays(d, 4)).sort(); if (nx.length) add(st, d, e.id, e.title, nx.map(x => DAYN[dow(x)]).filter((v, i, a) => a.indexOf(v) === i).join(", ")); } }
      else if (k === "bugun") { for (const d of on) if ((ctx.showDays || {})[d]) add(st, d); }
      else if (k === "yakinda") { if ((ctx.soon || []).length) for (const d of on) add(st, d, "", "", ctx.soon.slice(0, 3).join(", ")); }
      else if (k === "sonhafta") { for (const d of on) for (const f of F.filter(x => x.last).slice(0, 2)) add(st, d, f.id, f.name); }
      else if (k === "konu") { const f = F.find(x => x.konu && x.isNew) || F.find(x => x.konu); if (f) for (const d of on) add(st, d, f.id, f.name); }
      else if (k === "aile") { const L = F.filter(x => /^(genel|6|7)/i.test(String(x.age || "").trim())); if (L.length) for (const d of on) add(st, d, L[0].id, L[0].name, L.map(x => x.name).join(", ")); }
      else if (k === "gece") { if (F.some(x => x.late)) for (const d of on) if ((ctx.lateDays || []).includes(dow(d))) add(st, d); }
      else if (k === "sonkoltuk") { for (const d of days) for (const h of ((ctx.hot || {})[d] || []).slice(0, 2)) add(st, d, h.film, h.name || "", `${h.hall} ${h.t} · %${h.pct} dolu`); }
      else if (k === "bayram") { for (const d of days) { const p = specialOn(d); if (p) add(st, d, p); } }
      else if (k === "halkgunu") { for (const d of days) if ((ctx.halkDays || []).includes(dow(d))) add(st, d); }
    }
    return out.sort((a, b) => a.date.localeCompare(b.date) || timeOrder(a.time) - timeOrder(b.time));
  }
  /** maddenin durumu: bekliyor / uretildi / paylasildi / atlandi */
  const stateOf = (cfg, id) => ((cfg && cfg.done) || {})[id] ? cfg.done[id].st : "bekliyor";
  /** 60 günden eski durum kayıtları silinir */
  function prune(cfg, todayStr) { const lim = addDays(todayStr, -60); for (const k of Object.keys(cfg.done || {})) if (k.slice(0, 10) < lim) delete cfg.done[k]; return cfg; }
  return { STYLES, PRESETS, SPECIAL, specialOn, DEF, norm, styleOf, plan, weekOf, stateOf, prune, addDays, DAYN };
});
