/* v5.5 İçerik stüdyosu: afiş temaları, içerik simgeleri, sosyal medya boyutları / şablonları ve paylaşım metni (arayüzden bağımsız).
   Tarayıcıda MANTIK.sosyal, Node'da require("./sosyal.js") */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const m = factory();
  if (node) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.sosyal = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  /** afiş temaları: zemin (düz / doğrusal / dairesel geçiş), yazı renkleri, kendi vurgu rengi (acc: null → kullanıcının marka rengi), süs */
  const THEMES = {
    mor_yildiz: { n: "Mor Yıldız", bg: { k: "rad", c: ["#3b1366", "#1a0833", "#0c0418"] }, fg: "#ffffff", mute: "#cbb8e6", band: "rgba(20,6,40,.78)", line: "rgba(255,255,255,.16)", card: "rgba(255,255,255,.07)", acc: "#f4c542", ink: "#1a0833", deco: "yildiz" },
    mor_siyah: { n: "Mordan Siyaha", bg: { k: "lin", c: ["#4c1d7a", "#1d0b33", "#050308"] }, fg: "#ffffff", mute: "#c9b6e0", band: "rgba(10,4,20,.72)", line: "rgba(255,255,255,.14)", card: "rgba(255,255,255,.07)", acc: "#b57cf2", ink: "#ffffff" },
    altin_siyah: { n: "Altın-Siyah", bg: { k: "rad", c: ["#1f1b14", "#0b0a08", "#030303"] }, fg: "#f7f1e1", mute: "#bfb39a", band: "rgba(6,5,4,.97)", line: "rgba(212,175,55,.35)", card: "rgba(212,175,55,.08)", acc: "#d4af37", ink: "#141008", deco: "cerceve" },
    perde: { n: "Perde", bg: { k: "lin", c: ["#1b0507", "#0c0203", "#050101"] }, fg: "#ffffff", mute: "#e0c3c3", band: "rgba(8,1,2,.7)", line: "rgba(255,255,255,.14)", card: "rgba(0,0,0,.35)", acc: "#e3b448", ink: "#1b0507", deco: "perde" },
    koyu_kirmizi: { n: "Koyu Kırmızı", bg: { k: "lin", c: ["#5c0a12", "#2a0408", "#110103"] }, fg: "#ffffff", mute: "#f0c4c4", band: "rgba(17,1,3,.65)", line: "rgba(255,255,255,.16)", card: "rgba(255,255,255,.07)", acc: "#f2b84b", ink: "#2a0408" },
    acik_kurumsal: { n: "Açık Kurumsal", bg: { k: "lin", c: ["#ffffff", "#f1f2f4"] }, fg: "#16181d", mute: "#5b616e", band: "#ffffff", line: "#d9dce2", card: "#ffffff", acc: null, ink: "#ffffff", light: true },
  };
  /** Bakanlığın "Değerlendirme ve Sınıflandırma İşaretleri" biçiminde içerik simgeleri: siyah daire, beyaz işaret (en çok 3).
      100×100 kutu, daire yarıçapı 50. Parça = [yol, kip, kalınlık]; kip: w beyaz dolgu, ws beyaz çizgi, k siyah dolgu, kw beyaz kenarlı siyah dolgu. rot: derece */
  const poly = pts => "M" + pts.map(([x, y]) => x.toFixed(1) + " " + y.toFixed(1)).join("L") + "Z";
  const star = (ro, ri, k = 1, off = 0) => poly(ro.flatMap((o, i) => { const n = ro.length, a1 = -Math.PI / 2 + off + i * 2 * Math.PI / n, a2 = a1 + Math.PI / n;
    return [[50 + o * k * Math.cos(a1), 50 + o * k * Math.sin(a1)], [50 + ri[i] * k * Math.cos(a2), 50 + ri[i] * k * Math.sin(a2)]]; }));
  const RO = [43, 31, 45, 35, 41, 29, 44, 33, 42, 30, 45], RI = [17, 21, 15, 20, 16, 22, 18, 15, 21, 17, 19];
  const circ = (x, y, r) => `M${x - r} ${y} A${r} ${r} 0 1 0 ${x + r} ${y} A${r} ${r} 0 1 0 ${x - r} ${y}Z`;
  const CW = {
    siddet: { n: "Şiddet veya korku", p: [[star(RO, RI, 1, .12), "w"], [star(RO, RI, .5, .12), "k"], [poly([[44, 42], [58, 46], [49, 59]]), "w"], [poly([[30, 36], [33, 33], [8, 18]]), "w"], [poly([[66, 62], [63, 66], [86, 84]]), "w"], [poly([[60, 30], [64, 32], [78, 8]]), "w"]] },
    cinsel: { n: "Cinsellik veya çıplaklık", rot: 30, p: [[circ(50, 51, 14), "ws", 9], ["M50 37 L50 22", "ws", 9], [poly([[50, 5], [38, 22], [62, 22]]), "w"], ["M50 65 L50 91", "ws", 9], ["M38 80 L62 80", "ws", 9]] },
    olumsuz: { n: "Olumsuz örnek oluşturabilecek unsurlar", p: [["M20 43 H80 V57 H20 Z", "w"]] },
  };
  /** "Genel izleyici" rozetindeki aile silueti (beyaz zemin, siyah figürler) */
  const fig = (x, hy, hr) => { const bw = hr * 1.55, yb = hy + hr * 1.5; return [circ(x, hy, hr) + `M${x - bw} 100 L${x - bw} ${yb + bw * .7} Q${x - bw} ${yb} ${x} ${yb} Q${x + bw} ${yb} ${x + bw} ${yb + bw * .7} L${x + bw} 100Z`, "kw", 3]; };
  const GENEL = [fig(25, 62, 8), fig(41, 55, 9.5), fig(58, 48, 10.5), fig(75, 42, 11.5)];
  const CW_KEYS = Object.keys(CW);
  const cwList = a => [...new Set((Array.isArray(a) ? a : []).filter(k => CW[k]))].slice(0, 3);
  /** sosyal medya boyutları */
  const SIZES = { kare: [1080, 1080, "Kare 1:1", "Gönderi"], dikey: [1080, 1350, "Dikey 4:5", "Gönderi"], hikaye: [1080, 1920, "Hikâye 9:16", "Hikâye / Reels"], yatay: [1920, 1080, "Yatay 16:9", "Facebook / X / ekran"] };
  /** sosyal medya şablonları */
  const KINDS = {
    haftalik: ["Haftalık program", "Vizyon programındaki bütün filmler ve saatler"],
    bugun: ["Bugünün seansları", "Bugün oynayan filmler ve saatler"],
    film: ["Haftanın filmi", "Tek film: afiş, yaş, içerik simgeleri, saatler"],
    yakinda: ["Yakında", "Beklenen filmler ve çıkış tarihleri"],
    konu: ["Film konusu", "Afiş ve kısa konu metni"],
    etkinlik: ["Tiyatro / etkinlik", "Yalnızca afiş: tarih ve saatler (bilet satışı yok)"],
    bayram: ["Bayram / kutlama", "Kutlama mesajı ve logo"],
    hatirlatma: ["Hatırlatma", "Kısa duyuru: son seanslar, son gün…"],
  };
  const BAYRAM = [["ramazan", "Ramazan Bayramınız kutlu olsun"], ["kurban", "Kurban Bayramınız kutlu olsun"], ["yilbasi", "Mutlu yıllar"], ["23nisan", "23 Nisan Ulusal Egemenlik ve Çocuk Bayramı kutlu olsun"],
    ["19mayis", "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı kutlu olsun"], ["30agustos", "30 Ağustos Zafer Bayramı kutlu olsun"], ["29ekim", "29 Ekim Cumhuriyet Bayramımız kutlu olsun"], ["ozel", "Kendi metnim"]];
  const EVK = ["TİYATRO", "ÇOCUK OYUNU", "STAND-UP", "KONSER", "SÖYLEŞİ", "GÖSTERİM", "ETKİNLİK"];
  const SOC_DEF = () => ({ kind: "haftalik", size: "kare", fmt: "png", brand: true, film: "", title: "", soon: [], ev: { kind: "TİYATRO", title: "", sub: "", place: "", dates: [], note: "", img: null }, bay: { preset: "ramazan", msg: "", sub: "" }, rem: { title: "HATIRLATMA", text: "", film: "" }, tags: "" });
  /** eksik alanları tamamlar (eski kayıtlar) */
  function normSoc(s) {
    const d = SOC_DEF(), r = s && typeof s === "object" ? s : {};   // yerinde tamamlanır (arayüz aynı nesneyi tutar)
    for (const k of Object.keys(d)) if (r[k] === undefined) r[k] = d[k];
    for (const k of ["ev", "bay", "rem"]) { if (!r[k] || typeof r[k] !== "object") r[k] = d[k]; else for (const j of Object.keys(d[k])) if (r[k][j] === undefined) r[k][j] = d[k][j]; }
    if (!KINDS[r.kind]) r.kind = "haftalik"; if (!SIZES[r.size]) r.size = "kare"; if (!["png", "jpg", "pdf"].includes(r.fmt)) r.fmt = "png";
    if (!Array.isArray(r.soon)) r.soon = []; if (!Array.isArray(r.ev.dates)) r.ev.dates = [];
    return r;
  }
  /** "Avatar: Ateş ve Kül" → "#AvatarAteşVeKül" (Türkçe harfler korunur) */
  function hashtag(s) {
    const w = String(s || "").replace(/['’]/g, "").split(/[^0-9A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû]+/).filter(Boolean);
    if (!w.length) return ""; return "#" + w.map(x => { const l = x === x.toLocaleUpperCase("tr-TR") ? x.toLocaleLowerCase("tr-TR") : x; return l.charAt(0).toLocaleUpperCase("tr-TR") + l.slice(1); }).join("");
  }
  const uniq = a => [...new Set(a.filter(Boolean))];
  /** alt not: gece seansı notu + telefon / adres + serbest metin */
  function footNote({ late = "", phone = "", address = "", txt = "", usePhone = true, useAddr = true } = {}) {
    const info = [String(txt || "").trim(), usePhone && phone ? "☎ " + String(phone).trim() : "", useAddr && address ? String(address).trim() : ""].filter(Boolean).join("  ·  ");
    return { note: late || "", info };
  }
  /** "4 – 10 ARALIK 2026" → "4 – 10 Aralık 2026" */
  const title = s => String(s || "").toLocaleLowerCase("tr-TR").replace(/(^|[\s(–-])(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase("tr-TR"));
  const timesLine = g => `${g.hall || g.short || ""}${g.lang ? " (" + g.lang + ")" : ""}: ${[...(g.times || []), ...(g.late || []).map(t => t + "*")].join(" · ")}`;
  /** paylaşım metni ve etiketler. d = { kind, brand, city, sub (tarih metni), films:[{name, age, groups}], film, konu, soon, ev, bay, rem, tags } */
  function caption(d) {
    const B = d.brand || "", L = [], films = d.films || [], k = d.kind, sub = title(d.sub);
    const tags = ["#sinema", k === "etkinlik" || k === "bayram" ? "" : "#film", hashtag(B), d.city ? hashtag(d.city) : ""];
    if (k === "haftalik" || k === "bugun") {
      L.push(k === "bugun" ? `🎬 Bugünün seansları${sub ? " · " + sub : ""}` : `🎬 Vizyon programımız${sub ? " · " + sub : ""}`);
      L.push(""); for (const f of films) { L.push(`▶ ${f.name}${f.age ? " · " + f.age : ""}`); for (const g of f.groups || []) L.push("   " + timesLine(g)); }
      if (films.some(f => (f.groups || []).some(g => (g.late || []).length)) && d.lateNote) L.push("", d.lateNote);
      tags.push("#vizyon", ...films.slice(0, 6).map(f => hashtag(f.name)));
    } else if (k === "film" || k === "konu") {
      const f = d.film || {}; L.push(`${k === "film" ? "⭐ Haftanın filmi: " : "🎬 "}${f.name || ""}${f.age ? " · " + f.age : ""}`);
      if (f.meta) L.push(f.meta); if (k === "konu" && d.konu) L.push("", d.konu);
      if ((f.groups || []).length) { L.push("", "Seanslar:"); for (const g of f.groups) L.push("   " + timesLine(g)); }
      tags.push("#vizyon", hashtag(f.name));
    } else if (k === "yakinda") {
      L.push("🍿 Yakında sinemamızda", ""); for (const s of d.soon || []) L.push(`▶ ${s.name}${s.date ? " · " + s.date : ""}`);
      tags.push("#yakında", "#yenifilm", ...(d.soon || []).slice(0, 6).map(s => hashtag(s.name)));
    } else if (k === "etkinlik") {
      const e = d.ev || {}; L.push(`🎭 ${e.title || ""}${e.kind ? " · " + e.kind.toLocaleLowerCase("tr-TR") : ""}`); if (e.sub) L.push(e.sub);
      L.push(""); for (const x of e.dates || []) L.push(`📅 ${x.text || x.d}${(x.times || []).length ? " · " + x.times.join(" · ") : ""}`);
      if (e.place) L.push(`📍 ${e.place}`); if (e.note) L.push("", e.note);
      tags.push(e.kind === "TİYATRO" || e.kind === "ÇOCUK OYUNU" ? "#tiyatro" : "#etkinlik", hashtag(e.title));
    } else if (k === "bayram") {
      const b = d.bay || {}; L.push(b.msg || ""); if (b.sub) L.push(b.sub); if (B) L.push("", B);
      tags.push(b.tag || "#bayram");
    } else if (k === "hatirlatma") {
      const r = d.rem || {}; L.push(`📣 ${r.title || ""}`); if (r.text) L.push(r.text); const f = d.film; if (f && (f.groups || []).length) { L.push("", f.name); for (const g of f.groups) L.push("   " + timesLine(g)); }
    }
    if (d.info && ["haftalik", "bugun", "film", "konu", "hatirlatma"].includes(k)) L.push("", d.info);
    const extra = String(d.tags || "").split(/[\s,]+/).filter(Boolean).map(t => t.startsWith("#") ? t : hashtag(t));
    return (L.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n\n" + uniq([...tags, ...extra]).join(" ")).trim();
  }
  /** dosya adı parçası */
  const slug = s => String(s || "").replace(/[^0-9A-Za-zÇĞİÖŞÜçğıöşü]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
  return { title, THEMES, GENEL, CW, CW_KEYS, cwList, SIZES, KINDS, BAYRAM, EVK, SOC_DEF, normSoc, hashtag, footNote, caption, slug };
});
