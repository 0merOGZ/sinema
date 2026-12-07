// v4.3: yan yana koltuk, kısmi iade, kapanış fişi, seans çakışması, ısı haritası, veri kontrolü, satış akışı
const test = require("node:test");
const assert = require("node:assert/strict");
const MS = require("../src/mantik/satis.js"), MD = require("../src/mantik/denetim.js"), TT = require("../src/mantik/tarih.js");
const { cekirdek } = require("./yardimci");

const hall = (rows, extra = {}) => ({ id: "h", width: rows[0][1].length, dir: "LTR", rows: rows.map(([r, cells]) => ({ r, cells })), gaps: [], blocked: [], vip: [], dis: [], bed: [], pairs: [], ...extra });

test("yan yana boş koltuk: koridor ve dolu koltuk bloğu böler, çift koltuk bölünmez", () => {
  const h = hall([["B", "1111011111"], ["A", "1111011111"]]);          // 4 + koridor + 5
  const L = MS.findBlocks(h, 5, new Set());
  assert.ok(L.length > 0 && L.every(b => b.length === 5));
  assert.ok(L.every(b => b.every(id => /^[AB]([5-9])$/.test(id))), "5'li blok yalnızca koridorun sağında olabilir");
  assert.deepEqual(MS.findBlocks(h, 6, new Set()), [], "koridor bloğu böler");
  const taken = new Set(["B6", "A6"]); assert.ok(MS.findBlocks(h, 5, taken).length === 0);
  const hp = hall([["A", "1111"]], { pairs: [["A2", "A3"]] });
  assert.deepEqual(MS.findBlocks(hp, 2, new Set()), [["A2", "A3"]], "çiftin yarısı bloğun dışında kalamaz");
  assert.equal(MS.findBlocks(hp, 3, new Set()).length, 2, "A1-A3 ve A2-A4");
});

test("kısmi iade: satış ikiye bölünür, toplam korunur", () => {
  const s = { id: "s1", no: 7, at: "2026-12-01T10:00:00Z", bday: "2026-12-01", seats: ["E1", "E2", "E3"], counts: { tam: 2, ogr: 1 }, unit: { tam: 200, ogr: 180 }, dav: 0, total: 580, pay: "kart" };
  const amt = MS.refundAmount(s, { ogr: 1 }, 0); assert.equal(amt, 180);
  const { keep, part } = MS.splitSale(s, { seats: ["E3"], counts: { ogr: 1 }, amount: amt }, "2026-12-01T11:00:00Z", "Müşteri vazgeçti", "s2");
  assert.deepEqual(keep.seats, ["E1", "E2"]); assert.deepEqual(keep.counts, { tam: 2 }); assert.equal(keep.total, 400); assert.equal(keep.no, 7); assert.equal(keep.refundedAt, undefined);
  assert.deepEqual(part.seats, ["E3"]); assert.equal(part.total, 180); assert.equal(part.partOf, "s1"); assert.equal(part.refundedAt, "2026-12-01T11:00:00Z"); assert.equal(part.no, undefined); assert.equal(part.pay, "kart");
  assert.equal(keep.total + part.total, s.total);
});

test("kapanış fişi: ödeme tipleri, iade günü, kısmi iade, değişim, ileri tarihli satış", () => {
  const day = iso => iso.slice(0, 10);
  const S = [
    { id: "a", at: "2026-12-01T10:00", bday: "2026-12-01", counts: { tam: 2 }, dav: 0, total: 400, pay: "nakit" },
    { id: "b", at: "2026-12-01T11:00", bday: "2026-12-03", counts: { tam: 1 }, dav: 1, total: 200, pay: "kart" },                      // ileri tarihli
    { id: "c", at: "2026-11-30T20:00", bday: "2026-11-30", counts: { tam: 1 }, total: 200, pay: "nakit", refundedAt: "2026-12-01T12:00" },   // dünkü satış bugün iade
    { id: "d", at: "2026-12-01T13:00", bday: "2026-12-01", counts: { tam: 1 }, total: 200, refundedAt: "2026-12-01T13:30", exchangedTo: "e", pay: "nakit" },
    { id: "e", at: "2026-12-01T13:30", bday: "2026-12-01", counts: { tam: 1 }, total: 260, exchangeOf: "d", exchangeFrom: 200, pay: "nakit" },
    { id: "f", at: "2026-12-01T14:00", bday: "2026-12-01", counts: { tam: 1 }, total: 200 },                                          // 4.2 kaydı: ödeme yok
    { id: "g", at: "2026-12-01T14:00", bday: "2026-12-01", counts: { ogr: 1 }, total: 180, partOf: "f", refundedAt: "2026-12-01T15:00" }];
  const c = MS.closeSummary(S, "2026-12-01", day);
  assert.equal(c.fis, 5, "a b d e f (kısmi iade parçası ayrı fiş sayılmaz)");
  assert.equal(c.total, 400 + 200 + 200 + 260 + 200 + 180);
  assert.equal(c.refSum, 200 + 200 + 180); assert.equal(c.refN, 2); assert.equal(c.exN, 1);
  assert.equal(c.net, c.total - c.refSum); assert.equal(c.adv, 1); assert.equal(c.advSum, 200); assert.equal(c.exch, 1); assert.equal(c.exchDiff, 60);
  const P = Object.fromEntries(c.pays.map(p => [p.pay, p])); assert.equal(P.nakit.net, 400 + 200 + 260 - 200 - 200); assert.equal(P.kart.net, 200); assert.equal(P["-"].name, "Belirtilmemiş");
  const v = MS.closeSummary(S, "2026-12-01", day, "13:00", "14:30"); assert.equal(v.fis, 3, "d e f: vardiya aralığı");
});

test("seans çakışması: boşalma = reklam + film + mola − jenerik; temizlik uyarısı", () => {
  const ord = t => TT.toMin(t), info = () => ({ pre: 15, dur: 120, mola: 10, clean: 15 });
  const R = MS.conflicts([{ t: "11:00" }, { t: "13:30" }, { t: "16:30" }], info, ord);
  assert.equal(R[0].end, 11 * 60 + 145); assert.equal(R[0].clash, false); assert.equal(R[0].gap, 5); assert.equal(R[0].short, true, "13:25 boşalır, 13:30 seansına 5 dk < 15 temizlik"); assert.equal(R[1].short, false); assert.equal(R[2].next, null);
  const C = MS.conflicts([{ t: "11:00" }, { t: "13:15" }], () => ({ pre: 15, dur: 120, mola: 10, credits: 5, clean: 10 }), ord);
  assert.equal(C[0].free, 11 * 60 + 140); assert.equal(C[0].clash, true); assert.equal(C[0].gap, -5);
  const W = MS.conflicts([{ t: "11:00" }, { t: "13:25" }], () => ({ pre: 15, dur: 120, mola: 10, credits: 5, clean: 10, warn: false }), ord);
  assert.equal(W[0].short, false, "uyarı kapalı"); assert.equal(W[0].gap, 5);
});

test("ısı haritası: hafta günü × saat", () => {
  const H = MS.heatmap([{ bday: "2026-11-30", time: "18:00", taken: 50, cap: 100, bilet: 50 }, { bday: "2026-12-07", time: "18:00", taken: 30, cap: 100, bilet: 30 }], TT.dow, TT.toMin);
  assert.deepEqual(H.times, ["18:00"]); const c = H.cell(0, "18:00"); assert.equal(c.n, 2); assert.equal(c.taken / c.cap, 0.4);
});

test("veri kontrolü: silmeden düzeltir", () => {
  const D = { settings: { v: 4, halls: [{ id: "h1" }, { id: "h1" }], films: [{ id: "f1" }], schedule: { h1: [{ t: "11:00", film: "f9" }, { t: "12:00", film: "f1" }] } },
    sales: { sales: [{ id: "x", at: "2026-12-01T10:00:00Z", seats: "A1 A2", total: "400", counts: { tam: "2" } }, { id: "x", at: "2026-12-01T11:00:00Z", seats: [], total: 0, bday: "bozuk" }, null],
      occupied: { "2026-12-01|h1|11:00": ["A1", "A1"], "bozuk": ["A2"] } }, invites: { tickets: [{ persons: 2, remaining: 5 }, { persons: "3", remaining: -1 }] } };
  const fix = MD.checkData(D, d => d.toISOString().slice(0, 10));
  assert.ok(fix.length >= 6, fix.join(" | "));
  const S = D.sales.sales; assert.equal(S.length, 2); assert.notEqual(S[0].id, S[1].id); assert.deepEqual(S[0].seats, ["A1", "A2"]); assert.equal(S[0].total, 400); assert.equal(S[0].counts.tam, 2); assert.equal(S[1].bday, "2026-12-01");
  assert.deepEqual(Object.keys(D.sales.occupied), ["2026-12-01|h1|11:00"]); assert.deepEqual(D.sales.occupied["2026-12-01|h1|11:00"], ["A1"]);
  assert.equal(D.invites.tickets[0].remaining, 2); assert.equal(D.invites.tickets[1].persons, 3); assert.equal(D.invites.tickets[1].remaining, 0);
  assert.equal(D.settings.schedule.h1[0].film, ""); assert.equal(D.settings.schedule.h1[1].film, "f1"); assert.notEqual(D.settings.halls[0].id, D.settings.halls[1].id);
  assert.deepEqual(MD.checkData(D, d => d.toISOString().slice(0, 10)), [], "ikinci kez çalışınca düzeltecek bir şey kalmaz");
});

/* arayüz akışı (vm): satış, ileri tarih, değişim, kapanış */
const ui = () => { const ev = cekirdek(["js/fis.js", "js/satis.js", "js/kayit.js", "js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js", "js/rapor.js"]); ev(`D.meta = { host: "GISE-1" }; ST().setupDone = true; window.drawAll = () => {}; drawAll = () => {}; randomReplik = () => null;`); return ev; };

test("eski (4.2) ayarlar: yeni varsayılanlar eklenir, mevcutlar korunur", () => {
  const ev = ui();
  ev(`D.settings = { v: 4, brand: { appName: "X" }, ticket: { width: 5 }, halls: [], films: [], tariffs: [{ id: "HI", name: "HI", prices: {} }], ticketTypes: [{ id: "tam", name: "Tam" }], dayTariff: {}, schedule: {}, priceChanges: [], priceHistory: [] }; normSettings();`);
  assert.equal(ev(`ST().ticket.width`), 5); assert.equal(ev(`ST().sale.closeAfter`), 15); assert.equal(ev(`ST().modules.pay`), true); assert.equal(ev(`ST().ticket.show.map`), true); assert.equal(ev(`mod("advance")`), true);
});

test("satış akışı: fiş no, ödeme, ileri tarih, değişim, kapanış fişi", async () => {
  const ev = ui();
  ev(`S.hall = ST().halls[0].id; S.time = seansList(S.hall)[0].t; resetCounts(); ["A3", "A4"].forEach(x => S.sel.add(x)); fixCounts(); S.pay = "kart";`);
  const s1 = await ev(`recordSale(curReceipt())`);
  assert.equal(s1.no, 1); assert.equal(s1.pay, "kart"); assert.equal(s1.bday, ev(`today()`)); assert.deepEqual([...s1.seats], ["A3", "A4"]); assert.equal(s1.counts.tam, 2);
  assert.deepEqual([...ev(`occSet(S.hall, S.time)`)], ["A3", "A4"]);
  // ileri tarihli
  ev(`S.day = addDays(today(), 2); S.time = seansList(S.hall)[1].t; resetCounts(); S.sel.add("B5"); fixCounts();`);
  const s2 = await ev(`recordSale(curReceipt())`);
  assert.equal(s2.no, 2); assert.equal(s2.bday, ev(`addDays(today(), 2)`)); assert.ok(s2.okey.startsWith(ev(`addDays(today(), 2)`))); assert.equal(s2.pay, "nakit", "varsayılan ödeme");
  // değişim: ilk bileti aynı seansta başka koltuğa
  ev(`S.day = null; S.exch = SALES()[0]; S.pay = S.exch.pay; S.hall = S.exch.hallId; S.time = S.exch.time; S.sel.clear(); resetCounts(); ["A3", "A5"].forEach(x => S.sel.add(x));`);
  assert.deepEqual([...ev(`occSet(S.hall, S.time)`)], [], "değişimde eski koltuklar boş sayılır");
  const s3 = await ev(`recordSale(curReceipt())`);
  assert.equal(s3.exchangeOf, s1.id); assert.equal(ev(`SALES()[0].exchangedTo`), s3.id); assert.ok(ev(`!!SALES()[0].refundedAt`));
  assert.deepEqual([...ev(`occSet(S.hall, S.time)`)].sort(), ["A3", "A5"]); assert.equal(ev(`S.exch`), null);
  const c = ev(`closeSum(today())`);
  assert.equal(c.fis, 3); assert.equal(c.exN, 1); assert.equal(c.refN, 0); assert.equal(c.adv, 1); assert.equal(c.net, s2.total + s3.total);
  // arama
  assert.equal(ev(`KP = "all"; KQ = "#2"; recRows().length`), 1); assert.equal(ev(`KQ = "kart"; recRows().length`), 2); assert.equal(ev(`KQ = "A5"; recRows().length`), 1);
  // denetim kaydı
  assert.equal(ev(`D.log.filter(l => l.type === "değişim").length`), 1); assert.equal(ev(`D.log.find(l => l.type === "değişim").pc`), "GISE-1");
});
