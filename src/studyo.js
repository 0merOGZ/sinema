// v5 ana süreç: tabela (PDF / PNG / JPG / Word), ekran içerikleri (afiş + fragman dosyaları, video kaydetme, canlı ekran), program aktarma.
// Afiş ve fragmanlar Data'nın dışında, uygulama klasöründeki Medya\ klasöründe durur: yedeğe ve güncellemeye girmez.
const path = require("path"), fs = require("fs");
const DOCX = require("./docx.js");
const MEDIA_EXT = { muzik: ["mp3", "m4a", "aac", "wav", "ogg"], urun: ["png", "jpg", "jpeg", "webp"], poster: ["png", "jpg", "jpeg", "webp"], trailer: ["mp4", "webm", "m4v", "mov"], logo: ["png", "jpg", "jpeg", "webp"], icon: ["png", "svg", "webp", "jpg", "jpeg"] };
const KIND_NAME = { muzik: "muzik", urun: "urun", poster: "afis", trailer: "fragman", logo: "logo", icon: "simge" };
const MIME = { mp4: "video/mp4", m4v: "video/mp4", mov: "video/mp4", webm: "video/webm", png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", webp: "image/webp", svg: "image/svg+xml", mp3: "audio/mpeg", m4a: "audio/mp4", aac: "audio/aac", wav: "audio/wav", ogg: "audio/ogg" };
const safeName = s => String(s || "").replace(/[\\/:*?"<>|]/g, "_").replace(/\s+/g, " ").trim().slice(0, 120) || "dosya";

/** medya:// protokolü: Medya klasöründeki dosyaları aralık (Range) desteğiyle ve CORS izniyle verir;
    böylece fragman tuvale çizilince tuval "kirlenmez" ve video karesi kodlayıcıya verilebilir */
function registerScheme(protocol) {
  protocol.registerSchemesAsPrivileged([{ scheme: "medya", privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true, corsEnabled: true } }]);
}
function handleScheme(protocol, MEDYA) {
  protocol.handle("medya", req => {
    try {
      const u = new URL(req.url), name = path.basename(decodeURIComponent(u.pathname)), f = path.join(MEDYA, name);
      if (!name || !fs.existsSync(f)) return new Response("yok", { status: 404 });
      const size = fs.statSync(f).size, type = MIME[path.extname(f).slice(1).toLowerCase()] || "application/octet-stream";
      const H = { "Content-Type": type, "Accept-Ranges": "bytes", "Access-Control-Allow-Origin": "*", "Cache-Control": "no-cache" };
      const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
      if (m) {
        let a = m[1] === "" ? Math.max(0, size - +m[2]) : +m[1], b = m[1] !== "" && m[2] !== "" ? +m[2] : size - 1;
        b = Math.min(b, size - 1); if (a > b) return new Response("", { status: 416, headers: { ...H, "Content-Range": `bytes */${size}` } });
        return new Response(nodeStream(fs.createReadStream(f, { start: a, end: b })), { status: 206, headers: { ...H, "Content-Range": `bytes ${a}-${b}/${size}`, "Content-Length": String(b - a + 1) } });
      }
      return new Response(nodeStream(fs.createReadStream(f)), { status: 200, headers: { ...H, "Content-Length": String(size) } });
    } catch (e) { return new Response(String(e.message || e), { status: 500 }); }
  });
}
/** dosya akışı → web akışı (oynatıcı isteği iptal edince akış güvenle kapanır) */
const nodeStream = rs => require("stream").Readable.toWeb(rs);

function register(ctx) {
  const { ipcMain, BrowserWindow, dialog, shell, app, screen, BASE, SAFE_WEB, logErr, stamp, getWin } = ctx;
  const MEDYA = path.join(BASE, "Medya"); ctx.MEDYA = MEDYA;
  const desk = () => { let d = app.getPath("desktop"); try { fs.mkdirSync(d, { recursive: true }); } catch (e) { d = require("os").homedir(); } return d; };

  /* ---------- medya ---------- */
  ipcMain.handle("mediaChoose", async (_e, kind, id) => {
    const ext = MEDIA_EXT[kind]; if (!ext) return null;
    const r = await dialog.showOpenDialog(getWin(), { title: kind === "muzik" ? "Arka plan müziği seçin (MP3 / M4A / WAV)" : kind === "trailer" ? "Fragman videosu seçin (MP4)" : kind === "logo" ? "Ekran logosu seçin (PNG, şeffaf zeminli önerilir)" : kind === "icon" ? "Simge görseli seçin (PNG / SVG, saydam zeminli)" : kind === "urun" ? "Ürün / menü görseli seçin (PNG saydam zeminli önerilir, JPG de olur)" : "Afiş görseli seçin (PNG / JPG / WEBP)", filters: [{ name: kind === "trailer" ? "Video" : kind === "muzik" ? "Ses" : "Görsel", extensions: ext }], properties: ["openFile"] });
    if (r.canceled || !r.filePaths[0]) return null;
    try {
      fs.mkdirSync(MEDYA, { recursive: true });
      const src = r.filePaths[0], e = path.extname(src).slice(1).toLowerCase(), base = `${safeName(id)}_${KIND_NAME[kind]}`, name = `${base}.${e}`;
      for (const x of fs.readdirSync(MEDYA)) if (x.startsWith(base + ".") && x !== name) try { fs.unlinkSync(path.join(MEDYA, x)); } catch (err) {}
      fs.copyFileSync(src, path.join(MEDYA, name));
      return { ok: true, name, size: fs.statSync(path.join(MEDYA, name)).size, orig: path.basename(src) };
    } catch (e) { logErr("medya", e && e.stack); return { ok: false, err: String(e.message || e).slice(0, 200) }; }
  });
  ipcMain.handle("mediaRemove", (_e, name) => { try { const f = path.join(MEDYA, path.basename(String(name))); if (fs.existsSync(f)) fs.unlinkSync(f); return true; } catch (e) { return false; } });
  ipcMain.handle("mediaInfo", () => { try { const L = fs.existsSync(MEDYA) ? fs.readdirSync(MEDYA).map(f => ({ name: f, size: fs.statSync(path.join(MEDYA, f)).size })) : []; return { dir: MEDYA, files: L, total: L.reduce((a, b) => a + b.size, 0) }; } catch (e) { return { dir: MEDYA, files: [], total: 0 }; } });
  ipcMain.handle("mediaOpen", () => { fs.mkdirSync(MEDYA, { recursive: true }); return shell.openPath(MEDYA); });

  /* ---------- çıktı kaydetme ---------- */
  ipcMain.handle("outDir", async () => { const r = await dialog.showOpenDialog(getWin(), { title: "Çıktıların kaydedileceği klasörü seçin (ör. USB bellek)", properties: ["openDirectory", "createDirectory"] }); return r.canceled ? null : r.filePaths[0]; });
  /** dir verilmezse Masaüstü; aynı ad varsa (2), (3)… eklenir */
  ipcMain.handle("outWrite", (_e, dir, name, data, reveal, sub) => {
    try {
      let d = desk(); if (dir) { try { fs.mkdirSync(dir, { recursive: true }); d = dir; } catch (e) {} }
      if (sub) { d = path.join(d, safeName(sub)); fs.mkdirSync(d, { recursive: true }); }          // v5.7: toplu üretim alt klasörü
      let f = path.join(d, safeName(name));
      const ext = path.extname(f), stem = f.slice(0, f.length - ext.length); for (let i = 2; fs.existsSync(f); i++) f = `${stem} (${i})${ext}`;
      fs.writeFileSync(f, Buffer.from(data)); if (reveal) if (!process.env.MSB_TEST) shell.showItemInFolder(f); return { ok: true, file: f };
    } catch (e) { logErr("çıktı", e && e.stack); return { ok: false, err: String(e.message || e).slice(0, 200) }; }
  });
  ipcMain.handle("revealFile", (_e, f) => { try { shell.showItemInFolder(String(f)); return true; } catch (e) { return false; } });

  /* ---------- tabela: PDF / görsel / Word ---------- */
  async function loadHtml(w, html) {
    await w.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(html));
    await w.webContents.executeJavaScript(`(async () => { const imgs = [...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }));
      await Promise.race([Promise.all([document.fonts.ready, ...imgs]), new Promise(r => setTimeout(r, 4000))]); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); return 1; })()`);
  }
  ipcMain.handle("signPdf", async (_e, html, label, dir, sub, quiet) => {
    const w = new BrowserWindow({ show: false, width: 1200, height: 1600, webPreferences: SAFE_WEB });
    try { await loadHtml(w, html);
      const b = await w.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true, margins: { marginType: "none" } });
      let d = dir && fs.existsSync(dir) ? dir : desk(); if (sub) { d = path.join(d, safeName(sub)); fs.mkdirSync(d, { recursive: true }); }      // v5.8: toplu üretim alt klasörü
      let f = path.join(d, `${safeName(label)}.pdf`); for (let i = 2; fs.existsSync(f); i++) f = path.join(d, `${safeName(label)} (${i}).pdf`);
      fs.writeFileSync(f, b); if (!quiet && !process.env.MSB_TEST) shell.showItemInFolder(f); return { ok: true, file: f };
    } catch (e) { logErr("tabela pdf", e && e.stack); return { ok: false, err: String(e.message || e).slice(0, 200) }; } finally { if (!w.isDestroyed()) w.close(); }
  });
  /** html'yi wPx × hPx görsele çevirir (ekran dışı çizim; pencere ekrandan büyük olabilir) */
  async function htmlImage(html, wPx, hPx, fmt) {
    const w = new BrowserWindow({ show: false, width: wPx, height: hPx, useContentSize: true, enableLargerThanScreen: true, webPreferences: { ...SAFE_WEB, offscreen: true } });
    try { w.setContentSize(wPx, hPx); await loadHtml(w, html); await new Promise(r => setTimeout(r, 250));
      const img = await w.webContents.capturePage({ x: 0, y: 0, width: wPx, height: hPx });
      return fmt === "jpg" ? img.toJPEG(92) : img.toPNG();
    } finally { if (!w.isDestroyed()) w.close(); }
  }
  ipcMain.handle("signImage", async (_e, html, wPx, hPx, fmt, label, dir) => {
    try { const buf = await htmlImage(html, wPx, hPx, fmt);
      if (!label) return { ok: true, data: buf };
      const d = dir && fs.existsSync(dir) ? dir : desk(), e = fmt === "jpg" ? "jpg" : "png"; let f = path.join(d, `${safeName(label)}.${e}`); for (let i = 2; fs.existsSync(f); i++) f = path.join(d, `${safeName(label)} (${i}).${e}`);
      fs.writeFileSync(f, buf); if (!process.env.MSB_TEST) shell.showItemInFolder(f); return { ok: true, file: f };
    } catch (e) { logErr("tabela görsel", e && e.stack); return { ok: false, err: String(e.message || e).slice(0, 200) }; }
  });
  ipcMain.handle("signDocx", (_e, model, label, dir) => {
    try { const buf = DOCX.build({ ...model, images: (model.images || []).map(b => Buffer.from(b)) });
      const d = dir && fs.existsSync(dir) ? dir : desk(); let f = path.join(d, `${safeName(label)}.docx`); for (let i = 2; fs.existsSync(f); i++) f = path.join(d, `${safeName(label)} (${i}).docx`);
      fs.writeFileSync(f, buf); if (!process.env.MSB_TEST) shell.showItemInFolder(f); return { ok: true, file: f };
    } catch (e) { logErr("tabela word", e && e.stack); return { ok: false, err: String(e.message || e).slice(0, 200) }; }
  });

  /* ---------- program aktarma (gişe → ofis bilgisayarı) ---------- */
  ipcMain.handle("progExport", async (_e, obj) => {
    const r = await dialog.showSaveDialog(getWin(), { title: "Programı kaydet (ör. USB bellek)", defaultPath: path.join(desk(), `Sinema_Program_${stamp()}.json`), filters: [{ name: "Program", extensions: ["json"] }] });
    if (r.canceled || !r.filePath) return null;
    try { fs.writeFileSync(r.filePath, JSON.stringify(obj, null, 1)); shell.showItemInFolder(r.filePath); return { ok: true, file: r.filePath }; } catch (e) { return { ok: false, err: String(e.message || e) }; }
  });
  ipcMain.handle("progImport", async () => {
    const r = await dialog.showOpenDialog(getWin(), { title: "Program dosyasını seçin (Sinema_Program_….json)", filters: [{ name: "Program", extensions: ["json"] }], properties: ["openFile"] });
    if (r.canceled || !r.filePaths[0]) return null;
    try { const j = JSON.parse(fs.readFileSync(r.filePaths[0], "utf8")); if (!j || j.kind !== "sinema-program") return { ok: false, err: "Bu dosya bir program dosyası değil" }; return { ok: true, data: j, file: path.basename(r.filePaths[0]) }; }
    catch (e) { return { ok: false, err: "Dosya okunamadı: " + String(e.message || e).slice(0, 120) }; }
  });

  /* ---------- paket: program + medya dosyaları bir klasörde (başka bilgisayara taşımak için) ---------- */
  ipcMain.handle("pkgExport", async (_e, obj, names) => {
    const r = process.env.MSB_TEST && process.env.MSB_TEST_DIR ? { filePaths: [process.env.MSB_TEST_DIR] } : await dialog.showOpenDialog(getWin(), { title: "Paketin kaydedileceği klasörü seçin (ör. USB bellek)", properties: ["openDirectory", "createDirectory"] });
    if (r.canceled || !r.filePaths[0]) return null;
    try {
      const dir = path.join(r.filePaths[0], `Sinema_Paket_${stamp()}`), md = path.join(dir, "Medya"); fs.mkdirSync(md, { recursive: true });
      let n = 0, bytes = 0;
      for (const nm of [...new Set(names || [])]) { const src = path.join(MEDYA, path.basename(String(nm))); if (!fs.existsSync(src)) continue; await fs.promises.copyFile(src, path.join(md, path.basename(src))); n++; bytes += fs.statSync(src).size; }
      fs.writeFileSync(path.join(dir, "paket.json"), JSON.stringify(obj, null, 1));
      if (!process.env.MSB_TEST) shell.showItemInFolder(path.join(dir, "paket.json")); return { ok: true, dir, n, bytes };
    } catch (e) { logErr("paket", e && e.stack); return { ok: false, err: String(e.message || e).slice(0, 200) }; }
  });
  ipcMain.handle("pkgImport", async () => {
    const r = process.env.MSB_TEST && process.env.MSB_TEST_DIR ? { filePaths: [path.join(process.env.MSB_TEST_DIR, fs.readdirSync(process.env.MSB_TEST_DIR).filter(x => x.startsWith("Sinema_Paket_")).sort().pop() || "-", "paket.json")] } : await dialog.showOpenDialog(getWin(), { title: "Paket klasöründeki paket.json dosyasını seçin", filters: [{ name: "Paket", extensions: ["json"] }], properties: ["openFile"] });
    if (r.canceled || !r.filePaths[0]) return null;
    try {
      const f = r.filePaths[0], dir = path.dirname(f), j = JSON.parse(fs.readFileSync(f, "utf8"));
      if (!j || j.kind !== "sinema-paket") return { ok: false, err: "Bu dosya bir paket değil (paket klasöründeki paket.json dosyasını seçin)" };
      fs.mkdirSync(MEDYA, { recursive: true }); const want = [], have = [], missing = [];
      for (const m of Object.values(j.media || {})) for (const x of [m.poster, m.trailer]) if (x && x.name) want.push(x.name);
      if (j.brand && j.brand.logo && j.brand.logo.name) want.push(j.brand.logo.name);
      for (const nm of [...new Set(want)]) { const b = path.basename(String(nm)), src = path.join(dir, "Medya", b), dst = path.join(MEDYA, b);
        if (!fs.existsSync(src)) { if (fs.existsSync(dst)) have.push(b); else missing.push(b); continue; }
        if (!fs.existsSync(dst) || fs.statSync(dst).size !== fs.statSync(src).size) await fs.promises.copyFile(src, dst); have.push(b); }
      return { ok: true, data: j, dir: path.basename(dir), have, missing };
    } catch (e) { logErr("paket", e && e.stack); return { ok: false, err: "Paket okunamadı: " + String(e.message || e).slice(0, 150) }; }
  });

  /* ---------- canlı ekran: PC'ye bağlı ikinci monitörde içerik oynatılır ---------- */
  let live = null;
  ipcMain.handle("liveOpen", async (_e, cfg) => {
    const send = () => live.webContents.executeJavaScript(`window.ekranBasla(${JSON.stringify(cfg)}); 1`);
    if (live && !live.isDestroyed()) { live.focus(); await send(); return { ok: true, again: true }; }
    const ds = screen.getAllDisplays(), main = screen.getPrimaryDisplay(), ext = ds.find(d => d.id !== main.id), b = (ext || main).bounds;
    live = new BrowserWindow({ x: b.x + 40, y: b.y + 40, width: Math.min(1280, b.width), height: Math.min(760, b.height), title: "Canlı ekran", backgroundColor: "#000000", autoHideMenuBar: true,
      webPreferences: { ...SAFE_WEB, backgroundThrottling: false } });
    live.setMenu(null); live.on("closed", () => { live = null; });
    live.webContents.on("before-input-event", (e, i) => { if (i.type === "keyDown" && (i.key === "F11" || i.key === "Escape")) { live.setFullScreen(i.key === "F11" ? !live.isFullScreen() : false); e.preventDefault(); } });
    await live.loadFile(path.join(__dirname, "ekran.html")); await send(); if (ext) live.setFullScreen(true);
    return { ok: true, ext: !!ext };
  });
  ipcMain.handle("liveUpdate", async (_e, cfg) => { if (!live || live.isDestroyed()) return false; try { await live.webContents.executeJavaScript(`window.ekranGuncelle(${JSON.stringify(cfg)}); 1`); return true; } catch (e) { return false; } });
  ipcMain.handle("liveClose", () => { if (live && !live.isDestroyed()) live.close(); return true; });
  ipcMain.handle("liveIsOpen", () => !!(live && !live.isDestroyed()));
}
module.exports = { registerScheme, handleScheme, register };
