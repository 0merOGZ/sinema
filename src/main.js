// Sinema Bilet — taşınabilir (USB) sinema bilet & davetiye sistemi (ana süreç)
const { app, BrowserWindow, ipcMain, dialog, Menu, shell, net } = require("electron");
const path = require("path"), fs = require("fs"), os = require("os"), { execFile } = require("child_process");
const XLSX = require("./xlsx.js");
const DEPO = require("./depo.js"), GNC = require("./guncelle.js");

const APP_TITLE = "Sinema Bilet";
const APP_VERSION = require("./package.json").version;   // geliştirme modunda da doğru sürüm
const REPO = "0merOGZ/sinema";                 // güncelleme kontrolü (yalnızca kullanıcı isteyince)

/* ---------------- taşınabilir klasörler ---------------- */
function canWrite(dir) { try { fs.mkdirSync(dir, { recursive: true }); const t = path.join(dir, ".yazma-testi"); fs.writeFileSync(t, "1"); fs.unlinkSync(t); return true; } catch (e) { return false; } }
const EXE_DIR = path.dirname(process.execPath);
// Geliştirme (npm start): veriler node_modules içine değil proje kökündeki dev-data/ klasörüne yazılır
const DEV_BASE = app.isPackaged ? null : path.join(__dirname, "..", "dev-data");
let BASE = process.env.MSB_BASE || DEV_BASE || EXE_DIR, PORTABLE = true;
if (!canWrite(path.join(BASE, "Data"))) { BASE = path.join(app.getPath("appData"), "Sinema Bilet (tasinabilir degil)"); PORTABLE = false; }
const DATA = path.join(BASE, "Data"), BACK = path.join(BASE, "Yedek"), ANONS = path.join(DATA, "anons");
app.setPath("userData", path.join(DATA, "_sistem"));           // Chromium önbelleği de USB'de kalsın
app.setPath("crashDumps", path.join(DATA, "_sistem", "crash"));
app.commandLine.appendSwitch("lang", "tr");
app.commandLine.appendSwitch("autoplay-policy", "no-user-gesture-required");
app.commandLine.appendSwitch("disable-background-timer-throttling");
app.commandLine.appendSwitch("disable-renderer-backgrounding");
if (!app.requestSingleInstanceLock()) app.quit();

const PARTS = { settings: "settings.json", sales: "sales.json", invites: "invites.json", notes: "notes.json", tasks: "tasks.json", log: "log.json" };
const EMPTY = { settings: null, sales: { sales: [], occupied: {} }, invites: { seq: 0, tickets: [] }, notes: {}, tasks: null, log: [] };
let STORE = {}, META = { migrated: false, recovered: [], empty: false }, win = null, quitting = false;
const pad = n => String(n).padStart(2, "0");
const ymd = (d = new Date()) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
function isoWeek(d = new Date()) { const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); const dn = t.getUTCDay() || 7; t.setUTCDate(t.getUTCDate() + 4 - dn);
  const y = t.getUTCFullYear(); return `${y}-H${pad(Math.ceil(((t - Date.UTC(y, 0, 1)) / 864e5 + 1) / 7))}`; }
const readJSON = p => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return undefined; } };

/* güvenli yazma: geçici dosya → eski sürüm .bak → yer değiştir */
function writeSafe(file, obj) {
  const tmp = file + ".tmp", body = JSON.stringify(obj);
  const fd = fs.openSync(tmp, "w"); fs.writeSync(fd, body); try { fs.fsyncSync(fd); } catch (e) {} fs.closeSync(fd);
  if (fs.existsSync(file)) { try { fs.copyFileSync(file, file + ".bak"); } catch (e) {} }
  fs.renameSync(tmp, file);
}
function latestBackup() {
  try { return fs.readdirSync(BACK).filter(f => /^(Gunluk|Haftalik)_Yedek_.*\.json$/.test(f)).map(f => ({ f, t: fs.statSync(path.join(BACK, f)).mtimeMs })).sort((a, b) => b.t - a.t).map(x => x.f); } catch (e) { return []; }
}
function loadAll() {
  fs.mkdirSync(DATA, { recursive: true }); fs.mkdirSync(BACK, { recursive: true }); fs.mkdirSync(ANONS, { recursive: true });
  const anyFile = Object.values(PARTS).some(f => fs.existsSync(path.join(DATA, f)));
  for (const [k, f] of Object.entries(PARTS)) {
    const p = path.join(DATA, f);
    if (!fs.existsSync(p)) { STORE[k] = JSON.parse(JSON.stringify(EMPTY[k])); continue; }
    let v = readJSON(p);
    if (v === undefined) {                       // bozuk dosya → .bak → yedek
      try { fs.copyFileSync(p, p + `.bozuk-${Date.now()}`); } catch (e) {}
      v = readJSON(p + ".bak"); let src = ".bak";
      if (v === undefined) { for (const b of latestBackup()) { const s = readJSON(path.join(BACK, b)); if (s && s[k] !== undefined) { v = s[k]; src = b; break; } } }
      META.recovered.push({ file: f, from: v === undefined ? null : src });
      if (v === undefined) v = JSON.parse(JSON.stringify(EMPTY[k]));
      STORE[k] = v; try { writeSafe(p, v); } catch (e) {}
      continue;
    }
    STORE[k] = v;
  }
  // kayıt yoksa kendiliğinden hiçbir şey aktarılmaz: arayüz "v3'ten devam / başka konum / v2 / sıfırdan" diye sorar
  META.empty = !anyFile;
}
/* v2 (bilgisayara kurulu eski sürüm, AppData) kayıtları */
function readV2() {
  const ad = app.getPath("appData");
  const v2 = readJSON(path.join(ad, "Max Sinema Bilet", "max-sinema-bilet.json"));
  const k = v2 ? null : readJSON(path.join(ad, "Koltuk Fisi", "koltuk-fisi.json"));
  const d = v2 ? null : readJSON(path.join(ad, "Davetiye Bilet", "davetiyeler.json"));
  return v2 || (k || d ? { settings: k && k.settings, occupied: k && k.occupied, sales: k && k.sales, inv: d ? { seq: d.seq || (d.tickets || []).length, tickets: d.tickets || [] } : null } : null);
}
function importV2() {
  const src = readV2(); if (!src) return false;
  STORE.settings = { legacy: src.settings || {} };          // arayüz eski ayarları yeni biçime çevirir
  STORE.sales = { sales: src.sales || [], occupied: src.occupied || {} };
  STORE.invites = src.inv || JSON.parse(JSON.stringify(EMPTY.invites));
  STORE.notes = src.notes || {}; STORE.tasks = null; STORE.log = [];
  for (const kk of Object.keys(PARTS)) writeSafe(path.join(DATA, PARTS[kk]), STORE[kk]);
  return true;
}
/* içe aktarma için kaynaklar: yandaki eski sürüm klasörleri + bu bilgisayardaki v2 */
function sources() {
  const list = DEPO.findCandidates(BASE).filter(c => path.resolve(c.dataDir) !== path.resolve(DATA));
  const v2 = readV2();
  if (v2) list.push({ kind: "v2", name: "Bu bilgisayardaki v2 kayıtları", dir: app.getPath("appData"),
    summary: DEPO.summarize({ settings: { legacy: v2.settings || {} }, sales: { sales: v2.sales || [] }, invites: v2.inv || { tickets: [] }, notes: v2.notes || {} }) });
  return list;
}
function stamp() { const n = new Date(); return `${ymd(n)}_${pad(n.getHours())}${pad(n.getMinutes())}`; }
/** içe aktar: önce mevcut kayıtların güvenlik kopyası, sonra tam değiştirme; ana süreçteki kayıtlar yeniden okunur */
function importData(kind, dir) {
  const hadData = DEPO.isDataDir(DATA);
  if (hadData) { backup(); DEPO.safetyCopy(DATA, BACK, `Ice_aktarma_oncesi_${stamp()}`); }
  if (kind === "v2") { if (!importV2()) return { ok: false, err: "v2 kayıtları bulunamadı" }; META.migrated = true; }
  else {
    const src = DEPO.resolveDataDir(dir); if (!src) return { ok: false, err: "Seçilen klasörde kayıt bulunamadı" };
    if (path.resolve(src) === path.resolve(DATA)) return { ok: false, err: "Bu zaten programın kendi kayıt klasörü" };
    DEPO.replaceData(src, DATA);
    const yed = path.join(path.dirname(src), "Yedek");          // program klasöründen geliyorsa yedekleri de al (mevcutlar korunur)
    if (path.basename(src) === "Data" && fs.existsSync(yed) && path.resolve(yed) !== path.resolve(BACK)) DEPO.copyDir(yed, BACK, false);
  }
  STORE = {}; META.recovered = []; loadAll(); META.imported = { kind, from: dir };
  return { ok: true };
}

/* ---------------- yedek (USB'yi yormamak için en fazla 10 dakikada bir) ---------------- */
const BACKUP_GAP = 10 * 60e3;
let backupTimer = null, lastBackup = 0;
function save(part) {
  writeSafe(path.join(DATA, PARTS[part]), STORE[part]);
  if (backupTimer) return;                                      // zaten planlı
  const wait = Math.max(4000, BACKUP_GAP - (Date.now() - lastBackup));
  backupTimer = setTimeout(backup, wait);
}
function snapshot() { return { surum: 4, alinma: new Date().toISOString(), ...STORE }; }
function backup() {
  clearTimeout(backupTimer); backupTimer = null; lastBackup = Date.now();
  try {
    const body = JSON.stringify(snapshot());
    const files = [`Gunluk_Yedek_${ymd()}.json`, `Haftalik_Yedek_${isoWeek()}.json`];
    fs.mkdirSync(BACK, { recursive: true });
    for (const f of files) fs.writeFileSync(path.join(BACK, f), body);
    const all = fs.readdirSync(BACK);
    const prune = (pre, n) => all.filter(f => f.startsWith(pre)).sort().reverse().slice(n).forEach(f => { try { fs.unlinkSync(path.join(BACK, f)); } catch (e) {} });
    prune("Gunluk_Yedek_", 14); prune("Haftalik_Yedek_", 12);
    for (const pre of ["Ice_aktarma_oncesi_", "Guncelleme_oncesi_", "Geri_donus_oncesi_"])         // güvenlik kopyalarından son 5'i kalır
      all.filter(f => f.startsWith(pre)).sort().reverse().slice(5).forEach(f => { try { fs.rmSync(path.join(BACK, f), { recursive: true, force: true }); } catch (e) {} });
    const b2 = STORE.settings && STORE.settings.backup2;
    if (b2 && fs.existsSync(b2)) {
      const old = path.join(b2, "Max Sinema Bilet Yedek");     // v3'ten kalan klasör varsa onu kullanmaya devam et
      const d2 = fs.existsSync(old) ? old : path.join(b2, "Sinema Bilet Yedek");
      fs.mkdirSync(d2, { recursive: true }); for (const f of files) fs.writeFileSync(path.join(d2, f), body);
    }
    return true;
  } catch (e) { return false; }
}
/* ---------------- tek gişe kilidi ---------------- */
const LOCK = () => path.join(DATA, "kilit.json");
function lockCheck() {
  const l = readJSON(LOCK());
  if (l && l.host !== os.hostname() && Date.now() - l.at < 3 * 60e3) {
    const r = dialog.showMessageBoxSync({ type: "warning", buttons: ["Yine de aç", "Kapat"], defaultId: 1, cancelId: 1, title: APP_TITLE,
      message: `Bu kayıtlar şu anda "${l.host}" bilgisayarında açık görünüyor.`, detail: "Aynı belleği iki bilgisayarda aynı anda kullanmak kayıt kaybına yol açar. Diğer bilgisayarda program kapalıysa \"Yine de aç\" deyin." });
    if (r === 1) return false;
  }
  lockBeat(); setInterval(lockBeat, 60e3); return true;
}
function lockBeat() { try { fs.writeFileSync(LOCK(), JSON.stringify({ host: os.hostname(), at: Date.now() })); } catch (e) {} }
function lockRelease() { try { const l = readJSON(LOCK()); if (l && l.host === os.hostname()) fs.unlinkSync(LOCK()); } catch (e) {} }

/* ---------------- yazdırma ---------------- */
const SAFE_WEB = { sandbox: true, contextIsolation: true, javascript: true };
/* fiş penceresi: logo ve yazı tipleri yüklenmeden yükseklik ölçülmez; hata olsa da gizli pencere mutlaka kapanır */
async function htmlPrint(html, o = {}) {
  const pw = new BrowserWindow({ show: false, width: 1200, height: 1400, webPreferences: SAFE_WEB });
  try {
    await pw.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html));
    const hPx = await pw.webContents.executeJavaScript(`(async () => {
      const imgs = [...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }));
      await Promise.race([Promise.all([document.fonts.ready, ...imgs]), new Promise(r => setTimeout(r, 3000))]);
      await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
      const el = document.body.firstElementChild; return el ? el.getBoundingClientRect().height : document.body.scrollHeight; })()`);
    let pageSize = "A4";
    if (!o.a4) pageSize = { width: Math.round((o.widthMm || 70) * 1000), height: Math.ceil(hPx / 96 * 25400) + 4000 };
    if (o.pdf) {
      const b = await pw.webContents.printToPDF({ pageSize: o.a4 ? "A4" : { width: pageSize.width / 25400, height: pageSize.height / 25400 }, landscape: !!o.landscape,
        margins: o.a4 ? { marginType: "default" } : { top: 0, bottom: 0, left: 0, right: 0 }, printBackground: true });
      fs.writeFileSync(o.pdf, b); return { ok: true };
    }
    return await new Promise(res => pw.webContents.print({ silent: !!o.silent, deviceName: o.deviceName || undefined, landscape: !!o.landscape, margins: { marginType: o.a4 ? "default" : "none" }, pageSize, printBackground: true },
      (ok, err) => res({ ok, err })));
  } catch (e) {
    return { ok: false, err: String(e && e.message || e).slice(0, 200) };
  } finally {
    if (!pw.isDestroyed()) pw.close();
  }
}
function excelPrint(buf, open) {
  const dir = path.join(os.tmpdir(), "sinema-bilet"); fs.mkdirSync(dir, { recursive: true });
  for (const x of fs.readdirSync(dir)) try { if (Date.now() - fs.statSync(path.join(dir, x)).mtimeMs > 864e5) fs.unlinkSync(path.join(dir, x)); } catch (e) {}
  const file = path.join(dir, `fis-${Date.now()}.xlsx`); fs.writeFileSync(file, buf);
  if (open) { if (process.platform === "win32") shell.openPath(file); return Promise.resolve({ ok: true, file }); }
  if (process.platform !== "win32") return Promise.resolve({ ok: true, file });
  const ps = `$ErrorActionPreference='Stop'; $p='${file.replace(/'/g, "''")}'; $xl=New-Object -ComObject Excel.Application; $xl.Visible=$false; $xl.DisplayAlerts=$false;
try { $wb=$xl.Workbooks.Open($p); $wb.Worksheets.Item(1).PrintOut(); $wb.Close($false) } finally { $xl.Quit(); [void][System.Runtime.InteropServices.Marshal]::ReleaseComObject($xl) }`;
  return new Promise(res => execFile("powershell.exe", ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-EncodedCommand", Buffer.from(ps, "utf16le").toString("base64")], { windowsHide: true, timeout: 60000 },
    (err, so, se) => { if (err) { shell.openPath(file); res({ ok: false, file, err: String(se || err.message).split("\n")[0].slice(0, 200) }); } else res({ ok: true, file }); }));
}
/* ---------------- hata günlüğü: Data\_hata\hata.log (512 KB'ı geçince hata.1.log'a döner) ---------------- */
const ERRDIR = path.join(DATA, "_hata"), ERRLOG = path.join(ERRDIR, "hata.log");
function logErr(src, msg) {
  try {
    fs.mkdirSync(ERRDIR, { recursive: true });
    if (fs.existsSync(ERRLOG) && fs.statSync(ERRLOG).size > 512 * 1024) fs.renameSync(ERRLOG, path.join(ERRDIR, "hata.1.log"));
    fs.appendFileSync(ERRLOG, `[${new Date().toISOString()}] [${src}] ${String(msg).replace(/\s+$/, "").slice(0, 4000)}\n`);
  } catch (e) {}
}
process.on("uncaughtException", e => logErr("ana süreç", (e && e.stack) || e));
process.on("unhandledRejection", e => logErr("ana süreç (söz)", (e && e.stack) || e));
app.on("render-process-gone", (_e, _wc, d) => logErr("arayüz çöktü", JSON.stringify(d)));
app.on("child-process-gone", (_e, d) => logErr("alt süreç", JSON.stringify(d)));
/* güncelleme / geri dönüş için açılan geçici klasörler: 10 dakikadan eskiler açılışta silinir */
function cleanTemp() {
  try { for (const f of fs.readdirSync(os.tmpdir())) if (/^sinema-bilet-(guncelleme|geri)-\d+(\.zip)?$/.test(f)) { const p = path.join(os.tmpdir(), f);
    if (Date.now() - fs.statSync(p).mtimeMs > 10 * 60e3) fs.rmSync(p, { recursive: true, force: true }); } } catch (e) {}
}
const sha256 = buf => require("crypto").createHash("sha256").update(buf).digest("hex");
const fileURL = p => { const u = p.replace(/\\/g, "/"); return "file://" + (u.startsWith("/") ? "" : "/") + u.split("/").map((s, i) => (i === 0 && /^[A-Za-z]:$/.test(s)) ? s : encodeURIComponent(s)).join("/"); };
const logoPath = () => path.join(DATA, "logo.png");
const logoURL = () => "data:image/png;base64," + fs.readFileSync(fs.existsSync(logoPath()) ? logoPath() : path.join(__dirname, "logo.png")).toString("base64");

/* ---------------- güncelleme kontrolü (GitHub Releases) ---------------- */
const verNum = v => String(v || "").replace(/^v/i, "").split(".").map(n => parseInt(n, 10) || 0);
const newer = (a, b) => { const x = verNum(a), y = verNum(b); for (let i = 0; i < 3; i++) { if ((x[i] || 0) !== (y[i] || 0)) return (x[i] || 0) > (y[i] || 0); } return false; };
async function checkUpdate() {
  const page = `https://github.com/${REPO}/releases`;
  try {
    const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { "User-Agent": "sinema-bilet", Accept: "application/vnd.github+json" } });
    if (r.status === 404) return { ok: true, none: true, page };
    if (!r.ok) return { ok: false, err: `GitHub yanıtı: ${r.status}`, page };
    const j = await r.json();
    return { ok: true, latest: j.tag_name, current: APP_VERSION, newer: newer(j.tag_name, APP_VERSION), url: j.html_url || page, page };
  } catch (e) { return { ok: false, err: "İnternete bağlanılamadı", page }; }
}

/* ---------------- kapanış: önce arayüzdeki bekleyen kayıtlar yazılır ---------------- */
let closing = false;
function finishClose() {
  if (quitting) return; quitting = true;
  const ok = backup(); lockRelease();
  if (!process.env.MSB_TEST && win && !win.isDestroyed()) dialog.showMessageBoxSync(win, { type: "info", buttons: ["Tamam"], title: APP_TITLE, message: ok ? "Tüm kayıtlar kaydedildi ve yedeklendi." : "Kayıtlar kaydedildi (yedek alınamadı).",
    detail: PORTABLE ? "Belleği çıkarmadan önce Windows'ta \"Donanımı güvenle kaldır\" ile çıkarın." : "" });
  if (win && !win.isDestroyed()) win.destroy();
}

/* ---------------- uygulama ---------------- */
app.on("second-instance", () => { if (win) { if (win.isMinimized()) win.restore(); win.focus(); } });
app.whenReady().then(() => {
  loadAll(); cleanTemp();
  if (!lockCheck()) { app.quit(); return; }

  ipcMain.handle("load", () => { const m = { ...META }; META.recovered = []; META.migrated = false; META.imported = null; return { ...STORE, meta: { ...m, sources: m.empty ? sources() : [], dataDir: DATA, backupDir: BACK, portable: PORTABLE, packaged: app.isPackaged, host: os.hostname(), logo: logoURL(), customLogo: fs.existsSync(logoPath()), platform: process.platform } }; });
  /* veri taşıma */
  ipcMain.handle("sources", () => sources());
  ipcMain.handle("currentSummary", () => DEPO.inspectDir(DATA));
  ipcMain.handle("pickDataDir", async () => { const r = await dialog.showOpenDialog(win, { title: "Kayıtların bulunduğu klasörü seçin (program klasörü, Data klasörü ya da dışa aktarılan klasör)", properties: ["openDirectory"] });
    if (r.canceled) return null; const d = DEPO.resolveDataDir(r.filePaths[0]); return d ? { kind: "dir", dir: r.filePaths[0], dataDir: d, name: path.basename(r.filePaths[0]), summary: DEPO.inspectDir(d) } : { err: "Bu klasörde Sinema Bilet kaydı bulunamadı. Program klasörünü, içindeki Data klasörünü ya da \"Sinema Bilet Veri …\" klasörünü seçin." }; });
  ipcMain.handle("importData", (_e, kind, dir) => { try { return importData(kind, dir); } catch (e) { return { ok: false, err: String(e.message || e).slice(0, 200) }; } });
  ipcMain.handle("exportData", async () => { const r = await dialog.showOpenDialog(win, { title: "Kayıtların kaydedileceği yeri seçin (ör. USB bellek, masaüstü)", properties: ["openDirectory", "createDirectory"] });
    if (r.canceled) return null; try { const out = DEPO.exportTo(DATA, r.filePaths[0], stamp(), `Bilgisayar: ${os.hostname()} · Sürüm: ${APP_VERSION}`); shell.showItemInFolder(path.join(out, "BILGI.txt")); return { ok: true, path: out }; }
    catch (e) { return { ok: false, err: String(e.message || e).slice(0, 200) }; } });
  ipcMain.handle("savePdf", async (_e, html, label, landscape) => {
    let desk = app.getPath("desktop"); try { fs.mkdirSync(desk, { recursive: true }); } catch (e) { desk = os.homedir(); }
    const file = path.join(desk, `${String(label || "Rapor").replace(/[\\/:*?"<>|]/g, "_")}_${stamp()}.pdf`);
    const r = await htmlPrint(html, { a4: true, landscape: !!landscape, pdf: file }); if (r.ok) shell.showItemInFolder(file); return { ...r, file }; });
  /* USB güncelleme */
  const SURUM = path.join(BACK, "Surum"), APPDIR = __dirname;
  const updCtx = () => ({ version: APP_VERSION, electron: process.versions.electron });
  const canUpdate = () => app.isPackaged && PORTABLE;
  ipcMain.handle("updPick", async () => {
    if (!canUpdate()) return { ok: false, err: app.isPackaged ? "Uygulama klasörüne yazılamıyor." : "Geliştirme modunda güncelleme yapılmaz." };
    const r = await dialog.showOpenDialog(win, { title: "Güncelleme paketini seçin (Sinema_Bilet_…_guncelleme.zip)", filters: [{ name: "Güncelleme paketi", extensions: ["zip"] }], properties: ["openFile"] });
    if (r.canceled) return null;
    const tmp = path.join(os.tmpdir(), `sinema-bilet-guncelleme-${Date.now()}`);
    try { GNC.extractZip(r.filePaths[0], tmp); } catch (e) { return { ok: false, err: "Zip açılamadı: " + String(e.message || e).slice(0, 150) }; }
    const p = GNC.readPack(tmp, updCtx()); return { ...p, current: APP_VERSION, file: path.basename(r.filePaths[0]) };
  });
  /* internetten: GitHub Releases'teki son sürümün ~1 MB'lık güncelleme paketini indirir ve doğrular (kurulum updApply ile) */
  ipcMain.handle("updOnline", async () => {
    if (!canUpdate()) return { ok: false, err: app.isPackaged ? "Uygulama klasörüne yazılamıyor." : "Geliştirme modunda güncelleme yapılmaz." };
    const page = `https://github.com/${REPO}/releases`;
    let j; try { const r = await net.fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { "User-Agent": "sinema-bilet", Accept: "application/vnd.github+json" } });
      if (r.status === 404) return { ok: true, none: true, page }; if (!r.ok) return { ok: false, net: true, err: `GitHub yanıtı: ${r.status}`, page }; j = await r.json(); }
    catch (e) { logErr("güncelleme", e && e.message); return { ok: false, net: true, err: "İnternete bağlanılamadı", page }; }
    if (!newer(j.tag_name, APP_VERSION)) return { ok: true, uptodate: true, latest: j.tag_name, current: APP_VERSION };
    const asset = (j.assets || []).find(a => /_guncelleme\.zip$/i.test(a.name) && !/_ozel/i.test(a.name));
    if (!asset) return { ok: false, full: true, latest: j.tag_name, url: j.html_url || page, err: `${j.tag_name} için güncelleme paketi yok; tam sürüm ZIP'i gerekiyor.` };
    if (asset.size > 50 * 1024 * 1024) return { ok: false, err: "Güncelleme paketi beklenenden büyük." };
    const tmp = path.join(os.tmpdir(), `sinema-bilet-guncelleme-${Date.now()}`), zip = tmp + ".zip";
    // bütünlük: yayındaki <paket>.sha256 ile indirilen dosyanın özeti karşılaştırılır; ayrıca paketteki her dosya guncelleme.json'daki özetle denetlenir
    const shaAsset = (j.assets || []).find(a => a.name === asset.name + ".sha256");
    try { const r = await net.fetch(asset.browser_download_url, { headers: { "User-Agent": "sinema-bilet" } }); if (!r.ok) throw new Error("indirme " + r.status);
      const buf = Buffer.from(await r.arrayBuffer());
      if (asset.size && buf.length !== asset.size) throw new Error(`eksik indi (${buf.length} / ${asset.size} bayt)`);
      if (shaAsset) { const s = await net.fetch(shaAsset.browser_download_url, { headers: { "User-Agent": "sinema-bilet" } }); const want = String(await s.text()).trim().split(/\s+/)[0].toLowerCase();
        if (want && want !== sha256(buf)) throw new Error("SHA-256 özeti tutmuyor (dosya bozuk ya da değiştirilmiş)"); }
      fs.writeFileSync(zip, buf); GNC.extractZip(zip, tmp); }
    catch (e) { logErr("güncelleme", e && e.message); return { ok: false, net: true, err: "İndirilemedi: " + String(e.message || e).slice(0, 150) }; }
    finally { try { fs.unlinkSync(zip); } catch (e) {} }
    const p = GNC.readPack(tmp, updCtx());
    if (!p.ok && /çalışma zamanı/.test(p.err)) return { ok: false, full: true, latest: j.tag_name, url: j.html_url || page, err: p.err };
    return { ...p, current: APP_VERSION, file: asset.name, online: true, notes: p.notes && p.notes.length ? p.notes : String(j.body || "").split(/\r?\n/).map(s => s.replace(/^[-*#\s]+/, "").trim()).filter(Boolean).slice(0, 12) };
  });
  const relaunch = () => { backup(); lockRelease(); quitting = true; app.relaunch(); app.exit(0); };
  ipcMain.handle("updApply", (_e, appDir) => {
    if (!canUpdate()) return { ok: false, err: "Güncelleme yapılamaz" };
    try { backup(); DEPO.safetyCopy(DATA, BACK, `Guncelleme_oncesi_${stamp()}`);   // yeni sürüm kayıtları uyarlamadan önce tam kopya
      GNC.installApp(appDir, APPDIR, SURUM, APP_VERSION); setTimeout(relaunch, 300); return { ok: true }; } catch (e) { logErr("güncelleme", e && e.stack); return { ok: false, err: String(e.message || e).slice(0, 200) }; }
  });
  ipcMain.handle("updList", () => GNC.listVersions(SURUM).filter(v => v.version !== APP_VERSION));
  ipcMain.handle("updRollback", (_e, dir) => {
    if (!canUpdate()) return { ok: false, err: "Geri dönülemez" };
    const v = GNC.listVersions(SURUM).find(x => path.resolve(x.dir) === path.resolve(dir)); if (!v) return { ok: false, err: "Sürüm bulunamadı" };
    try { backup(); DEPO.safetyCopy(DATA, BACK, `Geri_donus_oncesi_${stamp()}`);   // eski sürüm yeni kayıtları açar; yine de tam kopya alınır
      const tmp = path.join(os.tmpdir(), `sinema-bilet-geri-${Date.now()}`); GNC.copyTree(v.dir, tmp);    // kendi klasörü yedeklenirken üzerine yazılmasın
      GNC.installApp(tmp, APPDIR, SURUM, APP_VERSION); setTimeout(relaunch, 300); return { ok: true, version: v.version }; } catch (e) { return { ok: false, err: String(e.message || e).slice(0, 200) }; }
  });
  ipcMain.handle("save", (_e, part, obj) => { if (!PARTS[part]) return false; STORE[part] = obj; save(part); return true; });
  ipcMain.handle("flushed", () => { finishClose(); return true; });
  ipcMain.handle("backupNow", () => backup());
  ipcMain.handle("listBackups", () => latestBackup().map(f => ({ f, size: fs.statSync(path.join(BACK, f)).size, at: fs.statSync(path.join(BACK, f)).mtime.toISOString() })));
  ipcMain.handle("restoreBackup", (_e, f) => { const s = readJSON(path.join(BACK, path.basename(f))); if (!s) return { ok: false };
    backup(); for (const k of Object.keys(PARTS)) if (s[k] !== undefined) { STORE[k] = s[k]; writeSafe(path.join(DATA, PARTS[k]), STORE[k]); } return { ok: true }; });
  ipcMain.handle("chooseBackup2", async () => { const r = await dialog.showOpenDialog(win, { title: "İkinci yedek konumu seçin", properties: ["openDirectory", "createDirectory"] }); return r.canceled ? null : r.filePaths[0]; });
  ipcMain.handle("openFolder", (_e, w) => shell.openPath(w === "backup" ? BACK : DATA));
  ipcMain.handle("exportXlsx", (_e, sheets, label) => {
    let desk = app.getPath("desktop"); try { fs.mkdirSync(desk, { recursive: true }); } catch (e) { desk = os.homedir(); } const now = new Date();
    const file = path.join(desk, `${(label || "Kayit").replace(/[\\/:*?"<>|]/g, "_")}_${ymd(now)}_${pad(now.getHours())}${pad(now.getMinutes())}.xlsx`);
    fs.writeFileSync(file, XLSX.buildTables(sheets)); shell.showItemInFolder(file); return { ok: true, file };
  });
  ipcMain.handle("printHtml", (_e, html, o) => htmlPrint(html, o));
  ipcMain.handle("printExcel", (_e, kind, f, open) => excelPrint(kind === "inv" ? XLSX.buildInvite(f) : XLSX.build(f), open));
  ipcMain.handle("printers", async () => { try { return (await win.webContents.getPrintersAsync()).map(p => ({ name: p.name, display: p.displayName || p.name, def: !!p.isDefault })); } catch (e) { return []; } });
  ipcMain.handle("chooseLogo", async () => { const r = await dialog.showOpenDialog(win, { title: "Logo seçin (PNG)", filters: [{ name: "PNG", extensions: ["png"] }], properties: ["openFile"] });
    if (r.canceled) return null; fs.copyFileSync(r.filePaths[0], logoPath()); return logoURL(); });
  ipcMain.handle("removeLogo", () => { try { fs.unlinkSync(logoPath()); } catch (e) {} return logoURL(); });
  ipcMain.handle("anonsChoose", async (_e, key) => { const r = await dialog.showOpenDialog(win, { title: "Anons ses dosyası seçin", filters: [{ name: "Ses", extensions: ["mp3", "wav", "m4a", "ogg"] }], properties: ["openFile"] });
    if (r.canceled) return null; const ext = path.extname(r.filePaths[0]).toLowerCase(); for (const f of fs.readdirSync(ANONS)) if (f.startsWith(key + ".")) fs.unlinkSync(path.join(ANONS, f));
    const dst = path.join(ANONS, key + ext); fs.copyFileSync(r.filePaths[0], dst); return { name: path.basename(r.filePaths[0]), url: fileURL(dst) + "?" + Date.now() }; });
  ipcMain.handle("anonsUrl", (_e, key) => { const f = fs.existsSync(ANONS) && fs.readdirSync(ANONS).find(x => x.startsWith(key + ".")); return f ? fileURL(path.join(ANONS, f)) : null; });
  ipcMain.handle("openExternal", (_e, u) => { if (/^https:\/\/[^\s]+$/i.test(String(u))) { shell.openExternal(u); return true; } return false; });
  ipcMain.handle("appInfo", () => ({ version: APP_VERSION, electron: process.versions.electron, chrome: process.versions.chrome, arch: process.arch, os: os.release() }));
  ipcMain.handle("checkUpdate", () => checkUpdate());
  /* hata günlüğü */
  ipcMain.handle("logError", (_e, src, msg) => { logErr(src || "arayüz", msg); return true; });
  ipcMain.handle("errInfo", () => { try { const t = fs.existsSync(ERRLOG) ? fs.readFileSync(ERRLOG, "utf8") : ""; const lines = t.split("\n").filter(Boolean);
    return { count: lines.length, last: lines.slice(-8), size: t.length }; } catch (e) { return { count: 0, last: [], size: 0 }; } });
  ipcMain.handle("errExport", () => { let desk = app.getPath("desktop"); try { fs.mkdirSync(desk, { recursive: true }); } catch (e) { desk = os.homedir(); }
    const file = path.join(desk, `Sinema_Bilet_hata_gunlugu_${stamp()}.txt`), parts = [path.join(ERRDIR, "hata.1.log"), ERRLOG].filter(f => fs.existsSync(f)).map(f => fs.readFileSync(f, "utf8"));
    fs.writeFileSync(file, [`Sinema Bilet ${APP_VERSION} · Electron ${process.versions.electron} · ${process.arch} · Windows ${os.release()} · ${os.hostname()}`, `Kayıtlar: ${DATA}`, "", ...parts].join("\r\n"));
    shell.showItemInFolder(file); return { ok: true, file }; });
  ipcMain.handle("errClear", () => { try { fs.rmSync(ERRDIR, { recursive: true, force: true }); } catch (e) {} return true; });
  /* arşiv: geçmiş yılların satışları Data\Arsiv\satis-YYYY.json'a taşınır (her satışta yazılan dosya küçük kalır) */
  const ARSIV = path.join(DATA, "Arsiv");
  ipcMain.handle("archiveWrite", (_e, year, sales) => { try { fs.mkdirSync(ARSIV, { recursive: true }); const f = path.join(ARSIV, `satis-${+year}.json`), cur = readJSON(f) || { year: +year, sales: [] };
    const ids = new Set(cur.sales.map(s => s.id)); for (const s of sales) if (!ids.has(s.id)) cur.sales.push(s); cur.updated = new Date().toISOString(); writeSafe(f, cur); return { ok: true, n: cur.sales.length }; }
    catch (e) { logErr("arşiv", e && e.stack); return { ok: false, err: String(e.message || e) }; } });
  ipcMain.handle("archiveList", () => { try { return fs.readdirSync(ARSIV).filter(f => /^satis-\d{4}\.json$/.test(f)).map(f => { const j = readJSON(path.join(ARSIV, f)) || { sales: [] }; return { year: +f.slice(6, 10), n: j.sales.length, size: fs.statSync(path.join(ARSIV, f)).size }; }).sort((a, b) => b.year - a.year); } catch (e) { return []; } });
  ipcMain.handle("archiveRead", (_e, year) => readJSON(path.join(ARSIV, `satis-${+year}.json`)) || { sales: [] });
  ipcMain.handle("setTitle", (_e, t) => { if (win) win.setTitle(t); return true; });

  Menu.setApplicationMenu(null);
  win = new BrowserWindow({ width: 1366, height: 860, minWidth: 1100, minHeight: 680, show: false, title: APP_TITLE, backgroundColor: "#f4f4f2",
    webPreferences: { preload: path.join(__dirname, "preload.js"), contextIsolation: true, sandbox: true, backgroundThrottling: false } });
  win.webContents.setWindowOpenHandler(({ url }) => { if (/^https:/i.test(url)) shell.openExternal(url); return { action: "deny" }; });
  win.webContents.on("will-navigate", (e, url) => { if (!url.startsWith("file:")) { e.preventDefault(); if (/^https:/i.test(url)) shell.openExternal(url); } });
  win.once("ready-to-show", () => { win.maximize(); win.show(); });
  win.webContents.on("before-input-event", (e, i) => { if (i.type === "keyDown" && i.key === "F11") { win.setFullScreen(!win.isFullScreen()); e.preventDefault(); }
    if (i.type === "keyDown" && i.key === "Escape" && win.isFullScreen()) win.setFullScreen(false); });
  win.on("close", e => {
    if (quitting) return; e.preventDefault();
    if (closing) return; closing = true;
    // arayüzdeki gecikmeli kayıtlar (not, koltuk, ayar) yazılsın; yanıt gelmezse 2,5 sn sonra yine kapat
    try { win.webContents.send("flush"); } catch (err) { return finishClose(); }
    setTimeout(finishClose, 2500);
  });
  win.loadFile(path.join(__dirname, "index.html"));
});
app.on("window-all-closed", () => { lockRelease(); app.quit(); });
