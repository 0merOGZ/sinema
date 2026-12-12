// v5.9: tasarım sistemi (büyük harf, hazır tasarımlar, seans durumu, doluluk, gün ızgarası) ve menü eklemeleri
const test = require("node:test");
const assert = require("node:assert/strict");
const TS = require("../src/mantik/tasarim.js");
const MN = require("../src/mantik/menu.js");
const SO = require("../src/mantik/sosyal.js");

test("büyük harf: yabancı ad İ almaz, Türkçe ad alır, elle seçim geçerli", () => {
  assert.equal(TS.caps("John Wick"), "JOHN WICK");
  assert.equal(TS.caps("Aile Arasında"), "AİLE ARASINDA");
  assert.equal(TS.caps("Hobbit", "tr"), "HOBBİT");
  assert.equal(TS.caps("Hobbit", "", true), "HOBBİT", "yerli film Türkçe büyük harf");
  assert.equal(TS.caps("iPhone Günlüğü", "asis"), "iPhone Günlüğü");
});

test("hazır tasarım: yalnızca tanımlı alanlar yazılır, değişenler döner; temalar sosyal.js'te var", () => {
  const E = { theme: "mor_yildiz", type: "", deco: "", tagS: "ok", tbox: "duz", titleS: "duz", motion: "", comp: "kart" };
  const ch = TS.applyPack(E, "modern");
  assert.equal(E.theme, "uzay_cami"); assert.equal(E.tagS, "kapsul"); assert.equal(E.comp, "kart", "yerleşim korunur");
  assert.ok(ch.includes("theme") && !ch.includes("comp"));
  assert.deepEqual(TS.applyPack(E, "yok"), []);
  for (const [k, P] of Object.entries(TS.PACKS)) if (P.v.theme) assert.ok(SO.THEMES[P.v.theme], `${k}: tema ${P.v.theme} tanımlı`);
  for (const k of TS.DECO_ANIM) assert.ok(TS.DECOS[k], k);
});

test("çıkış saati ve seans durumu (giriş başladı / başladı)", () => {
  assert.equal(TS.exitTime("21:30", 149, 10, 10), "00:19");
  assert.equal(TS.exitTime("21:30", 0), "");
  assert.equal(TS.status(600, 610).k, "giris");
  assert.equal(TS.status(600, 650).k, "yakin");
  assert.equal(TS.status(600, 700).k, "");
  assert.equal(TS.status(600, 595).k, "basladi");
  assert.equal(TS.status(600, 580).k, "gecti");
});

test("doluluk seviyesi sayı vermez: %80 az yer, %98 dolu", () => {
  assert.equal(TS.occLevel(50, 100), "");
  assert.equal(TS.occLevel(80, 100), "az");
  assert.equal(TS.occLevel(98, 100), "dolu");
  assert.equal(TS.occLevel(5, 0), "");
  assert.equal(TS.OCC_TXT.az, "AZ YER");
});

test("gün ızgarası: aynı saatli ardışık günler birleşir, gösterimsiz film düşer", () => {
  const days = ["2026-12-11", "2026-12-12", "2026-12-13"], L = { "2026-12-11": "Per", "2026-12-12": "Cum", "2026-12-13": "Cmt" };
  const g = TS.dayGrid(days, [{ name: "A", byDay: { "2026-12-11": ["14:00"], "2026-12-12": ["14:00"], "2026-12-13": ["14:00", "23:45"] } }, { name: "B", byDay: {} }], d => L[d]);
  assert.deepEqual(g.cols.map(c => c.label), ["Per–Cum", "Cmt"]);
  assert.equal(g.rows.length, 1); assert.deepEqual(g.rows[0].cells[1], ["14:00", "23:45"]);
});

test("sıradaki seanslar gece yarısı sonrasını sona koyar; vizyona kalan gün; kırmızı renk", () => {
  const L = TS.upcoming([{ t: "00:30" }, { t: "13:00" }, { t: "21:00" }, { t: "11:00" }], 12 * 60, 3);
  assert.deepEqual(L.map(x => x.t), ["13:00", "21:00", "00:30"]);
  assert.equal(TS.daysTo("2026-12-12", "2026-12-25"), 13);
  assert.equal(TS.daysTo("2026-12-12", "2026-12-01"), 0);
  assert.ok(TS.isRed("#c8102e")); assert.ok(!TS.isRed("#f4c542"));
});

test("menü: '95 ₺' biçimi, avantaj yalnızca hesaplanabiliyorsa, boy merdiveni farkları", () => {
  assert.equal(MN.fmtP(95, "₺s"), "95 ₺"); assert.equal(MN.curUnit("₺s"), "₺");
  const s = MN.starter(); s.items[0].sizes.forEach((z, i) => { z.p = [95, 115, 135][i]; }); s.items[1].sizes[0].p = 45;
  s.combos[0].price = 120; assert.equal(MN.advOf(s.combos[0], s.items), 20, "küçük mısır 95 + içecek 45 − 120");
  s.combos[0].price = 150; assert.equal(MN.advOf(s.combos[0], s.items), 0, "menü pahalıysa yazılmaz");
  s.items[1].sizes[0].p = 0; s.combos[0].price = 120; assert.equal(MN.advOf(s.combos[0], s.items), 0, "fiyatı bilinmeyen parça varsa yazılmaz");
  const L = MN.ladder({ items: s.items }); assert.equal(L.it.name, "Mısır"); assert.deepEqual(L.diffs, [20, 20]);
  assert.ok(MN.KINDS.hibrit && MN.KINDS.kafe && MN.THEMES.karatahta);
  assert.deepEqual(MN.sizesFor("kafe"), MN.sizesFor("liste"));
});

test("sosyal medya: yeni türler ve kapak düzenleri tanımlı", () => {
  for (const k of ["girenler", "enler", "kampanya", "replik", "bitis"]) assert.ok(SO.KINDS[k], k);
  assert.ok(SO.LAYS.kapak && SO.LAYS.kapak.some(x => x[0] === "izgara"));
  assert.ok(SO.LAYS.film.some(x => x[0] === "fragman"));
});
