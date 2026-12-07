/* ===== v5.4: KURULUM REHBERİ — yeni işletme için 9 adım =====
   Ekranın altında bir çubuk olarak durur; her adım ilgili ayar ekranını açar (ayarlar orada, gerçek ekranında yapılır).
   İleri / Geri / Sonra yap. Sonraya bırakılan adımlar Bugün → Yapılacaklar'da görünür. Ayarlar → Görünüm ve modüller'den yeniden açılır.
   Durum: ST().guide = { on, step, done: [id], skip: [id], finished } — yalnızca rehberi açanlarda vardır (eski kurulumlar etkilenmez). */
const GUIDE = [
  { id: "isletme", t: "İşletme bilgileri", at: "genel", box: "Marka ve metinler",
    d: "Sinema adı, şube, uygulama adı ve fişteki karşılama yazısı. Adres ve telefon isteğe bağlı. Değişiklikler kutudan çıkınca kaydedilir." },
  { id: "logo", t: "Logo", at: "genel", box: "Logo", opt: true,
    d: "İsteğe bağlı. Önerilen: 600 × 200 piksel, siyah PNG. Termal yazıcı siyah-beyaz basar; renkli logo gri tonlara döner.",
    act: [["Fişte nasıl görünür?", () => { ATAB = "fis"; drawSet(); }]] },
  { id: "salon", t: "Salon sayısı ve yerleşim", at: "salon",
    d: "Her salon için sıra ve koltuk sayısını girin; sihirbaz perde, koridor ve merdiveni yerleştirir. Sonra koltuklara tek tek dokunup kapatabilir ya da tip verebilirsiniz.",
    act: [["Salon ekle (sihirbaz)", () => hallWizard()], ["Örnek salonları yükle", () => guideSampleHalls()]], check: () => ST().halls.length > 0, miss: "Henüz salon yok" },
  { id: "koltuk", t: "Koltuk tipleri", at: "fiyat", box: "Koltuk tipleri ve ek ücret", opt: true,
    d: "İsteğe bağlı: VIP, yataklı, çift ve engelli koltuk adları ile koltuk başına ek ücret. Hangi koltuğun ne olduğu Salonlar'da işaretlenir." },
  { id: "fiyat", t: "Fiyatlar", at: "fiyat", box: "Bilet türleri",
    d: "Bilet türleri (Tam, Öğrenci…), tarifeler ve hangi günün hangi tarifeyle satılacağı. Şablondaki fiyatlar örnektir; kendi fiyatlarınızı girin." },
  { id: "yazdir", t: "Yazdırma", at: "yazdir",
    d: "Yazdırma yolu, yazıcı ve kâğıt genişliği. Test fişi yalnızca siz \"Test fişi\" düğmesine basınca basılır." },
  { id: "modul", t: "Modüller", at: "gorunum", box: "Modüller", opt: true,
    d: "Kullanmayacağınız bölümleri kapatın (davetiye, görevler, anons…). Kapatılan bölümün kayıtları silinmez; sonra yeniden açılabilir." },
  { id: "yedek", t: "Yedek", at: "yedek",
    d: "İkinci yedek konumu (ör. başka bir bellek) ve Belgeler'deki saatlik bilgisayar yedeği. Kayıtlar her değişiklikte program klasörüne de yedeklenir." },
  { id: "vizyon", t: "İlk vizyon programı", tab: "vizyon",
    d: "Haftanın filmlerini ve seanslarını girip satışa aktarın. Sabit programla çalışacaksanız bu adımı sonraya bırakabilirsiniz.",
    act: [["Yeni program sihirbazını aç", () => vzNewDlg()]],
    check: () => VZD().progs.some(p => p.active), miss: "Satışa aktarılmış vizyon programı yok" },
];
const GD = () => ST().guide;
/** ilk açılışta "Sıfırdan, adım adım kurulum": salonlar boş başlar, rehber açılır */
function guideStart() {
  const s = ST(); s.halls = []; s.schedule = {}; s.setupDone = true;
  s.guide = { on: true, step: 0, done: [], skip: [], finished: "" }; saveST();
  logAct("ayar", "Kurulum rehberi başlatıldı"); refreshBrand(); guideShow(0);
}
/** Ayarlar → Görünüm ve modüller'den ya da Yapılacaklar'dan aç (kayıtlara dokunmaz) */
function guideOpen(i) {
  if (!GD()) ST().guide = { on: true, step: 0, done: [], skip: [], finished: "" };
  const G = GD(); if (i == null) { i = GUIDE.findIndex(x => !G.done.includes(x.id)); if (i < 0) i = 0; }
  guideShow(i);
}
function guideShow(i) {
  const G = GD(); G.on = true; G.step = Math.max(0, Math.min(GUIDE.length - 1, i)); saveST();
  const x = GUIDE[G.step];
  if (x.tab === "vizyon") { VZT = "program"; go("vizyon"); }
  else { go("ayar"); ATAB = x.at; drawSet(); }
  drawGuideBar();
  if (x.box) setTimeout(() => { const h = [...document.querySelectorAll("#abody .sbox > h3")].find(e => e.textContent.replace(/^\d+/, "").trim().startsWith(x.box)); if (h) { h.parentElement.scrollIntoView({ block: "start", behavior: "smooth" }); h.parentElement.classList.add("gfocus"); setTimeout(() => h.parentElement.classList.remove("gfocus"), 2400); } }, 60);
}
function drawGuideBar() {
  let el = $("#guidebar"); const G = GD();
  if (!G || !G.on) { if (el) el.remove(); document.body.classList.remove("gon"); return; }
  if (!el) { el = document.createElement("div"); el.id = "guidebar"; el.setAttribute("role", "region"); el.setAttribute("aria-label", "Kurulum rehberi"); document.body.appendChild(el); }
  document.body.classList.add("gon");
  const i = G.step, x = GUIDE[i], n = GUIDE.length, last = i === n - 1;
  el.innerHTML = `<div class="gb-top"><b>Kurulum rehberi · Adım ${i + 1}/${n}</b>
      <div class="gb-steps">${GUIDE.map((s, k) => `<button data-gs="${k}" class="${k === i ? "on" : ""} ${G.done.includes(s.id) ? "ok" : G.skip.includes(s.id) ? "sk" : ""}" title="${k + 1}. ${esc(s.t)}${G.done.includes(s.id) ? " (tamam)" : G.skip.includes(s.id) ? " (sonraya bırakıldı)" : ""}">${G.done.includes(s.id) ? "✓" : k + 1}</button>`).join("")}</div>
      <button class="btn sm" id="gb_x" title="Rehberi kapat; kalan adımlar Bugün → Yapılacaklar'da görünür">Rehberi kapat</button></div>
    <div class="gb-bar"><i style="width:${Math.round((i + 1) / n * 100)}%"></i></div>
    <div class="gb-body"><div><h3>${i + 1}. ${esc(x.t)}${x.opt ? ` <span class="pill">isteğe bağlı</span>` : ""}</h3><p>${esc(x.d)}</p>
      ${(x.act || []).length ? `<div class="inl">${x.act.map((a, k) => `<button class="btn sm" data-ga="${k}">${esc(a[0])}</button>`).join("")}</div>` : ""}</div>
      <div class="gb-nav"><button class="btn" id="gb_b" ${i === 0 ? "disabled" : ""}>Geri</button><button class="btn" id="gb_s">Sonra yap</button><button class="btn dark" id="gb_n">${last ? "Bitir" : "İleri"}</button></div></div>`;
  bind("[data-gs]", "onclick", e => guideShow(+e.dataset.gs));
  bind("[data-ga]", "onclick", e => x.act[+e.dataset.ga][1]());
  $("#gb_b").onclick = () => guideShow(i - 1);
  $("#gb_s").onclick = () => guideStep(i, false);
  $("#gb_n").onclick = () => guideStep(i, true);
  $("#gb_x").onclick = () => guideFinish();
}
/** adımı tamamla (ok) ya da sonraya bırak; zorunlu kontrolü tutmayan "İleri" de sonraya bırakılır */
function guideStep(i, ok) {
  const G = GD(), x = GUIDE[i];
  if (ok && x.check && !x.check()) { ok = false; toast(`${x.miss}: adım Yapılacaklar'a eklendi`, 4000); }
  G.done = G.done.filter(k => k !== x.id); G.skip = G.skip.filter(k => k !== x.id);
  (ok ? G.done : G.skip).push(x.id); saveST();
  if (i < GUIDE.length - 1) guideShow(i + 1); else guideFinish();
}
function guideFinish() {
  const G = GD(); G.on = false; G.finished = new Date().toISOString();
  for (const s of GUIDE) if (!G.done.includes(s.id) && !G.skip.includes(s.id)) G.skip.push(s.id);
  saveST(); drawGuideBar(); logAct("ayar", `Kurulum rehberi kapatıldı (${G.done.length}/${GUIDE.length} adım tamam)`);
  const left = guideTodos();
  modal(`<div class="mh"><b>${left.length ? "Kurulum rehberi kapatıldı" : "Kurulum tamamlandı"}</b></div>
    ${left.length ? `<div class="small">Sonraya bırakılan adımlar <b>Bugün → Yapılacaklar</b>'da duruyor; oradan ya da Ayarlar → Görünüm ve modüller'den rehberi yeniden açabilirsiniz.</div>
      <ul class="alerts" style="margin-top:10px">${left.map(t => `<li>${ic("info")}<span>${GUIDE.indexOf(t) + 1}. ${esc(t.t)}</span></li>`).join("")}</ul>`
      : `<div class="banner okb">${ic("check")} Bütün adımlar tamam. İyi satışlar!</div>`}
    <div class="row2" style="margin-top:14px"><button class="btn dark big1" id="gf_s">${ic("ticket")}Satışa git</button><button class="btn big1" id="gf_b">${ic("home")}Bugün</button></div>`, 620);
  $("#gf_s").onclick = () => { closeModal(); go("satis"); };
  $("#gf_b").onclick = () => { closeModal(); go("bugun"); };
}
/** Bugün → Yapılacaklar: sonraya bırakılmış (ve hâlâ yapılmamış) rehber adımları */
function guideTodos() {
  const G = D && D.settings && GD(); if (!G) return [];
  return GUIDE.filter(s => G.skip.includes(s.id) && !G.done.includes(s.id));
}
function guideTodoDone(id) { const G = GD(); if (!G) return; G.skip = G.skip.filter(k => k !== id); if (!G.done.includes(id)) G.done.push(id); saveST(); logAct("ayar", `Yapılacak tamamlandı: ${(GUIDE.find(s => s.id === id) || {}).t}`); }
function guideSampleHalls() {
  const go2 = () => { ST().halls = clone(DEF.halls); ST().schedule = {}; fillSchedule(ST()); AHALL = ST().halls[0] && ST().halls[0].id; saveST(); logAct("salon", `Örnek salonlar yüklendi (${ST().halls.length})`); ATAB = "salon"; drawSet(); drawGuideBar(); toast("Örnek salonlar yüklendi; adlarını ve koltuklarını kendinize göre düzenleyin", 5000); };
  if (ST().halls.length) confirmBox(`Mevcut ${ST().halls.length} salonun yerine örnek salonlar yüklensin mi?`, go2, { yes: "Yükle" }); else go2();
}
