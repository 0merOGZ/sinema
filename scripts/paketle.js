// Windows x64 dağıtım klasörünü (ve istenirse zip'ini) üretir.
// Kullanım:  npm run build              → dist/Sinema Bilet/
//            npm run build:zip          → ayrıca release/Sinema_Bilet_v<sürüm>_Windows.zip
//            npm run build:genel        → ozel/ klasörü olsa bile genel (nötr) şablonla paketle + zip
//
// ozel/ klasörü (git'e eklenmez): sinemaya özel dosyalar paketin içine, src'dekilerin yerine konur.
//   ozel/defaults.js  → salon planları, fiyatlar, marka (ilk kurulum şablonu)
//   ozel/logo.png     → varsayılan logo
const path = require("path");
const fs = require("fs");
const { execFileSync } = require("child_process");
const { packager } = require("@electron/packager");

const ROOT = path.join(__dirname, "..");
const SRC = path.join(ROOT, "src");
const DIST = path.join(ROOT, "dist");
const OZEL = path.join(ROOT, "ozel");
const APP_NAME = "Sinema Bilet";
const appPkg = require(path.join(SRC, "package.json"));
const electronVersion = require(path.join(ROOT, "node_modules", "electron", "package.json")).version;
const GENEL = process.argv.includes("--genel");

(async () => {
  const [outDir] = await packager({
    dir: SRC,
    name: APP_NAME,
    executableName: APP_NAME,
    platform: "win32",
    arch: "x64",
    electronVersion,
    appVersion: appPkg.version,
    out: DIST,
    overwrite: true,
    asar: false, // resources/app açık kalır (sahada hızlı müdahale için)
    prune: true,
    win32metadata: { CompanyName: "Ömer Yasir Oğuz", ProductName: APP_NAME, FileDescription: APP_NAME },
  });

  // Packager klasörü "<ad>-win32-x64" diye adlandırır; dağıtımdaki adla eşleştir.
  const target = path.join(DIST, APP_NAME);
  fs.rmSync(target, { recursive: true, force: true });
  fs.renameSync(outDir, target);

  // Yalnızca Türkçe ve İngilizce dil paketleri kalsın (~40 MB tasarruf)
  const loc = path.join(target, "locales");
  for (const f of fs.readdirSync(loc)) if (!["tr.pak", "en-US.pak"].includes(f)) fs.rmSync(path.join(loc, f));

  // Sinemaya özel şablon
  const appDir = path.join(target, "resources", "app");
  if (!GENEL && fs.existsSync(OZEL)) {
    for (const f of ["defaults.js", "logo.png"]) {
      if (fs.existsSync(path.join(OZEL, f))) { fs.copyFileSync(path.join(OZEL, f), path.join(appDir, f)); console.log("Özel dosya eklendi:", f); }
    }
  } else console.log("Genel şablonla paketlendi.");

  // Taşınabilir yapı: exe'nin yanında boş Data\ ve Yedek\ klasörleri + PDF kılavuz + lisans
  fs.mkdirSync(path.join(target, "Data"), { recursive: true });
  fs.mkdirSync(path.join(target, "Yedek"), { recursive: true });
  const guide = path.join(ROOT, "docs", "KULLANIM_KILAVUZU.pdf");
  if (fs.existsSync(guide)) fs.copyFileSync(guide, path.join(target, "KULLANIM_KILAVUZU.pdf"));
  else console.warn("UYARI: docs/KULLANIM_KILAVUZU.pdf yok (npm run kilavuz ile üretin).");
  fs.renameSync(path.join(target, "LICENSE"), path.join(target, "LICENSE.electron.txt"));
  fs.copyFileSync(path.join(ROOT, "LICENSE.md"), path.join(target, "LICENSE.md"));
  console.log("Hazır:", target);

  if (process.argv.includes("--zip")) {
    const zip = path.join(ROOT, "release", `Sinema_Bilet_v${appPkg.version}_Windows${GENEL || !fs.existsSync(OZEL) ? "" : "_ozel"}.zip`);
    fs.mkdirSync(path.dirname(zip), { recursive: true });
    fs.rmSync(zip, { force: true });
    // Windows 10+ ile gelen bsdtar standart (/ ayraçlı) zip yazar; PowerShell 5 Compress-Archive \ kullanır
    const tar = process.platform === "win32" ? path.join(process.env.SystemRoot || "C:\\Windows", "System32", "tar.exe") : "bsdtar";
    execFileSync(tar, ["-a", "-c", "-f", zip, "-C", DIST, APP_NAME], { stdio: "inherit" });
    console.log("Zip:", zip);
  }
})().catch(e => { console.error(e); process.exit(1); });
