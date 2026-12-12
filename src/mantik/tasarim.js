/* v5.9 Tasarım sistemi: büyük harf kuralı, hazır tasarımlar (stil paketleri), süs / salon etiketi / saat kutusu / başlık listeleri,
   amaç seçici ve program hesapları (çıkış saati, gün ızgarası, seans durumu, doluluk). Arayüzden bağımsız; Node'da test edilir.
   Tarayıcıda MANTIK.tasarim, Node'da require("./tasarim.js") */
(function (root, factory) {
  const node = typeof module === "object" && module.exports;
  const m = factory();
  if (node) module.exports = m; else { root.MANTIK = root.MANTIK || {}; root.MANTIK.tasarim = m; }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  /* ---------- D3: büyük harf kuralı ---------- */
  const TRCH = /[çğıöşüÇĞİÖŞÜ]/;
  const CAPS = { "": "Otomatik", tr: "Türkçe (HOBBİT)", en: "Yabancı (JOHN WICK)", asis: "Yazıldığı gibi" };
  /** mode: tr | en | asis | "" (otomatik: adında Türkçe harf varsa ya da film yerliyse Türkçe, değilse yabancı) */
  function capsMode(name, mode, yerli) { if (mode === "tr" || mode === "en" || mode === "asis") return mode; return yerli || TRCH.test(String(name || "")) ? "tr" : "en"; }
  function caps(name, mode, yerli) {
    const s = String(name || ""), m = capsMode(s, mode, yerli);
    return m === "asis" ? s : m === "tr" ? s.toLocaleUpperCase("tr-TR") : s.toLocaleUpperCase("en-US");
  }

  /* ---------- TS2–TS5: bileşen listeleri ---------- */
  const DECOS = { "": "Temaya göre", yok: "Yok", yildiz: "Yıldız", cerceve: "Çerçeve", perde: "Perde", cift: "İnce çift çerçeve", deco: "Art Deco", isin: "Işın", ampul: "Ampul çerçeve",
    izgara: "İnce ızgara", serit: "Film şeridi", neon: "Neon kontur", spot: "Spot", gren: "Kâğıt greni", konfeti: "Konfeti", kar: "Kar" };
  /** hareketli süsler (canlı ekran saniyede 60 kez çizilir; diğerleri bir kez) */
  const DECO_ANIM = ["ampul", "neon", "kar"];
  const TAGS = { ok: "Ok", kapsul: "Kapsül", cizgi: "Çizgi", muhur: "Mühür", bilet: "Bilet", cam: "Cam", sekiz: "Sekizgen" };
  const TBOX = { duz: "Yalın", kutu: "Çerçeveli", dolu: "Dolu", cam: "Cam", hap: "Hap", sekiz: "Sekizgen", pul: "Pul", harf: "Harf panosu", koc: "Bilet koçanı", neon: "Neon", tirnak: "Tırnaklı" };
  const TITLES = { duz: "Düz", aralik: "Aralıklı", altin: "Metalik altın", kontur: "Kontur", iki: "İki renk", neon: "Neon", italik: "İtalik alt başlık" };
  const INFO = { orig: "Orijinal ad", fmt: "Format", dur: "Süre", week: "Hafta / YENİ", genre: "Tür", exit: "Çıkış saati", feat: "Salon özellikleri" };
  const INFO_DEF = { orig: false, fmt: true, dur: true, week: true, genre: false, exit: false, feat: false };
  const LATEM = { "✱": "✱ yıldız", "☾": "☾ ay" };

  /* ---------- TS1: hazır tasarımlar ---------- */
  /** v: Ekran ayarlarına yazılan değerler. info: bilgi satırı seçimi. Varsayılanlar bugünkü görünüm */
  const PACKS = {
    klasik: { n: "Gişe klasik", s: "Bugünkü görünüm", v: { theme: "", type: "", deco: "", tagS: "ok", tbox: "duz", titleS: "duz", motion: "" } },
    modern: { n: "Modern", s: "Cam kartlar, kapsül etiket", v: { theme: "uzay_cami", type: "modern", deco: "yok", tagS: "kapsul", tbox: "cam", titleS: "duz", motion: "kayma" } },
    sade: { n: "Sade (İsviçre)", s: "İnce ızgara, bol boşluk", v: { theme: "isvicre", type: "teknik", deco: "izgara", tagS: "cizgi", tbox: "duz", titleS: "aralik", motion: "yumusak" } },
    sik: { n: "Şık (Gala)", s: "Çift çerçeve, mühür, tırnaklı", v: { theme: "gala", type: "editoryal", deco: "cift", tagS: "muhur", tbox: "kutu", titleS: "aralik", motion: "yumusak" } },
    suslu: { n: "Süslü (Art Deco)", s: "Işın, basamaklı çerçeve, altın", v: { theme: "altin_siyah", type: "deco", deco: "deco", tagS: "muhur", tbox: "sekiz", titleS: "altin", motion: "yumusak" } },
    retro: { n: "Retro (ışıklı tabela)", s: "Ampuller, harf panosu", v: { theme: "kadife", type: "afis", deco: "ampul", tagS: "bilet", tbox: "harf", titleS: "duz", motion: "kayma" } },
    okunur: { n: "Yüksek okunabilirlik", s: "Desensiz, büyük saatler", v: { theme: "grafit", type: "teknik", deco: "yok", tagS: "kapsul", tbox: "dolu", titleS: "duz", motion: "" } },
    neon: { n: "Neon (gece)", s: "Parlayan çerçeve ve yazı", v: { theme: "neon_gece", type: "afis", deco: "neon", tagS: "cam", tbox: "neon", titleS: "neon", motion: "kayma" } },
    editoryal: { n: "Editoryal (bülten)", s: "Krem ve gece, kâğıt dokusu", v: { theme: "gece_krem", type: "editoryal", deco: "gren", tagS: "cizgi", tbox: "tirnak", titleS: "italik", motion: "" } },
    aile: { n: "Aile", s: "Canlı renkler, konfeti", v: { theme: "pastel", type: "sicak", deco: "konfeti", tagS: "kapsul", tbox: "dolu", titleS: "iki", motion: "kayma" } },
    detayli: { n: "Detaylı (bilgi ekranı)", s: "Çıkış saati, salon özellikleri", v: { theme: "grafit", type: "modern", deco: "yok", tagS: "kapsul", tbox: "hap", titleS: "duz", motion: "", info: { fmt: true, dur: true, week: true, genre: true, exit: true, feat: true } } },
    a4: { n: "A4 kurumsal", s: "Panoya asılan program", v: { theme: "kuzey_tasi", type: "teknik", deco: "yok", tagS: "cizgi", tbox: "duz", titleS: "aralik", motion: "" } },
    kis: { n: "Mevsim · kış", s: "Kar, gece mavisi", v: { theme: "gece_yarisi", type: "modern", deco: "kar", tagS: "kapsul", tbox: "cam", titleS: "duz", motion: "yumusak" } },
  };
  /** Kayıtlı / hazır tasarımın sakladığı alanlar */
  const DKEYS = ["theme", "look", "accent", "type", "font", "titleK", "comp", "pLay", "tbox", "foot", "cell", "deco", "tagS", "titleS", "info", "motion", "lateMark"];
  /** hazır tasarımı ayarlara uygular (yalnızca tanımlı alanlar); döner: değişen anahtarlar */
  function applyPack(E, id) { const P = PACKS[id]; if (!P || !E) return []; const ch = [];
    for (const [k, v] of Object.entries(P.v)) { E[k] = v && typeof v === "object" ? JSON.parse(JSON.stringify(v)) : v; ch.push(k); }
    if (!P.v.info) E.info = { ...INFO_DEF }; E.pack = id; return ch; }

  /* ---------- TS10: amaç seçici ---------- */
  /** set: Ekran ayarlarına yazılır (şablon ve okunaklı varsayılanlar) */
  const AMAC = {
    lobi: { n: "Lobi genel bakış", d: "3–6 film, büyük saatler", set: { tpl: "duvar", wcol: 4, noHall: true } },
    film: { n: "Film tanıtımı", d: "Tek film: afiş, fragman, saatler", set: { tpl: "yatay", comp: "kart" } },
    bugun: { n: "Bugün", d: "Bugünün seansları", set: { tpl: "pano", board: "bugun" } },
    hafta: { n: "Haftalık program", d: "Haftanın bütün seansları", set: { tpl: "pano", board: "hafta" } },
    kapi: { n: "Salon kapısı", d: "Tek salon: film, dil, saat", set: { tpl: "pano", board: "kapi" } },
    sosyal: { n: "Sosyal medya", d: "Gönderi ve hikâye", set: { tpl: "sosyal" } },
    kampanya: { n: "Kampanya ve etkinlik", d: "Halk günü, özel gösterim", set: { tpl: "pano", board: "kampanya" } },
  };
  /** v5.9 program ekranı (pano) çeşitleri */
  const BOARDS = { siradaki: "Sıradaki seanslar", cizelge: "Zaman çizelgesi", gunlu: "Haftalık gün ızgarası", salon: "Salon panosu", afisli: "Afişli program kartları", bugun: "Bugün (canlı)",
    lobi: "Lobi 70/30", kapi: "Salon kapısı", brosur: "A4 broşür programı", yakinda: "Yakında (geri sayım)", kampanya: "Kampanya", etkinlik: "Özel gösterim / etkinlik" };

  /* ---------- program hesapları ---------- */
  const toM = t => { const m = /^(\d{1,2})[:.](\d{2})/.exec(String(t || "")); return m ? +m[1] * 60 + +m[2] : null; };
  /** gece yarısından sonraki seanslar (05:00 öncesi) güne sonradan sayılır */
  const ordM = t => { const v = toM(t); return v == null ? null : v < 300 ? v + 1440 : v; };
  const hm = v => { v = ((Math.round(v) % 1440) + 1440) % 1440; return String(Math.floor(v / 60)).padStart(2, "0") + ":" + String(v % 60).padStart(2, "0"); };
  /** TS4: çıkış saati = başlangıç + reklam/fragman + film süresi + mola (o seansta varsa). Süre yoksa "" */
  function exitTime(t, dur, pre = 0, mola = 0) { const v = toM(t); if (v == null || !(+dur > 0)) return ""; return hm(v + (+pre || 0) + (+dur) + (+mola || 0)); }
  /** CE2: seans durumu. now ve t dakika (ordM ile). Döner: { k: "giris"|"basladi"|"yakin"|"gecti"|"", d: kalan dk } */
  function status(now, t, o = {}) {
    const open = o.open ?? 15, started = o.started ?? 10, d = t - now;
    if (d > open) return { k: d <= 60 ? "yakin" : "", d }; if (d > 0) return { k: "giris", d }; if (d === 0) return { k: "giris", d: 0 }; if (-d <= started) return { k: "basladi", d }; return { k: "gecti", d };
  }
  const STATUS_TXT = { giris: "Giriş başladı", basladi: "Başladı", yakin: "", gecti: "", "": "" };
  /** CE4: doluluk seviyesi (sayı gösterilmez). sold: satılan + dolu işaretli, cap: kapasite */
  function occLevel(sold, cap, o = {}) { const low = o.low ?? .8, full = o.full ?? .98; if (!(cap > 0)) return ""; const r = sold / cap; return r >= full ? "dolu" : r >= low ? "az" : ""; }
  const OCC_TXT = { dolu: "DOLU", az: "AZ YER", "": "" };
  /** YŞ5: gün ızgarası. days: ["2026-12-11", …], films: [{ name, byDay: { d: ["11:00", …] } }], label(d) → "Per".
      Ardışık günlerde bütün filmlerin saatleri aynıysa tek sütunda birleşir ("Per–Çar"). Döner: { cols: [{ days, label }], rows: [{ name, cells: [[…]] }] } */
  function dayGrid(days, films, label = d => d) {
    const key = d => JSON.stringify((films || []).map(f => [...((f.byDay || {})[d] || [])].sort((a, b) => ordM(a) - ordM(b))));
    const cols = []; for (const d of days || []) { const last = cols[cols.length - 1]; if (last && last.k === key(d)) last.days.push(d); else cols.push({ k: key(d), days: [d] }); }
    const out = cols.map(c => ({ days: c.days, label: c.days.length > 1 ? label(c.days[0]) + "–" + label(c.days[c.days.length - 1]) : label(c.days[0]) }));
    const rows = (films || []).map(f => ({ name: f.name, cells: cols.map(c => [...(((f.byDay || {})[c.days[0]]) || [])].sort((a, b) => ordM(a) - ordM(b))) })).filter(r => r.cells.some(x => x.length));
    return { cols: out, rows };
  }
  /** YŞ6: salon panosu. items: [{ hall, film, t, lang }] → [{ hall, list: [{ t, film, lang }] }] (salon sırası korunur, saat sıralı) */
  function hallBoard(halls, items) {
    return (halls || []).map(h => ({ hall: h, list: (items || []).filter(x => x.hall === h).sort((a, b) => ordM(a.t) - ordM(b.t)) })).filter(x => x.list.length);
  }
  /** YŞ3: sıradaki seanslar: items [{ t, … }], now (dk) → geçmemiş ilk n seans (başlayalı started dk olmayanlar dahil) */
  function upcoming(items, now, n = 8, started = 10) {
    return (items || []).filter(x => ordM(x.t) != null && (now == null || ordM(x.t) >= now - started)).sort((a, b) => ordM(a.t) - ordM(b.t)).slice(0, n);
  }
  /** YŞ18: vizyona kalan gün (bugün d0, çıkış d1; ISO tarih). Geçmişse 0 */
  function daysTo(d0, d1) { const a = Date.parse(d0 + "T12:00"), b = Date.parse(d1 + "T12:00"); if (isNaN(a) || isNaN(b)) return null; return Math.max(0, Math.round((b - a) / 864e5)); }
  /** kırmızımsı renk mi (D9: gece seansı işareti kırmızı temada nötr çizilir) */
  function isRed(c) { const m = /^#([0-9a-f]{6})$/i.exec(String(c || "")); if (!m) return false; const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return r > 150 && r > g * 1.8 && r > b * 1.8; }

  /* ---------- OR3: Türkçe deneme satırı ---------- */
  const TRLINE = "Iğdır · İSTANBUL · ŞOFÖR · ÇİÇEK · DEĞİŞİKLİK";
  return { TRCH, CAPS, capsMode, caps, DECOS, DECO_ANIM, TAGS, TBOX, TITLES, INFO, INFO_DEF, LATEM, PACKS, DKEYS, applyPack, AMAC, BOARDS,
    toM, ordM, hm, exitTime, status, STATUS_TXT, occLevel, OCC_TXT, dayGrid, hallBoard, upcoming, daysTo, isRed, TRLINE };
});
