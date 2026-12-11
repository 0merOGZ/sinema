/* v5.8: Menü stüdyosu mantığı (arayüzden bağımsız) — büfe ürünleri, boy fiyatları, menüler, toplu fiyat değişikliği, yerleşim hesapları.
   Tarayıcıda MANTIK.menu, Node'da require("./menu.js") */
(function (root, factory) {
  const m = factory();
  if (typeof module === "object" && module.exports) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.menu = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  const CATS = [["misir", "Mısır"], ["icecek", "İçecekler"], ["atistirma", "Atıştırmalık"], ["tatli", "Tatlı & dondurma"], ["diger", "Diğer"]];
  const THEMES = {
    mor: { n: "Mor gece", bg: ["#3b1d9a", "#1a0b52", "#0b0424"], fg: "#ffffff", mute: "rgba(255,255,255,.78)", acc: "#ff4fb8", badge: "#ffe14d", badgeInk: "#1c0b3a", star: "#c2187a", shelf: ["#c9732c", "#6b3412"], card: "rgba(255,255,255,.06)", stars: true },
    kirmizi: { n: "Sinema kırmızısı", bg: ["#7a0d12", "#3c0508", "#120203"], fg: "#ffffff", mute: "rgba(255,255,255,.78)", acc: "#f5c542", badge: "#f5c542", badgeInk: "#2a0406", star: "#e0261f", shelf: ["#a8652a", "#55290d"], card: "rgba(255,255,255,.05)", stars: true },
    altin: { n: "Siyah altın", bg: ["#26221a", "#0f0d0a", "#050505"], fg: "#f8f1df", mute: "rgba(248,241,223,.72)", acc: "#d9b45a", badge: "#d9b45a", badgeInk: "#141109", star: "#8a6a22", shelf: ["#3a3328", "#15120d"], card: "rgba(217,180,90,.07)", stars: false },
    mavi: { n: "Gece mavisi", bg: ["#0d4a8f", "#082a57", "#03101f"], fg: "#ffffff", mute: "rgba(255,255,255,.78)", acc: "#3fd0ff", badge: "#ffd23f", badgeInk: "#08213f", star: "#1677d2", shelf: ["#b46b2c", "#5a300f"], card: "rgba(255,255,255,.06)", stars: true },
    sade: { n: "Sade (baskı)", bg: ["#ffffff", "#ffffff", "#f4f2ee"], fg: "#141414", mute: "#555555", acc: "#c8102e", badge: "#c8102e", badgeInk: "#ffffff", star: "#c8102e", shelf: ["#e8e4dc", "#d6d0c4"], card: "rgba(0,0,0,.035)", stars: false, light: true },
  };
  const BADGES = { yildiz: "Yıldız", daire: "Daire", etiket: "Etiket" };
  /** çıktı türleri ve ölçüleri */
  const KINDS = { pano: ["Menü panosu", "1–4 menü, televizyon ya da dikey monitör"], ikili: ["Büyük + küçük", "Bir ekranda iki menü, biri büyük"], tek: ["Tek menü", "Bir menü tam ekran (ışıklı kutu gibi)"], liste: ["Fiyat listesi", "Bütün ürünler ve menüler; A4 ya da ekran"] };
  const SIZES = { tv: [1920, 1080, "TV 1920×1080"], tv720: [1280, 720, "TV 1280×720"], dikey: [1080, 1920, "Dikey 1080×1920"], a4d: [2480, 3508, "A4 dikey"], a4y: [3508, 2480, "A4 yatay"] };
  const sizesFor = kind => kind === "liste" ? ["a4d", "a4y", "tv", "dikey"] : ["tv", "tv720", "dikey"];
  const MENU_DEF = () => ({ title: "BÜFE", sub: "", cur: "TL", items: [], combos: [], drink: { note: "", imgs: [] }, bgImg: null, logo: false,
    out: { kind: "pano", size: "tv", fmt: "png", theme: "mor", badge: "yildiz", sel: [], big: "", small: "", one: "", dur: 120, anim: true, dir: "" } });
  let seq = 0; const nid = p => p + Date.now().toString(36) + (seq++).toString(36);
  /** eksik alanları yerinde tamamlar (aynı nesne döner) */
  function normMenu(m) {
    const d = MENU_DEF(); if (!m || typeof m !== "object") return d;
    for (const [k, v] of Object.entries(d)) if (m[k] === undefined) m[k] = v;
    m.out = { ...d.out, ...(m.out || {}) }; m.drink = { ...d.drink, ...(m.drink || {}) }; if (!Array.isArray(m.drink.imgs)) m.drink.imgs = [];
    m.items = (m.items || []).map(x => ({ id: x.id || nid("u"), cat: CATS.some(c => c[0] === x.cat) ? x.cat : "diger", name: String(x.name || ""), sizes: (x.sizes || []).map(s => ({ n: String(s.n || ""), p: +s.p || 0 })), img: x.img || null, on: x.on !== false }));
    m.combos = (m.combos || []).map(x => ({ id: x.id || nid("m"), name: String(x.name || ""), desc: String(x.desc || ""), price: +x.price || 0, img: x.img || null, parts: (x.parts || []).map(p => ({ i: p.i, n: Math.max(1, +p.n || 1) })), on: x.on !== false }));
    if (!THEMES[m.out.theme]) m.out.theme = "mor"; if (!KINDS[m.out.kind]) m.out.kind = "pano"; if (!sizesFor(m.out.kind).includes(m.out.size)) m.out.size = sizesFor(m.out.kind)[0];
    return m;
  }
  /** "1.250 TL" — 0 ise boş */
  const fmtP = (v, cur = "TL") => { if (!(+v > 0)) return ""; const n = (+v).toLocaleString("tr-TR", { maximumFractionDigits: 2 }); return cur === "₺" ? "₺" + n : cur ? n + " " + cur : n; };
  const roundTo = (v, step) => step > 0 ? Math.round(v / step) * step : Math.round(v * 100) / 100;
  /** toplu fiyat: mode "pct" (+%10) ya da "tl" (+10); scope "hepsi" | "urun" | "menu"; round 0 / 1 / 5 / 10. Yeni menü nesnesi değil, değişiklik listesi döner */
  function bulkPrice(m, { mode = "pct", v = 0, round = 5, scope = "hepsi" } = {}) {
    const f = p => +p > 0 ? Math.max(0, roundTo(mode === "pct" ? p * (1 + v / 100) : p + v, round)) : p, out = [];
    if (scope !== "menu") for (const it of m.items) for (const s of it.sizes) { const n = f(s.p); if (n !== s.p) out.push({ what: `${it.name}${s.n ? " " + s.n : ""}`, from: s.p, to: n, apply: () => { s.p = n; } }); }
    if (scope !== "urun") for (const c of m.combos) { const n = f(c.price); if (n !== c.price) out.push({ what: c.name, from: c.price, to: n, apply: () => { c.price = n; } }); }
    return out;
  }
  /** menünün içeriğinden açıklama: "1 Büyük Mısır + 2 İçecek" */
  const descOf = (c, items) => (c.parts || []).map(p => { const it = items.find(x => x.id === p.i); return it ? `${p.n} ${it.name}` : ""; }).filter(Boolean).join(" + ");
  /** fiyat listesi: kategorinin boy başlıkları (ör. Küçük / Orta / Büyük); tek fiyatlıysa [""] */
  function sizeCols(items) {
    if (items.every(it => it.sizes.length <= 1)) return [""];          // tek boylu ürünler tek fiyat sütunu (boy adı ürün adının yanında)
    const L = []; for (const it of items) for (const s of it.sizes) { const n = s.n.trim(); if (!L.includes(n)) L.push(n); }
    return L.length ? L : [""];
  }
  /** fiyat listesi bölümleri: açık ürünler kategoriye göre, sonra menüler */
  function sections(m) {
    const out = [];
    for (const [k, n] of CATS) { const L = m.items.filter(x => x.on && x.cat === k && x.name.trim()); if (L.length) out.push({ k, title: n, items: L, cols: sizeCols(L) }); }
    const C = m.combos.filter(x => x.on && x.name.trim()); if (C.length) out.push({ k: "menu", title: "Menüler", combos: C });
    return out;
  }
  /** bölümleri sütunlara dengeli dağıtır (satır sayısına göre; sıra korunur) */
  function balance(secs, ncol) {
    const w = s => 1.6 + (s.items ? s.items.length : s.combos.length * 1.5), tot = secs.reduce((a, s) => a + w(s), 0), cols = Array.from({ length: ncol }, () => []);
    let c = 0, acc = 0; for (const s of secs) { if (c < ncol - 1 && acc > 0 && acc + w(s) / 2 > tot / ncol * (c + 1)) c++; cols[c].push(s); acc += w(s); }
    return cols.filter(x => x.length);
  }
  /** panoda n menü için ızgara: yatayda yan yana (4'te 2×2 değil 4 sütun, dikeyde alt alta) */
  const gridOf = (n, W, H) => { n = Math.max(1, n); if (W >= H) return n <= 4 ? { c: n, r: 1 } : { c: Math.ceil(n / 2), r: 2 }; return n <= 3 ? { c: 1, r: n } : { c: 2, r: Math.ceil(n / 2) }; };
  /** hızlı başlangıç: ürün ve menü adları (fiyatlar boş; siz girersiniz) */
  function starter() {
    const it = (cat, name, sizes) => ({ id: nid("u"), cat, name, sizes: sizes.map(n => ({ n, p: 0 })), img: null, on: true });
    const items = [it("misir", "Mısır", ["Küçük", "Orta", "Büyük"]), it("icecek", "Kola / gazlı içecek", ["Kutu"]), it("icecek", "Su", [""]), it("icecek", "Meyve suyu", [""]),
      it("atistirma", "Nachos", ["Küçük", "Büyük"]), it("tatli", "Dondurma", [""]), it("diger", "Çikolata", [""])];
    const [mi, ic, , , na] = items, cb = (name, desc, parts) => ({ id: nid("m"), name, desc, price: 0, img: null, parts, on: true });
    const combos = [cb("KÜÇÜK MENÜ", "1 küçük mısır + 1 içecek", [{ i: mi.id, n: 1 }, { i: ic.id, n: 1 }]), cb("ORTA MENÜ", "1 orta mısır + 1 içecek", [{ i: mi.id, n: 1 }, { i: ic.id, n: 1 }]),
      cb("BÜYÜK MENÜ", "1 büyük mısır + 2 içecek", [{ i: mi.id, n: 1 }, { i: ic.id, n: 2 }]), cb("AİLE MENÜSÜ", "2 orta mısır + 2 içecek", [{ i: mi.id, n: 2 }, { i: ic.id, n: 2 }]),
      cb("NACHOS MENÜ", "1 nachos + 1 içecek", [{ i: na.id, n: 1 }, { i: ic.id, n: 1 }])];
    return { items, combos };
  }
  /** eksikler: fiyatsız ürün / menü, menüsüz pano */
  function issues(m) {
    const out = [];
    for (const it of m.items) if (it.on && it.name.trim() && !it.sizes.some(s => +s.p > 0)) out.push(`${it.name}: fiyat yok`);
    for (const c of m.combos) if (c.on && c.name.trim() && !(+c.price > 0)) out.push(`${c.name}: fiyat yok`);
    return out;
  }
  return { CATS, THEMES, BADGES, KINDS, SIZES, sizesFor, MENU_DEF, normMenu, fmtP, roundTo, bulkPrice, descOf, sizeCols, sections, balance, gridOf, starter, issues };
});
