// Kayıt klasörü işlemleri (ana süreç): eski sürüm klasörlerini bulma, önizleme, içe / dışa aktarma.
// Electron'a bağlı değildir; test/depo.test.js ile doğrudan denenir.
const fs = require("fs"), path = require("path");

const PARTS = { settings: "settings.json", sales: "sales.json", invites: "invites.json", notes: "notes.json", tasks: "tasks.json", log: "log.json", vizyon: "vizyon.json" };
const readJSON = p => { try { return JSON.parse(fs.readFileSync(p, "utf8")); } catch (e) { return undefined; } };
const isDataDir = d => { try { return fs.statSync(d).isDirectory() && Object.values(PARTS).some(f => fs.existsSync(path.join(d, f))); } catch (e) { return false; } };

/** Verilen yol bir Data klasörü, program klasörü (içinde Data) ya da dışa aktarma klasörü olabilir. Data klasörünü döner. */
function resolveDataDir(p) {
  if (!p) return null;
  if (isDataDir(p)) return p;
  const d = path.join(p, "Data"); return isDataDir(d) ? d : null;
}

/** Programın bulunduğu klasörün yanındaki (aynı üst klasördeki) eski / başka kayıt klasörleri. */
function findCandidates(base) {
  const parent = path.dirname(path.resolve(base)), out = [];
  let ents = []; try { ents = fs.readdirSync(parent, { withFileTypes: true }); } catch (e) { return out; }
  for (const e of ents) {
    if (!e.isDirectory()) continue;
    const dir = path.join(parent, e.name); if (path.resolve(dir) === path.resolve(base)) continue;
    const dataDir = resolveDataDir(dir); if (!dataDir) continue;
    out.push({ kind: "dir", dir, dataDir, name: e.name, summary: inspectDir(dataDir) });
  }
  return out.sort((a, b) => (b.summary.modified || "").localeCompare(a.summary.modified || ""));
}

/** Kayıtların özeti: önizleme ve veri sürümü ekranı için */
function summarize(store, extra = {}) {
  const s = store.settings || {}, sales = (store.sales && store.sales.sales) || [], inv = (store.invites && store.invites.tickets) || [], t = store.tasks || {};
  const days = sales.map(x => x.bday || String(x.at || "").slice(0, 10)).filter(Boolean).sort();
  const version = s.legacy ? "v2" : s.v ? "v" + s.v : Object.keys(s).length ? "v2" : "—";
  return {
    version, appName: (s.brand && s.brand.appName) || "", cinema: [s.brand && s.brand.cinema, s.brand && s.brand.branch].filter(Boolean).join(" · "),
    sales: sales.length, refunds: sales.filter(x => x.refundedAt).length, firstDay: days[0] || "", lastDay: days[days.length - 1] || "",
    invites: inv.length, halls: (s.halls || []).length, films: (s.films || []).length, staff: (t.staff || []).length, tasks: (t.tasks || []).length,
    lists: (t.lists || []).length, notes: Object.keys(store.notes || {}).length, vizyon: ((store.vizyon && store.vizyon.progs) || []).length, log: (store.log || []).length, ...extra,
  };
}
function inspectDir(dataDir) {
  const store = {}; let modified = "";
  for (const [k, f] of Object.entries(PARTS)) {
    const p = path.join(dataDir, f); if (!fs.existsSync(p)) continue;
    store[k] = readJSON(p); const m = fs.statSync(p).mtime.toISOString(); if (m > modified) modified = m;
  }
  let anons = 0; try { anons = fs.readdirSync(path.join(dataDir, "anons")).length; } catch (e) {}
  const broken = Object.entries(PARTS).filter(([k, f]) => fs.existsSync(path.join(dataDir, f)) && store[k] === undefined).map(([, f]) => f);
  return summarize(store, { modified, anons, logo: fs.existsSync(path.join(dataDir, "logo.png")), broken, dataDir });
}

const SKIP = /^(kilit\.json|_sistem|_hata|.*\.tmp|.*\.bozuk-\d+)$/;
function copyDir(src, dst, overwrite = true) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    if (SKIP.test(e.name)) continue;
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    if (e.isDirectory()) copyDir(s, d, overwrite);
    else if (overwrite || !fs.existsSync(d)) fs.copyFileSync(s, d);
  }
}
/** Kayıt dosyalarını (json, logo, anons sesleri) hedefe koyar; hedefteki eski kayıt dosyaları kaldırılır (tam değiştirme). */
function replaceData(srcData, dstData) {
  fs.mkdirSync(dstData, { recursive: true });
  for (const f of fs.readdirSync(dstData)) {
    if (f === "_sistem" || f === "_hata" || f === "kilit.json") continue;
    fs.rmSync(path.join(dstData, f), { recursive: true, force: true });
  }
  copyDir(srcData, dstData);
}
/** Güvenlik kopyası: mevcut kayıtları Yedek\<ad> klasörüne koyar (değişiklik öncesi) */
function safetyCopy(dataDir, backDir, label) {
  if (!isDataDir(dataDir)) return null;
  const d = path.join(backDir, label); copyDir(dataDir, d); return d;
}
/** Kayıtları seçilen klasöre "Sinema Bilet Veri <tarih>" adıyla kaydeder */
function exportTo(dataDir, parent, stamp, info = "") {
  const out = path.join(parent, `Sinema Bilet Veri ${stamp}`);
  copyDir(dataDir, path.join(out, "Data"));
  fs.writeFileSync(path.join(out, "BILGI.txt"), [
    "Sinema Bilet - kayıt aktarımı", `Oluşturma: ${stamp}`, info, "",
    "Bu kayıtlarla başka bir bilgisayarda devam etmek için:",
    "  Ayarlar → Yedek & Veri → Başka konumdan veri al… → bu klasörü seçin.",
    "Yeni kurulumda ilk açılış penceresindeki \"Başka konumdan veri al\" da kullanılabilir.", ""].join("\r\n"), "utf8");
  return out;
}

module.exports = { PARTS, readJSON, isDataDir, resolveDataDir, findCandidates, summarize, inspectDir, copyDir, replaceData, safetyCopy, exportTo };
