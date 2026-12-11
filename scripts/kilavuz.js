// Kullanım kılavuzu üretici:  npm run kilavuz
// 1) Uygulamayı geçici bir veri klasörüyle açar, örnek (uydurma) verilerle doldurur,
// 2) her ekranın görüntüsünü docs/kilavuz/img/ içine alır,
// 3) docs/kilavuz/kilavuz.html şablonunu bu görüntülerle A4 PDF'e çevirir → docs/KULLANIM_KILAVUZU.pdf
// Ekranlardan biri hata verirse betik hata koduyla biter (uçtan uca duman testi olarak da kullanılır).
const path = require("path"), fs = require("fs"), os = require("os");
const { app, BrowserWindow } = require("electron");

const ROOT = path.join(__dirname, "..");
const KDIR = path.join(ROOT, "docs", "kilavuz"), IMG = path.join(KDIR, "img");
const ROOTTMP = fs.mkdtempSync(path.join(os.tmpdir(), "sinema-kilavuz-"));
const TMP = path.join(ROOTTMP, "Sinema Bilet");                       // program klasörü gibi
process.env.MSB_BASE = TMP; process.env.MSB_TEST = "1";
/* yanına örnek bir eski sürüm (v3) klasörü: ilk açılış "kayıtlarla devam et" ekranı ve aktarım böylece denenir */
(function seedV3() {
  const d = path.join(ROOTTMP, "Sinema Bilet v3", "Data"), w = (f, o) => { fs.mkdirSync(path.dirname(path.join(d, f)), { recursive: true }); fs.writeFileSync(path.join(d, f), JSON.stringify(o)); };
  const day = n => { const t = new Date(Date.now() - n * 864e5); return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`; };
  const DW = {}; new Function("window", fs.readFileSync(path.join(ROOT, "src", "defaults.js"), "utf8"))(DW);   // v3 biçiminde salonlar
  w("settings.json", { v: 3, setupDone: true, halls: DW.DEF.halls, tariffs: DW.DEF.tariffs, ticketTypes: DW.DEF.ticketTypes, dayTariff: DW.DEF.dayTariff, brand: { appName: "Sinema Bilet", cinema: "ÖRNEK SİNEMA", branch: "MERKEZ ŞUBE", welcome: "SİNEMAMIZA HOŞ GELDİNİZ", footer: "İyi seyirler!" }, print: { method: "app", printer: "", silent: true } });
  w("sales.json", { occupied: {}, sales: [7, 6, 5].map((n, i) => ({ id: "v3s" + i, at: new Date(Date.now() - n * 864e5).toISOString(), bday: day(n), okey: `${day(n)}|h1|18:30`, hallId: "h1", hallName: "Salon 1", time: "18:30", film: "",
    seats: ["C5", "C6"], counts: { tam: 2 }, unit: { tam: 200 }, dav: 0, davCode: "", tariff: "Hafta içi", total: 400 })) });
  w("invites.json", { seq: 0, tickets: [] }); w("notes.json", {}); w("tasks.json", { staff: [], tasks: [], lists: [], leaves: [], queues: {} }); w("log.json", []);
})();
// Bu bilgisayardaki gerçek eski sürüm (v2) kayıtları AppData'dan okunmasın: kılavuzda yalnızca uydurma veri olur
app.setPath("appData", path.join(TMP, "appdata"));
fs.rmSync(IMG, { recursive: true, force: true }); fs.mkdirSync(IMG, { recursive: true });

let mainWin = null;
app.on("browser-window-created", (_e, w) => { if (!mainWin) mainWin = w; });
require(path.join(ROOT, "src", "main.js"));

const sleep = ms => new Promise(r => setTimeout(r, ms));
const js = code => mainWin.webContents.executeJavaScript(code);
const errors = [];

async function shot(name, { el, pad = 12 } = {}) {
  await sleep(350);
  await js(`clearTimeout(toast.h); document.getElementById("toast").style.display = "none"`);   // önceki adımın bildirimi görüntüye girmesin
  await sleep(150);
  let rect;
  if (el) {
    rect = await js(`(() => { const e = document.querySelector(${JSON.stringify(el)}); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.max(0, Math.floor(r.x - ${pad})), y: Math.max(0, Math.floor(r.y - ${pad})), width: Math.ceil(r.width + ${pad * 2}), height: Math.ceil(r.height + ${pad * 2}) }; })()`);
    if (!rect) throw new Error(`${name}: ${el} bulunamadı`);
  }
  const img = await mainWin.webContents.capturePage(rect);
  fs.writeFileSync(path.join(IMG, name + ".png"), img.toPNG());
  console.log("görüntü:", name);
}
async function step(name, code, opt) {
  try { if (code) await js(code); await shot(name, opt); }
  catch (e) { errors.push(`${name}: ${e.message}`); console.error("HATA", name, e.message); }
}

/* örnek veriler (gerçek kişi / film adı içermez) */
const SEED = `(async () => {
  closeModal();
  const s = ST(); s.setupDone = true; D.meta.host = "GISE-1";
  s.films = [{ id: "f1", name: "Gece Yolcuları", dur: 128, age: "13+" }, { id: "f2", name: "Kayıp Ada", dur: 105, age: "6A" }, { id: "f3", name: "Mavi Rüzgâr", dur: 96, age: "Genel" },
    { id: "f4", name: "Zaman Kapısı", dur: 141, age: "16+" }, { id: "f5", name: "Küçük Kahraman", dur: 88, age: "Genel" }];
  s.halls.forEach((h, i) => seansList(h.id).forEach((x, j) => { x.film = s.films[(i + j) % s.films.length].id; x.lang = j % 3 === 2 ? "Altyazılı" : "TR Dublaj"; }));
  s.anons.master = true; s.halls.forEach(h => anSalon(h.id).fileName = "salon" + h.no + "_film_basliyor.mp3");
  const t = today(), rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  for (let d = 24; d >= 0; d--) { const day = addDays(t, -d), n = d === 0 ? 9 : rnd(4, 9);
    for (let k = 0; k < n; k++) { const h = s.halls[rnd(0, s.halls.length - 1)], sl = seansList(h.id), x = sl[rnd(0, sl.length - 1)], f = filmById(x.film);
      const cells = hallRows(h).flatMap(r => r.cells.filter(Boolean)), st = rnd(0, cells.length - 4), q = rnd(1, 4), seats = cells.slice(st, st + q).map(c => c.id);
      const tar = s.dayTariff[dow(day)], counts = { tam: Math.max(1, q - rnd(0, 1)) }; if (q - counts.tam > 0) counts.ogr = q - counts.tam;
      const unit = { ...tariffById(tar).prices }, total = Object.entries(counts).reduce((a, [k2, v]) => a + v * unit[k2], 0);
      SALES().push({ id: uid("s"), at: new Date(day + "T" + x.t + ":00").toISOString(), bday: day, okey: day + "|" + h.id + "|" + x.t, hallId: h.id, hallName: h.name, time: x.t, film: filmLabel(f),
        seats, counts, unit, dav: 0, davCode: "", tariff: tariffById(tar).name, total, ...(rnd(0, 24) ? { pay: rnd(0, 2) ? "nakit" : "kart" } : {}), ...(rnd(0, 30) === 0 ? { refundedAt: new Date(day + "T23:00:00").toISOString(), refundReason: "Müşteri vazgeçti" } : {}) });
      if (day === t) { const o = OCC()[day + "|" + h.id + "|" + x.t] || []; OCC()[day + "|" + h.id + "|" + x.t] = [...new Set([...o, ...seats])]; } } }
  const mk = (name, persons, reason, opt = {}) => { D.invites.seq++; const tk = { no: "DV-" + String(D.invites.seq).padStart(5, "0"), code: newCode(), name, phone: opt.phone || "", persons, remaining: persons,
    expires: opt.exp ?? addMonths(t, 1), reason, note: "", issuedBy: "Gişe", createdAt: new Date(addDays(t, -(opt.ago || 3)) + "T15:00:00").toISOString(), uses: [], limit: { days: [], halls: [] }, cancelledAt: null, cancelReason: "" };
    if (opt.used) { tk.uses.push({ at: new Date(addDays(t, -1) + "T19:40:00").toISOString(), by: "Gişe", n: opt.used, hall: "Salon 2", time: "18:45", seats: ["E5", "E6"].slice(0, opt.used) }); tk.remaining -= opt.used; }
    if (opt.cancel) { tk.cancelledAt = new Date(addDays(t, -2) + "T12:00:00").toISOString(); tk.cancelReason = "Yanlış oluşturuldu"; }
    D.invites.tickets.push(tk); return tk; };
  mk("Deniz Yılmaz", 2, "Teknik arıza – seans iptali", { used: 2, ago: 6 }); mk("Ece Kaya", 3, "Görüntü / ses sorunu", { used: 1, ago: 5 });
  mk("Mert Demir", 2, "Koltuk arızası", { exp: addDays(t, -2), ago: 40 }); mk("Selin Ak", 1, "Hediye / jest", { cancel: true, ago: 4 });
  mk("Can Öztürk", 4, "Müşteri şikâyeti", { phone: "0500 000 00 00", ago: 1 }); window.__inv = mk("Ayla Şahin", 2, "Teknik arıza – seans iptali", { ago: 0 });
  D.notes["G:" + t] = "Salon 3 klima servisi 14:00'te gelecek.\\nGişe 2 rulo kâğıdı azaldı.";
  normTasks(); const T = TK();
  T.staff = [["Ali", "Full-time"], ["Ayşe", "Full-time"], ["Burak", "Full-time"], ["Derya", "Part-time"], ["Emre", "Part-time"], ["Gül", "Part-time"]].map(([n, g], i) => ({ id: "p" + i, name: n, group: g, active: true }));
  T.tasks = [{ id: "g1", name: "Vizyon değişimi", desc: "Afişler ve vizyon panosu", people: 1, freq: { type: "days", days: [4] }, pool: { staff: [], groups: ["Full-time"] } },
    { id: "g2", name: "Lobi temizliği", desc: "", people: 2, freq: { type: "daily" }, pool: { staff: [], groups: ["Part-time"] } },
    { id: "g3", name: "Kasa sayımı", desc: "Gün sonu", people: 1, freq: { type: "weekly", n: 3 }, pool: { staff: [], groups: ["Full-time"] } },
    { id: "g4", name: "Projeksiyon bakımı", desc: "Lens ve filtre", people: 1, freq: { type: "biweekly", day: 1, anchor: mondayOf(t) }, pool: { staff: ["p0", "p1"], groups: [] } },
    { id: "g5", name: "Stok sayımı", desc: "Büfe deposu", people: 2, freq: { type: "monthly", dom: "L" }, pool: { staff: [], groups: ["Full-time", "Part-time"] } }];
  T.leaves = [{ id: "v1", staff: "p4", from: addDays(t, 2), to: addDays(t, 4) }];
  generate(mondayOf(t), "14");
  logAct("ayar", "Örnek veriler yüklendi (kılavuz)");
  await save("settings", true); await save("sales", true); await save("invites", true); await save("tasks", true); await save("notes", true);
  refreshBrand(); S.hall = s.halls[0].id; S.time = nextTime(); resetCounts(); drawAll(); drawNote();
  return true; })()`;

app.whenReady().then(async () => {
  for (let i = 0; i < 100 && !mainWin; i++) await sleep(100);
  if (!mainWin) throw new Error("ana pencere açılmadı");
  await new Promise(r => mainWin.webContents.isLoading() ? mainWin.webContents.once("did-finish-load", r) : r());
  for (let i = 0; i < 100; i++) { if (await js("typeof D !== 'undefined' && !!D && !!D.settings")) break; await sleep(100); }
  await sleep(600);
  const size = async (w, h) => { if (mainWin.isMaximized()) mainWin.unmaximize(); if (mainWin.isFullScreen()) mainWin.setFullScreen(false); mainWin.setContentSize(w, h); await sleep(500); };
  await size(1440, 900);

  // ilk açılış: kayıt klasörü boş → yandaki v3 klasörü önerilir
  await step("veri_secim", ``);
  await step("veri_onizleme", `document.querySelector("#mg .sc.rec").click()`);
  await js(`document.getElementById("pv_ok").click()`);                      // aktar → sayfa yenilenir
  await sleep(1500);
  for (let i = 0; i < 100; i++) { if (await js("typeof D !== 'undefined' && !!D && !!D.settings && !D.meta.empty").catch(() => false)) break; await sleep(150); }
  await sleep(800);
  const imp = await js(`SALES().length`);
  if (imp !== 3) errors.push(`v3 aktarımı: 3 satış beklendi, ${imp} geldi`);
  await js(SEED);
  await step("kurulum", `setupWizard(true)`);
  await js(`closeModal()`);
  await step("satis", `go("satis"); S.hall = ST().halls[0].id; S.time = seansList(S.hall)[3].t; S.sel = new Set(["E9", "E10", "E11"]); resetCounts(); S.counts.tam = 2; S.counts.ogr = 1; S.firstManual = true; drawAll();`);
  await step("fis_koltuk", `showPreview(seatReceipt(curReceipt()))`, { el: "#pvbox", pad: 4 });
  await js(`$("#mp").classList.remove("on")`);
  // koltuk tipleri: yataklı (I sırası) ve çift koltuk (J sırası) — dokunma mantığıyla seçilir
  await step("koltuk_tipleri", `go("satis"); S.hall = ST().halls[0].id; S.time = seansList(S.hall)[2].t; delete OCC()[okey()]; S.sel.clear(); resetCounts(); tapSeat("I5"); tapSeat("J3"); drawAll();`);
  await step("fis_koltuk_tipleri", `showPreview(seatReceipt(curReceipt()))`, { el: "#pvbox", pad: 4 });
  await js(`$("#mp").classList.remove("on"); S.sel.clear(); resetCounts(); drawAll();`);
  await step("satis_davetiye", `toSeat(window.__inv, 2); S.sel = new Set(["F7", "F8"]); fixCounts(); drawAll();`, { el: "#satis .colR > .card:nth-child(2)", pad: 6 });
  await js(`$("#newsale").click()`);
  await step("skayit", `go("skayit"); KP = "week"; drawRec();`);
  await step("dolustur", `go("dolustur"); $("#f_name").value = "Örnek Müşteri"; setPers(2); $("#f_reason").value = "Teknik arıza – seans iptali"; $("#b_create").click();`);
  await step("fis_davetiye", ``, { el: "#pv .dv", pad: 4 });
  await step("dkullan", `go("dkullan"); $("#u_code").value = window.__inv.code; check();`);
  await step("dkayit", `go("dkayit")`);
  await step("gorev_liste", `go("gorev"); GTAB = "liste"; drawGorev();`);
  await step("gorev_tanim", `GTAB = "tanim"; drawGorev(); taskModal(TK().tasks.find(t => t.id === "g4"));`);
  await js(`closeModal()`);
  await step("gorev_personel", `GTAB = "personel"; drawGorev();`);
  await step("gorev_seans", `GTAB = "seans"; drawGorev();`);
  await step("anons", `go("anons"); anLog("Anons otomasyonu AÇILDI"); anLog("▶ Salon 1 anonsu çalındı (11:00)"); drawAnons();`);
  await step("rapor_pano", `go("rapor"); RTAB = "pano"; PP = "month"; drawRapor();`);
  await step("rapor_karsilastirma", `document.querySelector("#rp_pano .cmpt").scrollIntoView()`, { el: "#rp_pano .cmpt", pad: 14 });
  await step("rapor", `RTAB = "aylik"; drawRapor(); document.getElementById("rapor").scrollTop = 0;`);
  await step("rapor_hazir", `RTAB = "hazir"; drawRapor();`);
  await step("rapor_gunluk", `document.querySelector('[data-rp="gun"][data-o="pv"]').click()`);
  await js(`closeModal()`);
  for (const a of ["genel", "gorunum", "fiyat", "film", "salon", "fis", "yazdir", "yedek", "guncel", "gecmis"]) {
    await step("ayar_" + a, `go("ayar"); ATAB = "${a}"; ${a === "guncel" ? "D.meta.packaged = true; " : ""}drawSet();${a === "salon" ? ` AHALL = ST().halls[0].id; AT.salon();` : ""}`);
  }
  await step("ayar_salon_tipleri", `go("ayar"); ATAB = "salon"; AHALL = ST().halls[0].id; EH.tool = "pair"; drawSet();`);
  await js(`EH.tool = "seat"`);
  await step("ayar_koltuk_tipleri", `go("ayar"); ATAB = "fiyat"; drawSet(); document.getElementById("st_tk").closest(".sbox").scrollIntoView();`, { el: ".sbox:has(#st_tk)", pad: 6 });
  await step("ayar_test_paketi", `go("ayar"); ATAB = "yazdir"; drawSet(); document.getElementById("tp_v").click();`);
  await js(`closeModal()`);
  await step("ayar_yedek_tasi", `(async () => { ATAB = "yedek"; drawSet(); await new Promise(r => setTimeout(r, 400)); document.getElementById("dt_x").closest(".sbox").scrollIntoView(); })()`, { el: ".sbox:has(#dt_x)", pad: 6 });
  // temalar: aynı satış ekranı üç görünümde
  const satisAyni = `go("satis"); S.hall = ST().halls[0].id; S.time = seansList(S.hall)[3].t; S.sel = new Set(["E9", "E10", "E11"]); resetCounts(); S.counts.tam = 2; S.counts.ogr = 1; S.firstManual = true; drawAll();`;
  for (const t of ["klasik", "gece", "kurumsal"]) await step("tema_" + t, `applyTheme("${t}"); ${satisAyni}`);
  await js(`applyTheme("sade")`);
  await step("hakkinda", `showAbout()`);
  await js(`closeModal()`);
  await size(1280, 800);
  await step("menu_dar", `go("satis"); $("header").classList.add("navc"); $("#moreBtn").click();`);   // menü sığmadığında görünen hâl
  await js(`closeMore(); fitNav()`);
  await size(1440, 900);

  /* ---------- v4.3 ---------- */
  await step("bugun", `go("bugun"); drawBugun();`);
  await step("satis_ileri", `go("satis"); S.day = addDays(today(), 1); S.hall = ST().halls[0].id; S.time = seansList(S.hall)[1].t; S.sel.clear(); resetCounts(); pickBlock(4); drawAll();`);
  await js(`S.day = null; S.sel.clear(); resetCounts(); drawAll();`);
  await step("fis_v43", `ST().ticket.show.pay = true; S.hall = ST().halls[0].id; S.time = seansList(S.hall)[3].t; S.sel = new Set(["F7", "F8"]); resetCounts(); S.pay = "kart"; drawAll(); showPreview(seatReceipt(curReceipt()), { requote: true })`, { el: "#mp .box", pad: 2 });
  await js(`$("#mp").classList.remove("on"); ST().ticket.show.pay = false; S.sel.clear(); resetCounts(); drawAll();`);
  await step("satis_degisim", `(() => { const s = SALES().filter(x => !x.refundedAt && x.bday === today() && x.seats.length >= 2).pop(); startExchange(s); const h = H(), occ = occSet(S.hall, S.time);
    const free = hallRows(h).flatMap(r => r.cells.filter(Boolean)).map(c => c.id).filter(id => !occ.has(id) && !s.seats.includes(id)).slice(-s.seats.length); S.sel = new Set(free); drawAll(); })()`);
  await js(`$("#ex_x").click()`);
  await step("skayit_iade", `go("skayit"); KP = "today"; KQ = ""; drawRec(); (() => { const s = SALES().filter(x => !x.refundedAt && x.seats.length >= 3).pop() || SALES().filter(x => !x.refundedAt && x.seats.length >= 2).pop(); refundDialog(s);
    const b = document.querySelector("#rf_s button:last-child"); if (b) b.click(); document.querySelector("#rf_c button").click(); })()`, { el: "#mg_box", pad: 2 });
  await js(`closeModal()`);
  await step("skayit_arama", `KP = "week"; KQ = "Salon 1"; $("#kq").value = KQ; drawRec();`);
  await js(`KQ = ""; $("#kq").value = ""; drawRec();`);
  await step("kapanis_kontrol", `(async () => { closeDialog({ kasa: String(closeExpected(closeSum(today())) - 50).replace(".", ",") }); await new Promise(r => setTimeout(r, 700)); })()`, { el: "#mg_box", pad: 2 });
  await step("kapanis_fisi", `document.getElementById("ck_next").click()`, { el: "#mg_box", pad: 2 });
  await js(`closeModal()`);
  await step("seans_iadesi", `seansRefundDialog()`, { el: "#mg_box", pad: 2 });
  await js(`closeModal()`);
  await step("rapor_isi", `go("rapor"); RTAB = "pano"; PP = "d30"; drawRapor(); document.querySelector("#rp_pano table.heat").closest(".rgrid").scrollIntoView();`, { el: "#rp_pano .rgrid:has(table.heat)", pad: 6 });
  await step("rapor_iade", `RTAB = "hazir"; drawRapor(); document.querySelector('[data-rp="iade"][data-o="pv"]').click()`);
  await js(`closeModal()`);
  await step("ayar_kurallar", `go("ayar"); ATAB = "genel"; drawSet(); document.getElementById("sk_c").closest(".sbox").scrollIntoView({ block: "start", inline: "nearest" }); document.documentElement.scrollLeft = 0; document.body.scrollLeft = 0;`);
  await step("ayar_program", `go("ayar"); ATAB = "film"; ST().preShow = 15; AHALL = ST().halls[0].id; drawSet(); document.getElementById("tm_pre").closest(".sbox").scrollIntoView();`, { el: ".sbox:has(#tm_pre)", pad: 6 });
  await js(`ST().preShow = 0; saveST();`);
  await step("ayar_fis_goster", `go("ayar"); ATAB = "fis"; drawSet(); document.querySelector("[data-shw]").closest(".sbox").scrollIntoView();`, { el: ".sbox:has([data-shw])", pad: 6 });
  await step("ayar_profiller", `(async () => { go("ayar"); ATAB = "yazdir"; ST().print.profiles = [{ id: "p1", name: "Gişe termal", printer: "", width: 7, method: "app", silent: true }, { id: "p2", name: "Yedek yazıcı", printer: "", width: 5, method: "app", silent: true }]; ST().print.profile = "p1";
    drawSet(); await new Promise(r => setTimeout(r, 500)); document.getElementById("pf_box").closest(".sbox").scrollIntoView(); })()`, { el: ".sbox:has(#pf_box)", pad: 6 });
  await step("ayar_saglik", `(async () => { go("ayar"); ATAB = "yedek"; drawSet(); await new Promise(r => setTimeout(r, 600)); document.getElementById("bk_v").closest(".sbox").scrollIntoView(); })()`, { el: ".sbox:has(#bk_v)", pad: 6 });
  await step("ayar_denetim", `go("ayar"); ATAB = "gecmis"; drawSet();`);
  await step("anons_ek", `go("anons"); anExtras().length || anExtras().push({ id: "k15", min: 15, active: true, file: "ek_k15", fileName: "film_15_dk_sonra.mp3" }); drawAnons();`, { el: "#anextra", pad: 6 });

  /* ---------- v5 ---------- */
  await js(`(async () => { const V = ST().verify; V.on = true; V.key = "ORNEKANAHTAR"; V.mask = false; drawVcode(); ST().ticket.theme = "metin"; drawThSeg(); await save("settings", true); })()`);
  await step("satis_v5", `go("satis"); S.hall = ST().halls[0].id; S.time = seansList(S.hall)[2].t; S.sel = new Set(["G7", "G8"]); resetCounts(); S.counts.tam = 2; drawAll();`);
  await step("fis_metin", `showPreview(ticketHTML(curReceipt()), { requote: false })`, { el: "#mp .box", pad: 2 });
  await js(`$("#mp").classList.remove("on"); S.sel.clear(); resetCounts(); drawAll();`);
  await step("ayar_tema", `go("ayar"); ATAB = "fis"; drawSet(); document.getElementById("thbox").closest(".sbox").scrollIntoView();`);
  await step("ayar_dogrula", `go("ayar"); ATAB = "dogrula"; drawSet();`);
  await js(`ST().ticket.theme = "gorsel"; drawThSeg(); saveST();`);
  await step("sikayet", `(() => { const t = today(), mk = (h, kind, topic, text, status, sol) => ({ id: uid("g"), at: new Date(Date.now() - h * 36e5).toISOString(), bday: t, kind, topic, hallId: ST().halls[1].id, hallName: ST().halls[1].name, time: "19:00", text, contact: "", by: "Ayşe", status, ...(sol ? { solution: sol } : {}) });
    D.sales.fb = [mk(5, "tesekkur", "Personel", "Gişedeki arkadaşlar çok yardımcı oldu.", "cozuldu"), mk(3, "tavsiye", "Büfe", "Hafta içi öğrenci menüsü olsa iyi olur.", "cozuldu"),
      mk(2, "sikayet", "Isı / klima", "Salon çok soğuktu, film boyunca üşüdük.", "cozuldu", "Klima 23 dereceye ayarlandı."), mk(1, "sikayet", "Ses / görüntü", "Son 10 dakikada ses kısıldı.", "acik")];
    save("sales"); geriBadge(); go("geri"); })()`);
  await step("gorev_yuk", `(() => { go("gorev"); const T = TK(); T.tasks.forEach((t, i) => t.load = [3, 2, 1, 2, 1, 3][i % 6]); GTAB = "liste"; drawGorev(); const n = generate(addDays(TK().lists.length ? TK().lists[TK().lists.length - 1].to : today(), 1), "21"); GLIST = n.id; GPERSON = ""; drawGorev();
    document.querySelector("#g_view .sbox").scrollIntoView({ block: "end" }); })()`);
  await step("tabela_wc", `SG = { ...SIGN_BASE(), ...SIGN_PRESETS[3][1], loc: "ÖRNEK AVM" }; go("tabela");`);
  await step("tabela_teras", `SG = { ...SIGN_BASE(), ...SIGN_PRESETS[2][1], loc: "ÖRNEK AVM" }; drawTabela();`, { el: "#sg_pv", pad: 4 });
  await step("tabela_koltuk", `SG = { ...SIGN_BASE(), ...SIGN_PRESETS[1][1], loc: "ÖRNEK AVM" }; drawTabela();`, { el: "#sg_pv", pad: 4 });
  await step("tabela_yasak", `SG = { ...SIGN_BASE(), ...SIGN_PRESETS[0][1], orient: "dikey", loc: "ÖRNEK AVM" }; drawTabela();`, { el: "#sg_pv", pad: 4 });
  // ekran içerikleri: uydurma afiş ve "fragman" (renkli düz video) üretilip Medya'ya konur
  await js(`(async () => { const MDIR = (await window.db.mediaInfo()).dir, E = EST(); E.media = {};
    const W = 1280, H = 720, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d"), fr = []; let avcC = null;
    const enc = new VideoEncoder({ output: (c, m) => { if (m && m.decoderConfig && m.decoderConfig.description) avcC = new Uint8Array(m.decoderConfig.description); const b = new Uint8Array(c.byteLength); c.copyTo(b); fr.push({ data: b, ts: c.timestamp, key: c.type === "key" }); }, error: () => {} });
    enc.configure({ codec: "avc1.4D401F", width: W, height: H, bitrate: 2e6, framerate: 30, avc: { format: "avc" } });
    for (let i = 0; i < 90; i++) { const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, "hsl(" + (200 + i) + ",55%,30%)"); gr.addColorStop(1, "hsl(" + (260 + i) + ",55%,55%)"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.85)"; g.font = "800 64px Segoe UI"; g.textAlign = "center"; g.fillText("FRAGMAN", W / 2, H / 2 + 20); const f = new VideoFrame(cv, { timestamp: Math.round(i * 1e6 / 30) }); enc.encode(f, { keyFrame: i === 0 }); f.close(); }
    await enc.flush(); enc.close(); await window.db.outWrite(MDIR, "ornek_fragman.mp4", MANTIK.mp4.mux({ width: W, height: H, video: fr, avcC }), false);
    const cols = [["#16324f", "#c8102e"], ["#1e5631", "#f2c14e"], ["#3b1f5e", "#e86a92"], ["#5a2d0c", "#f08a24"], ["#0d3b66", "#5bc0eb"]];
    for (const [i, f] of ST().films.entries()) { const p = document.createElement("canvas"); p.width = 800; p.height = 1200; const q = p.getContext("2d"), gr = q.createLinearGradient(0, 0, 0, 1200); gr.addColorStop(0, cols[i % 5][0]); gr.addColorStop(1, cols[i % 5][1]); q.fillStyle = gr; q.fillRect(0, 0, 800, 1200);
      q.fillStyle = "#fff"; q.textAlign = "center"; q.font = "900 84px Segoe UI"; f.name.toLocaleUpperCase("tr-TR").split(" ").forEach((w, k) => q.fillText(w, 400, 520 + k * 96)); q.font = "600 34px Segoe UI"; q.fillText("AFİŞ ÖRNEĞİ", 400, 1120);
      const b = new Uint8Array(await (await new Promise(r => p.toBlob(r, "image/png"))).arrayBuffer()), nm = "afis_" + f.id + ".png"; await window.db.outWrite(MDIR, nm, b, false);
      E.media[fkey(f.name)] = { poster: { name: nm, size: b.length }, trailer: { name: "ornek_fragman.mp4", size: 1 }, info: { w: 1280, h: 720, dur: 3 }, focus: 30 }; }
    E.tpl = "dikey"; E.one = fkey(ST().films[0].name); E.films = []; E.grid = 6; await save("settings", true); })()`);
  await step("ekran_dikey", `go("ekran");`);
  await sleep(1500); await shot("ekran_dikey");
  await step("ekran_izgara", `EST().tpl = "izgara"; drawEkran();`, { el: "#ek_pv", pad: 4 });
  await sleep(1500); await shot("ekran_izgara", { el: "#ek_pv", pad: 4 });
  await step("ekran_yatay", `EST().tpl = "yatay"; drawEkran();`, { el: "#ek_pv", pad: 4 });
  await sleep(1500); await shot("ekran_yatay", { el: "#ek_pv", pad: 4 });
  await step("ekran_duzen", `EST().tpl = "dikey"; EST().adv = true; drawEkran();`);
  await sleep(1500); await shot("ekran_duzen");
  await js(`EST().tpl = "dikey"; EST().adv = false; saveST();`);

  /* ---------- v5.3 vizyon ---------- */
  await step("vizyon_program", `(() => { const H = ST().halls, FL = ST().films, a = MV.fridayOf(today()), rows = [], films = [], hm = m => String(Math.floor(m / 60)).padStart(2, "0") + ":" + String(m % 60).padStart(2, "0");
    const meta = [["2D", "TÜRKÇE", "Örnek Film Dağıtım", 45, 8], ["2D", "TÜRKÇE DUBLAJ", "Uydurma Yapım", 40, 6], ["3D", "ALTYAZILI", "Örnek Film Dağıtım", 55, 10], ["2D", "TÜRKÇE", "Deneme Pictures", 70, 7], ["2D", "TÜRKÇE DUBLAJ", "Uydurma Yapım", 40, 5]];
    H.forEach((h, i) => { const f = FL[i % FL.length], m = meta[i % meta.length], st = Math.ceil((f.dur + 45) / 15) * 15, ts = []; Object.assign(f, { format: m[0], lang: m[1], company: m[2], molaAt: m[3], credits: m[4] });
      for (let t = 11 * 60 + (i % 3) * 30; t <= 21 * 60 + 15 && ts.length < 5; t += st) ts.push(hm(t));
      rows.push({ id: uid("r"), hall: h.id, f: f.id, lang: "", times: ts, late: [] }); films.push({ f: f.id, week: [3, 1, 2, 1, 4][i % 5], files: H.filter((x, k) => k !== (i + 2) % H.length || i === 0).map(x => x.id) }); });
    const sh = rows.find(r => (filmById(r.f) || {}).dur < 100); if (sh) sh.late = ["23:30"];
    const p = { id: uid("v"), a, b: addDays(a, 6), active: true, lateDays: [5, 6], notes: "Salon 2 projektör lambası kontrol edilecek.\\nCumartesi gece seansı için ek görevli yazıldı.", at: new Date().toISOString(), films, rows };
    VZD().progs = [p]; vzSave(p); saveST(); VZP = p.id; VZT = "program"; go("vizyon"); })()`);
  await sleep(400); await js(`window.scrollTo(0, 0); [...document.querySelectorAll("*")].forEach(e => { if (e.scrollTop) e.scrollTop = 0; })`); await shot("vizyon_program");
  /* ---------- v5.4: salon kartları, yeni hafta sihirbazı, kurulum rehberi ---------- */
  await step("vizyon_salonlar", `(() => { VZG = false; drawVz(); const h = [...document.querySelectorAll("#vbody .sbox > h3")].find(e => e.textContent.replace(/^\d+/, "").startsWith("Salonlar")); h.parentElement.scrollIntoView(); })()`);
  await step("vizyon_yeni", `(() => { vzNewDlg(); document.getElementById("vn_next").click(); })()`, { el: "#mg_box", pad: 2 });
  await js(`closeModal()`);
  await step("rehber", `guideOpen(2)`);
  await js(`ST().guide.on = false; drawGuideBar(); delete ST().guide; saveST();`);
  await step("ekran_vizyon", `EST().tpl = "program"; EST().vzProg = VZP; EST().vdir = "yatay"; go("ekran"); drawEkran();`, { el: "#ek_pv", pad: 4 });
  await js(`document.getElementById("ek_pv").scrollIntoView({ block: "center" })`);
  await sleep(1200); await shot("ekran_vizyon", { el: "#ek_pv", pad: 4 });
  /* ---------- v5.5: tema, satır kartı, içerik simgeleri, sosyal medya ---------- */
  await js(`ST().films[0].cw = ["siddet", "olumsuz"]; if (ST().films[1]) ST().films[1].cw = ["cinsel"]; saveST();`);
  await step("ekran_tema", `(() => { const E = EST(); E.theme = "mor_yildiz"; E.pLay = "kart"; E.tbox = "dolu"; E.foot = { phone: false, addr: false, txt: "Seans saatleri değişebilir" }; drawEkran(); document.getElementById("ek_pv").scrollIntoView({ block: "center" }); })()`, { el: "#ek_pv", pad: 4 });
  await sleep(1500); await shot("ekran_tema", { el: "#ek_pv", pad: 4 });
  await step("sosyal_film", `(() => { const E = EST(); E.tpl = "sosyal"; eMigrate(); E.soc.kind = "film"; E.soc.size = "kare"; E.soc.film = fkey(ST().films[0].name); E.theme = "koyu_kirmizi"; drawEkran(); document.getElementById("ek_pv").scrollIntoView({ block: "center" }); })()`, { el: "#ek_pv", pad: 4 });
  await sleep(1500); await shot("sosyal_film", { el: "#ek_pv", pad: 4 });
  /* ---------- v5.6: sosyal yerleşimler ve paylaşım programı ---------- */
  try { const r = await js("(async () => {\n  const E = EST(); E.tpl = \"sosyal\"; eMigrate(); const all = eFilms(), keep = JSON.stringify(E.soc), kt = [E.theme, E.type];\n  const shots = [\n    [\"Sinematik\", { kind: \"film\", size: \"dikey\", lay: { film: \"sinematik\" }, badges: [\"sonhafta\"], title: \"\" }, \"oto\", \"sinema\"],\n    [\"Yüzen kart\", { kind: \"film\", size: \"dikey\", lay: { film: \"kart\" }, title: \"\" }, \"premiyer\", \"prestij\"],\n    [\"Editoryal\", { kind: \"film\", size: \"dikey\", lay: { film: \"editoryal\" }, title: \"\" }, \"festival\", \"modern\"],\n    [\"Afişli liste\", { kind: \"haftalik\", size: \"dikey\", lay: { haftalik: \"afisli\" }, title: \"\" }, \"zumrut\", \"sinema\"],\n    [\"Sade duyuru\", { kind: \"etkinlik\", size: \"dikey\", lay: { etkinlik: \"sade\" }, ev: { kind: \"TİYATRO\", title: \"Örnek Oyun\", sub: \"Örnek Tiyatro Topluluğu\", place: \"Salon 1\", note: \"Biletler gişede\", img: null, dates: [{ d: \"2026-12-12\", t: \"15:00 20:00\" }, { d: \"2026-12-13\", t: \"15:00\" }] } }, \"gece_yarisi\", \"prestij\"],\n  ];\n  const out = [];\n  for (const [name, so, th, ty] of shots) { E.soc = MANTIK.sosyal.normSoc({ ...JSON.parse(keep), ...so }); E.theme = th; E.type = ty; const S = await EM.scene(eCfg(), eHost()); S.draw(3); out.push([name, S.canvas]); S.stop(); }\n  E.soc = MANTIK.sosyal.normSoc({ ...JSON.parse(keep), kind: \"haftalik\", size: \"dikey\", title: \"\" }); E.theme = \"gece_seansi\"; E.type = \"sinema\";\n  { const c = eCarousel()[0]; const S = await EM.scene(c, eHost()); S.draw(3); out.push([\"Kaydırmalı set kapağı\", S.canvas]); S.stop(); }\n  E.soc = JSON.parse(keep); [E.theme, E.type] = kt; saveST();\n  const cw = 300, ch = 410, sh = document.createElement(\"canvas\"); sh.width = out.length * cw; sh.height = ch; const g = sh.getContext(\"2d\"); g.fillStyle = \"#fff\"; g.fillRect(0, 0, sh.width, sh.height);\n  out.forEach(([n, c], i) => { const s = Math.min((cw - 14) / c.width, (ch - 40) / c.height), w = c.width * s, h = c.height * s; g.drawImage(c, i * cw + (cw - w) / 2, 4, w, h); g.fillStyle = \"#222\"; g.font = \"600 20px Segoe UI\"; g.textAlign = \"center\"; g.fillText(n, i * cw + cw / 2, ch - 10); });\n  return { img: sh.toDataURL(\"image/png\") };\n})()"); fs.writeFileSync(path.join(IMG, "sosyal_yerlesim.png"), Buffer.from(r.img.split(",")[1], "base64")); console.log("görüntü: sosyal_yerlesim"); }
  catch (e) { errors.push("sosyal_yerlesim: " + e.message); }
  await step("paylasim_program", `(async () => { const c = SHR(); c.on = true; c.preset = "dengeli"; const t = today(), L = pyPlan(MANTIK.paylasim.weekOf(t));
    for (const it of L) if (it.date < t) c.done[it.id] = { st: it.key === "vizyon" ? "paylasildi" : "uretildi", at: new Date().toISOString() }; saveST();
    VZT = "paylasim"; go("vizyon"); await new Promise(r => setTimeout(r, 500)); document.querySelector("#vbody .rgrid > div").scrollIntoView(); })()`, { el: "#vbody .rgrid > div", pad: 4 });
  // v5.7: canlı salon durumu (ilk seans başladıktan 45 dk sonrası gibi), kısayol kartı, toplu üretim düğmesi
  await step("bugun_canli", `(async () => { go("bugun"); await new Promise(r => setTimeout(r, 400)); const h = ST().halls[0], x = seansList(h.id, today())[0];
    document.getElementById("bg_live").outerHTML = liveHalls(seansOrder(x.t) + 45); })()`, { el: "#bg_live", pad: 4 });
  await step("kisayol_karti", `(async () => { showKeys(); await new Promise(r => setTimeout(r, 300)); })()`, { el: "#mg_box", pad: 2 });
  await js(`closeModal()`);
  await js(`VZT = "program"; SHR().on = false; saveST();`);
  /* ---------- v5.8: Excel'den yapıştırılan vizyon (uydurma), menü panosu ---------- */
  await step("vizyon_excel", `(async () => { go("vizyon"); vzNewDlg(); const w = () => new Promise(r => setTimeout(r, 200)); document.getElementById("vn_next").click(); await w(); document.getElementById("vn_next").click(); await w();
    const H = ["SALON", "KAPASİTE", "FİLM", "SÜRE", "HAFTA", "DİL", "SEANSLAR", "", "", "", "CUM/CTESİ"].join("\\t"), R = (h, f, d, k, l, t, g) => [h, "120", f, d, k, l, ...t, ...Array(4 - t.length).fill(""), g].join("\\t");
    document.getElementById("vw_in").value = [H, R("S1/3D", "YILDIZ YOLCULARI", "128 DK", "1.HAFTA", "ALTYAZILI", ["11:15", "14:00", "18:45", "21:30"], "23:59"), R("S2", "KÜÇÜK KAŞİF", "92 DK", "2.HAFTA", "TÜRKÇE", ["11:00", "13:00", "15:00"], ""), R("S2", "GECE TRENİ", "106 DK", "1.HAFTA", "ALTYAZILI", ["17:30", "20:00"], "22:30")].join("\\n");
    document.getElementById("vw_go").click(); await w(); })()`, { el: "#mg_box", pad: 2 });
  await js(`closeModal()`);
  await step("menu_pano", `(async () => { const m = MNU(), s = MANTIK.menu.starter(); m.items = s.items; m.combos = s.combos; const P = [[90, 110, 130], [40], [15], [35], [80, 105], [55], [30]];
    m.items.forEach((x, i) => x.sizes.forEach((z, j) => z.p = P[i][j])); [200, 230, 280, 400, 220].forEach((p, i) => m.combos[i].price = p); m.title = "MENÜLER"; m.drink.note = "Menülerde içecek: kola ya da dolaptan dilediğiniz içecek";
    Object.assign(m.out, { kind: "pano", size: "tv", theme: "kirmizi", badge: "yildiz", sel: [] }); saveST(); go("menu"); await new Promise(r => setTimeout(r, 900)); document.getElementById("mn_cv").scrollIntoView({ block: "center" }); })()`, { el: "#mn_cv", pad: 4 });
  await js(`EST().tpl = "dikey"; EST().theme = ""; saveST();`);
  await step("ayar_pcyedek", `(async () => { await window.db.backupNow(); go("ayar"); ATAB = "yedek"; drawSet(); await new Promise(r => setTimeout(r, 600)); document.getElementById("pc_on").closest(".sbox").scrollIntoView(); })()`, { el: ".sbox:has(#pc_on)", pad: 6 });
  await step("ayar_envanter", `document.querySelector("table.inv").closest(".sbox").scrollIntoView()`, { el: ".sbox:has(table.inv)", pad: 6 });
  await step("hakkinda_yardim", `(async () => { go("satis"); await showAbout(); document.querySelector('[data-hp="tabela"]').click(); document.getElementById("ab_help").closest(".ab-box").scrollIntoView(); })()`, { el: "#ab_help", pad: 14 });
  await js(`closeModal(); const V = ST().verify; V.mask = true; drawVcode();`);

  { const bh = await js(`(async () => { try { await boardPrep(); } catch (e) {} return boardDoc(seansOrder("13:00")); })()`), bw = new BrowserWindow({ show: false, width: 1280, height: 720, webPreferences: { sandbox: true } });
    try { await bw.loadURL("data:text/html;charset=utf-8," + encodeURIComponent(bh)); await sleep(1300); fs.writeFileSync(path.join(IMG, "seans_panosu.png"), (await bw.webContents.capturePage()).toPNG()); console.log("görüntü: seans_panosu"); }
    catch (e) { errors.push("seans_panosu: " + e.message); } finally { bw.destroy(); } }
  await js(`go("satis")`);
  // arayüzde beklenmeyen hata olduysa (Data\_hata\hata.log) duman testi başarısız
  { const ef = path.join(TMP, "Data", "_hata", "hata.log"); if (fs.existsSync(ef)) { const t = fs.readFileSync(ef, "utf8").trim(); if (t) errors.push("hata günlüğü dolu:\n" + t.split("\n").slice(0, 12).join("\n")); } }

  // yeniden açılışta veri kaybı olmadığını doğrula (kapanış akışı + diskten okuma)
  const counts = await js(`({ s: SALES().length, i: D.invites.tickets.length })`);
  const disk = JSON.parse(fs.readFileSync(path.join(TMP, "Data", "sales.json"), "utf8"));
  if (disk.sales.length !== counts.s) errors.push(`kayıt diske yazılmamış: ${disk.sales.length} / ${counts.s}`);

  // PDF
  const pkg = require(path.join(ROOT, "src", "package.json"));
  const today = new Date().toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
  const html = fs.readFileSync(path.join(KDIR, "kilavuz.html"), "utf8").replace(/\{\{SURUM\}\}/g, pkg.version).replace(/\{\{TARIH\}\}/g, today);
  const build = path.join(KDIR, ".kilavuz_build.html"); fs.writeFileSync(build, html);
  const pw = new BrowserWindow({ show: false, width: 1000, height: 1400, webPreferences: { sandbox: true } });
  await pw.loadFile(build); await sleep(800);
  const missing = await pw.webContents.executeJavaScript(`[...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute("src"))`);
  if (missing.length) errors.push("kılavuzda eksik görüntü: " + missing.join(", "));
  // içindekiler sayfa numaraları + sayfadan taşan içerik denetimi
  const over = await pw.webContents.executeJavaScript(`(() => { const pages = [...document.querySelectorAll(".page")], secs = [...document.querySelectorAll(".page.sec")];
    const toc = document.querySelector(".toc");
    if (toc) toc.innerHTML = secs.map((p, i) => '<a href="#' + p.id + '"><b>' + String(i + 1).padStart(2, "0") + '</b><span class="t">' + p.querySelector("h2").textContent + '</span><span class="p">' + (pages.indexOf(p) + 1) + '</span></a>').join("");
    return pages.map((p, i) => { const f = p.querySelector(".pf"), last = [...p.children].filter(c => c !== f).pop();
      return last && f && last.getBoundingClientRect().bottom > f.getBoundingClientRect().top - 2 ? (p.id || "sayfa " + (i + 1)) : null; }).filter(Boolean); })()`);
  if (over.length) errors.push("sayfadan taşan içerik: " + over.join(", "));
  const pdf = await pw.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true, margins: { marginType: "none" } });
  fs.writeFileSync(path.join(ROOT, "docs", "KULLANIM_KILAVUZU.pdf"), pdf); fs.unlinkSync(build); pw.destroy();
  console.log("PDF:", path.join(ROOT, "docs", "KULLANIM_KILAVUZU.pdf"), Math.round(pdf.length / 1024), "KB");

  // görsel envanter (aynı görüntülerle, kodlarıyla)
  const ehtml = fs.readFileSync(path.join(KDIR, "envanter.html"), "utf8").replace(/\{\{SURUM\}\}/g, pkg.version).replace(/\{\{TARIH\}\}/g, today);
  const ebuild = path.join(KDIR, ".envanter_build.html"); fs.writeFileSync(ebuild, ehtml);
  const ew = new BrowserWindow({ show: false, width: 1000, height: 1400, webPreferences: { sandbox: true } });
  await ew.loadFile(ebuild); await sleep(1200);
  const emiss = await ew.webContents.executeJavaScript(`[...document.images].filter(i => !i.naturalWidth).map(i => i.getAttribute("src"))`);
  if (emiss.length) errors.push("envanterde eksik görüntü: " + emiss.join(", "));
  const epdf = await ew.webContents.printToPDF({ preferCSSPageSize: true, printBackground: true, margins: { marginType: "none" } });
  fs.writeFileSync(path.join(ROOT, "docs", "GORSEL_ENVANTER_V2.pdf"), epdf); fs.unlinkSync(ebuild); ew.destroy();
  console.log("Envanter:", path.join(ROOT, "docs", "GORSEL_ENVANTER_V2.pdf"), Math.round(epdf.length / 1024), "KB");

  // kapanış akışı: pencere kapanınca uygulama da kapanır; sonucu önce yaz
  if (errors.length) console.error("\n" + errors.length + " hata:\n" + errors.join("\n")); else console.log("Tamam.");
  app.on("will-quit", () => { try { fs.rmSync(ROOTTMP, { recursive: true, force: true }); } catch (e) {} if (errors.length) app.exit(1); });
  mainWin.close();
}).catch(e => { console.error(e); app.exit(1); });
