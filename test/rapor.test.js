const test = require("node:test");
const assert = require("node:assert/strict");
const { cekirdek } = require("./yardimci");

const rapor = () => cekirdek(["js/fis.js", "js/biletmetin.js", "js/satis.js", "js/kayit.js", "js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js", "js/rapor.js", "js/geri.js"]);

test("karşılaştırma dönemleri aynı gün sayısıyla alınır", () => {
  const ev = rapor();
  const w = ev(`panoPeriod("week", "2026-11-26")`);   // Perşembe
  assert.deepEqual([w.a, w.b, w.pa, w.pb], ["2026-11-23", "2026-11-26", "2026-11-16", "2026-11-19"]);
  const m = ev(`panoPeriod("month", "2026-03-31")`);
  assert.deepEqual([m.a, m.b, m.pa, m.pb], ["2026-03-01", "2026-03-31", "2026-02-01", "2026-02-28"]);
  const d = ev(`panoPeriod("day", "2026-11-01")`);
  assert.deepEqual([d.pa, d.pb], ["2026-10-31", "2026-10-31"]);
});

test("ölçümler: ciro, bilet türleri, iade hariç; doluluk dolu işaretlerinden (ağırlıklı)", () => {
  const ev = rapor();
  ev(`ST().halls = [{ id: "h1", no: 1, name: "Salon 1", width: 10, dir: "LTR", stairs: "L", rows: [{ r: "A", cells: "1111111111" }], blocked: [] },
                    { id: "h2", no: 2, name: "Salon 2", width: 10, dir: "LTR", stairs: "L", rows: [{ r: "A", cells: "1111111111" }, { r: "B", cells: "1111111111" }], blocked: [] }];
      D.sales.sales = [
        { id: 1, bday: "2026-11-28", at: "2026-11-28T10:00:00Z", hallId: "h1", hallName: "Salon 1", time: "11:00", film: "F", seats: ["A1", "A2"], counts: { tam: 1, ogr: 1 }, unit: { tam: 200, ogr: 180 }, dav: 0, total: 380 },
        { id: 2, bday: "2026-11-28", at: "2026-11-28T10:00:00Z", hallId: "h2", hallName: "Salon 2", time: "14:00", film: "G", seats: ["A1"], counts: { tam: 1 }, unit: { tam: 200 }, dav: 0, total: 200 },
        { id: 3, bday: "2026-11-28", at: "2026-11-28T10:00:00Z", hallId: "h2", hallName: "Salon 2", time: "14:00", film: "G", seats: ["A2"], counts: { tam: 1 }, unit: { tam: 200 }, dav: 0, total: 200, refundedAt: "2026-11-28T12:00:00Z" },
        { id: 4, bday: "2026-11-27", at: "2026-11-27T10:00:00Z", hallId: "h1", hallName: "Salon 1", time: "11:00", film: "F", seats: ["A1"], counts: {}, unit: {}, dav: 1, davCode: "X", total: 0 }];
      D.sales.occHist = { "2026-11-28|h2|14:00": 15, "2026-11-28|h1|18:00": 5 };`);
  const m = ev(`(() => { const m = metrics("2026-11-28", "2026-11-28"); return { ciro: m.ciro, bilet: m.bilet, fis: m.fis, tam: m.counts.tam, ogr: m.counts.ogr, ogrTutar: m.amounts.ogr,
     ref: m.refunds.length, refSum: m.refundSum, dol: m.doluluk, seans: m.seansN, h2: m.halls.h2.taken + "/" + m.halls.h2.cap, f: m.films.F.bilet }; })()`);
  // seanslar: h1 11:00 → 2/10, h2 14:00 → işaret 15/20, h1 18:00 (yalnızca işaret) → 5/10 ⇒ 22/40
  assert.deepEqual({ ...m }, { ciro: 580, bilet: 3, fis: 2, tam: 2, ogr: 1, ogrTutar: 180, ref: 1, refSum: 200, dol: 22 / 40, seans: 3, h2: "15/20", f: 2 });
  assert.equal(ev(`metrics("2026-11-27", "2026-11-27").dav`), 1);
});

test("doluluk geçmişi: sıfırlanan ya da tamamen iade edilen seans geçmişte dolu sayılmaz", () => {
  const ev = rapor();
  ev(`var k1 = today() + "|h1|11:00", k2 = today() + "|h1|14:00"; OCC()[k1] = ["A1", "A2"]; OCC()[k2] = ["B1"]; snapOcc();`);
  assert.equal(ev(`D.sales.occHist[k1]`), 2);
  ev(`dropOcc(k1)`);                                       // "Seansı sıfırla"
  assert.equal(ev(`D.sales.occHist[k1]`), undefined);
  ev(`delete OCC()[k2]; snapOcc();`);                       // eski yoldan silinse bile senkronlanır
  assert.equal(ev(`D.sales.occHist[k2]`), undefined);
  ev(`D.sales.occHist["2020-01-01|h1|11:00"] = 5; snapOcc();`);
  assert.equal(ev(`D.sales.occHist["2020-01-01|h1|11:00"]`), undefined, "~13 aydan eski doluluk tutulmaz");
});

test("pano filtresi: salon ve film", () => {
  const ev = rapor();
  ev(`D.sales.sales = [
    { id: 1, bday: "2026-11-28", at: "2026-11-28T10:00:00Z", hallId: "h1", hallName: "Salon 1", time: "11:00", film: "F", seats: ["A1"], counts: { tam: 1 }, unit: { tam: 200 }, dav: 0, total: 200 },
    { id: 2, bday: "2026-11-28", at: "2026-11-28T10:00:00Z", hallId: "h2", hallName: "Salon 2", time: "14:00", film: "G", seats: ["A1", "A2"], counts: { tam: 2 }, unit: { tam: 200 }, dav: 0, total: 400 }];`);
  assert.equal(ev(`metrics("2026-11-28", "2026-11-28").ciro`), 600);
  assert.equal(ev(`metrics("2026-11-28", "2026-11-28", { hall: "h2" }).ciro`), 400);
  assert.equal(ev(`metrics("2026-11-28", "2026-11-28", { film: "F" }).bilet`), 1);
  assert.equal(ev(`Object.keys(metrics("2026-11-28", "2026-11-28", { hall: "h1" }).halls).join()`), "h1");
});

test("hazır raporlar hata vermeden HTML ve Excel sayfaları üretir", () => {
  const ev = rapor();
  for (const code of [`repDaily(today())`, `repMonth(today().slice(0, 7))`, `repInvites(today().slice(0, 8) + "01", today())`]) {
    const r = ev(`(() => { const r = ${code}; return { t: r.title, ok: r.html.includes("</html>"), n: r.sheets.length }; })()`);
    assert.ok(r.ok, r.t); assert.ok(r.n >= 1, r.t);
  }
});

test("görev listesi: 2 aylık liste bitişi", () => {
  const ev = cekirdek(["js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js", "js/gorev.js"]);
  assert.equal(ev(`listEnd("2026-12-01", "m2")`), "2027-01-31");
  assert.equal(ev(`listEnd("2026-12-31", "m2")`), "2027-02-27");
  assert.equal(ev(`listEnd("2026-11-01", "m")`), "2026-11-30");
});
