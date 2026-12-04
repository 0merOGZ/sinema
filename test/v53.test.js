// v5.3: vizyon programı (Cuma–Perşembe), satışa aktarma, kontroller
const test = require("node:test");
const assert = require("node:assert/strict");
const V = require("../src/mantik/vizyon.js");
const { cekirdek } = require("./yardimci");

const prog = (o = {}) => ({ id: "p1", a: "2026-12-04", b: "2026-12-10", active: true, lateDays: [5, 6], at: "2026-12-01T10:00:00Z",
  films: [{ f: "aile", week: 1, files: ["h1", "h2", "h4"] }, { f: "nils", week: 1, files: ["h4", "h5"] }],
  rows: [{ id: "r1", hall: "h1", f: "aile", lang: "", times: ["11:00", "13:45", "16:30", "19:15"], late: ["22:00"] },
    { id: "r2", hall: "h4", f: "nils", lang: "", times: ["11:15", "13:00"], late: [] },
    { id: "r3", hall: "h4", f: "aile", lang: "", times: ["18:15", "21:15"], late: [] }], ...o });

test("vizyon haftası Cuma başlar; tek günlük program haftalığı ezer", () => {
  assert.equal(V.fridayOf("2026-12-04"), "2026-12-04");          // Cuma
  assert.equal(V.fridayOf("2026-12-10"), "2026-12-04");          // Perşembe
  assert.equal(V.fridayOf("2026-12-03"), "2026-11-27");
  const w = prog(), one = prog({ id: "p2", a: "2026-12-10", b: "2026-12-10", at: "2026-11-01T00:00:00Z" });
  assert.equal(V.progFor([w, one], "2026-12-08").id, "p1");
  assert.equal(V.progFor([w, one], "2026-12-10").id, "p2");
  assert.equal(V.progFor([w, one], "2026-12-11"), null);
  assert.equal(V.progFor([prog({ active: false })], "2026-12-05"), null, "satışa aktarılmamış program satışı etkilemez");
});

test("günün programı: gece seansı yalnızca Cuma ve Cumartesi; salonda iki film", () => {
  const p = prog(), fri = V.daySchedule(p, "2026-12-04"), mon = V.daySchedule(p, "2026-12-07");
  assert.deepEqual(fri.h1.map(x => x.t), ["11:00", "13:45", "16:30", "19:15", "22:00"]);
  assert.deepEqual(mon.h1.map(x => x.t), ["11:00", "13:45", "16:30", "19:15"]);
  assert.deepEqual(mon.h4.map(x => `${x.t} ${x.film}`), ["11:15 nils", "13:00 nils", "18:15 aile", "21:15 aile"]);
  assert.equal(V.daySchedule(p, "2026-12-07", f => f === "aile" ? "TÜRKÇE" : "").h1[0].lang, "TÜRKÇE");
});

test("kontroller: çakışma, dosyası işaretsiz salon, saatsiz satır", () => {
  const p = prog(); p.rows.push({ id: "r4", hall: "h5", f: "aile", lang: "", times: [], late: [] });
  p.rows[2].times = ["14:00", "18:15"];                            // h4: 13:00 Nils (85 dk) → 14:00 erken
  const info = f => ({ pre: 10, dur: f === "nils" ? 85 : 135, mola: 0, clean: 10 });
  const c = V.checks(p, info);
  assert.ok(c.some(x => x.k === "cakisma" && x.hall === "h4" && x.t === "14:00"));
  assert.ok(c.some(x => x.k === "dosya" && x.row === "r4"));
  assert.ok(c.some(x => x.k === "saat" && x.row === "r4"));
  assert.equal(c.filter(x => x.k === "cakisma").length, 1);
  assert.ok(V.checks(prog(), info).every(x => x.k !== "cakisma" && x.k !== "dosya"));
  // gece seansı yalnızca Cuma–Cumartesi çakışır
  const q = prog(); q.rows[0].late = ["21:00"];
  assert.ok(V.checks(q, info).some(x => (x.k === "cakisma" || x.k === "temizlik") && /gece seanslı gün/.test(x.msg)));
});

test("önceki haftadan kopya: hafta +1, dosyalar kalır, seanslar istenirse gelir", () => {
  let n = 0; const id = () => "n" + ++n;
  const a = V.copyFrom(prog(), false, id); assert.deepEqual(a.films.map(x => x.week), [2, 2]); assert.deepEqual(a.films[0].files, ["h1", "h2", "h4"]); assert.equal(a.rows.length, 0);
  const b = V.copyFrom(prog(), true, id); assert.equal(b.rows.length, 3); assert.equal(b.rows[0].id, "n1"); assert.deepEqual(b.rows[0].late, ["22:00"]);
});

test("afiş satırları: hafta görünümünde gece seansları ayrı, günde birleşik", () => {
  const w = V.posterRows(prog()), d = V.posterRows(prog(), "2026-12-05");
  assert.deepEqual(w[0].groups[0].late, ["22:00"]); assert.equal(w[0].groups[0].times.length, 4);
  assert.equal(d[0].groups[0].times.length, 5); assert.deepEqual(d[0].groups[0].late, []);
  assert.equal(w.length, 2); assert.equal(V.weekText(3), "3. HAFTA");
});

test("satış vizyondan okur: aktif program o günün seanslarını verir, yoksa sabit program", () => {
  const ev = cekirdek();
  ev(`ST().films = [{ id: "aile", name: "2 Aile Arasında", dur: 135, age: "7+", lang: "TÜRKÇE" }, { id: "nils", name: "Nils", dur: 85 }];
      ST().schedule = { [ST().halls[0].id]: [{ t: "10:00", film: "", lang: "" }] }; 0`);
  const h1 = ev(`ST().halls[0].id`);
  ev(`D.vizyon = { progs: [${JSON.stringify(prog())}] }; D.vizyon.progs[0].rows[0].hall = "${h1}"; vizChanged(); 0`);
  assert.deepEqual(JSON.parse(ev(`JSON.stringify(seansList("${h1}", "2026-12-05").map(x => x.t))`)), ["11:00", "13:45", "16:30", "19:15", "22:00"]);
  assert.equal(ev(`seansList("${h1}", "2026-12-05")[0].lang`), "TÜRKÇE");
  assert.deepEqual(JSON.parse(ev(`JSON.stringify(seansList("${h1}", "2026-12-20").map(x => x.t))`)), ["10:00"], "vizyon dışı gün: sabit program");
  assert.equal(ev(`seansOf("${h1}", "22:00", "2026-12-07")`), undefined);
  assert.equal(ev(`vizActive("2026-12-06").id`), "p1");
});
