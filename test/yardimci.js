// Arayüz betiklerini (tarayıcı için yazılmış, global) Node'da test etmek için sanal ortam.
// document / window en basit hâliyle taklit edilir; betikler aynı vm bağlamında sırayla çalıştırılır,
// böylece top-level const/let tanımları da sonraki betiklerden erişilebilir olur.
const vm = require("node:vm");
const fs = require("node:fs");
const path = require("node:path");

const SRC = path.join(__dirname, "..", "src");

function el() {
  return new Proxy({ style: {}, dataset: {}, classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
    addEventListener() {}, removeEventListener() {}, querySelectorAll: () => [], querySelector: () => el(), setAttribute() {}, appendChild() {}, focus() {} },
    { get: (t, k) => (k in t ? t[k] : ""), set: (t, k, v) => { t[k] = v; return true; } });
}

/** scripts: src altındaki dosyalar (ör. ["defaults.js", "js/core.js"]) ; döner: vm bağlamında ifade değerlendirici */
function yukle(scripts, extra = {}) {
  const saved = [];
  const document = { querySelector: () => el(), querySelectorAll: () => [], createElement: () => el(), head: el(), body: el(),
    documentElement: el(), addEventListener() {}, activeElement: null };
  const ctx = vm.createContext({ document, console, setTimeout, clearTimeout, setInterval, clearInterval, crypto: globalThis.crypto, Intl, ...extra });
  ctx.window = ctx;                                    // tarayıcıdaki gibi window === global
  ctx.db = { save: async (part, obj) => { saved.push([part, JSON.parse(JSON.stringify(obj))]); return true; } };
  for (const s of scripts) vm.runInContext(fs.readFileSync(path.join(SRC, s), "utf8"), ctx, { filename: s });
  const ev = code => vm.runInContext(code, ctx);
  ev.saved = saved;
  return ev;
}

/** core.js ile birlikte, varsayılan ayarlarla doldurulmuş D */
function cekirdek(more = []) {
  const ev = yukle(["defaults.js", "mantik/tarih.js", "mantik/koltuk.js", "mantik/gorev.js", "mantik/vizyon.js", "mantik/satis.js", "mantik/denetim.js", "mantik/dogrulama.js", "mantik/mp4.js", "mantik/hata.js", "js/core.js", "js/replikler.js", ...more]);
  ev(`D = { settings: null, sales: { sales: [], occupied: {} }, invites: { seq: 0, tickets: [] }, notes: {}, tasks: null, log: [], meta: {} }; normSettings();`);
  return ev;
}

module.exports = { yukle, cekirdek };
