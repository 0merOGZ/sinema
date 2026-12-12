// v5.5: içerik stüdyosu — afiş temaları, içerik simgeleri, sosyal medya boyutları / şablonları, paylaşım metni, alt not
const test = require("node:test");
const assert = require("node:assert/strict");
const SO = require("../src/mantik/sosyal.js");
const { cekirdek } = require("./yardimci");

test("temalar: ilk 6 tema yerinde (v5.6'da 7 tema eklendi); açık kurumsal marka rengini kullanır", () => {
  assert.deepEqual(Object.values(SO.THEMES).map(t => t.n).slice(0, 6), ["Mor Yıldız", "Mordan Siyaha", "Altın-Siyah", "Perde", "Koyu Kırmızı", "Açık Kurumsal"]);
  assert.equal(Object.keys(SO.THEMES).length, 23);                // v5.9: hazır tasarımlar için 10 tema eklendi
  assert.equal(SO.THEMES.acik_kurumsal.acc, null);
  for (const t of Object.values(SO.THEMES)) assert.ok(t.bg.c.length >= 2 && t.fg && t.mute && t.band, t.n);
});

test("içerik simgeleri: en çok 3, bilinmeyenler atılır, sıra korunur", () => {
  assert.deepEqual(SO.CW_KEYS, ["siddet", "cinsel", "olumsuz"]);
  assert.deepEqual(SO.cwList(["olumsuz", "x", "siddet", "olumsuz"]), ["olumsuz", "siddet"]);
  assert.deepEqual(SO.cwList(null), []);
  for (const k of SO.CW_KEYS) assert.ok(SO.CW[k].n && SO.CW[k].p.length, k);
});

test("sosyal medya: 4 boyut, 8 şablon; ayarlar yerinde tamamlanır", () => {
  assert.deepEqual(Object.values(SO.SIZES).map(z => z[0] + "x" + z[1]), ["1080x1080", "1080x1350", "1080x1920", "1920x1080"]);
  assert.deepEqual(Object.keys(SO.KINDS), ["haftalik", "bugun", "film", "yakinda", "konu", "etkinlik", "bayram", "hatirlatma", "girenler", "enler", "kampanya", "replik", "bitis"]);
  const s = { kind: "yok", size: "dikey", ev: { title: "Oyun" } }, r = SO.normSoc(s);
  assert.equal(r, s, "aynı nesne (arayüz referansı bozulmaz)");
  assert.equal(r.kind, "haftalik"); assert.equal(r.size, "dikey"); assert.equal(r.ev.title, "Oyun"); assert.deepEqual(r.ev.dates, []); assert.equal(r.fmt, "png"); assert.equal(r.brand, true);
});

test("etiket ve başlık: Türkçe harfler korunur, büyük harf düzelir", () => {
  assert.equal(SO.hashtag("Avatar: Ateş ve Kül"), "#AvatarAteşVeKül");
  assert.equal(SO.hashtag("ÖRNEK SİNEMA"), "#ÖrnekSinema");
  assert.equal(SO.hashtag("Çiçek'in Günü"), "#ÇiçekinGünü");
  assert.equal(SO.hashtag(""), "");
  assert.equal(SO.title("4 – 10 ARALIK 2026"), "4 – 10 Aralık 2026");
  assert.equal(SO.slug("Bir Yaz: Gecesi!"), "Bir_Yaz_Gecesi");
});

test("alt not: gece notu ayrı; telefon / adres seçimle", () => {
  assert.deepEqual(SO.footNote({ late: "* Yalnızca Cuma", phone: "0212", address: "Cad. 1", txt: "Saatler değişebilir", usePhone: true, useAddr: false }), { note: "* Yalnızca Cuma", info: "Saatler değişebilir  ·  ☎ 0212" });
  assert.deepEqual(SO.footNote({ phone: "0212", usePhone: false }), { note: "", info: "" });
});

test("paylaşım metni: şablona göre içerik ve etiketler", () => {
  const films = [{ name: "Film A", age: "13A", groups: [{ hall: "Salon 1", times: ["11:00"], late: ["00:15"] }] }];
  const h = SO.caption({ kind: "haftalik", brand: "Örnek Sinema", sub: "4 – 10 ARALIK 2026", films, lateNote: "* Yalnızca Cuma", info: "☎ 0212", tags: "istanbul #hafta" });
  assert.match(h, /Vizyon programımız · 4 – 10 Aralık 2026/);
  assert.match(h, /Salon 1: 11:00 · 00:15\*/); assert.match(h, /\* Yalnızca Cuma/); assert.match(h, /☎ 0212/);
  assert.match(h, /#sinema #film #ÖrnekSinema #vizyon #FilmA #İstanbul #hafta$/);
  const b = SO.caption({ kind: "bayram", brand: "Örnek Sinema", bay: { msg: "Mutlu yıllar", tag: "#yeniyıl" }, info: "☎ 0212" });
  assert.doesNotMatch(b, /☎|#bayram|#film/, "kutlamada seans bilgisi ve #film yok"); assert.match(b, /#yeniyıl/);
  const e = SO.caption({ kind: "etkinlik", ev: { kind: "TİYATRO", title: "Oyun", dates: [{ text: "12 Aralık Cumartesi", times: ["15:00", "20:30"] }], place: "Salon 1" } });
  assert.match(e, /12 Aralık Cumartesi · 15:00 · 20:30/); assert.match(e, /#tiyatro/); assert.doesNotMatch(e, /#film/);
  const y = SO.caption({ kind: "yakinda", soon: [{ name: "Film C", date: "19 Aralık" }] });
  assert.match(y, /Film C · 19 Aralık/); assert.match(y, /#yakında/);
});

test("çizim motoru: sosyal boyutlar, tema renkleri, vurgu rengi", () => {
  const ev = cekirdek(["mantik/sosyal.js", "js/ekran-motor.js"]);
  assert.deepEqual({ ...ev(`EM.dims({ tpl: "sosyal", soc: { size: "hikaye" }, res: "1080" })`) }, { W: 1080, H: 1920, cw: 1080, ch: 1920, bw: 1080, bh: 1920 });
  assert.equal(ev(`EM.dims({ tpl: "sosyal", soc: { size: "yatay" }, res: "1080" }).W`), 1920);
  assert.equal(ev(`EM.H.A({ theme: "mor_yildiz", accent: "#123456" })`), "#f4c542");
  assert.equal(ev(`EM.H.A({ theme: "acik_kurumsal", accent: "#123456" })`), "#123456");
  assert.equal(ev(`EM.H.A({ theme: "", accent: "#123456" })`), "#123456");
  assert.equal(ev(`EM.H.C({ theme: "acik_kurumsal" }).light`), true);
  assert.equal(ev(`EM.H.C({ look: "koyu" }).bg`), "#0b0b0d");
  assert.deepEqual({ ...ev(`EM.H.inset({ theme: "perde" }, 1920, 1080)`) }, { x: 96, y: 49 });
  assert.equal(ev(`EM.H.badgeW({ age: "13A", cw: ["siddet", "cinsel"] }, 10)`), 21 + 2 * 19.5);
});

test("ayarlar: yeni Ekran varsayılanları", () => {
  const ev = cekirdek();
  assert.equal(ev(`ST().studio.theme`), ""); assert.equal(ev(`ST().studio.pLay`), "liste"); assert.equal(ev(`ST().studio.tbox`), "duz");
  assert.deepEqual({ ...ev(`ST().studio.foot`) }, { phone: true, addr: false, txt: "" });
});

test("bilet: ödeme şekli yalnızca ödeme tipi açık ve fişte işaretliyse yazılır (metin ve görsel)", () => {
  const ev = cekirdek(["js/fis.js", "js/biletmetin.js", "js/satis.js"]);
  ev(`LOGO = ""; ST().verify.on = true; ST().verify.key = "TESTKEY23456"; 0`);
  const o = `({ hall: ST().halls[0], time: "15:00", film: "Deneme Filmi", seats: [], totalText: "₺440,00", date: "2026-11-30", no: 7, pay: "kart", counts: {}, dav: 0 })`;
  const islem = () => [...ev(`textExcel(${o})`)].find(x => /^İşlem No/.test(x.v)).v;
  const set = (mods, show) => ev(`ST().modules = { ...(ST().modules || {}), pay: ${mods} }; ST().sale.pay = ${mods}; ST().ticket.show = { ...(ST().ticket.show || {}), pay: ${show} }; 0`);
  const kart = ev(`MS.PAY.kart`);
  set(false, true); assert.ok(!islem().includes(kart), "ödeme tipi kapalı: metin bilette yok");
  assert.ok(!ev(`(ST().ticket.theme = "gorsel", ticketHTML(${o}))`).includes(kart), "ödeme tipi kapalı: görsel bilette yok");
  set(true, false); assert.ok(!islem().includes(kart), "fişte işaretli değil: yok");
  set(true, true); assert.ok(islem().includes(kart), "ikisi de açık: yazılır");
});

test("v5.5.2: ödeme tipi kapalıyken eski satışların ödemesi de hiçbir yerde gösterilmez", () => {
  const ev = cekirdek(["js/fis.js", "js/biletmetin.js", "js/satis.js"]);
  const s = `({ pay: "kart", total: 100 })`, kart = ev(`MS.PAY.kart`);
  ev(`ST().modules = { ...(ST().modules || {}), pay: true }; 0`);
  assert.equal(ev(`payName(${s})`), kart); assert.equal(ev(`payVisible([{ pay: "kart" }])`), true);
  ev(`ST().modules.pay = false; 0`);
  assert.equal(ev(`payName(${s})`), "", "kapalı: ödeme adı yok");
  assert.equal(ev(`payVisible([{ pay: "kart" }])`), false, "kapalı: eski satışlarda ödeme olsa da döküm yok");
});
