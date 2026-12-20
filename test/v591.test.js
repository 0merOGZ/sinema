// v5.9.1: her şablon televizyon ve sosyal medya için (sosyal → TV: döndürme, kenar payı, eski TV MP4; Ekran → sosyal boyutlar)
const test = require("node:test");
const assert = require("node:assert/strict");
const SO = require("../src/mantik/sosyal.js");
const { cekirdek } = require("./yardimci.js");

test("sosyal ayar: televizyon alanları tamamlanır, geçersizler düzeltilir", () => {
  const a = SO.normSoc({});
  assert.equal(a.use, "sosyal"); assert.equal(a.rot, ""); assert.equal(a.tvSafe, 0);
  const b = SO.normSoc({ use: "tv", rot: "cw", tvSafe: "5", fmt: "mp4eski" });
  assert.equal(b.use, "tv"); assert.equal(b.rot, "cw"); assert.equal(b.tvSafe, 5); assert.equal(b.fmt, "mp4eski");
  const c = SO.normSoc({ use: "x", rot: "yan", tvSafe: 7, fmt: "mp4eski" });
  assert.equal(c.use, "sosyal"); assert.equal(c.rot, ""); assert.equal(c.tvSafe, 0); assert.equal(c.fmt, "mp4", "sosyal medyada eski TV MP4'ü yok");
  assert.equal(SO.normSoc({ use: "tv", fmt: "pdf" }).fmt, "png", "televizyonda PDF yok");
});

test("televizyon sınırı ve dikey boyut", () => {
  assert.equal(SO.tvFits(1920, 1080), true); assert.equal(SO.tvFits(1080, 1080), true); assert.equal(SO.tvFits(1280, 720), true);
  assert.equal(SO.tvFits(1080, 1920), false, "dikey hikâye TV'de açılmaz"); assert.equal(SO.tvFits(1080, 1350), false);
  assert.equal(SO.isPortrait("hikaye"), true); assert.equal(SO.isPortrait("dikey"), true); assert.equal(SO.isPortrait("kare"), false); assert.equal(SO.isPortrait("yatay"), false);
});

test("ölçü: sosyal şablon TV için döndürülür; Ekran şablonu sosyal boyutta çizilir", () => {
  const ev = cekirdek(["mantik/sosyal.js", "js/ekran-motor.js"]);
  // hikâye 9:16 döndürülünce 1920 × 1080 dosya (çizim 1080 × 1920)
  assert.deepEqual({ ...ev(`EM.dims({ tpl: "sosyal", soc: { size: "hikaye" }, rot: "cw", res: "1080" })`) }, { W: 1920, H: 1080, cw: 1080, ch: 1920, bw: 1080, bh: 1920 });
  // eski TV: 720p, döndürülmüş 1280 × 720
  const o = ev(`EM.dims({ tpl: "sosyal", soc: { size: "hikaye" }, rot: "ccw", res: "720" })`); assert.equal(o.W, 1280); assert.equal(o.H, 720);
  assert.ok(SO.tvFits(o.W, o.H));
  // Ekran şablonları sosyal boyutta
  assert.deepEqual([...ev(`EM.base({ tpl: "yatay", ssz: "kare" })`)], [1080, 1080]);
  assert.deepEqual([...ev(`EM.base({ tpl: "izgara", ssz: "dikey" })`)], [1080, 1350]);
  assert.deepEqual([...ev(`EM.base({ tpl: "program", vdir: "yatay", ssz: "hikaye" })`)], [1080, 1920]);
  assert.deepEqual([...ev(`EM.base({ tpl: "yatay", ratio: "169" })`)], [1920, 1080], "televizyon ölçüsü değişmedi");
});
