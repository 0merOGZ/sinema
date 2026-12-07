const test = require("node:test");
const assert = require("node:assert/strict");
const { cekirdek } = require("./yardimci");
const XLSX = require("../src/xlsx.js");

test("vizyon listesi: salon başlıklı ve satır içi salon numaralı biçimler", () => {
  const ev = cekirdek(["js/ayarlar.js", "js/ayarlar-salon.js", "js/ayarlar-yazici.js", "js/ayarlar-veri.js"]);
  const txt = ["SALON 1", "Gece Yolcuları (128 dk) TR Dublaj 11:00 14:30 18:00", "SALON 2", "Kayıp Ada - 105 dk - Altyazılı - 12:15 16:00",
    "3 | Mavi Rüzgâr | 96 | 13:00 15.30", "SALON 9", "Yok Salon 10:00"].join("\n");
  const out = ev(`parseVizyon(${JSON.stringify(txt)}, ST().halls).map(x => ({ h: x.hall && (x.hall.no || "yok:" + x.hall.missing), name: x.name, dur: x.dur, lang: x.lang, times: x.times }))`);
  assert.deepEqual(JSON.parse(JSON.stringify(out)), [
    { h: 1, name: "Gece Yolcuları", dur: 128, lang: "TR Dublaj", times: ["11:00", "14:30", "18:00"] },
    { h: 2, name: "Kayıp Ada", dur: 105, lang: "Altyazılı", times: ["12:15", "16:00"] },
    { h: 3, name: "Mavi Rüzgâr", dur: 96, lang: "", times: ["13:00", "15:30"] },
    { h: "yok:9", name: "Yok Salon", dur: 0, lang: "", times: ["10:00"] },
  ]);
});

test("anons: 'dk önce' iş günü başından öne taşmaz, sıralama bozulmaz", () => {
  const ev = cekirdek(["js/anons.js"]);
  ev(`ST().anons.offset = 5`);
  assert.equal(ev(`anOrder("04:00")`), 240);           // 03:55 değil, iş günü başı
  assert.equal(ev(`anOrder("11:00")`), 655);
  assert.equal(ev(`anOrder("00:30")`), 1440 + 25);     // gece seansı günün sonunda
});

test("anons: çalınan anonslar günü için saklanır ve yeniden açılışta geri gelir", () => {
  const ev = cekirdek(["js/anons.js"]);
  ev(`anMark(today() + "|h1|11:00")`);
  assert.deepEqual([...ev(`ST().anons.played`)], [ev(`today()`) + "|h1|11:00"]);
  ev(`AN.played = new Set(); anRestore();`);
  assert.equal(ev(`AN.played.has(today() + "|h1|11:00")`), true);
  ev(`ST().anons.playedDay = "2000-01-01"; anRestore();`);
  assert.equal(ev(`AN.played.size`), 0);
});

test("Excel fişi: geçerli zip, termal rulo için yükseklik sınırı yok (fitToHeight=0)", () => {
  const buf = XLSX.build({ title: "SALON 1", film: "Film", welcome: "", dateText: "28.11.2026", time: "20:00", totalText: "₺0", ticketsText: "Tam: 1", seatsText: "A1",
    stairsText: "", stairsSide: "L", molaText: "", footer: "", grid: [[{ t: "lbl", v: "A" }, { t: "sel", v: "1" }, { t: "lbl", v: "A" }]] });
  assert.equal(buf.slice(0, 2).toString(), "PK");
  const files = unzip(buf);
  assert.ok(files["xl/workbook.xml"], "workbook.xml var");
  const sheet = Object.keys(files).find(f => /^xl\/worksheets\/sheet\d+\.xml$/.test(f));
  assert.match(files[sheet], /fitToHeight="0"/);
});

/** basit zip okuyucu (yerel dosya başlıkları; deflate ya da sıkıştırmasız) */
function unzip(buf) {
  const zlib = require("node:zlib"), out = {}; let p = 0;
  while (buf.readUInt32LE(p) === 0x04034b50) {
    const method = buf.readUInt16LE(p + 8), csize = buf.readUInt32LE(p + 18), nlen = buf.readUInt16LE(p + 26), xlen = buf.readUInt16LE(p + 28);
    const name = buf.slice(p + 30, p + 30 + nlen).toString(), start = p + 30 + nlen + xlen, data = buf.slice(start, start + csize);
    out[name] = (method === 8 ? zlib.inflateRawSync(data) : data).toString("utf8"); p = start + csize;
  }
  return out;
}

test("barkod: modül genişliği yazıcı noktasına oturur, sessiz bölge 10 modül", () => {
  const ev = cekirdek(["js/fis.js"]);
  assert.equal(ev(`barcodeModules("ABC4DEF")`), 132);
  assert.equal(ev(`barcodeModuleMm("ABC4DEF", 58)`), 0.375);   // 7 cm fiş
  assert.equal(ev(`barcodeModuleMm("ABC4DEF", 40)`), 0.25);    // 5 cm fiş
  assert.match(ev(`barcodeSVG("ABC4DEF", 58, 10)`), /width="49\.500mm"/);
});
