const test = require("node:test");
const assert = require("node:assert/strict");
const V = require("../src/mantik/vizyon.js");
const HALLS = [1, 2, 3, 4, 5].map(n => ({ id: "h" + n, no: n, name: "Salon " + n }));

test("v5.8 Excel tablosu: sütunlar başlıktan, S1/3D salonu, ALTYAZILI dil, CUM/CTESİ gece", () => {
  // Excel boş hücreleri ardışık sekme olarak verir: SEANSLAR'dan sonra boş başlıklı sütunlar
  const head = ["LOKASYON", "SALON", "KAPASİTE", "FİLM", "FORMAT", "SÜRE", "HAFTA", "DİL", "SEANSLAR", "", "", "", "", "", "", "CUM/CTESİ", "FİLM ŞİRKETİ"].join("\t");
  const row = (h, k, f, d, w, l, ts, late, co) => ["", h, k, f, "2D", d, w, l, ...ts, ...Array(7 - ts.length).fill(""), late, co].join("\t");
  const txt = [head, row("S1/3D", 112, "KAZI EKİBİ", "130 DK", "1.HAFTA", "ALTYAZILI", ["11:15", "13:45", "16:15", "18:45", "21:15"], "23:15", "DAĞITIM A"),
    row("S2/3D", 127, "KARANLIK KONAK", "94 DK", "2.HAFTA", "TÜRKÇE", ["11:00", "13:00", "16:30"], "", "DAĞITIM A"),
    row("S2/3D", 127, "KARANLIK KONAK", "94 DK", "2.HAFTA", "ALTYAZILI", ["18:30", "21:00"], "", "DAĞITIM A"),
    row("S5", 66, "MİNİK PRENSES : SİHİRLİ İKSİR", "75 DK", "1.HAFTA", "TÜRKÇE", ["12:30", "17:45"], "", "DAĞITIM B")].join("\r\n");
  const out = V.parseVizyon(txt, HALLS);
  assert.equal(out.length, 4);
  assert.deepEqual({ h: out[0].hall.no, n: out[0].name, d: out[0].dur, w: out[0].week, l: out[0].lang, t: out[0].times, late: out[0].late, co: out[0].company, fm: out[0].format },
    { h: 1, n: "KAZI EKİBİ", d: 130, w: 1, l: "ALTYAZILI", t: ["11:15", "13:45", "16:15", "18:45", "21:15"], late: ["23:15"], co: "DAĞITIM A", fm: "2D" });
  assert.equal(out[2].lang, "ALTYAZILI"); assert.equal(out[2].name, "KARANLIK KONAK"); assert.equal(out[2].week, 2);
  assert.equal(out[3].hall.no, 5); assert.equal(out[3].name, "MİNİK PRENSES : SİHİRLİ İKSİR");
});

test("v5.8 elle düzenlenmiş tablo ve başlıksız satırlar: hafta ve ALTYAZILI addan ayrılır", () => {
  const head = ["SALON", "FİLM", "SÜRE", "HAFTA", "DİL", "SEANSLAR", "", "", "", "", "", "", "CUM/CTESİ"].join("\t");
  const txt = [head, ["Salon 1", "KAZI EKİBİ", "130 DK", "1.HAFTA", "ALTYAZILI", "11:15", "13:45", "", "", "", "", "", "23.15"].join("\t")].join("\n");
  const a = V.parseVizyon(txt, HALLS)[0];
  assert.deepEqual([a.hall.no, a.name, a.week, a.lang, a.times, a.late], [1, "KAZI EKİBİ", 1, "ALTYAZILI", ["11:15", "13:45"], ["23:15"]]);
  // başlıksız: sekmeli satır, kapasite atılır
  const b = V.parseVizyon(["S2/3D", "127", "KARANLIK KONAK", "2D", "94 DK", "2.HAFTA", "ALTYAZILI", "18:30", "21:00", "", "DAĞITIM A"].join("\t"), HALLS)[0];
  assert.deepEqual([b.hall.no, b.name, b.dur, b.week, b.lang, b.times], [2, "KARANLIK KONAK", 94, 2, "ALTYAZILI", ["18:30", "21:00"]]);
  // satır biçimi: "KAZI EKİBİ 1.HAFTA ALTYAZILI"
  const c = V.parseVizyon("SALON 3\nFALL 2 3.HAFTA ALTYAZILI 100 DK 19:45 21:45", HALLS)[0];
  assert.deepEqual([c.hall.no, c.name, c.week, c.lang, c.dur], [3, "FALL 2", 3, "ALTYAZILI", 100]);
});

test("v5.8 film kimliği: yazılış farkları aynı film, benzer ad önerilir", () => {
  assert.equal(V.filmKey("2 Aile Arasında"), V.filmKey("Aile Arasında 2"));
  assert.equal(V.filmKey("2 AİLE ARASINDA"), V.filmKey("aile arasında 2"));
  assert.equal(V.filmKey("Örümcek-Adam: Yepyeni Bir Gün"), V.filmKey("ÖRÜMCEK ADAM YEPYENİ BİR GÜN"));
  assert.notEqual(V.filmKey("Fall 2"), V.filmKey("Fall"));
  const cat = [{ id: "a", name: "Aile Arasında 2" }, { id: "b", name: "Kahraman Köpek Charlie" }];
  assert.equal(V.matchFilm("2 AİLE ARASINDA", cat).f.id, "a");
  assert.equal(V.matchFilm("2 AİLE ARASINDA", cat).exact, true);
  const m = V.matchFilm("KAHRAMAN KÖPEK CHARLY", cat); assert.equal(m.f.id, "b"); assert.equal(m.exact, false);
  assert.equal(V.matchFilm("Kazı Ekibi", cat), null);
  assert.deepEqual(V.dupGroups([{ id: 1, name: "2 Aile Arasında" }, { id: 2, name: "Fall 2" }, { id: 3, name: "AİLE ARASINDA 2" }]).map(g => g.map(f => f.id)), [[1, 3]]);
  assert.deepEqual(["TÜRKÇE DUBLAJ", "TR Dublaj", "Altyazılı", "türkçe", "3D Dublaj", ""].map(V.langShort), ["DUBLAJ", "DUBLAJ", "ALTYAZILI", "TÜRKÇE", "3D DUBLAJ", ""]);
});

const MN = require("../src/mantik/menu.js");
test("v5.8 menü: fiyat biçimi, toplu fiyat, liste bölümleri ve yerleşim", () => {
  assert.equal(MN.fmtP(1250), "1.250 TL"); assert.equal(MN.fmtP(310, "₺"), "₺310"); assert.equal(MN.fmtP(0), "");
  const m = MN.normMenu({ ...MN.starter() }); assert.equal(m.out.kind, "pano"); assert.equal(m.items.length, 7);
  m.items[0].sizes.forEach((s, i) => s.p = [95, 115, 135][i]); m.combos[0].price = 210;
  // %10 zam, 5'e yuvarla; fiyatsız (0) satırlar değişmez
  const ch = MN.bulkPrice(m, { mode: "pct", v: 10, round: 5 });
  assert.deepEqual(ch.map(c => [c.from, c.to]), [[95, 105], [115, 125], [135, 150], [210, 230]]);
  ch.forEach(c => c.apply()); assert.equal(m.combos[0].price, 230); assert.equal(m.items[0].sizes[2].p, 150);
  assert.deepEqual(MN.bulkPrice(m, { mode: "tl", v: 10, round: 0, scope: "menu" }).map(c => c.to), [240]);
  // fiyat listesi: boy sütunları, tek boylu içecekler tek sütun
  const S = MN.sections(m); assert.deepEqual(S.map(s => s.k), ["misir", "icecek", "atistirma", "tatli", "diger", "menu"]);
  assert.deepEqual(S[0].cols, ["Küçük", "Orta", "Büyük"]); assert.deepEqual(S[1].cols, [""]);
  assert.equal(MN.balance(S, 2).length, 2); assert.deepEqual(MN.balance(S, 2).flat().map(s => s.k), S.map(s => s.k));
  assert.deepEqual(MN.gridOf(4, 1920, 1080), { c: 4, r: 1 }); assert.deepEqual(MN.gridOf(4, 1080, 1920), { c: 2, r: 2 });
  assert.ok(MN.issues(m).some(x => /Su: fiyat yok/.test(x)));
  assert.equal(MN.descOf(m.combos[2], m.items), "1 Mısır + 2 Kola / gazlı içecek");
});

test("v5.8.2 salon gizleme: saatler dile göre birleşir, gece yarısı sonrası sona", () => {
  const out = V.mergeHalls([{ hall: "Salon 1", short: "S1", lang: "", times: ["11:00", "16:30", "22:00"], late: ["00:15"] },
    { hall: "Salon 2", short: "S2", lang: "", times: ["14:45", "12:00", "16:30"], late: [] },
    { hall: "Salon 3", short: "S3", lang: "TÜRKÇE DUBLAJ", times: ["18:00", "11:00"], late: [] }, { hall: "Salon 4", lang: "Dublaj", times: ["13:00"], late: [] }]);
  assert.deepEqual(out.map(o => [o.hall, o.lang, o.times, o.late]), [["", "", ["11:00", "12:00", "14:45", "16:30", "22:00"], ["00:15"]], ["", "TÜRKÇE DUBLAJ", ["11:00", "13:00", "18:00"], []]]);
  assert.deepEqual(V.mergeHalls([{ hall: "S1", times: ["00:30", "23:00"], late: [] }])[0].times, ["23:00", "00:30"]);
  assert.deepEqual(V.mergeHalls([]), []);
});
