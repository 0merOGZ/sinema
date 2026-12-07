const test = require("node:test");
const assert = require("node:assert/strict");
const { cekirdek } = require("./yardimci");

const gorev = () => { const ev = cekirdek(["js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js", "js/gorev.js"]); ev(`normTasks()`); return ev; };

test("1 aylık liste ayın 31'inden başlarsa Mart'a taşmaz", () => {
  const ev = gorev();
  assert.equal(ev(`listEnd("2026-01-31", "m")`), "2026-02-27");
  assert.equal(ev(`listEnd("2026-03-01", "m")`), "2026-03-31");
  assert.equal(ev(`listEnd("2026-11-30", "7")`), "2026-12-06");
});

test("sıklık: 2 haftada 1 ve ayda 1", () => {
  const ev = gorev();
  // 2 haftada 1, Pazartesi, 2026-11-02 haftasından başlayarak
  ev(`var T2 = { freq: { type: "biweekly", day: 1, anchor: "2026-11-02" } }`);
  const due = ["2026-11-02", "2026-11-09", "2026-11-16", "2026-11-23", "2026-11-30", "2026-11-03"].map(d => ev(`isDue(T2, "${d}")`));
  assert.deepEqual(due, [true, false, true, false, true, false]);
  ev(`var TM = { freq: { type: "monthly", dom: 31 } }; var TL = { freq: { type: "monthly", dom: "L" } }`);
  assert.equal(ev(`isDue(TM, "2026-02-28")`), true);   // 31 olmayan ayda son güne kayar
  assert.equal(ev(`isDue(TL, "2026-11-30")`), true);
  assert.equal(ev(`isDue(TL, "2026-11-29")`), false);
});

test("rotasyon adil: 3 kişi haftada 1 görev → A, B, C, A; yeni liste kaldığı yerden", () => {
  const ev = gorev();
  ev(`TK().staff = [{ id: "a", name: "Ali", group: "F" }, { id: "b", name: "Ayşe", group: "F" }, { id: "c", name: "Can", group: "F" }];
      TK().tasks = [{ id: "v", name: "Vizyon", people: 1, freq: { type: "days", days: [1] }, pool: { staff: [], groups: ["F"] } }];`);
  const L1 = ev(`generate("2026-11-02", "m")`);
  const who1 = Object.keys(L1.assign).sort().filter(d => L1.assign[d].v).map(d => L1.assign[d].v[0]);
  assert.deepEqual(who1, ["a", "b", "c", "a", "b"]);   // Kasım 2026'da 5 Pazartesi
  const L2 = ev(`generate("2026-12-02", "7")`);
  const who2 = Object.keys(L2.assign).sort().filter(d => L2.assign[d].v).map(d => L2.assign[d].v[0]);
  assert.deepEqual(who2, ["c"]);
});

test("izinli kişi atlanır, sırası korunur", () => {
  const ev = gorev();
  ev(`TK().staff = [{ id: "a", name: "A" }, { id: "b", name: "B" }];
      TK().tasks = [{ id: "t", name: "Temizlik", people: 1, freq: { type: "daily" }, pool: { staff: ["a", "b"], groups: [] } }];
      TK().leaves = [{ id: "l", staff: "a", from: "2026-11-04", to: "2026-11-04" }];`);
  const L = ev(`generate("2026-11-02", "4")`);
  // 04.11 A'nın sırasıydı ama izinli → B yapar; 05.11'de sıra yine A'da
  assert.deepEqual(Object.keys(L.assign).sort().map(d => L.assign[d].t[0]), ["a", "b", "b", "a"]);
});
