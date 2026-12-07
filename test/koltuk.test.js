const test = require("node:test");
const assert = require("node:assert/strict");
const { cekirdek } = require("./yardimci");

const salon = `({ id: "h9", width: 6, dir: "LTR", gaps: [], rows: [{ r: "B", cells: "111011" }, { r: "A", cells: "111111" }], blocked: [], vip: [], dis: ["A6"],
  bed: ["A1", "A2"], pairs: [["B1", "B2"], ["B4", "B5"]] })`;

test("çift koltuk: iki yarısı birlikte seçilir", () => {
  const ev = cekirdek();
  assert.deepEqual([...ev(`seatGroup(${salon}, "B2")`)], ["B2", "B1"]);
  assert.deepEqual([...ev(`seatGroup(${salon}, "A3")`)], ["A3"]);
});

test("koltuk farkı: tipe göre, çift + yataklı toplanır, davetiye farksız koltuklara düşer", () => {
  const ev = cekirdek();
  ev(`D.settings.seatTypes = { vip: { name: "VIP", extra: 0 }, bed: { name: "Yataklı", extra: 100 }, pair: { name: "Çift koltuk", extra: 25 }, dis: { name: "Engelli", extra: 0 } }; var H9 = ${salon};`);
  // 2 yataklı + çift koltuğun iki yarısı + 1 normal, hepsi ücretli
  let r = ev(`seatExtras(H9, ["A1", "A2", "B1", "B2", "A3"], 5)`);
  assert.equal(r.total, 2 * 100 + 2 * 25);
  assert.deepEqual(JSON.parse(JSON.stringify(r.lines)).sort((a, b) => b.unit - a.unit), [{ name: "Yataklı", unit: 100, n: 2 }, { name: "Çift koltuk", unit: 25, n: 2 }]);
  // aynı 5 koltuk, 2'si davetiye → yalnızca 3 ücretli bilet: fark en pahalı 3 koltuktan alınır
  r = ev(`seatExtras(H9, ["A1", "A2", "B1", "B2", "A3"], 3)`);
  assert.equal(r.total, 100 + 100 + 25);
  // tamamı davetiye → fark yok
  assert.equal(ev(`seatExtras(H9, ["A1"], 0).total`), 0);
  // yataklı ve çift aynı koltukta: iki fark toplanır
  ev(`H9.bed.push("B4")`); assert.equal(ev(`seatExtra("B4", seatMeta(H9))`), 125);
});

test("fişteki koltuk tipi satırı", () => {
  const ev = cekirdek();
  assert.equal(ev(`seatTypeText(${salon}, ["B1", "B2", "A1", "A3"])`), "Çift koltuk: B1-B2 · Yataklı: A1");
  assert.equal(ev(`seatTypeText(${salon}, ["A3"])`), "");
});

test("salon düzenleyici: çift koltuk aracı ve bütün sırayı çift yapma", () => {
  const ev = cekirdek(["js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js"]);
  ev(`var X = { id: "x", width: 5, dir: "LTR", gaps: [], rows: [{ r: "A", cells: "11011" }], blocked: [], vip: [], dis: [], pairs: [] }; var RX = hallRows(X);`);
  assert.equal(ev(`togglePair(X, RX, 0, 0)`), true);
  assert.deepEqual(JSON.parse(ev(`JSON.stringify(X.pairs)`)), [["A1", "A2"]]);
  assert.equal(ev(`togglePair(X, RX, 0, 1)`), true); assert.equal(ev(`X.pairs.length`), 0, "çiftteki koltuğun herhangi bir yarısına dokunmak ayırır");
  assert.equal(typeof ev(`togglePair(X, RX, 0, 2)`), "string", "koridor hücresi koltuk değil");
  assert.match(ev(`togglePair(X, RX, 0, 4)`), /sağındaki/, "en sağdaki koltuğun sağında koltuk yok");
  ev(`var Y = { id: "y", width: 3, dir: "LTR", gaps: [], rows: [{ r: "A", cells: "111" }], pairs: [["A2", "A3"]] }; var RY = hallRows(Y);`);
  assert.match(ev(`togglePair(Y, RY, 0, 0)`), /başka bir çift/, "sağdaki koltuk zaten çiftteyse birleştirilmez");
  ev(`pairRow(X, RX, 0)`); assert.deepEqual(JSON.parse(ev(`JSON.stringify(X.pairs)`)), [["A1", "A2"], ["A3", "A4"]], "koridor atlanır");
  ev(`pairRow(X, RX, 0)`); assert.equal(ev(`X.pairs.length`), 0, "ikinci dokunuş çözer");
});

test("sıra adı değişince yataklı ve çift koltuklar taşınır; geçersiz çift temizlenir", () => {
  const ev = cekirdek(["js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js"]);
  const h = JSON.parse(ev(`(() => { const h = ${salon}; renameRowIds(h, { B: "C" }); h.rows[0].r = "C"; h.rows[0].cells = "110011"; hallClean(h); return JSON.stringify(h); })()`));
  assert.deepEqual(h.pairs, [["C1", "C2"]], "C4-C5 artık koltuk/çift değil → çift kaldırılır");
  assert.deepEqual(h.bed, ["A1", "A2"]);
});
