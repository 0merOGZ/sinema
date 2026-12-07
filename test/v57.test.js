const test = require("node:test");
const assert = require("node:assert/strict");
const { cekirdek } = require("./yardimci");

const rapor = () => cekirdek(["js/fis.js", "js/biletmetin.js", "js/satis.js", "js/kayit.js", "js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js", "js/rapor.js", "js/geri.js"]);

test("v5.7: grafikte kısa tutar ve günün türü (hafta sonu, halk günü)", () => {
  const ev = rapor();
  assert.equal(ev(`shortMoney(14230)`), "₺14,2B");
  assert.equal(ev(`shortMoney(14000)`), "₺14B");
  assert.equal(ev(`shortMoney(1300000)`), "₺1,3M");
  assert.equal(ev(`shortMoney(850)`), "₺850");
  // varsayılan tarifeler: Çarşamba halk günü, Cumartesi / Pazar hafta sonu
  assert.equal(ev(`dayKind("2026-12-09")`), "hg");
  assert.equal(ev(`dayKind("2026-12-12")`), "hs");
  assert.equal(ev(`dayKind("2026-12-08")`), "");
});

test("v5.7: doluluk gişe ve harici diye ayrılır (Dolu işaretle = harici)", () => {
  const ev = rapor();
  ev(`ST().halls = [{ id: "h1", no: 1, name: "Salon 1", width: 10, dir: "LTR", stairs: "L", rows: [{ r: "A", cells: "1111111111" }], blocked: [] }];
      OCC()["2026-11-28|h1|11:00"] = ["A1", "A2", "A3", "A4", "A5"];
      D.sales.sales = [
        { id: 1, bday: "2026-11-28", at: "2026-11-28T10:00:00Z", okey: "2026-11-28|h1|11:00", hallId: "h1", hallName: "Salon 1", time: "11:00", film: "F", seats: ["A1", "A2"], counts: { tam: 2 }, unit: { tam: 200 }, dav: 0, total: 400 },
        { id: 2, bday: "2026-11-28", at: "2026-11-28T10:05:00Z", okey: "2026-11-28|h1|11:00", hallId: "h1", hallName: "Salon 1", time: "11:00", film: "F", seats: ["A3"], counts: { tam: 1 }, unit: { tam: 200 }, dav: 0, total: 200, refundedAt: "2026-11-28T10:30:00Z" }];`);
  const sp = ev(`occSplitter()("2026-11-28|h1|11:00")`);
  assert.deepEqual({ ...sp }, { n: 5, gise: 2, harici: 3 });               // iade edilen fişin koltuğu gişe sayılmaz
  assert.equal(ev(`splitText(occSplitter()("2026-11-28|h1|11:00"))`), "2 gişe + 3 harici");
  assert.equal(ev(`splitText({ n: 2, gise: 2, harici: 0 })`), "");
  const m = ev(`(() => { const m = metrics("2026-11-28", "2026-11-28"); return { g: m.gise, h: m.harici, t: m.taken }; })()`);
  assert.deepEqual({ ...m }, { g: 2, h: 3, t: 5 });
});

test("v5.7: Bugün → canlı salon durumu: reklam, film, mola, jenerik, temizlik", () => {
  const ev = cekirdek(["js/fis.js", "js/biletmetin.js", "js/satis.js", "js/kayit.js", "js/ayarlar.js", "js/rapor.js", "js/bugun.js"]);
  ev(`ST().films = [{ id: "f1", name: "Deneme Filmi", dur: 100, molaAt: 50 }]; ST().preShow = 10; ST().mola = { on: true, min: 10, show: true, noMolaAfter: "21:00" };
      ST().creditsDef = 5; ST().cleanMin = 15; var X = { t: "14:00", film: "f1" };`);
  // 14:00 reklam → 14:10 film → 15:00 mola → 15:10 devam → 15:55 jenerik → 16:00 bitiş → 16:10 salon hazır
  const at = n => ev(`(() => { const s = liveState(X, ${n}); return s ? s.P.map(p => p.t) : null; })()`);
  assert.equal(at(839), null);
  assert.deepEqual([...at(845)], ["Reklam · film 14:10'de (5 dk)", "Bitiş 16:00 · temizlik 16:10"]);
  assert.equal(at(880)[0], "Oynuyor · Mola 15:00 (20 dk)");
  assert.equal(at(905)[0], "Molada · 15:10'de devam (5 dk)");
  assert.equal(at(930)[0], "Oynuyor · jenerik 15:55 (25 dk)");
  assert.equal(at(957)[0], "Jenerik · çıkış 16:00");
  assert.equal(at(962)[0], "Temizlik · hazır 16:10 (8 dk)");
  assert.equal(at(970), null);
  // 21:00 ve sonrası mola yok
  ev(`X = { t: "21:30", film: "f1" }`);
  assert.equal(at(21 * 60 + 50)[0], "Oynuyor · jenerik 23:15 (85 dk)");
  // süresi girilmemiş filmde durum yok
  ev(`ST().films[0].dur = 0`);
  assert.equal(at(845), null);
});
