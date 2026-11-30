const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), os = require("node:os");
const DEPO = require("../src/depo.js");
const GNC = require("../src/guncelle.js");

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), "sb-test-"));
const w = (p, o) => { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, typeof o === "string" ? o : JSON.stringify(o)); };
function v3Folder(root, name, nSales = 3) {
  const d = path.join(root, name, "Data");
  w(path.join(d, "settings.json"), { v: 3, brand: { appName: "Eski", cinema: "ÖRNEK", branch: "Şube" }, halls: [{ id: "h1" }, { id: "h2" }], films: [{ id: "f1" }] });
  w(path.join(d, "sales.json"), { sales: Array.from({ length: nSales }, (_, i) => ({ id: "s" + i, bday: `2026-11-2${i}`, total: 10, ...(i === 0 ? { refundedAt: "x" } : {}) })), occupied: {} });
  w(path.join(d, "invites.json"), { seq: 1, tickets: [{ code: "A" }] });
  w(path.join(d, "kilit.json"), { host: "x", at: 1 });
  w(path.join(d, "anons", "salon_h1.mp3"), "ses");
  w(path.join(d, "_sistem", "Cache", "x"), "önbellek");
  w(path.join(root, name, "Yedek", "Gunluk_Yedek_2026-11-20.json"), "{}");
  return d;
}

test("eski sürüm klasörü yan klasörlerde bulunur, kendi klasörü listelenmez", () => {
  const root = tmp(); v3Folder(root, "Max Sinema Bilet"); fs.mkdirSync(path.join(root, "Sinema Bilet", "Data"), { recursive: true }); fs.mkdirSync(path.join(root, "Fotoğraflar"));
  const c = DEPO.findCandidates(path.join(root, "Sinema Bilet"));
  assert.equal(c.length, 1);
  assert.equal(c[0].name, "Max Sinema Bilet");
  assert.equal(c[0].summary.version, "v3");
  assert.equal(c[0].summary.sales, 3);
  assert.equal(c[0].summary.refunds, 1);
  assert.equal(c[0].summary.firstDay, "2026-11-20");
  assert.equal(c[0].summary.anons, 1);
});

test("resolveDataDir: program klasörü, Data klasörü ve dışa aktarma klasörü kabul edilir", () => {
  const root = tmp(), d = v3Folder(root, "Eski");
  assert.equal(DEPO.resolveDataDir(path.join(root, "Eski")), d);
  assert.equal(DEPO.resolveDataDir(d), d);
  assert.equal(DEPO.resolveDataDir(root), null);
});

test("replaceData: tam değiştirir; kilit ve önbellek kopyalanmaz, hedefteki önbellek korunur", () => {
  const root = tmp(), src = v3Folder(root, "Eski"), dst = path.join(root, "Yeni", "Data");
  w(path.join(dst, "notes.json"), { eski: 1 }); w(path.join(dst, "_sistem", "benim"), "1");
  DEPO.replaceData(src, dst);
  assert.ok(fs.existsSync(path.join(dst, "settings.json")));
  assert.ok(fs.existsSync(path.join(dst, "anons", "salon_h1.mp3")));
  assert.ok(!fs.existsSync(path.join(dst, "notes.json")), "kaynakta olmayan eski kayıt dosyası kaldırılır");
  assert.ok(!fs.existsSync(path.join(dst, "kilit.json")));
  assert.ok(!fs.existsSync(path.join(dst, "_sistem", "Cache")));
  assert.ok(fs.existsSync(path.join(dst, "_sistem", "benim")));
});

test("exportTo: 'Sinema Bilet Veri <tarih>' klasörü ve geri alınabilirlik", () => {
  const root = tmp(), src = v3Folder(root, "Eski"), out = DEPO.exportTo(src, root, "2026-11-30_1200", "deneme");
  assert.equal(path.basename(out), "Sinema Bilet Veri 2026-11-30_1200");
  assert.ok(fs.existsSync(path.join(out, "BILGI.txt")));
  assert.equal(DEPO.resolveDataDir(out), path.join(out, "Data"));
  assert.equal(DEPO.inspectDir(path.join(out, "Data")).sales, 3);
});

test("özet: sürüm tanıma (v2 legacy, v3, v4) ve bozuk dosya", () => {
  assert.equal(DEPO.summarize({ settings: { legacy: {} } }).version, "v2");
  assert.equal(DEPO.summarize({ settings: { v: 4 } }).version, "v4");
  const root = tmp(), d = v3Folder(root, "X"); fs.writeFileSync(path.join(d, "invites.json"), "{bozuk");
  assert.deepEqual(DEPO.inspectDir(d).broken, ["invites.json"]);
});

test("güncelleme paketi: doğrulama, kurulum, yedek ve geri dönüş", () => {
  const root = tmp(), app = path.join(root, "resources", "app"), surum = path.join(root, "Yedek", "Surum");
  w(path.join(app, "main.js"), "eski"); w(path.join(app, "package.json"), { version: "4.0.0" }); w(path.join(app, "js", "kaldirilan.js"), "x");
  const pk = path.join(root, "paket");
  w(path.join(pk, "guncelleme.json"), { app: "sinema-bilet", version: "4.1.0", electron: "33.0.0", notes: ["yeni"] });
  w(path.join(pk, "app", "main.js"), "yeni"); w(path.join(pk, "app", "package.json"), { version: "4.1.0" });
  assert.equal(GNC.readPack(pk, { version: "4.0.0", electron: "34.1.0" }).ok, false, "farklı Electron ana sürümü reddedilir");
  assert.equal(GNC.readPack(path.join(root, "resources"), { version: "4.0.0", electron: "33.0.0" }).ok, false, "paket olmayan klasör reddedilir");
  assert.equal(GNC.readPack(root, { version: "4.0.0", electron: "33.0.0" }).ok, true, "zip tek klasör içinde paketlenmişse de bulunur");
  const p = GNC.readPack(pk, { version: "4.0.0", electron: "33.2.0" });
  assert.equal(p.ok, true); assert.equal(p.newer, 1);
  GNC.installApp(p.appDir, app, surum, "4.0.0");
  assert.equal(fs.readFileSync(path.join(app, "main.js"), "utf8"), "yeni");
  assert.ok(!fs.existsSync(path.join(app, "js", "kaldirilan.js")), "eski dosyalar temizlenir");
  const v = GNC.listVersions(surum); assert.equal(v.length, 1); assert.equal(v[0].version, "4.0.0");
  // geri dönüş: eski sürüm kurulur, yeni olan da yedeklenir
  const back = path.join(root, "geri"); GNC.copyTree(v[0].dir, back); GNC.installApp(back, app, surum, "4.1.0");
  assert.equal(fs.readFileSync(path.join(app, "main.js"), "utf8"), "eski");
  assert.deepEqual(GNC.listVersions(surum).map(x => x.version), ["4.1.0", "4.0.0"]);
});

test("sinemaya özel kurulum: genel güncelleme paketi özel logo ve şablonu ezmez", () => {
  const root = tmp(), app = path.join(root, "app"), surum = path.join(root, "Surum"), pk = path.join(root, "pk");
  w(path.join(app, "main.js"), "eski"); w(path.join(app, "package.json"), { version: "4.1.0" }); w(path.join(app, "logo.png"), "MAX-LOGO"); w(path.join(app, "defaults.js"), "MAX-SABLON");
  w(path.join(app, "ozel.json"), { files: ["defaults.js", "logo.png"] });
  w(path.join(pk, "main.js"), "yeni"); w(path.join(pk, "package.json"), { version: "4.2.0" }); w(path.join(pk, "logo.png"), "GENEL-LOGO"); w(path.join(pk, "defaults.js"), "GENEL-SABLON");
  GNC.installApp(pk, app, surum, "4.1.0");
  assert.equal(fs.readFileSync(path.join(app, "main.js"), "utf8"), "yeni");
  assert.equal(fs.readFileSync(path.join(app, "logo.png"), "utf8"), "MAX-LOGO");
  assert.equal(fs.readFileSync(path.join(app, "defaults.js"), "utf8"), "MAX-SABLON");
  assert.ok(fs.existsSync(path.join(app, "ozel.json")), "işaret bir sonraki güncelleme için korunur");
});

test("sürüm karşılaştırma", () => {
  assert.equal(GNC.cmpVer("4.1.0", "4.0.9"), 1);
  assert.equal(GNC.cmpVer("v4.0.0", "4.0.0"), 0);
  assert.equal(GNC.cmpVer("3.9", "4.0.0"), -1);
});
