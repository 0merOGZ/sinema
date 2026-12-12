// v5.6: görsel kalite — afişten ton, yazı karakterleri, sosyal yerleşimler, rozetler, hikâye güvenli alanı
const test = require("node:test");
const assert = require("node:assert/strict");
const SO = require("../src/mantik/sosyal.js");

const px = (cols, n = 400) => { const a = new Uint8ClampedArray(n * 4); for (let i = 0; i < n; i++) { const [r, g, b] = cols[i % cols.length]; a.set([r, g, b, 255], i * 4); } return a; };

test("afişten ton: koyu zemin afişin baskın renginden, vurgu okunur (kontrast ≥ 4.5)", () => {
  const t = SO.autoTheme(px([[30, 50, 160], [30, 50, 160], [30, 50, 160], [230, 80, 60]]));
  assert.ok(t && t.auto && t.bg.c.length === 3);
  const [h] = SO.hsl(...[30, 50, 160]); assert.ok(Math.abs(SO.hsl(...hexRgb(t.bg.c[1]))[0] - h) < .05, "zemin tonu mavi kalır");
  assert.ok(SO.contrast(t.acc, t.bg.c[1]) >= 4.5, "vurgu okunur");
  assert.ok(SO.hsl(...hexRgb(t.bg.c[1]))[2] < .15, "zemin koyu");
});
test("afişten ton: gri afişte sıcak varsayılan vurgu; boş / saydam görselde null", () => {
  const t = SO.autoTheme(px([[128, 128, 128], [90, 90, 90]])); assert.ok(t); assert.ok(SO.contrast(t.acc, t.bg.c[1]) >= 4.5);
  assert.equal(SO.autoTheme(new Uint8ClampedArray(400 * 4)), null); assert.equal(SO.autoTheme(null), null);
});
test("yazı karakterleri: Klasik varsayılan, Sinema dar başlık (Bahnschrift)", () => {
  assert.deepEqual(Object.keys(SO.TYPES).slice(0, 4), ["", "sinema", "modern", "prestij"]);   // v5.9'da yeni setler sona eklendi
  assert.ok(SO.TYPES.sinema.d.startsWith('"Bahnschrift"')); assert.equal(SO.TYPES.sinema.st, "condensed");
  for (const t of Object.values(SO.TYPES)) assert.ok(t.n, "adı var");
});
test("sosyal yerleşimler: her türün ilk yerleşimi varsayılan; bilinmeyen değer varsayılana döner", () => {
  for (const k of Object.keys(SO.KINDS)) assert.ok(SO.LAYS[k] && SO.LAYS[k].length, k);
  assert.equal(SO.layOf({}, "film"), "klasik"); assert.equal(SO.layOf({ lay: { film: "sinematik" } }, "film"), "sinematik");
  assert.equal(SO.layOf({ lay: { film: "yok" } }, "film"), "klasik"); assert.equal(SO.layOf({ lay: { haftalik: "afisli" } }, "haftalik"), "afisli");
});
test("rozetler: biçim ve dilden otomatik, elle seçilenler önce, en çok 4", () => {
  assert.deepEqual(SO.badgesOf({ format: "3D IMAX", lang: "Altyazılı" }), ["IMAX", "3D", "ALTYAZILI"]);
  assert.deepEqual(SO.badgesOf({ format: "2D", lang: "Türkçe Dublaj" }, ["sonhafta"]), ["SON HAFTA", "DUBLAJ"]);
  assert.equal(SO.badgesOf({ format: "4DX 3D", lang: "Dublaj" }, ["sonhafta", "onsatis"]).length, 4);
  assert.deepEqual(SO.badgesOf(null, ["x"]), []);
});
test("eski sosyal kayıtları: yerleşim, rozet, güvenli alan ve MP4 biçimi tamamlanır", () => {
  const s = SO.normSoc({ kind: "film", fmt: "mp4", badges: ["yeni", "uydurma"] });
  assert.equal(s.fmt, "mp4"); assert.deepEqual(s.lay, {}); assert.deepEqual(s.badges, ["yeni"]); assert.equal(s.safe, true);
  assert.equal(SO.normSoc({ fmt: "gif" }).fmt, "png");
  assert.deepEqual(SO.SAFE.hikaye.length, 2); assert.ok(SO.SAFE.hikaye[0] > .1 && SO.SAFE.hikaye[1] > .1);
});
test("yeni temalar: tam tanımlı, okunur vurgu", () => {
  for (const k of ["gece_seansi", "premiyer", "festival", "aile", "gece_yarisi", "obsidyen", "zumrut"]) { const t = SO.THEMES[k]; assert.ok(t && t.bg.c.length >= 2 && t.fg && t.mute && t.band, k);
    if (t.acc) assert.ok(SO.contrast(t.acc, t.bg.c[1]) >= 3, k + " vurgu kontrastı"); }
});

function hexRgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
