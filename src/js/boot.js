/* ===== Sekmeler ve başlangıç ===== */
/* Satış, Satış Kayıt, Davetiye, Kullan, Dav. Kayıt, Bugün, Vizyon, Ayarlar ve Hakkında her zaman üst menüde; bunlar sığmazsa "Diğer"e girer */
const MORE_TABS = ["gorev", "anons", "rapor", "geri", "tabela", "ekran", "menu"];
/** modüller: kapatılan bölümlerin sekmeleri gizlenir (Ayarlar → Görünüm ve modüller) */
const TAB_MOD = { dolustur: "davetiye", dkullan: "davetiye", dkayit: "davetiye", gorev: "gorev", anons: "anons", bugun: "bugun", geri: "geri", tabela: "tabela", ekran: "ekran", menu: "menu" };
function applyModules() {
  $$("nav button[data-tab]").forEach(b => { const m = TAB_MOD[b.dataset.tab]; b.style.display = m && !mod(m) ? "none" : ""; });
  const dv = !mod("davetiye"), seps = $$("nav > .sep"); if (seps[1]) seps[1].style.display = dv ? "none" : "";
  const cur = $(".tab.on"); if (cur && TAB_MOD[cur.id] && !mod(TAB_MOD[cur.id])) go("satis");
  requestAnimationFrame(fitNav);
}
function go(tab) {
  if (TAB_MOD[tab] && !mod(TAB_MOD[tab])) tab = "satis";
  $$("nav button[data-tab]").forEach(x => x.classList.toggle("on", x.dataset.tab === tab)); $$(".tab").forEach(x => x.classList.toggle("on", x.id === tab));
  const sec = MORE_TABS.includes(tab), lb = sec && $(`nav button[data-tab="${tab}"]`);
  $("#moreBtn").classList.toggle("on", !!sec); $("#moreLbl").textContent = lb ? lb.textContent.trim() : "Diğer"; closeMore();
  if (tab === "satis") drawAll(); if (tab === "skayit") drawRec(); if (tab === "dkayit") drawInv(); if (tab === "rapor") drawRapor(); if (tab === "ayar") drawSet();
  if (tab === "gorev") drawGorev(); if (tab === "anons") drawAnons(); if (tab === "bugun") { drawBugun(); refreshHealth(); } if (tab === "geri") drawGeri(); if (tab === "tabela") drawTabela(); if (tab === "ekran") drawEkran(); if (tab === "menu") drawMenu(); if (tab === "vizyon") drawVz();
  if (tab === "dolustur") { drawPM(); drawLimits(); drawKvkkNote(); } if (tab === "dkullan") { drawPM(); setTimeout(() => $("#u_code").focus(), 50); }
}
$$("nav button[data-tab]").forEach(b => b.onclick = () => go(b.dataset.tab));
/* dar ekranda ikincil sekmeler "Diğer" menüsünde */
function closeMore() { $("#navmore").classList.remove("open"); $("#moreBtn").setAttribute("aria-expanded", "false"); }
/* sekmeler sığıyorsa hepsi üst menüde; sığmıyorsa (dar pencere) Görevler / Anons / Rapor / Ayarlar / Hakkında "Diğer"e girer */
function fitNav() {
  const hd = $("header"), nv = $("#nav"), hs = $("#hstat"); if (!hd || !nv) return;
  hd.classList.remove("navc", "navi");
  const isOver = () => hd.scrollWidth > hd.clientWidth + 1 || nv.scrollWidth > nv.clientWidth + 1 || (hs && nv.getBoundingClientRect().right > hs.getBoundingClientRect().left - 8);
  const over = isOver(); hd.classList.toggle("navc", over); if (!over) closeMore();
  if (over && isOver()) hd.classList.add("navi");                 // sabit sekmeler bile sığmıyorsa yalnızca simgeler (adı üzerine gelince)
  for (const x of document.querySelectorAll("nav button")) if (!x.title) x.title = x.textContent.trim();
}
window.addEventListener("resize", () => requestAnimationFrame(fitNav));
$("#moreBtn").onclick = e => { e.stopPropagation(); const o = !$("#navmore").classList.contains("open"); $("#navmore").classList.toggle("open", o); $("#moreBtn").setAttribute("aria-expanded", String(o)); if (o) { const f = $("#navmore button"); f && f.focus(); } };
document.addEventListener("click", e => { if (!e.target.closest("#navmore") && !e.target.closest("#moreBtn")) closeMore(); });
$$(".pdlg").forEach(a => a.onclick = () => {
  const btn = { satis: "#print", dolustur: "#b_print", dkullan: "#b_uprint" }[a.closest(".tab").id], b = btn && $(btn);
  if (!b || b.disabled) return toast("Önce yazdırılacak fişi hazırlayın");
  FORCE_DLG = true; b.click();
});
function dailyChores() {                       // iş günü değişince ve açılışta
  snapOcc(); save("sales");
  const n = purgePhones(ST().privacy.phoneDays);
  if (n) { save("invites"); logAct("kvkk", `${n} davetiyenin telefon numarası saklama süresi dolduğu için silindi`); }
}
function tick() {
  const d = new Date(); $("#clock").textContent = pad(d.getHours()) + ":" + pad(d.getMinutes()); $("#dayname").textContent = d.toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" });
  const t = today();
  if (tick.d && tick.d !== t) { S.tariff = null; S.extraTimes = {}; if (S.day && S.day <= t) S.day = null; applyPriceChanges(); dailyChores(); drawNote(); if ($("#satis.on")) { S.time = nextTime(); drawAll(); } }
  tick.d = t; if (d.getSeconds() === 0 && $("#satis.on")) { drawTimes(); drawMapTitle(); } if (d.getSeconds() === 0) drawVcode();
  if (d.getSeconds() === 30 && d.getMinutes() % 2 === 0) refreshHealth();               // yedek sağlığı: 2 dakikada bir
  if (d.getSeconds() === 5 && $("#bugun.on")) drawBugun();
  anTick();
}
let rsz; window.addEventListener("resize", () => { clearTimeout(rsz); rsz = setTimeout(() => { if (D && D.settings && S.hall && $("#satis.on")) drawMap(); }, 80); });   // ilk açılış seçim ekranında henüz ayar / salon yok
document.addEventListener("keydown", e => { if (e.key === "Escape") { closeMore(); $$(".modal.on").forEach(m => { if (m.id === "mg" && $("#mg_box").dataset.lock) return; if (m.id !== "mc" || $("#mc_n").style.display !== "none") m.classList.remove("on"); }); } });
window.db.onFlush(async () => { try { await flushAll(); } finally { window.db.flushed(); } });
/* hata günlüğü: arayüzdeki beklenmeyen hatalar Data\_hata\hata.log'a yazılır (Ayarlar → Yedek & Veri → Hata günlüğü) */
/* kullanıcıya da söylenir (dakikada en fazla bir kez): kayıtlar güvende, ayrıntı destek paketinde */
const errTell = () => { if (Date.now() - (errTell.t || 0) < 60e3 || !D || !D.settings) return; errTell.t = Date.now(); toast("Beklenmeyen bir hata oldu; kayıtlarınız güvende. Sürerse: Ayarlar → Yedek & Veri → Destek paketi", 6000); };
window.addEventListener("error", e => { try { window.db.logError("arayüz", `${e.message} @ ${String(e.filename || "").split("/").pop()}:${e.lineno}:${e.colno}${e.error && e.error.stack ? "\n" + e.error.stack : ""}`); } catch (x) {} errTell(); });
window.addEventListener("unhandledrejection", e => { try { window.db.logError("arayüz (söz)", (e.reason && (e.reason.stack || e.reason.message)) || String(e.reason)); } catch (x) {} errTell(); });

(async () => {
  D = await window.db.load(); LOGO = D.meta.logo;
  let startMode = "";
  if (D.meta.empty) startMode = await startChooser(D.meta.sources || []);   // kayıt yok: bu bilgisayardaki kayıt / kayıt aktar / sıfırdan / adım adım kurulum
  const first = !D.settings;
  const fromVer = D.settings && !D.settings.legacy ? D.settings.v || 3 : D.settings && D.settings.legacy ? 2 : 0;
  // veri kontrolü: tutarsız kayıtlar düzeltilmeden önce mevcut hâl yedeklenir
  const fixes = MD.checkData(D, ymd); if (fixes.length) { try { await window.db.backupNow(); } catch (e) {} D.meta.fixes = fixes; }
  normSettings(); normSales(); normInvites(); normTasks();
  if (fixes.length) logAct("veri kontrolü", fixes.join(" · "));
  applyTheme(ST().ui.theme); applyTouch(); applyTextScale();
  if (D.meta.migrated) logAct("aktarma", "Eski sürüm kayıtları (v2) aktarıldı");
  if (D.meta.imported && D.meta.imported.kind !== "v2") { logAct("aktarma", `Kayıtlar alındı: ${D.meta.imported.from}${fromVer && fromVer < DATA_VER ? ` (v${fromVer} → v${DATA_VER})` : ""}`); setTimeout(() => toast("Kayıtlar alındı ve bu sürüme uyarlandı", 5000), 300); }
  for (const r of D.meta.recovered || []) logAct("kurtarma", `${r.file} bozuktu; ${r.from ? r.from + " dosyasından geri yüklendi" : "boş olarak açıldı"}`);
  applyPriceChanges(); dailyChores(); anRestore();
  await save("settings", true); await save("sales", true); await save("invites", true); await save("tasks", true);
  if (fixes.length) await save("log", true);
  refreshBrand(); applyModules(); drawVcode(); drawThSeg(); geriBadge(); fitNav(); $("#hlogo").addEventListener("load", fitNav);
  S.hall = ST().halls[0] && ST().halls[0].id; S.time = nextTime(); resetCounts();
  drawAll(); drawNote(); setExp("m1"); tick(); setInterval(tick, 1000);
  if (first && startMode === "guide") guideStart();
  else if (first || !ST().setupDone) setupWizard(true);
  else if (ST().guide && ST().guide.on) drawGuideBar();          // yarım kalan rehber kaldığı adımdan sürer
  if (D.meta.migrated) toast("Eski sürümdeki tüm kayıtlar bu programa aktarıldı", 5000);
  if ((D.meta.recovered || []).length) confirmBox(`Bazı kayıt dosyaları bozuk bulundu ve onarıldı:\n${D.meta.recovered.map(r => `• ${r.file}: ${r.from ? r.from + " ile geri yüklendi" : "kurtarılamadı, boş açıldı"}`).join("\n")}`, null, { yes: "Tamam", cls: "dark", noCancel: true });
  if (!D.meta.portable) toast("Uyarı: uygulama klasörüne yazılamıyor, kayıtlar geçici konumda (Ayarlar → Yedek & Veri)", 7000);
  if (fixes.length && !(D.meta.recovered || []).length) confirmBox(`Açılışta veri kontrolü yapıldı ve şunlar düzeltildi:\n${fixes.map(f => "• " + f).join("\n")}\n\nDüzeltmeden önceki hâl Yedek klasörüne alındı.`, null, { yes: "Tamam", cls: "dark", noCancel: true });
  refreshHealth();
})();
