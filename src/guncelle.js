// İnternetsiz (USB) güncelleme ve sürüme geri dönme.
// Güncelleme paketi = zip: guncelleme.json + app\ (resources\app içeriği). Electron çalışma zamanı değişmez;
// bu yüzden paket küçüktür (~1 MB) ve yalnızca aynı Electron ana sürümüyle uyumludur.
// Her güncellemeden önce mevcut uygulama Yedek\Surum\<sürüm>\ altına kopyalanır; oradan geri dönülür.
const fs = require("fs"), path = require("path"), { execFileSync } = require("child_process");

const MANIFEST = "guncelleme.json";
const sha256File = f => require("crypto").createHash("sha256").update(fs.readFileSync(f)).digest("hex");
/** klasördeki tüm dosyaların özeti: { "js/core.js": "<sha256>" } (paketleme sırasında guncelleme.json'a yazılır) */
function hashTree(dir, base = dir, out = {}) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) { const p = path.join(dir, e.name);
    if (e.isDirectory()) hashTree(p, base, out); else out[path.relative(base, p).split(path.sep).join("/")] = sha256File(p); }
  return out;
}
const verNum = v => String(v || "").replace(/^v/i, "").split(".").map(n => parseInt(n, 10) || 0);
function cmpVer(a, b) { const x = verNum(a), y = verNum(b); for (let i = 0; i < 3; i++) { const d = (x[i] || 0) - (y[i] || 0); if (d) return Math.sign(d); } return 0; }
const major = v => verNum(v)[0];

/** zip'i klasöre açar (Windows 10+ tar.exe / bsdtar) */
function extractZip(zip, dest) {
  fs.mkdirSync(dest, { recursive: true });
  const tar = process.platform === "win32" ? path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "bsdtar";
  execFileSync(tar, ["-x", "-f", zip, "-C", dest], { windowsHide: true, timeout: 120000 });
}

/** açılmış paketi doğrular. ctx: { version, electron } (çalışan uygulama) */
function readPack(dir, ctx) {
  let root = dir;
  if (!fs.existsSync(path.join(root, MANIFEST))) {          // zip tek klasör içinde paketlenmişse
    const sub = fs.readdirSync(dir, { withFileTypes: true }).filter(e => e.isDirectory()).map(e => path.join(dir, e.name)).find(d => fs.existsSync(path.join(d, MANIFEST)));
    if (!sub) return { ok: false, err: "Bu dosya bir Sinema Bilet güncelleme paketi değil (guncelleme.json yok)." }; root = sub;
  }
  let m; try { m = JSON.parse(fs.readFileSync(path.join(root, MANIFEST), "utf8")); } catch (e) { return { ok: false, err: "guncelleme.json okunamadı." }; }
  if (m.app !== "sinema-bilet") return { ok: false, err: "Paket bu uygulamaya ait değil." };
  const appDir = path.join(root, "app");
  if (!fs.existsSync(path.join(appDir, "main.js")) || !fs.existsSync(path.join(appDir, "package.json"))) return { ok: false, err: "Paket eksik: app klasörü bulunamadı." };
  if (ctx && m.electron && major(m.electron) !== major(ctx.electron))
    return { ok: false, err: `Bu paket farklı bir çalışma zamanı (Electron ${m.electron}) gerektiriyor. Tam sürüm ZIP'ini kullanın.` };
  // bütünlük: guncelleme.json'daki her dosyanın SHA-256 özeti açılan dosyayla karşılaştırılır (yarım / bozuk paket kurulmaz)
  if (m.files) {
    const bad = Object.entries(m.files).filter(([rel, h]) => { const f = path.join(appDir, ...rel.split("/")); return !fs.existsSync(f) || sha256File(f) !== h; }).map(([rel]) => rel);
    if (bad.length) return { ok: false, err: `Paket bozuk: ${bad.length} dosya eksik ya da hatalı (${bad.slice(0, 3).join(", ")}${bad.length > 3 ? "…" : ""}). Paketi yeniden indirin.` };
  }
  return { ok: true, version: m.version, electron: m.electron, notes: m.notes || [], date: m.date || "", appDir, newer: ctx ? cmpVer(m.version, ctx.version) : 0 };
}

function copyTree(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyTree(s, d); else fs.copyFileSync(s, d);
  }
}
function emptyDir(d) { for (const f of fs.readdirSync(d)) fs.rmSync(path.join(d, f), { recursive: true, force: true }); }

/** mevcut uygulamayı yedekler ve yenisiyle değiştirir; hata olursa yedekten geri koyar.
 *  Sinemaya özel kurulumda (ozel.json) özel şablon / logo korunur: genel bir güncelleme paketi onları ezmez. */
function installApp(newAppDir, appDir, surumDir, currentVersion) {
  const keep = path.join(surumDir, String(currentVersion));
  if (!fs.existsSync(path.join(keep, "main.js"))) { fs.rmSync(keep, { recursive: true, force: true }); copyTree(appDir, keep); }
  let ozel = null; try { ozel = JSON.parse(fs.readFileSync(path.join(appDir, "ozel.json"), "utf8")); } catch (e) {}
  try {
    emptyDir(appDir); copyTree(newAppDir, appDir);
    if (ozel && !fs.existsSync(path.join(newAppDir, "ozel.json"))) {
      for (const f of ozel.files || []) if (fs.existsSync(path.join(keep, f))) fs.copyFileSync(path.join(keep, f), path.join(appDir, f));
      fs.writeFileSync(path.join(appDir, "ozel.json"), JSON.stringify(ozel));
    }
  } catch (e) { try { emptyDir(appDir); copyTree(keep, appDir); } catch (e2) {} throw e; }
  return keep;
}
/** Yedek\Surum altındaki eski sürümler */
function listVersions(surumDir) {
  let ents = []; try { ents = fs.readdirSync(surumDir, { withFileTypes: true }); } catch (e) { return []; }
  return ents.filter(e => e.isDirectory() && fs.existsSync(path.join(surumDir, e.name, "main.js")))
    .map(e => { const d = path.join(surumDir, e.name); let v = e.name; try { v = JSON.parse(fs.readFileSync(path.join(d, "package.json"), "utf8")).version || v; } catch (x) {}
      return { version: v, dir: d, at: fs.statSync(d).mtime.toISOString() }; })
    .sort((a, b) => cmpVer(b.version, a.version));
}

module.exports = { MANIFEST, cmpVer, extractZip, readPack, installApp, listVersions, copyTree, hashTree, sha256File };
