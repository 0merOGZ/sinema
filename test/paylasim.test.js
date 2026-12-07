// v5.6: paylaşım programı — haftalık liste, hazır seçimler, atlama kuralları, durum
const test = require("node:test");
const assert = require("node:assert/strict");
const PY = require("../src/mantik/paylasim.js");

const week = PY.weekOf("2026-12-08");                       // Salı → 4–10 Aralık (Cuma–Perşembe)
const ctx = { films: [{ id: "a", name: "A", age: "13A", isNew: true, konu: true }, { id: "b", name: "B", age: "Genel", last: true, late: true }],
  showDays: { "2026-12-05": true, "2026-12-06": true }, lateDays: [5, 6], events: [{ id: "e1", title: "Oyun", dates: ["2026-12-12", "2026-12-13"] }], soon: ["C"], halkDays: [3] };

test("vizyon haftası: Cuma başlar, Perşembe biter", () => {
  assert.deepEqual(week, { a: "2026-12-04", b: "2026-12-10" });
  assert.deepEqual(PY.weekOf("2026-12-04"), week); assert.deepEqual(PY.weekOf("2026-12-10"), week); assert.equal(PY.weekOf("2026-12-11").a, "2026-12-11");
});
test("Dengeli: vizyon, yeni film, son hafta, hafta sonu etkinliği; sıralı ve kararlı kimlikli", () => {
  const L = PY.plan(week, ctx, { preset: "dengeli" });
  assert.deepEqual(L.map(x => [x.key, x.date, x.ref]), [["vizyon", "2026-12-04", ""], ["yeni", "2026-12-04", "a"], ["sonhafta", "2026-12-08", "b"], ["etkinlik", "2026-12-10", "e1"]]);
  assert.equal(L[3].note, "Cumartesi, Pazar"); assert.equal(L[0].id, "2026-12-04|vizyon|2026-12-04|");
  assert.deepEqual(PY.plan(week, ctx, { preset: "dengeli" }).map(x => x.id), L.map(x => x.id));
});
test("atlama: film yoksa vizyon yok, yeni film yoksa yeni yok, etkinlik uzaksa duyuru yok", () => {
  assert.equal(PY.plan(week, { ...ctx, films: [] }, { preset: "sade" }).filter(x => x.key === "vizyon").length, 0);
  assert.equal(PY.plan(week, { ...ctx, films: [{ id: "x", name: "X" }] }, { preset: "dengeli" }).filter(x => x.key === "yeni").length, 0);
  assert.equal(PY.plan(week, { ...ctx, events: [{ id: "e", title: "E", dates: ["2026-12-30"] }] }, { preset: "dengeli" }).filter(x => x.key === "etkinlik").length, 0);
  assert.equal(PY.plan(week, { ...ctx, soon: [] }, { preset: "sade" }).filter(x => x.key === "yakinda").length, 0);
});
test("Yoğun: bugünün seansları yalnızca seanslı günlerde, gece seansı yalnızca gece günlerinde", () => {
  const L = PY.plan(week, ctx, { preset: "yogun" });
  assert.deepEqual(L.filter(x => x.key === "bugun").map(x => x.date), ["2026-12-05", "2026-12-06"]);
  assert.deepEqual(L.filter(x => x.key === "gece").map(x => x.date), ["2026-12-04", "2026-12-05"]);
  assert.equal(PY.plan(week, { ...ctx, films: ctx.films.map(f => ({ ...f, late: false })) }, { preset: "yogun" }).filter(x => x.key === "gece").length, 0);
});
test("kişisel ayar: tarz açılır / kapanır, gün ve saat değişir; özel gün ve halk günü", () => {
  const c = { preset: "sade", styles: { yakinda: { on: false }, konu: { on: true, days: [1], time: "19:30" }, halkgunu: { on: true }, aile: { on: true } } };
  const L = PY.plan(week, ctx, c);
  assert.ok(!L.some(x => x.key === "yakinda")); const k = L.find(x => x.key === "konu"); assert.equal(k.date, "2026-12-07"); assert.equal(k.time, "19:30"); assert.equal(k.ref, "a");
  assert.deepEqual(L.filter(x => x.key === "halkgunu").map(x => x.date), ["2026-12-09"]);
  assert.equal(L.find(x => x.key === "aile").ref, "b");
  const y = PY.plan(PY.weekOf("2026-10-29"), { films: [] }, { preset: "dengeli" }); assert.deepEqual(y.map(x => [x.key, x.date, x.ref]), [["bayram", "2026-10-29", "29ekim"]]);
});
test("son koltuklar: dolu seans varsa o gün; durum kaydı ve eski kayıt temizliği", () => {
  const L = PY.plan(week, { ...ctx, hot: { "2026-12-08": [{ film: "a", name: "A", hall: "Salon 1", t: "20:00", pct: 86 }] } }, { preset: "yogun" });
  const h = L.find(x => x.key === "sonkoltuk"); assert.equal(h.date, "2026-12-08"); assert.match(h.note, /%86/);
  const c = PY.norm({ done: { [h.id]: { st: "paylasildi" }, "2026-01-02|vizyon|2026-01-02|": { st: "atlandi" } } });
  assert.equal(PY.stateOf(c, h.id), "paylasildi"); assert.equal(PY.stateOf(c, "yok"), "bekliyor");
  PY.prune(c, "2026-12-08"); assert.deepEqual(Object.keys(c.done), [h.id]);
  assert.equal(PY.norm({ preset: "uydurma" }).preset, "dengeli");
});
