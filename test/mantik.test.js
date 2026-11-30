// src/mantik/ modülleri arayüzden bağımsızdır: Node'da doğrudan require edilir (vm gerekmez)
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const K = require("../src/mantik/koltuk.js"), G = require("../src/mantik/gorev.js"), V = require("../src/mantik/vizyon.js"), TT = require("../src/mantik/tarih.js");
const GNC = require("../src/guncelle.js");

const hall = (cells, extra = {}) => ({ id: "x", width: cells.length, dir: "LTR", gaps: [], rows: [{ r: "A", cells }], blocked: [], vip: [], dis: [], bed: [], pairs: [], ...extra });

test("çift koltuk: tek sayılı sırada 'bütün sıra' ikinci dokunuşta geri alınır", () => {
  const h = hall("11111");                                // 5 koltuk → 2 çift + 1 tek
  assert.equal(K.pairRow(h, 0), true);
  assert.deepEqual(h.pairs, [["A1", "A2"], ["A3", "A4"]]);
  assert.equal(K.pairRow(h, 0), false);
  assert.deepEqual(h.pairs, [], "ikinci dokunuş çözer (eskiden yeniden kuruyordu)");
});

test("çift koltuk: kapalı koltuk eşleşmez; kapatılan koltuğun çifti temizlenir", () => {
  const h = hall("1111", { blocked: ["A2"] });
  assert.match(K.togglePair(h, 0, 0), /kapalı/);
  assert.match(K.togglePair(h, 0, 1), /kapalı/);
  K.pairRow(h, 0); assert.deepEqual(h.pairs, [["A3", "A4"]], "kapalı koltuk sırayı böler");
  h.blocked.push("A4"); K.cleanHall(h); assert.deepEqual(h.pairs, [], "sonradan kapatılan koltuğun çifti kalkar");
});

test("ek ücret: eksi değer yok sayılır", () => {
  const h = hall("11", { bed: ["A1"] }), T = { ...K.SEAT_TYPE_DEF, bed: { name: "Yataklı", extra: -50 } };
  assert.equal(K.seatExtra("A1", K.seatMeta(h), T), 0);
  assert.equal(K.seatExtras(h, ["A1", "A2"], 2, T).total, 0);
});

test("tarih ve görev modülleri", () => {
  assert.equal(TT.addMonths("2026-01-31", 1), "2026-02-28");
  assert.equal(TT.bdayOf(new Date(2026, 10, 28, 3, 59), 4), "2026-11-27");
  assert.equal(G.listEnd("2026-12-31", "m2"), "2027-02-27");
  assert.equal(G.isDue({ freq: { type: "monthly", dom: "L" } }, "2027-02-28"), true);
});

test("vizyon çözümleyici modülü", () => {
  const out = V.parseVizyon("SALON 2\nKayıp Ada - 105 dk - Altyazılı - 12:15 16:00", [{ no: 2, name: "Salon 2" }]);
  assert.equal(out.length, 1); assert.equal(out[0].dur, 105); assert.deepEqual(out[0].times, ["12:15", "16:00"]);
});

test("güncelleme paketi: dosya özeti (SHA-256) tutmazsa kurulmaz", () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "sb-sha-")), app = path.join(root, "app");
  fs.mkdirSync(path.join(app, "js"), { recursive: true });
  fs.writeFileSync(path.join(app, "main.js"), "yeni"); fs.writeFileSync(path.join(app, "package.json"), "{}"); fs.writeFileSync(path.join(app, "js", "a.js"), "1");
  fs.writeFileSync(path.join(root, "guncelleme.json"), JSON.stringify({ app: "sinema-bilet", version: "4.2.0", electron: "33.0.0", files: GNC.hashTree(app) }));
  assert.equal(GNC.readPack(root, { version: "4.1.0", electron: "33.0.0" }).ok, true);
  fs.writeFileSync(path.join(app, "js", "a.js"), "değişti");
  const r = GNC.readPack(root, { version: "4.1.0", electron: "33.0.0" });
  assert.equal(r.ok, false); assert.match(r.err, /bozuk.*js\/a\.js/);
  fs.unlinkSync(path.join(app, "main.js"));
  assert.match(GNC.readPack(root, { version: "4.1.0", electron: "33.0.0" }).err, /eksik|bulunamadı/);
});
