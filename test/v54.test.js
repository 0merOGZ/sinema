// v5.4: ilk açılış seçimi, kurulum rehberi, yaş sınıfları, salon süreleri, replik kategorileri, Bugün → Yapılacaklar
const test = require("node:test");
const assert = require("node:assert/strict");
const V = require("../src/mantik/vizyon.js");
const S = require("../src/mantik/satis.js");
const { cekirdek } = require("./yardimci");

test("yaş sınıfları: Genel, 6A … 18+; eski 7+ / 15+ silinir; A sınıfı aile eşliği", () => {
  const ev = cekirdek();
  assert.deepEqual([...ev(`AGE_LIST`)].filter(Boolean), ["Genel", "6A", "6+", "10A", "10+", "13A", "13+", "16+", "18+"]);
  assert.deepEqual({ ...ev(`ageInfo("13a")`) }, { n: 13, fam: true, txt: "13A" });
  assert.equal(ev(`ageNum({ age: "18+" })`), 18);
  assert.equal(ev(`ageNum({ age: "Genel" })`), 0);
  assert.match(ev(`ageWarnText({ age: "13A" })`), /aile/i);
  ev(`D.settings.ageV = 0; D.settings.films = [{ id: "a", name: "A", age: "7+" }, { id: "b", name: "B", age: "16+" }]; D.settings.sale.ageMin = 15; normSettings();`);
  assert.equal(ev(`ST().films[0].age`), "", "listede olmayan eski sınıf temizlenir");
  assert.equal(ev(`ST().films[1].age`), "16+");
  assert.equal(ev(`ST().sale.ageMin`), 13);
});

test("salon boşalma: seans + reklam + film + mola − jenerik; kısa ara uyarısı kapatılabilir", () => {
  const info = { pre: 10, dur: 100, mola: 10, credits: 5, clean: 15, warn: true };
  const L = [{ t: "11:00" }, { t: "13:10" }, { t: "15:00" }];
  const ord = t => +t.slice(0, 2) * 60 + +t.slice(3);
  const c = S.conflicts(L, () => info, ord);
  assert.equal(c[0].free, 11 * 60 + 115);                  // 12:55
  assert.equal(c[0].gap, 15); assert.equal(c[0].short, false);
  assert.equal(c[1].gap, -5); assert.equal(c[1].clash, true);
  const c2 = S.conflicts([{ t: "11:00" }, { t: "13:05" }], () => ({ ...info, warn: false }), ord);
  assert.equal(c2[0].short, false, "uyarı kapalıysa kısa ara işaretlenmez");
  assert.equal(S.conflicts([{ t: "11:00" }, { t: "13:05" }], () => info, ord)[0].short, true);
});

test("vizyon kontrolü: temizliğe yetmeyen ara 'temizlik', eksiye düşen 'cakisma'", () => {
  const p = { a: "2026-12-04", b: "2026-12-10", lateDays: [5, 6], films: [{ f: "x", files: ["h1"] }],
    rows: [{ id: "r1", hall: "h1", f: "x", times: ["11:00", "13:00", "14:35", "15:50"], late: [] }] };
  const iss = V.checks(p, () => ({ pre: 0, dur: 90, mola: 0, credits: 5, clean: 15, warn: true }));
  // 11:00 → 12:25 boş (13:00a 35 dk) · 13:00 → 14:25 boş (14:35e 10 dk: temizlik) · 14:35 → 16:00 boş (15:50 çakışma)
  assert.deepEqual(iss.map(x => x.k + " " + x.t), ["temizlik 14:35", "cakisma 15:50"]);
  assert.deepEqual(V.checks(p, () => ({ pre: 0, dur: 90, mola: 0, credits: 5, clean: 15, warn: false })).map(x => x.k), ["cakisma"], "uyarı kapalıyken yalnızca çakışma");
});

test("ilk açılış: en güncel ve en geniş kayıt ayrı gösterilir; aynıysa tek seçenek", () => {
  const ev = cekirdek(["js/veri.js"]);
  ev(`var L1 = [{ kind: "dir", name: "eski", summary: { sales: 900, invites: 10, modified: "2026-11-01T10:00:00Z" } },
               { kind: "pc", name: "GISE-1", at: "2026-12-03T10:00:00Z", summary: { sales: 40, invites: 0 } }]`);
  assert.equal(ev(`bestSources(L1).newest.name`), "GISE-1");
  assert.equal(ev(`bestSources(L1).widest.name`), "eski");
  ev(`L1[0].summary.modified = "2026-12-04T10:00:00Z"`);
  assert.equal(ev(`(() => { const b = bestSources(L1); return b.newest === b.widest; })()`), true);
  assert.equal(ev(`bestSources([]).newest`), null);
});

test("kurulum rehberi: sonraya bırakılan adım Yapılacaklar'a düşer; zorunlu adım kontrolü", () => {
  const ev = cekirdek(["js/veri.js", "js/rehber.js"]); ev(`ic = () => ""`);
  ev(`guideShow = i => { ST().guide.step = i; }; modal = () => {}; drawGuideBar = () => {}; toast = () => {}; D.meta = {};`);
  assert.equal(ev(`GUIDE.length`), 9);
  ev(`ST().guide = { on: true, step: 0, done: [], skip: [], finished: "" }`);
  ev(`guideStep(0, true); guideStep(1, false)`);
  assert.deepEqual([...ev(`ST().guide.done`)], ["isletme"]);
  assert.deepEqual([...ev(`ST().guide.skip`)], ["logo"]);
  ev(`ST().halls = []; guideStep(2, true)`);
  assert.ok(ev(`ST().guide.skip.includes("salon")`), "salon yoksa İleri de sonraya bırakır");
  ev(`guideFinish()`);
  assert.deepEqual([...ev(`guideTodos().map(x => x.id)`)].slice(0, 2), ["logo", "salon"]);
  assert.equal(ev(`ST().guide.on`), false);
  ev(`guideTodoDone("logo")`);
  assert.ok(!ev(`guideTodos().some(x => x.id === "logo")`));
});

test("eski kurulumlarda rehber yok: Yapılacaklar'a kurulum adımı düşmez", () => {
  const ev = cekirdek(["js/rehber.js"]);
  assert.equal(ev(`ST().guide`), undefined);
  assert.equal(ev(`guideTodos().length`), 0);
});

test("replikler: kategoriler dengeli seçilir; kapalı kategoriden gelmez; yeni varsayılanlar eklenebilir", () => {
  const ev = cekirdek();
  ev(`ST().quoteCats = ["yer"]`);
  assert.ok(ev(`(() => { for (let i = 0; i < 60; i++) { const r = randomReplik(); if (!REPLIKLER.some(x => x[0] === r.q && x[2] === "yer")) return false; } return true; })()`));
  ev(`ST().quoteCats = ["pop", "yer"]`);
  const n = ev(`(() => { let y = 0; for (let i = 0; i < 400; i++) { const r = randomReplik(); if (REPLIKLER.some(x => x[0] === r.q && x[2] === "yer")) y++; } return y; })()`);
  assert.ok(n > 120 && n < 280, `yerli oranı dengeli olmalı (${n}/400)`);
  ev(`ownQuotes().length = 0; ownQuotes().push(["Benim repliğim", ""])`);
  const added = ev(`mergeDefaultQuotes()`);
  assert.equal(added, ev(`REPLIKLER.length`));
  assert.equal(ev(`quotePool().length`), ev(`REPLIKLER.length`) + 1);
  assert.equal(ev(`mergeDefaultQuotes()`), 0, "ikinci kez eklenmez");
});
