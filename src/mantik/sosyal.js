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
    // v5.6: uyumlu ton setleri (zemin, yazı, kutu, vurgu birlikte)
    gece_seansi: { n: "Gece Seansı", bg: { k: "rad", c: ["#2c2c31", "#18181b", "#0b0b0d"] }, fg: "#f6f2ea", mute: "#bdb6a8", band: "rgba(12,12,14,.8)", line: "rgba(224,168,79,.22)", card: "rgba(255,255,255,.06)", acc: "#e0a84f", ink: "#1a1408" },
    premiyer: { n: "Premiyer", bg: { k: "lin", c: ["#5e1022", "#3b0915", "#1d040a"] }, fg: "#f7efe3", mute: "#e3cdc4", band: "rgba(29,4,10,.78)", line: "rgba(247,239,227,.18)", card: "rgba(247,239,227,.07)", acc: "#f3e6d0", ink: "#3b0915" },
    festival: { n: "Festival", bg: { k: "lin", c: ["#f7f2e8", "#efe7d8"] }, fg: "#191919", mute: "#5e574b", band: "#fbf8f1", line: "#dcd2c0", card: "#fffdf8", acc: "#b8332a", ink: "#ffffff", light: true },
    aile: { n: "Aile", bg: { k: "lin", c: ["#10556a", "#0c4253", "#072d39"] }, fg: "#ffffff", mute: "#bfe3ea", band: "rgba(7,45,57,.78)", line: "rgba(255,255,255,.16)", card: "rgba(255,255,255,.08)", acc: "#ff9466", ink: "#2a0f05" },
    gece_yarisi: { n: "Gece Yarısı & Şampanya", bg: { k: "lin", c: ["#0e1834", "#0a1228", "#050811"] }, fg: "#ffffff", mute: "#b8c1d9", band: "rgba(5,8,17,.8)", line: "rgba(226,194,117,.22)", card: "rgba(255,255,255,.06)", acc: "#e2c275", ink: "#0b132b" },
    obsidyen: { n: "Obsidyen", bg: { k: "rad", c: ["#1d1e22", "#121316", "#070709"] }, fg: "#ffffff", mute: "#a9abb2", band: "rgba(7,7,9,.82)", line: "rgba(255,255,255,.14)", card: "rgba(255,255,255,.06)", acc: "#e9e9ec", ink: "#121316" },
    zumrut: { n: "Zümrüt Salon", bg: { k: "lin", c: ["#0f3529", "#09221b", "#04100d"] }, fg: "#f5f2e7", mute: "#bcd5c8", band: "rgba(4,16,13,.8)", line: "rgba(212,175,55,.25)", card: "rgba(255,255,255,.06)", acc: "#d4af37", ink: "#09221b" },
    // v5.9: hazır tasarımlara bağlı temalar (Sade, Modern, Şık, Retro, Yüksek okunabilirlik, Editoryal, Neon, Aile)
    isvicre: { n: "İsviçre Siyah", bg: { k: "lin", c: ["#0a0a0b", "#0a0a0b"] }, fg: "#ffffff", mute: "#a1a1aa", band: "#141416", line: "rgba(255,255,255,.18)", card: "rgba(255,255,255,.05)", acc: "#e11d48", ink: "#ffffff", flat: true },
    kuzey_tasi: { n: "Kuzey Taşı", bg: { k: "lin", c: ["#f3f1ec", "#ebe8e1"] }, fg: "#18181b", mute: "#52525b", band: "#faf9f6", line: "#d6d3cb", card: "#fbfaf7", acc: "#b4532a", ink: "#ffffff", light: true, flat: true },
    grafit: { n: "Grafit", bg: { k: "lin", c: ["#1c1f24", "#111317"] }, fg: "#f2f2f2", mute: "#a8adb5", band: "rgba(14,16,19,.92)", line: "rgba(255,255,255,.14)", card: "rgba(255,255,255,.06)", acc: "#f5b301", ink: "#111317", flat: true },
    uzay_cami: { n: "Uzay Camı", bg: { k: "rad", c: ["#16224a", "#111a33", "#0b1020"] }, fg: "#e8f0ff", mute: "#a9b8d8", band: "rgba(11,16,32,.78)", line: "rgba(160,200,255,.2)", card: "rgba(255,255,255,.08)", acc: "#38bdf8", ink: "#06121f" },
    gala: { n: "Gala Şampanya", bg: { k: "rad", c: ["#211b10", "#14110b", "#0c0a07"] }, fg: "#f3ead7", mute: "#c9bc9f", band: "rgba(12,10,7,.9)", line: "rgba(229,201,139,.32)", card: "rgba(229,201,139,.07)", acc: "#e5c98b", ink: "#14110b", deco: "cift" },
    kadife: { n: "Kadife Fuaye", bg: { k: "lin", c: ["#3b0d1a", "#2a0913", "#1a0710"] }, fg: "#f6e7d8", mute: "#dcbfae", band: "rgba(26,7,16,.82)", line: "rgba(201,162,39,.3)", card: "rgba(246,231,216,.07)", acc: "#c9a227", ink: "#1a0710" },
    gece_krem: { n: "Gece & Krem", bg: { k: "lin", c: ["#0e1733", "#0b132b", "#080e21"] }, fg: "#f6f1e3", mute: "#bfc4d6", band: "rgba(8,14,33,.86)", line: "rgba(246,241,227,.2)", card: "rgba(246,241,227,.06)", acc: "#f2c14e", ink: "#0b132b", deco: "gren" },
    mermer: { n: "Mermer & Bronz", bg: { k: "lin", c: ["#f7f3eb", "#f4efe6", "#ece5d8"] }, fg: "#2b2118", mute: "#6b5d4f", band: "#fbf8f2", line: "#dccfbb", card: "#fffcf6", acc: "#a0703a", ink: "#ffffff", light: true, deco: "gren" },
    neon_gece: { n: "Neon Gece", bg: { k: "rad", c: ["#151528", "#0a0a12", "#050508"] }, fg: "#f5f5ff", mute: "#b3b3d6", band: "rgba(5,5,12,.84)", line: "rgba(0,229,255,.25)", card: "rgba(255,255,255,.05)", acc: "#00e5ff", acc2: "#ff2a85", ink: "#050508", deco: "neon" },
    pastel: { n: "Pastel Aile", bg: { k: "lin", c: ["#fff7ec", "#fff4e6", "#ffe9d2"] }, fg: "#1f2937", mute: "#5b6472", band: "#fffaf3", line: "#f3d9bd", card: "#ffffff", acc: "#f97316", ink: "#ffffff", light: true, deco: "konfeti" },
  };
  /** v5.6: yazı karakteri setleri (Windows'ta hazır yazı tipleri; indirme yok). d: başlık, dw: kalınlık, st: genişlik, b: bilgi satırları */
  const TYPES = {
    "": { n: "Klasik", s: "seçilen tek yazı tipi" },
    sinema: { n: "Sinema", s: "dar ve kalın başlık", d: '"Bahnschrift","Arial Narrow",sans-serif', dw: 700, st: "condensed", b: '"Bahnschrift","Segoe UI",Arial,sans-serif' },
    modern: { n: "Modern", s: "temiz ve sade", d: '"Segoe UI",Arial,sans-serif', dw: 800, b: '"Segoe UI",Arial,sans-serif' },
    prestij: { n: "Prestij", s: "tırnaklı başlık: tiyatro, sanat filmi", d: 'Georgia,Cambria,"Times New Roman",serif', dw: 700, b: '"Segoe UI",Arial,sans-serif' },
    // v5.9: yeni setler (hepsi Windows'ta hazır; yoksa sıradaki yazı tipine geçilir)
    afis: { n: "Afiş", s: "kalın, gürültülü başlık: aksiyon, retro", d: 'Impact,"Arial Black","Bahnschrift",sans-serif', dw: 400, b: '"Bahnschrift","Segoe UI",Arial,sans-serif' },
    editoryal: { n: "Editoryal", s: "tırnaklı başlık, temiz bilgi: şık, bülten", d: 'Georgia,"Palatino Linotype",Cambria,serif', dw: 700, b: '"Segoe UI",Arial,sans-serif', it: true },
    teknik: { n: "Teknik", s: "dar başlık, eşit rakamlar: sade, okunaklı", d: '"Bahnschrift","Arial Narrow",sans-serif', dw: 600, st: "condensed", b: '"Bahnschrift","Segoe UI",Arial,sans-serif', tab: true },
    sicak: { n: "Sıcak", s: "yuvarlak hatlı: aile, çocuk", d: '"Trebuchet MS",Candara,"Segoe UI",sans-serif', dw: 800, b: '"Trebuchet MS","Segoe UI",Arial,sans-serif' },
    deco: { n: "Deco", s: "ince, geniş aralıklı başlık: Art Deco", d: '"Bahnschrift","Sitka Banner",Georgia,sans-serif', dw: 300, ls: .12, b: '"Bahnschrift","Segoe UI",Arial,sans-serif' },
    elyazisi: { n: "El yazısı vurgu", s: "kısa başlıklar için: neon, gece", d: '"Segoe Script","Segoe Print",cursive', dw: 700, b: '"Segoe UI",Arial,sans-serif' },
  };
  /* ---------- v5.6: afişten otomatik ton ---------- */
  function hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2; let h = 0, s = 0;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; }
  function hex(h, s, l) { const f = n => { const k = (n + h * 12) % 12, a = s * Math.min(l, 1 - l), v = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); return Math.round(v * 255).toString(16).padStart(2, "0"); }; return "#" + f(0) + f(8) + f(4); }
  const rgbOf = c => { const n = parseInt(String(c).slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const lum = c => { const [r, g, b] = rgbOf(c).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  /** iki rengin okunurluk oranı (WCAG) */
  const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const hueD = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };
  /** px: RGBA piksel dizisi (küçük örnek). Baskın renk koyulaştırılıp zemine, en canlı okunur renk vurguya atanır. Yetersiz örnekte null */
  function autoTheme(px) {
    const B = new Map(); let n = 0;
    for (let i = 0; i + 3 < (px ? px.length : 0); i += 4) { if (px[i + 3] < 128) continue; const [h, s, l] = hsl(px[i], px[i + 1], px[i + 2]);
      const k = l < .07 || l > .94 || s < .14 ? "n" : Math.round(h * 12) % 12 + "|" + (s > .5 ? 1 : 0), b = B.get(k) || { n: 0, x: 0, y: 0, s: 0, l: 0 };
      b.n++; b.x += Math.cos(h * 2 * Math.PI); b.y += Math.sin(h * 2 * Math.PI); b.s += s; b.l += l; B.set(k, b); n++; }
    if (n < 20) return null;
    const L = [...B.entries()].map(([k, b]) => ({ k, n: b.n / n, h: (Math.atan2(b.y, b.x) / (2 * Math.PI) + 1) % 1, s: b.s / b.n, l: b.l / b.n }));
    const col = L.filter(x => x.k !== "n").sort((a, b) => b.n - a.n), base = col[0] && col[0].n > .05 ? col[0] : null;
    const bh = base ? base.h : 0, bs = base ? Math.min(.55, Math.max(.2, base.s * .8)) : 0, bg = [hex(bh, bs, .17), hex(bh, bs, .095), hex(bh, Math.max(0, bs - .05), .045)];
    const vib = L.filter(x => x.k !== "n" && x.s > .3 && x.l > .2 && x.l < .85 && x.n > .008).map(x => ({ ...x, sc: x.s * (1 - Math.abs(x.l - .55)) * Math.sqrt(x.n) * (base && hueD(x.h, bh) < .05 ? .55 : 1) })).sort((a, b) => b.sc - a.sc)[0];
    const ah = vib ? vib.h : .12, as = vib ? Math.min(.88, Math.max(.55, vib.s)) : .65; let al = .6, acc = hex(ah, as, al);
    for (let i = 0; i < 8 && contrast(acc, bg[1]) < 4.5; i++) { al = Math.min(.88, al + .05); acc = hex(ah, as, al); }
    const ink = contrast(acc, "#ffffff") >= 3 ? "#ffffff" : hex(bh, bs, .08), [r, g, b] = rgbOf(bg[2]);
    return { n: "Afişten", bg: { k: "rad", c: bg }, fg: "#ffffff", mute: hex(bh, Math.min(.35, bs), .82), band: `rgba(${r},${g},${b},.8)`, line: "rgba(255,255,255,.15)", card: "rgba(255,255,255,.07)", acc, ink, auto: true };
  }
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
    // v5.9
    girenler: ["Vizyona girenler", "Bu hafta başlayan filmlerin afişleri (Cuma için)"],
    enler: ["En çok izlenenler", "Son 7 günün ilk 3–5 filmi (bilet sayısı yazmaz)"],
    kampanya: ["Kampanya / halk günü", "Tarifeden: gün ve fiyat; metin değiştirilebilir"],
    replik: ["Replik kartı", "Seans duyurusu olmayan günler için film repliği"],
    bitis: ["Bitiş kartı", "Kaydırmalı setin sonu: biletler gişede, telefon, adres"],
  };
  const BAYRAM = [["ramazan", "Ramazan Bayramınız kutlu olsun"], ["kurban", "Kurban Bayramınız kutlu olsun"], ["yilbasi", "Mutlu yıllar"], ["23nisan", "23 Nisan Ulusal Egemenlik ve Çocuk Bayramı kutlu olsun"],
    ["19mayis", "19 Mayıs Atatürk'ü Anma, Gençlik ve Spor Bayramı kutlu olsun"], ["30agustos", "30 Ağustos Zafer Bayramı kutlu olsun"], ["29ekim", "29 Ekim Cumhuriyet Bayramımız kutlu olsun"], ["ozel", "Kendi metnim"]];
  const EVK = ["TİYATRO", "ÇOCUK OYUNU", "STAND-UP", "KONSER", "SÖYLEŞİ", "GÖSTERİM", "ETKİNLİK"];
  /** v5.6: her türün yerleşim çeşitleri (ilki varsayılan) */
  const LAYS = {
    haftalik: [["liste", "Liste"], ["afisli", "Afişli liste"]], bugun: [["liste", "Liste"], ["afisli", "Afişli liste"]],
    film: [["klasik", "Üst görsel"], ["sinematik", "Sinematik"], ["kart", "Yüzen kart"], ["editoryal", "Editoryal"], ["tipo", "Tipografik"], ["fragman", "Fragmanlı (Reels)"]],
    konu: [["klasik", "Üst görsel"], ["sinematik", "Sinematik"], ["kart", "Yüzen kart"], ["editoryal", "Editoryal"], ["tipo", "Tipografik"]],
    yakinda: [["izgara", "Izgara"], ["kapak", "Kapak"], ["liste", "Tarih etiketli"]],
    etkinlik: [["klasik", "Afiş + tarihler"], ["sade", "Sade duyuru"], ["tipo", "Tipografik"]],
    girenler: [["izgara", "Afişler"]], enler: [["izgara", "Sıralı afişler"]], kampanya: [["klasik", "Büyük başlık"]], replik: [["klasik", "Tırnaklı"]], bitis: [["klasik", "Kimlik"]],
    kapak: [["izgara", "3 × 2 afiş"], ["yelpaze", "Yelpaze"], ["buyuk", "Büyük afiş + liste"]],
    bayram: [["klasik", "Klasik"]], hatirlatma: [["klasik", "Klasik"], ["sinematik", "Sinematik"], ["kart", "Yüzen kart"], ["tipo", "Tipografik"]],
  };
  const layOf = (s, k) => { const L = LAYS[k] || [["klasik"]], v = ((s || {}).lay || {})[k]; return L.some(x => x[0] === v) ? v : L[0][0]; };
  /** v5.6: rozetler (filmin biçim ve dilinden otomatik; ayrıca elle) */
  const BADGES = { sonhafta: "SON HAFTA", onsatis: "ÖN SATIŞ", halkgunu: "HALK GÜNÜ", yeni: "YENİ", altyazili: "ALTYAZILI", dublaj: "DUBLAJ", d3: "3D", imax: "IMAX", d4: "4DX" };
  function badgesOf(f, manual) {
    const F = String((f || {}).format || "").toLocaleUpperCase("tr-TR"), Lg = String((f || {}).lang || "").toLocaleUpperCase("tr-TR"), out = [];
    for (const k of manual || []) if (BADGES[k]) out.push(k);
    if (/IMAX/.test(F)) out.push("imax"); if (/4DX/.test(F)) out.push("d4"); if (/3D/.test(F)) out.push("d3");
    if (/ALTYAZI/.test(Lg)) out.push("altyazili"); else if (/DUBLAJ/.test(Lg)) out.push("dublaj");
    return [...new Set(out)].slice(0, 4).map(k => BADGES[k]);
  }
  /** v5.6: hikâye güvenli alanı (üst ve alt, oran): uygulama arayüzünün kapattığı şeritler */
  const SAFE = { hikaye: [.12, .17] };
  const SOC_DEF = () => ({ kind: "haftalik", size: "kare", fmt: "png", brand: true, film: "", title: "", soon: [], ev: { kind: "TİYATRO", title: "", sub: "", place: "", dates: [], note: "", img: null }, bay: { preset: "ramazan", msg: "", sub: "" }, rem: { title: "HATIRLATMA", text: "", film: "" }, tags: "", lay: {}, badges: [], safe: true, evs: [], dur: 12, music: null, cover: true, use: "sosyal", rot: "", tvSafe: 0, kamp: { kick: "", title: "", sub: "", price: "", txt: "" }, repI: 0, end: { title: "" } });
  /** eksik alanları tamamlar (eski kayıtlar) */
  function normSoc(s) {
    const d = SOC_DEF(), r = s && typeof s === "object" ? s : {};   // yerinde tamamlanır (arayüz aynı nesneyi tutar)
    for (const k of Object.keys(d)) if (r[k] === undefined) r[k] = d[k];
    for (const k of ["ev", "bay", "rem"]) { if (!r[k] || typeof r[k] !== "object") r[k] = d[k]; else for (const j of Object.keys(d[k])) if (r[k][j] === undefined) r[k][j] = d[k][j]; }
    if (!KINDS[r.kind]) r.kind = "haftalik"; if (!SIZES[r.size]) r.size = "kare"; if (!["png", "jpg", "pdf", "mp4", "mp4eski"].includes(r.fmt)) r.fmt = "png";
    // v5.9.1: televizyon kullanımı (döndürme, kenar payı, eski TV MP4)
    if (r.use !== "tv") r.use = "sosyal"; if (!["", "cw", "ccw"].includes(r.rot)) r.rot = ""; if (![0, 3, 5, 8].includes(+r.tvSafe)) r.tvSafe = 0; r.tvSafe = +r.tvSafe;
    if (r.use === "sosyal" && r.fmt === "mp4eski") r.fmt = "mp4"; if (r.use === "tv" && r.fmt === "pdf") r.fmt = "png";
    if (!Array.isArray(r.soon)) r.soon = []; if (!Array.isArray(r.ev.dates)) r.ev.dates = [];
    if (!r.lay || typeof r.lay !== "object") r.lay = {}; if (!Array.isArray(r.badges)) r.badges = []; r.badges = r.badges.filter(k => BADGES[k]); if (!Array.isArray(r.evs)) r.evs = [];
    if (![12, 15, 30, 60, 120].includes(+r.dur)) r.dur = 12;   // v5.9.2: 60 sn ve 2 dk (film konusu, uzun hikâye) if (r.music && !r.music.name) r.music = null;
    return r;
  }
  /** v5.9.1: televizyonların video oynatıcısı en çok 1920 × 1080 açar (dik ekran için dosya döndürülür) */
  const tvFits = (w, h) => w > 0 && h > 0 && w <= 1920 && h <= 1080;
  /** v5.9.1: boyut dikey mi (dik televizyonda döndürme gerekir) */
  const isPortrait = size => { const z = SIZES[size]; return !!z && z[1] > z[0]; };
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
  return { title, THEMES, TYPES, GENEL, CW, CW_KEYS, cwList, SIZES, KINDS, tvFits, isPortrait, BAYRAM, EVK, LAYS, layOf, BADGES, badgesOf, SAFE, SOC_DEF, normSoc, hashtag, footNote, caption, slug, autoTheme, contrast, hex, hsl };
});
