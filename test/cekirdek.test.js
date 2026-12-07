const test = require("node:test");
const assert = require("node:assert/strict");
const { cekirdek } = require("./yardimci");

test("koltuk kimliği: sid / parseSid gidiş-dönüş", () => {
  const ev = cekirdek();
  assert.equal(ev(`sid("A", 5)`), "A5");
  assert.equal(ev(`sid("12", 5)`), "12-5");
  assert.deepEqual({ ...ev(`parseSid("AA12")`) }, { r: "AA", n: 12 });
  assert.deepEqual({ ...ev(`parseSid("3-7")`) }, { r: "3", n: 7 });
  assert.equal(ev(`parseSid("A")`), null);
});

test("sıra adı değişince yalnızca o sıranın işaretleri taşınır (A → AA/AB etkilenmez)", () => {
  const ev = cekirdek();
  const h = ev(`(() => { const h = { blocked: ["A1", "AA1", "AB2"], vip: ["A3"], dis: [], gaps: ["A"] }; renameRowIds(h, { A: "Z" }); return h; })()`);
  assert.deepEqual([...h.blocked], ["Z1", "AA1", "AB2"]);
  assert.deepEqual([...h.vip], ["Z3"]);
  assert.deepEqual([...h.gaps], ["Z"]);
});

test("sıra adı harften rakama geçince tireli kimlik üretilir ve hallClean silmez", () => {
  const ev = cekirdek(["js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js"]);
  const h = ev(`(() => { const h = { width: 3, dir: "LTR", rows: [{ r: "B", cells: "111" }, { r: "A", cells: "111" }], blocked: ["A2"], vip: ["B1"], dis: [], gaps: [] };
    h.rows[1].r = "1"; renameRowIds(h, { A: "1" }); hallClean(h); return h; })()`);
  assert.deepEqual([...h.blocked], ["1-2"]);
  assert.deepEqual([...h.vip], ["B1"]);
});

test("sıraları yeniden adlandırma işaretleri korur (eskiden hepsini siliyordu)", () => {
  const ev = cekirdek(["js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js"]);
  const h = ev(`(() => { const h = { width: 2, dir: "LTR", rows: [{ r: "C", cells: "11" }, { r: "B", cells: "11" }, { r: "A", cells: "11" }], blocked: ["A1"], vip: ["C2"], dis: [], gaps: ["B"] };
    renameRows(h, "num"); hallClean(h); return h; })()`);
  assert.deepEqual([...h.rows].map(r => r.r), ["3", "2", "1"]);
  assert.deepEqual([...h.blocked], ["1-1"]);
  assert.deepEqual([...h.vip], ["3-2"]);
  assert.deepEqual([...h.gaps], ["2"]);
});

test("hallRows: LTR soldan, RTL sağdan numaralar; koridor atlanır", () => {
  const ev = cekirdek();
  const ltr = ev(`hallRows({ dir: "LTR", gaps: [], rows: [{ r: "A", cells: "1101" }] })[0].cells.map(c => c && c.id)`);
  const rtl = ev(`hallRows({ dir: "RTL", gaps: [], rows: [{ r: "A", cells: "1101" }] })[0].cells.map(c => c && c.id)`);
  assert.deepEqual([...ltr], ["A1", "A2", null, "A3"]);
  assert.deepEqual([...rtl], ["A3", "A2", null, "A1"]);
});

test("iş günü 04:00'te değişir; gece seansları günün sonuna sıralanır", () => {
  const ev = cekirdek();
  assert.equal(ev(`bdayOf(new Date(2026, 10, 28, 2, 30))`), "2026-11-27");
  assert.equal(ev(`bdayOf(new Date(2026, 10, 28, 4, 0))`), "2026-11-28");
  assert.deepEqual([...ev(`sortTimes(["00:30", "21:00", "11:00", "03:59", "04:00"])`)], ["04:00", "11:00", "21:00", "00:30", "03:59"]);
});

test("addMonths ay sonunda taşmaz", () => {
  const ev = cekirdek();
  assert.equal(ev(`addMonths("2026-01-31", 1)`), "2026-02-28");
  assert.equal(ev(`addMonths("2028-01-31", 1)`), "2028-02-29");
  assert.equal(ev(`addMonths("2026-08-31", 6)`), "2027-02-28");
  assert.equal(ev(`addMonths("2026-11-15", 3)`), "2027-02-15");
});

test("ileri tarihli fiyat değişikliği günü gelince uygulanır, gelmeyen bekler", () => {
  const ev = cekirdek();
  ev(`ST().priceChanges = [{ from: "2000-01-01", tariffs: [{ id: "HI", prices: { tam: 999 } }] }, { from: "2999-01-01", tariffs: [{ id: "HI", prices: { tam: 1 } }] }]; applyPriceChanges();`);
  assert.equal(ev(`priceOf("HI", "tam")`), 999);
  assert.equal(ev(`priceOf("HI", "ogr")`), 180);
  assert.equal(ev(`ST().priceChanges.length`), 1);
  assert.equal(ev(`ST().priceHistory.length`), 1);
});

test("KVKK: işi biten davetiyenin telefonu süre dolunca silinir, geçerli olanınki kalır", () => {
  const ev = cekirdek();
  ev(`D.invites.tickets = [
    { code: "A", persons: 1, remaining: 0, phone: "0555", uses: [{ at: "2026-01-01T10:00:00Z", n: 1 }], expires: "" },
    { code: "B", persons: 1, remaining: 1, phone: "0556", uses: [], expires: "" },
    { code: "C", persons: 2, remaining: 2, phone: "0557", uses: [], expires: "2026-01-10" },
    { code: "D", persons: 1, remaining: 1, phone: "0558", uses: [], expires: "", cancelledAt: "2026-11-20T10:00:00Z" } ];`);
  const n = ev(`purgePhones(90, "2026-11-28")`);
  assert.equal(n, 2);
  assert.deepEqual([...ev(`D.invites.tickets.map(t => t.phone)`)], ["", "0556", "", "0558"]);
  assert.equal(ev(`purgePhones(0, "2026-11-28")`), 0);
});

test("ayar dönüşümü: eksik yeni alanlar (privacy, anons.played) eklenir, mevcutlar korunur", () => {
  const ev = cekirdek();
  ev(`D.settings = { brand: { appName: "Eski Ad" }, anons: { master: true, salons: {} }, halls: [], schedule: {} }; normSettings();`);
  assert.equal(ev(`ST().brand.appName`), "Eski Ad");
  assert.equal(ev(`ST().brand.footer`), "İyi seyirler!");
  assert.equal(ev(`ST().anons.master`), true);
  assert.equal(ev(`ST().privacy.phoneDays`), 90);
  assert.equal(ev(`ST().v`), 4);
});

test("flushAll bekleyen gecikmeli kayıtları hemen yazar", async () => {
  const ev = cekirdek();
  ev(`D.notes = { x: 1 }; save("notes"); save("settings");`);
  assert.equal(ev.saved.length, 0);
  await ev(`flushAll()`);
  assert.deepEqual(ev.saved.map(s => s[0]).sort(), ["notes", "settings"]);
  assert.equal(ev(`PENDING.size`), 0);
});
