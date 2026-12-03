/* ===== HAKKINDA ===== */
const ABOUT = { author: "Ömer Yasir Oğuz", site: "https://omeryasiroguz.com/", repo: "https://github.com/0merOGZ/sinema" };
async function showAbout() {
  let info = {}; try { info = await window.db.appInfo(); } catch (e) {}
  const B = ST().brand;
  modal(`<div class="about">
   <div class="ab-head"><img src="${LOGO}" class="${D.meta.customLogo ? "custom" : ""}" alt=""><div><div class="ab-name">${esc(B.appName || "Sinema Bilet")}</div><div class="ab-ver">Sürüm ${esc(info.version || "")} · Sinema bilet & davetiye sistemi</div></div></div>
   <div class="ab-box"><b>Amaç</b><p>Bu uygulama <b>ticari bir ürün değildir ve para kazanma amacı taşımaz.</b> İş yerinde gişe, davetiye, görev ve anons işlerini hızlandırmak, hataları azaltmak ve <b>verimliliği artırmak</b> amacıyla geliştirilmiştir.</p></div>
   <div class="ab-box"><b>Yapay zekâ</b><p>Uygulamanın tasarımı ve kodlanmasında <b>yapay zekâ (AI) desteği</b> kullanılmıştır.</p></div>
   <div class="ab-box"><b>Lisans</b><p>PolyForm Noncommercial 1.0.0: ticari olmayan amaçlarla ücretsiz kullanılabilir, değiştirilebilir ve paylaşılabilir; satılamaz.</p></div>
   <div class="ab-box ab-me"><b>Geliştiren</b><div class="ab-author">${ABOUT.author}</div>
     <p>İletişim ve iş birliği için:</p><a class="ab-link" id="ab_site">${ABOUT.site.replace(/^https:\/\//, "").replace(/\/$/, "")} ↗</a></div>
   <div class="ab-box"><b>Nasıl kullanılır</b><div id="ab_help"></div></div>
   <div class="ab-box"><b>Sürüm geçmişi</b>${surumHTML()}</div>
   <div class="ab-up"><button class="btn" id="ab_up">${ic("update")}Güncellemeleri kontrol et</button><span class="small" id="ab_upr">İnternet yalnızca bu düğmeye basınca kullanılır.</span></div>
   <div class="small" style="margin-top:12px">Çalışma ortamı: Electron ${esc(info.electron || "")} · ${esc(info.arch || "")} · Kayıtlar: ${esc(D.meta.dataDir || "")}</div>
   <div class="row2" style="margin-top:14px"><button class="btn dark" onclick="closeModal()">Kapat</button></div></div>`, 780);
  { const hb = $("#ab_help"), cur = ($(".tab.on") || {}).id; hb.innerHTML = helpHTML(cur === "dolustur" || HELP.some(x => x[0] === cur) ? cur : "satis"); bindHelp(hb); }
  $("#ab_site").onclick = () => window.db.openExternal(ABOUT.site);
  $("#ab_up").onclick = async () => {
    const out = $("#ab_upr"); out.textContent = "Kontrol ediliyor…";
    const r = await window.db.checkUpdate();
    if (!r.ok) { out.innerHTML = `${esc(errText(r.err || "Kontrol edilemedi", "guncel"))}. <a class="lnk" id="ab_rel">Sürümler sayfası</a>`; }
    else if (r.none) { out.innerHTML = `Henüz yayınlanmış sürüm yok. <a class="lnk" id="ab_rel">Sürümler sayfası</a>`; }
    else if (r.newer) { out.innerHTML = `<b>Yeni sürüm var: ${esc(r.latest)}</b> (sizdeki ${esc(r.current)}). <a class="lnk" id="ab_go">Ayarlar → Güncelleme'den indir ve kur</a>`; }
    else { out.textContent = `Güncelsiniz (sürüm ${r.current}).`; }
    const a = $("#ab_rel"); if (a) a.onclick = () => window.db.openExternal(r.url || r.page);
    const g = $("#ab_go"); if (g) g.onclick = () => { closeModal(); go("ayar"); ATAB = "guncel"; drawSet(); };
  };
}
$("#aboutBtn").onclick = () => { closeMore(); showAbout(); };
