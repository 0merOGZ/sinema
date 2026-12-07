// v5: bilet doğrulama, metin bilet, MP4 paketleyici, görev yükü, şikayet, tabela, Word / Excel çıktıları
const test = require("node:test");
const assert = require("node:assert/strict");
const zlib = require("node:zlib");
const DV = require("../src/mantik/dogrulama.js"), MP = require("../src/mantik/mp4.js"), MG = require("../src/mantik/gorev.js");
const { cekirdek } = require("./yardimci");

test("doğrulama: gün kodu anahtar + günden türer, numara o gün için geçerli, başka gün geçersiz", () => {
  const c = { on: true, key: "ABCDEFGH2345", len: 7, pos: 0 };
  const a = DV.dayCode(c, "2026-12-05"), b = DV.dayCode(c, "2026-12-06");
  assert.match(a, /^[1-9]\d{3}$/); assert.equal(a, DV.dayCode({ ...c }, "2026-12-05"), "aynı anahtar her bilgisayarda aynı kod");
  assert.notEqual(DV.dayCode({ ...c, key: "ZZZZZZZZ9999" }, "2026-12-05"), undefined);
  for (let i = 0; i < 50; i++) { const n = DV.makeNumber(c, "2026-12-05"); assert.equal(n.length, 7); assert.equal(n.slice(0, 4), a); assert.ok(DV.check(c, "2026-12-05", n)); if (a !== b) assert.ok(!DV.check(c, "2026-12-06", n)); }
  const c8 = { ...c, len: 8, pos: 3 }, n8 = DV.makeNumber(c8, "2026-12-05");
  assert.equal(n8.length, 8); assert.equal(n8.slice(3, 7), DV.dayCode(c8, "2026-12-05")); assert.notEqual(n8[0], "0", "baştaki hane sıfır olmaz");
  assert.ok(!DV.check(c8, "2026-12-05", "12345678".replace(/./g, "1")) || DV.dayCode(c8, "2026-12-05") === "1111");
});
test("doğrulama: elle kod önce gelir, konum her gün değişebilir, anahtar yoksa numara basılmaz", () => {
  const c = { key: "KEY234567890", len: 7, manual: { "2026-12-05": "4321" } };
  assert.equal(DV.dayCode(c, "2026-12-05"), "4321"); assert.ok(DV.check(c, "2026-12-05", "4321999"));
  const r = { key: "KEY234567890", len: 8, rotate: true }, seen = new Set();
  for (let d = 1; d <= 28; d++) { const day = `2026-02-${String(d).padStart(2, "0")}`, p = DV.posOf(r, day); assert.ok(p >= 0 && p <= 4); seen.add(p); assert.ok(DV.check(r, day, DV.makeNumber(r, day))); }
  assert.ok(seen.size > 1, "konum günden güne değişir");
  assert.equal(DV.makeNumber({ len: 7 }, "2026-12-05"), ""); assert.equal(DV.newKey().length, 12);
});

test("MP4: ftyp + moov + mdat; parça ofsetleri doğru veriyi gösterir; ses izi eklenir", () => {
  const V = Array.from({ length: 75 }, (_, i) => ({ data: Uint8Array.from([0, 0, 0, 2, 0x65 + (i % 3), i & 255]), ts: Math.round(i * 1e6 / 30), dur: 33333, key: i % 60 === 0 }));
  const A = { sampleRate: 48000, channels: 2, asc: Uint8Array.from([0x11, 0x90]), samples: Array.from({ length: 120 }, (_, i) => ({ data: Uint8Array.from([0xaa, i & 255, 1]), ts: i * 21333 })) };
  const buf = MP.mux({ width: 1920, height: 1080, video: V, avcC: Uint8Array.from([1, 0x4d, 0, 0x28, 0xff, 0xe0, 0]), audio: A });
  const top = MP.boxes(buf); assert.deepEqual(top.map(b => b.t), ["ftyp", "moov", "mdat"]); assert.equal(top.reduce((a, b) => a + b.n, 0), buf.length);
  const traks = top[1].kids.filter(k => k.t === "trak"); assert.equal(traks.length, 2);
  // video stco'nun ilk ofseti ilk karenin baytlarını gösterir
  const find = (bx, t) => { for (const b of bx) { if (b.t === t) return b; const r = find(b.kids, t); if (r) return r; } };
  const stco = find(traks[0].kids, "stco"), off = (buf[stco.p + 16] << 24 >>> 0) + (buf[stco.p + 17] << 16) + (buf[stco.p + 18] << 8) + buf[stco.p + 19];
  assert.deepEqual([...buf.slice(off, off + 6)], [...V[0].data]);
  const stss = find(traks[0].kids, "stss"); assert.equal((buf[stss.p + 12] << 24) + (buf[stss.p + 13] << 16) + (buf[stss.p + 14] << 8) + buf[stss.p + 15], 2, "iki anahtar kare");
  assert.ok(Buffer.from(buf).includes(Buffer.from("avcC")) && Buffer.from(buf).includes(Buffer.from("esds")));
  assert.throws(() => MP.mux({ width: 2, height: 2, video: [V[1], V[0]], avcC: Uint8Array.from([1]) }), /B-kare/);
});

test("görev yükü: ağır iş alan kişiye hafif işler daha az düşer, yük puanları dengelenir", () => {
  const ev = cekirdek(["js/gorev.js"]);
  ev(`normTasks(); const T = TK(); T.staff = ["a","b","c","d"].map(id => ({ id, name: id.toUpperCase(), group: "Full-time" }));
      T.tasks = [{ id: "v", name: "Vizyon", freq: { type: "daily" }, people: 1, load: 3, pool: { staff: [], groups: ["Full-time"] } },
                 { id: "k", name: "Kapı", freq: { type: "daily" }, people: 1, load: 1, pool: { staff: [], groups: ["Full-time"] } },
                 { id: "l", name: "Lobi", freq: { type: "daily" }, people: 1, load: 2, pool: { staff: [], groups: ["Full-time"] } }];
      T.queues = {}; T.lists = []; 0`);
  const r = ev(`(() => { const L = generate("2026-12-07", "m"), c = fairCounts(L); return { days: Object.keys(L.assign).length, pts: ["a","b","c","d"].map(id => (c[id] || {}).pts || 0) }; })()`);
  assert.equal(r.days, 31);
  const pts = [...r.pts], spread = Math.max(...pts) - Math.min(...pts);
  assert.equal(pts.reduce((a, b) => a + b, 0), 31 * 6); assert.ok(spread <= 3, `yük puanları dengeli olmalı: ${pts.join(" ")}`);
  assert.equal(MG.listEnd("2026-12-07", "m3"), "2027-03-06"); assert.equal(MG.listEnd("2026-12-07", "21"), "2026-12-27");
  assert.deepEqual([...MG.pickFair(["a", "b", "c"], 1, {}, { a: 3, b: 1, c: 2 })], ["b"]);
  assert.deepEqual([...MG.pickFair(["a", "b"], 1, { b: 1 }, { a: 5, b: 0 })], ["a"], "o gün işi olmayan önce");
});

test("metin bilet: koltuk yazımı, etiketler, doğrulama numarası; Excel satırlarında barkod yok", () => {
  const ev = cekirdek(["js/fis.js", "js/biletmetin.js"]);
  ev(`LOGO = ""; ST().ticket.theme = "metin"; ST().verify.on = true; ST().verify.key = "TESTKEY23456"; 0`);
  const o = `({ hall: ST().halls[0], time: "15:00", film: "Deneme Filmi", seats: [hallRows(ST().halls[0])[2].cells.filter(Boolean)[0].id, hallRows(ST().halls[0])[2].cells.filter(Boolean)[1].id], totalText: "₺880,00", date: "2026-11-30", no: 7, pay: "nakit", counts: { [ST().ticketTypes[0].id]: 2 }, dav: 0 })`;
  const html = ev(`ticketHTML(${o})`); assert.match(html, /SATIŞ FİŞİ/); assert.match(html, /Film Adı/); assert.match(html, /<svg/, "süs barkod");
  const L = ev(`textExcel(${o})`), islem = [...L].find(x => /^İşlem No/.test(x.v));
  assert.ok(islem, "doğrulama açıkken işlem no satırı"); const num = islem.v.match(/(\d{7})/)[1];
  assert.ok(ev(`MV5.check(VER(), "2026-11-30", "${num}")`), "basılan numara seans günü için geçerli");
  assert.ok([...L].every(x => typeof x.v === "string"));
  const h = ev(`(() => { const h = { rows: [{ r: "I", cells: "11111111111111" }], width: 14, gaps: [], blocked: [], vip: [], dis: [], bed: [], pairs: [] }; return [seatFmtText(h, ["I12", "I11"], "dash"), seatFmtText(h, ["I12", "I11"], "plain"), seatFmtText(h, ["I12", "I11"], "row")]; })()`);
  assert.deepEqual([...h], ["I-11, I-12", "I11 I12", "Sıra I: 11-12"]);
  ev(`ST().verify.on = false; ST().ticket.theme = "gorsel"; 0`); assert.ok(!/İşlem No/.test(ev(`ticketHTML(${o})`)), "doğrulama kapalıyken görsel bilette numara yok");
});

test("şikayet & tavsiye: sayımlar, kapanış ve raporda görünür", () => {
  const ev = cekirdek(["js/fis.js", "js/biletmetin.js", "js/satis.js", "js/kayit.js", "js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js", "js/rapor.js", "js/geri.js"]);
  ev(`D.sales.fb = [{ id: "1", at: "2026-12-05T10:00:00.000Z", bday: "2026-12-05", kind: "sikayet", topic: "Ses / görüntü", text: "Ses kısıktı", status: "acik" },
    { id: "2", at: "2026-12-05T11:00:00.000Z", bday: "2026-12-05", kind: "tavsiye", text: "Mısır menüsü", status: "cozuldu" },
    { id: "3", at: "2026-12-06T11:00:00.000Z", bday: "2026-12-06", kind: "sikayet", text: "Soğuk", status: "cozuldu" }]; 0`);
  const c = ev(`fbCount("2026-12-05", "2026-12-05")`); assert.equal(c.n, 2); assert.equal(c.sikayet, 1); assert.equal(c.acik, 1);
  assert.match(ev(`closeHTML(closeSum("2026-12-05"))`), /ŞİKAYET & TAVSİYE/);
  const R = ev(`repFeedback("2026-12-01", "2026-12-07")`); assert.match(R.html, /Ses kısıktı/); assert.equal(R.sheets[0].rows.length, 3);
  assert.match(ev(`repDaily("2026-12-05").html`), /Şikayet ve tavsiye/);
});

test("tabela: sayfa ölçüsü, bölünmüş baskı sayfaları, vurgulu kelime", () => {
  const ev = cekirdek(["js/fis.js", "js/piktogram.js", "js/tabela.js"]);
  ev(`LOGO = ""; 0`);
  const html = ev(`signPage({ ...SIGN_BASE(), ...SIGN_PRESETS[3][1] })`); assert.match(html, /width:297mm;height:210mm/); assert.match(html, /class="ac">iki ayrı ucunda/); assert.match(html, /<svg/);
  const tiles = ev(`signDoc("<div>X</div>", { ...SIGN_BASE(), tile: "a4x4" })`); assert.equal((tiles.match(/kesik çizgiden/g) || []).length, 4); assert.match(tiles, /size:297mm 210mm/);
  const two = ev(`signDoc("<div>X</div>", { ...SIGN_BASE(), tile: "a4x2", orient: "dikey" })`); assert.equal((two.match(/kesik çizgiden/g) || []).length, 2); assert.match(two, /ÜST/);
  assert.match(ev(`signDoc("<div>X</div>", { ...SIGN_BASE(), size: "A3", orient: "dikey" })`), /size:297mm 420mm/);
});

test("Word ve metin bilet Excel'i geçerli zip üretir", () => {
  const DOCX = require("../src/docx.js"), X = require("../src/xlsx.js");
  const unz = (buf, name) => { let p = 0; while (p < buf.length - 4 && buf.readUInt32LE(p) === 0x04034b50) { const cs = buf.readUInt32LE(p + 18), nl = buf.readUInt16LE(p + 26), el = buf.readUInt16LE(p + 28), nm = buf.slice(p + 30, p + 30 + nl).toString();
    const data = buf.slice(p + 30 + nl + el, p + 30 + nl + el + cs); if (nm === name) return zlib.inflateRawSync(data); p += 30 + nl + el + cs; } return null; };
  const d = DOCX.build({ page: { w: 297, h: 210 }, border: { color: "141414" }, paras: [{ runs: [{ t: "TERAS ALANI", b: true, size: 60 }, { img: 0 }] }, { runs: [{ t: "Sol <taraf>" }], bar: { color: "#1e8a3e" } }], images: [Buffer.from([137, 80, 78, 71])], imgSize: [{ w: 20, h: 20 }] });
  const doc = unz(d, "word/document.xml").toString(); assert.match(doc, /TERAS ALANI/); assert.match(doc, /Sol &lt;taraf&gt;/); assert.match(doc, /w:orient="landscape"/); assert.match(doc, /r:embed="rImg1"/);
  assert.ok(unz(d, "word/media/resim1.png"));
  const x = X.buildText([{ v: "SATIŞ FİŞİ", z: 2, a: "c" }, { gap: true }, { v: "Salon : SALON 2", z: 1, a: "l" }]);
  assert.match(unz(x, "xl/worksheets/sheet1.xml").toString(), /SALON 2/);
});
