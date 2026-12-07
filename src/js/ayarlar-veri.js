/* ===== AYARLAR → Yedek & Veri, Güncelleme, İşlem geçmişi, ilk kurulum sihirbazı (v5.7'de ayarlar.js'ten ayrıldı) ===== */
/* ---------- Yedek & Veri ---------- */
AT.yedek = async () => {
  const m = D.meta, bs = await window.db.listBackups(), er = await window.db.errInfo(), arc = await window.db.archiveList();
  const curY = +today().slice(0, 4), yrs = {}; SALES().forEach(s => { const y = +s.bday.slice(0, 4); if (y < curY) yrs[y] = (yrs[y] || 0) + 1; });
  const hi = await window.db.backupInfo(), pc = await window.db.pcBackupInfo(), inv = await window.db.dataInventory();
  if (ATAB !== "yedek") return;   // bu arada başka alt sekmeye geçildiyse çizme
  const HW = healthWarnings();
  $("#abody").innerHTML = (m.portable ? "" : `<div class="banner red" style="max-width:1200px;margin-bottom:12px">Uygulama klasörüne yazılamıyor (salt okunur konum). Kayıtlar geçici olarak bu bilgisayarda tutuluyor: ${esc(m.dataDir)}. Programı belleğe/yazılabilir bir klasöre kopyalayıp oradan açın.</div>`)
  + box("Yedek sağlığı", `<div class="det" style="grid-template-columns:200px 1fr;margin-top:0"><b>Son başarılı yedek</b><span>${hi.lastOk ? dt(hi.lastOk) : "—"}${hi.pending ? " · sıradaki yedek planlandı" : ""}</span><b>Son yedek hatası</b><span>${hi.err ? `<b class="redt">${esc(errText(hi.err, "yedek"))}</b>` : "yok"}</span>
      <b>Boş yer</b><span>${hi.free == null ? "—" : Math.round(hi.free / 1048576).toLocaleString("tr-TR") + " MB"}</span><b>Kayıt yazma</b><span>${SAVE_FAIL ? `<b class="redt">YAZILAMIYOR: ${esc(errText(SAVE_FAIL.err, "kayit"))}</b>` : "sorunsuz"}</span></div>
     ${HW.length ? `<ul class="alerts">${HW.map(w => `<li class="${w.red ? "red" : ""}">${ic("warn")}<span>${esc(w.t)}</span></li>`).join("")}</ul>` : ""}
     <div class="row2" style="margin-top:10px;max-width:760px"><button class="btn" id="bk_v">${ic("shield")}Yedekleri doğrula</button></div>
     <div class="hint">Kayıt yazılamazsa (bellek çıkarıldı, disk doldu) üstte kırmızı uyarı çıkar ve fiş basmadan önce sorulur. Yedekler değişiklikten en geç 10 dakika sonra ve kapanışta alınır.</div>`)
  + box("Kayıtların yeri", `<div class="det" style="grid-template-columns:170px 1fr;margin-top:0"><b>Ana kayıtlar</b><span style="word-break:break-all">${esc(m.dataDir)}</span><b>Yedekler</b><span style="word-break:break-all">${esc(m.backupDir)}</span><b>Bilgisayar</b><span>${esc(m.host)}</span></div>
     <div class="row2" style="margin-top:12px;max-width:760px"><button class="btn" id="of_d">Data klasörünü aç</button><button class="btn" id="of_b">Yedek klasörünü aç</button><button class="btn dark" id="bk_n">Şimdi yedekle</button></div>
     <div class="hint">Tüm kayıtlar programın yanındaki <b>Data</b> klasöründe durur (settings, sales, invites, notes, tasks, log .json). Belleği hangi bilgisayara takarsanız kayıtlar onunla gelir. Değişiklik olduğunda günlük ve haftalık yedek kendiliğinden alınır (en fazla 10 dakikada bir; son 14 gün + 12 hafta). Programı kapatınca ve "Şimdi yedekle" ile hemen yedek alınır.</div>`)
  + box("İkinci yedek konumu", `<div class="inl"><span style="word-break:break-all;flex:1">${ST().backup2 ? esc(ST().backup2) : `<span class="small">Seçilmedi</span>`}</span><button class="btn" id="b2_c">Klasör seç…</button>${ST().backup2 ? `<button class="btn danger" id="b2_x">Kaldır</button>` : ""}</div>
     <div class="hint">İsteğe bağlı: bilgisayarın diski, ağ klasörü veya ikinci bir bellek. Klasör o an erişilebilirse yedekler oraya da kopyalanır.</div>`)
  + box("Bilgisayar içi yedek (saatlik)", `<div class="inl"><label><input type="checkbox" id="pc_on" ${pc.on ? "checked" : ""}> Her saat bu bilgisayarın Belgeler klasörüne yedekle</label>${pc.on ? `<button class="btn sm" id="pc_o">${ic("folder")}Klasörü aç</button>` : ""}</div>
     ${pc.on ? `<div class="det" style="grid-template-columns:170px 1fr"><b>Klasör</b><span style="word-break:break-all" title="${esc(pc.dir)}">${esc(pc.label || pc.dir)}</span><b>Son yedek</b><span>${pc.last ? dt(pc.last) : "henüz yok (açılıştan 1,5 dk sonra alınır)"}</span>${pc.err ? `<b>Hata</b><span><b class="redt">${esc(errText(pc.err, "yedek"))}</b></span>` : ""}</div>
     <table class="ed" style="margin-top:10px;max-width:860px"><thead><tr><th>Dosya</th><th>Ne zaman</th><th>Boyut</th><th></th></tr></thead><tbody>${pc.files.map(f => `<tr><td><b>${{ cur: "Güncel", prev: "Önceki günün son yedeği", week: "Haftanın ilk yedeği" }[f.k]}</b><div class="small">${esc(f.f)}</div></td><td>${f.at ? dt(f.at) : "—"}</td><td>${f.size ? (f.size / 1024).toFixed(0) + " KB" : ""}</td><td>${f.at ? `<button class="btn sm" data-pcr="${esc(f.f)}">Bu yedeğe dön</button>` : ""}</td></tr>`).join("")}</tbody></table>` : ""}
     <div class="hint">Program bellekte dursa bile kayıtların bir kopyası bu bilgisayarda kalır. <b>Güncel</b> her saat (kayıt değiştiyse) yenilenir; gün değişince dünün son hâli <b>önceki gün</b> olur; her haftanın ilk yedeği ayrıca saklanır. Bellek kaybolursa programı yeni belleğe kopyalayıp açın: ilk açılışta "Bu bilgisayardaki saatlik yedekle devam et" seçeneği çıkar.</div>`)
  + box("Kayıtları taşı (başka bilgisayar / bellek)", `<div class="row2" style="max-width:760px"><button class="btn dark" id="dt_x">${ic("download")}Kayıtları başka konuma kaydet…</button><button class="btn" id="dt_i">${ic("repeat")}Başka konumdan kayıt al…</button></div>
     <div class="hint"><b>Kaydet:</b> tüm kayıtlar (satışlar, davetiyeler, ayarlar, görevler, notlar, logo, anons sesleri) seçtiğiniz yerde "Sinema Bilet Veri &lt;tarih&gt;" klasörüne kopyalanır. <b>Al:</b> başka bilgisayarda bu klasörü (ya da eski sürümün program klasörünü / Data klasörünü) seçin; önizlemeden sonra kayıtlar bu programa alınır ve aynı kayıtlarla devam edilir. Almadan önce şu anki kayıtların kopyası Yedek klasörüne konur.</div>`)
  + box("Arşiv (geçmiş yıllar)", `${Object.keys(yrs).length ? `<div class="inl">${Object.keys(yrs).sort().map(y => `<button class="btn sm" data-arc="${y}">${y} yılını arşivle (${yrs[y]} satış)</button>`).join("")}</div>` : `<div class="small">Arşivlenecek geçmiş yıl satışı yok.</div>`}
     ${arc.length ? `<table class="ed" style="margin-top:10px;max-width:860px"><thead><tr><th>Arşiv</th><th>Satış</th><th>Boyut</th><th></th></tr></thead><tbody>${arc.map(a => `<tr><td><b>${a.year}</b></td><td>${a.n}</td><td>${(a.size / 1024).toFixed(0)} KB</td><td style="white-space:nowrap"><button class="btn sm dark" data-arv="${a.year}">${ic("eye")}Rapor</button><button class="btn sm" data-arx="${a.year}">${ic("download")}Excel'e aktar</button><button class="btn sm" data-arb="${a.year}">Geri al</button></td></tr>`).join("")}</tbody></table>` : ""}
     <div class="hint">Satışlar her fişte tek dosyaya (sales.json) yazılır; yıllar geçtikçe dosya büyür ve yazma yavaşlar. Geçmiş bir yılı arşivlemek o yılın satışlarını <b>Data\\Arsiv\\satis-YIL.json</b> dosyasına taşır: kayıt silinmez, yedeklenir ve buradan Excel'e aktarılabilir; Satış Kayıt ve Rapor ekranları yalnızca arşivlenmemiş yılları gösterir.</div>`)
  + box("Hata günlüğü ve destek", `<div class="inl"><span>${er.count ? `<b>${er.count}</b> kayıt` : "Kayıtlı hata yok."}</span>${er.count ? `<button class="btn sm" id="er_x">${ic("download")}Masaüstüne kaydet</button><button class="btn sm danger" id="er_c">Temizle</button>` : ""}<button class="btn sm dark" id="er_sp">${ic("shield")}Destek paketi oluştur</button></div>
     ${er.last.length ? `<pre class="errl">${esc(er.last.join("\n"))}</pre>` : ""}
     <div class="hint">Beklenmeyen hatalar ve çökmeler <b>Data\\_hata\\hata.log</b> dosyasına yazılır. Bir sorun olursa "Masaüstüne kaydet" ile oluşan dosyayı geliştiriciye gönderin; kişisel kayıt (satış, davetiye) içermez.</div>`)
  + inventoryBox(inv, arc, er)
  + box("Kişisel veriler (KVKK)", `<div class="inl"><span>İşi biten davetiyelerin (kullanıldı, süresi doldu, iptal) telefon numarasını</span><select id="kv_d">${[[30, "30 gün"], [90, "90 gün"], [180, "180 gün"], [365, "1 yıl"], [0, "hiç silme"]].map(([v, l]) => `<option value="${v}" ${ST().privacy.phoneDays === v ? "selected" : ""}>${l}</option>`).join("")}</select><span>sonra sil.</span><button class="btn sm" id="kv_now">Şimdi uygula</button></div>
     <div class="hint">Telefon isteğe bağlıdır; yalnızca gerekliyse alın. Ad, kod ve kullanım bilgileri kayıt için kalır; telefon numarası belirtilen süre sonunda kalıcı olarak silinir (yedeklerden de 12 hafta içinde çıkar). Kayıtlar USB bellekte şifresiz durur: belleği güvenli yerde saklayın.</div>`)
  + box("Excel'e aktar", `<div class="row2" style="max-width:420px"><button class="btn dark" id="ex_o">${ic("download")}Masaüstüne Excel kaydet…</button></div>`)
  + box("Yedekten geri yükle", bs.length ? `<table class="ed"><thead><tr><th>Yedek</th><th>Tarih</th><th>Boyut</th><th></th></tr></thead><tbody>${bs.slice(0, 30).map(b => `<tr><td>${esc(b.f)}</td><td>${dt(b.at)}</td><td>${(b.size / 1024).toFixed(0)} KB</td><td><button class="btn sm" data-rs="${esc(b.f)}">Geri yükle</button></td></tr>`).join("")}</tbody></table>` : `<div class="small">Henüz yedek yok.</div>`);
  $("#of_d").onclick = () => window.db.openFolder("data"); $("#of_b").onclick = () => window.db.openFolder("backup");
  $("#bk_n").onclick = async () => { toast(await window.db.backupNow() ? "Yedek alındı" : "Yedek alınamadı"); AT.yedek(); };
  $("#b2_c").onclick = async () => { const p = await window.db.chooseBackup2(); if (p) { ST().backup2 = p; await save("settings", true); await window.db.backupNow(); toast("İkinci konuma da yedeklendi"); AT.yedek(); } };
  if ($("#b2_x")) $("#b2_x").onclick = () => { ST().backup2 = ""; saveST(); AT.yedek(); };
  $("#ex_o").onclick = () => exportDialog({ period: "m1" });
  $("#pc_on").onchange = async e => { ST().backupPc = e.target.checked; await save("settings", true); const r = await window.db.pcBackupSet(e.target.checked);
    logAct("yedek", `Bilgisayar içi saatlik yedek ${e.target.checked ? "açıldı" : "kapatıldı"}`); if (r && r.err) toast("Yedek alınamadı: " + errText(r.err, "yedek"), 8000); AT.yedek(); };
  bind("[data-dlc]", "onclick", e => deleteDialog({ cat: e.dataset.dlc }));
  if ($("#pc_o")) $("#pc_o").onclick = () => window.db.pcBackupOpen();
  bind("[data-pcr]", "onclick", e => { const f = e.dataset.pcr, info = pc.files.find(x => x.f === f);
    confirmBox(`Kayıtlar "${f}" yedeğindeki hâline (${dt(info.at)}) döndürülsün mü?
Şu anki kayıtlar önce Yedek klasörüne ayrıca kopyalanır; sonra program yenilenir.`, async () => {
      await flushAll(); const r = await window.db.pcBackupRestore(f);
      if (r.ok) { toast("Yedek yüklendi, yenileniyor…"); setTimeout(() => location.reload(), 600); } else toast("Yedek okunamadı", 5000); }, { yes: "Bu yedeğe dön", cls: "dark" }); });
  $("#dt_x").onclick = exportDataUI; $("#dt_i").onclick = importDataUI;
  bind("[data-arc]", "onclick", e => { const y = e.dataset.arc; confirmBox(`${y} yılının ${yrs[y]} satışı arşive taşınsın mı?\nKayıtlar silinmez: Data\\Arsiv\\satis-${y}.json dosyasına alınır ve buradan Excel'e aktarılabilir. Satış Kayıt ve Rapor ekranlarında artık görünmez.`, async () => {
    await flushAll(); await window.db.backupNow(); const rows = SALES().filter(s => s.bday.startsWith(y + "-"));
    const r = await window.db.archiveWrite(+y, rows); if (!r.ok) return toast("Arşivlenemedi: " + errText(r.err, "kayit"), 8000);
    D.sales.sales = SALES().filter(s => !s.bday.startsWith(y + "-")); await save("sales", true); logAct("arşiv", `${y}: ${rows.length} satış arşive taşındı`); toast(`${y} arşivlendi (${rows.length} satış)`); AT.yedek(); }, { yes: "Arşivle", cls: "dark" }); });
  $("#bk_v").onclick = async () => { const L = await window.db.verifyBackups(), bad = L.filter(x => !x.ok);
    modal(`<div class="mh"><b>Yedek doğrulama</b><button class="btn sm" onclick="closeModal()">Kapat</button></div><div class="banner ${bad.length ? "k-err" : "k-ok"}" role="${bad.length ? "alert" : "status"}">${L.length} yedekten ${bad.length ? `<b>${bad.length} tanesi bozuk</b>` : "hepsi sağlam"}.</div>
      <div class="tw" style="max-height:55vh;margin-top:10px"><table><thead><tr><th>Yedek</th><th>Durum</th><th>Satış</th><th>Davetiye</th><th>Son satış günü</th></tr></thead><tbody>${L.map(x => `<tr><td>${esc(x.f)}</td><td>${x.ok ? "sağlam" : `<b class="redt">${esc(x.err)}</b>`}</td><td>${x.ok ? x.summary.sales : ""}</td><td>${x.ok ? x.summary.invites : ""}</td><td>${x.ok ? dd(x.summary.lastDay) : ""}</td></tr>`).join("")}</tbody></table></div>`, 820);
    logAct("yedek", `Yedek doğrulama: ${L.length} yedek, ${bad.length} bozuk`); };
  if ($("#er_sp")) $("#er_sp").onclick = async () => { const r = await window.db.supportPack({ surum: (await window.db.appInfo()).version, satis: SALES().length, davetiye: D.invites.tickets.length, salon: ST().halls.length, film: ST().films.length, hata: er.count, kayitHatasi: SAVE_FAIL ? SAVE_FAIL.err : "" });
    toast(r.ok ? "Destek paketi masaüstünde: " + r.dir.split(/[\\/]/).pop() : "Oluşturulamadı", 5000); };
  bind("[data-arv]", "onclick", async e => { const y = +e.dataset.arv, a = await window.db.archiveRead(y); archiveReport(y, a.sales || []); });
  bind("[data-arb]", "onclick", async e => { const y = +e.dataset.arb, a = await window.db.archiveRead(y), rows = a.sales || [];
    confirmBox(`${y} arşivindeki ${rows.length} satış yeniden Satış Kayıt ve Rapor'a alınsın mı?\nArşiv dosyası silinmez, Yedek klasörüne taşınır.`, async () => {
      const ids = new Set(SALES().map(s => s.id)); let n = 0; for (const s of rows) if (!ids.has(s.id)) { SALES().push(s); n++; }
      await save("sales", true); const r = await window.db.archiveDrop(y); logAct("arşiv", `${y} arşivi geri alındı: ${n} satış`); toast(r.ok ? `${n} satış geri alındı` : "Satışlar alındı; arşiv dosyası taşınamadı"); AT.yedek(); }, { yes: "Geri al", cls: "dark" }); });
  bind("[data-arx]", "onclick", async e => { const a = await window.db.archiveRead(+e.dataset.arx); const r = await window.db.exportXlsx(salesSheets(a.sales), `Arsiv_${e.dataset.arx}`); if (r.ok) toast("Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); });
  if ($("#er_x")) $("#er_x").onclick = async () => { const r = await window.db.errExport(); toast(r.ok ? "Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop() : "Kaydedilemedi", 4500); };
  if ($("#er_c")) $("#er_c").onclick = () => confirmBox("Hata günlüğü silinsin mi?", async () => { await window.db.errClear(); AT.yedek(); }, { yes: "Sil" });
  $("#kv_d").onchange = e => { ST().privacy.phoneDays = +e.target.value; saveST(); logAct("ayar", `KVKK: telefon saklama ${e.target.value === "0" ? "süresiz" : e.target.value + " gün"}`); };
  $("#kv_now").onclick = () => { const n = purgePhones(ST().privacy.phoneDays); if (n) { save("invites", true); logAct("kvkk", `${n} davetiyenin telefon numarası silindi`); } toast(n ? `${n} telefon numarası silindi` : "Silinecek telefon numarası yok"); };
  bind("[data-rs]", "onclick", async e => { const f = e.dataset.rs, x = await window.db.inspectBackup(f);
    if (!x.ok) return confirmBox(`"${f}" yedeği kullanılamıyor: ${x.err}. Başka bir yedek seçin.`, null, { yes: "Tamam", cls: "dark", noCancel: true });
    const cur = await window.db.currentSummary(), row = (l, a, b) => `<tr><td>${l}</td><td><b>${esc(a)}</b></td><td><b>${esc(b)}</b></td></tr>`, s = x.summary;
    confirmBox(`"${f}" yedeği geri yüklensin mi?\nŞu anki kayıtlar önce ayrıca yedeklenir, sonra yedekteki hâl yüklenir ve program yenilenir.`, async () => {
      const r = await window.db.restoreBackup(f); if (r.ok) { logAct("yedek", `Yedekten geri yüklendi: ${f}`); await save("log", true); toast("Yedek yüklendi, yenileniyor…"); setTimeout(() => location.reload(), 600); } else toast("Yedek okunamadı"); },
      { yes: "Geri yükle", cls: "dark", html: `<table class="ed" style="margin-top:10px"><thead><tr><th></th><th>Şu an</th><th>Yedekte</th></tr></thead><tbody>${row("Alınma", "—", x.at ? dt(x.at) : "?")}${row("Satış", cur ? cur.sales : "?", s.sales)}${row("İade", cur ? cur.refunds : "?", s.refunds)}${row("Davetiye", cur ? cur.invites : "?", s.invites)}${row("Son satış günü", cur ? dd(cur.lastDay) : "?", dd(s.lastDay))}${row("Salon / film", cur ? `${cur.halls} / ${cur.films}` : "?", `${s.halls} / ${s.films}`)}</tbody></table>` }); });
};

/* ---------- Güncelleme (USB paketi, eski sürüme dönme) ---------- */
AT.guncel = async () => {
  const info = await window.db.appInfo(), olds = D.meta.packaged ? await window.db.updList() : [];
  if (ATAB !== "guncel") return;
  $("#abody").innerHTML = box("Sürüm", `<div class="det" style="grid-template-columns:170px 1fr;margin-top:0"><b>Kurulu sürüm</b><span><b>${esc(info.version)}</b></span><b>Çalışma zamanı</b><span>Electron ${esc(info.electron)} · ${esc(info.arch)}</span><b>Program klasörü</b><span style="word-break:break-all">${esc(D.meta.dataDir.replace(/[\\/]Data$/, ""))}</span></div>`)
  + box("İnternetsiz güncelleme (USB)", `${D.meta.packaged ? "" : `<div class="banner" style="margin-bottom:10px">Geliştirme modunda (npm start) güncelleme ve geri dönme kapalıdır.</div>`}
     <ol class="olst"><li>Güncelleme paketini (<b>Sinema_Bilet_v…_guncelleme.zip</b>, ~1 MB) belleğe ya da bilgisayara kopyalayın.</li><li><b>Güncelleme paketini seç…</b> ile seçin, sürüm notlarını okuyun, <b>Güncelle</b> deyin.</li><li>Program kendini yeniden başlatır. Kayıtlar (Data) ve yedekler değişmez.</li></ol>
     <div class="row2" style="max-width:520px;margin-top:10px"><button class="btn dark" id="up_p" ${D.meta.packaged ? "" : "disabled"}>${ic("update")}Güncelleme paketini seç…</button></div><div id="up_r"></div>
     <div class="hint">Her güncellemeden önce kullandığınız sürüm <b>Yedek\\Surum</b> klasörüne kopyalanır; sorun olursa aşağıdan geri dönebilirsiniz. Paket yalnızca aynı çalışma zamanıyla (Electron ${esc(String(info.electron).split(".")[0])}) uyumludur; büyük güncellemeler için tam ZIP gerekir.</div>`)
  + box("Önceki sürüme dön", olds.length ? `<table class="ed"><thead><tr><th>Sürüm</th><th>Yedeklenme</th><th></th></tr></thead><tbody>${olds.map((v, i) => `<tr><td><b>${esc(v.version)}</b></td><td>${dt(v.at)}</td><td><button class="btn sm" data-rb="${i}">Bu sürüme dön</button></td></tr>`).join("")}</tbody></table>
     <div class="hint">Geri dönülen sürüm, yeni sürümün kayıtlarını açabilir; yeni sürümde eklenen ayarlar eski sürümde görünmez ama silinmez.</div>` : `<div class="small">Henüz yedeklenmiş eski sürüm yok. İlk güncellemeden sonra burada görünür.</div>`)
  + box("İnternetten güncelle", `<div class="small" style="margin-bottom:10px">Yeni sürüm GitHub'da yayınlandıysa küçük güncelleme paketi indirilir, gösterilir ve onaylarsanız kurulur. Git ya da başka bir program gerekmez; yalnızca internet. İnternet yalnızca bu düğmeye basınca kullanılır.</div>
     <div class="row2" style="max-width:520px"><button class="btn dark" id="up_o">${ic("update")}Yeni sürüm var mı? (indir ve kur)</button></div><div id="up_or"></div>`);
  /* paket önizleme + kurulum (USB ya da internet) */
  const showPack = (r, el, how) => {
    if (!r) return;
    if (!r.ok) { el.innerHTML = `<div class="banner k-err" role="alert" style="margin-top:10px">${esc(errText(r.err, "guncel"))}${r.full && r.url ? ` <a class="lnk" id="up_full">İndirme sayfasını aç</a> — tam ZIP'i yeni bir klasöre ayıklayıp açın; ilk açılışta "kayıtlarıyla devam et" deyin.` : ""}
        ${r.net ? `<div style="margin-top:6px">İnternet yoksa ya da indirme yarıda kaldıysa <b>USB ile güncelleyebilirsiniz</b>: güncelleme paketini (…_guncelleme.zip) başka bir bilgisayarda indirip belleğe kopyalayın, sonra <a class="lnk" id="up_usb">Güncelleme paketini seç…</a></div>` : ""}</div>`;
      const a = $("#up_full"); if (a) a.onclick = () => window.db.openExternal(r.url);
      const u = $("#up_usb"); if (u) u.onclick = () => { const b = $("#up_p"); if (b) { b.scrollIntoView({ block: "center" }); b.click(); } }; return; }
    if (r.none) { el.innerHTML = `<div class="banner k-info" role="status" style="margin-top:10px">Henüz yayınlanmış sürüm yok.</div>`; return; }
    if (r.uptodate) { el.innerHTML = `<div class="banner k-ok" role="status" style="margin-top:10px">${ic("check")} Güncelsiniz (kurulu ${esc(r.current)}, son sürüm ${esc(r.latest)}).</div>`; return; }
    el.innerHTML = `<div class="banner ${r.newer >= 0 ? "okb" : ""}" style="margin-top:10px">${ic("update")} <b>${esc(r.file)}</b>: sürüm <b>${esc(r.version)}</b> (kurulu ${esc(r.current)})${r.newer < 0 ? " — <b>bu paket daha eski</b>" : r.newer === 0 ? " — aynı sürüm" : ""}${r.date ? ` · ${esc(r.date)}` : ""}
      ${r.notes.length ? `<ul style="margin:8px 0 0">${r.notes.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : ""}</div><div class="row2" style="max-width:520px;margin-top:10px"><button class="btn green big1" id="up_go_${how}">Güncelle ve yeniden başlat</button></div>`;
    $(`#up_go_${how}`).onclick = async () => { await flushAll(); logAct("güncelleme", `${r.current} → ${r.version} (${how === "net" ? "internet" : "USB paketi"})`); await save("log", true);
      const a = await window.db.updApply(r.appDir); if (a.ok) toast("Güncellendi, program yeniden başlıyor…", 8000); else toast("Güncellenemedi: " + a.err, 6000); };
  };
  if ($("#up_p")) $("#up_p").onclick = async () => showPack(await window.db.updPick(), $("#up_r"), "usb");
  bind("[data-rb]", "onclick", e => { const v = olds[+e.dataset.rb]; confirmBox(`${info.version} sürümünden ${v.version} sürümüne dönülsün mü?\nKullandığınız sürüm de yedeklenir; istediğinizde yeniden ona geçebilirsiniz. Program yeniden başlar.`, async () => {
    await flushAll(); logAct("güncelleme", `${info.version} → ${v.version} (geri dönüş)`); await save("log", true);
    const a = await window.db.updRollback(v.dir); if (a.ok) toast("Geri dönülüyor, program yeniden başlıyor…", 8000); else toast("Geri dönülemedi: " + a.err, 6000); }, { yes: "Geri dön", cls: "dark" }); });
  $("#up_o").onclick = async () => {
    const o = $("#up_or"); o.innerHTML = `<div class="small" style="margin-top:10px">Kontrol ediliyor…</div>`;
    if (!D.meta.packaged) {                     // geliştirme modunda yalnızca kontrol
      const r = await window.db.checkUpdate(); o.innerHTML = `<div class="banner" style="margin-top:10px">${!r.ok ? esc(errText(r.err, "guncel")) : r.none ? "Henüz yayınlanmış sürüm yok." : r.newer ? `Yeni sürüm: <b>${esc(r.latest)}</b> (geliştirme modunda kurulmaz)` : `Güncelsiniz (${esc(r.current)}).`}</div>`; return; }
    showPack(await window.db.updOnline(), o, "net");
  };
};

/* ---------- İşlem geçmişi ---------- */
/* denetim kaydı: kim (bilgisayar), ne zaman, ne yaptı; önceki → yeni değer. Süzülür ve Excel / CSV'ye aktarılır */
AT.gecmis = () => {
  const types0 = [...new Set(D.log.map(l => l.type))].sort((a, b) => a.localeCompare(b, "tr"));
  $("#abody").innerHTML = `<div class="bar"><input id="lg_q" placeholder="Ara: iade, davetiye, fiyat, koltuk…" aria-label="İşlem geçmişinde ara"><select id="lg_t" aria-label="İşlem türü"><option value="">Tüm türler</option>${types0.map(t => `<option>${esc(t)}</option>`).join("")}</select>
      <input type="date" id="lg_a" aria-label="Başlangıç" style="width:160px;flex:none"><input type="date" id="lg_b" aria-label="Bitiş" style="width:160px;flex:none"><button class="btn" id="lg_x">${ic("download")}Excel</button><button class="btn" id="lg_c">CSV</button><span class="small" id="lg_n"></span></div>
    <div class="tw" style="margin-top:10px;max-width:1300px"><table><caption class="sr">İşlem geçmişi</caption><thead><tr><th style="width:150px">Tarih</th><th style="width:130px">Tür</th><th>Açıklama</th><th>Önce → sonra</th><th style="width:130px">Bilgisayar</th></tr></thead><tbody id="lg_tb"></tbody></table></div>
    <div class="hint">Fiyat ve satış kuralı değişiklikleri, iade ve değişimler, dolu işaretleme, seans sıfırlama / silme, kapanış fişi, yedek ve güncelleme işlemleri buraya yazılır. Son 8000 işlem saklanır.</div>`;
  const rows = () => { const q = trLow($("#lg_q").value.trim()), t = $("#lg_t").value, a = $("#lg_a").value, b = $("#lg_b").value;
    return [...D.log].reverse().filter(l => (!t || l.type === t) && (!q || trLow(l.type + " " + l.desc + " " + (l.from || "") + " " + (l.to || "")).includes(q)) && (!a || ymd(new Date(l.at)) >= a) && (!b || ymd(new Date(l.at)) <= b)); };
  const draw = () => { const R = rows();
    $("#lg_n").textContent = `${R.length} işlem${R.length > 500 ? " (ilk 500 gösteriliyor)" : ""}`; $("#lg_tb").innerHTML = R.slice(0, 500).map(l => `<tr><td>${dt(l.at)}</td><td>${esc(l.type)}</td><td>${esc(l.desc)}</td><td class="small">${l.from !== undefined || l.to !== undefined ? `${esc(l.from ?? "")} → <b>${esc(l.to ?? "")}</b>` : ""}</td><td class="small">${esc(l.pc || "")}</td></tr>`).join("") || `<tr><td colspan="5" class="small c" style="padding:18px">Kayıt yok</td></tr>`; };
  const sheet = () => [{ name: "İşlem geçmişi", head: ["Tarih", "Saat", "Tür", "Açıklama", "Önce", "Sonra", "Bilgisayar"], widths: [12, 8, 14, 70, 26, 26, 16],
    rows: rows().map(l => [new Date(l.at).toLocaleDateString("tr-TR"), new Date(l.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }), l.type, l.desc, l.from ?? "", l.to ?? "", l.pc || ""]) }];
  ["#lg_q", "#lg_t", "#lg_a", "#lg_b"].forEach(s => $(s)[s === "#lg_q" ? "oninput" : "onchange"] = draw);
  $("#lg_x").onclick = async () => { const r = await window.db.exportXlsx(sheet(), "Islem_gecmisi"); if (r.ok) toast("Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); };
  $("#lg_c").onclick = async () => { const r = await window.db.exportCsv(sheet(), "Islem_gecmisi"); if (r.ok) toast("Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); };
  draw();
};
/** arşivlenmiş yılın raporu: aylara göre fiş / bilet / ciro ve en çok satan filmler */
function archiveReport(y, sales) {
  const live = sales.filter(s => !s.refundedAt), M = {}, F = {};
  for (const s of live) { const k = s.bday.slice(0, 7), n = nTickets(s); (M[k] = M[k] || { fis: 0, bilet: 0, ciro: 0 }); M[k].fis++; M[k].bilet += n; M[k].ciro += s.total; const f = s.film || "(film seçilmedi)"; (F[f] = F[f] || { bilet: 0, ciro: 0 }); F[f].bilet += n; F[f].ciro += s.total; }
  const tot = Object.values(M).reduce((a, x) => ({ fis: a.fis + x.fis, bilet: a.bilet + x.bilet, ciro: a.ciro + x.ciro }), { fis: 0, bilet: 0, ciro: 0 });
  const mn = k => new Date(k + "-15T12:00").toLocaleDateString("tr-TR", { month: "long" });
  const body = `<h1>${y} yılı arşiv raporu</h1><div class="sub">${esc([ST().brand.cinema, ST().brand.branch].filter(Boolean).join(" · "))} · arşivlenmiş ${sales.length} kayıt (${sales.length - live.length} iade)</div>`
    + kbox([["Ciro", money(tot.ciro)], ["Bilet", tot.bilet], ["Fiş", tot.fis], ["Aylık ortalama", Object.keys(M).length ? money(tot.ciro / Object.keys(M).length) : "—"]])
    + `<h2>Aylara göre</h2>${tbl(["Ay", "Fiş", "Bilet", "Ciro"], Object.keys(M).sort().map(k => [mn(k), M[k].fis, M[k].bilet, money(M[k].ciro)]), [1, 2, 3])}`
    + `<h2>Filmler</h2>${tbl(["Film", "Bilet", "Ciro"], Object.entries(F).sort((a, b) => b[1].bilet - a[1].bilet).slice(0, 40).map(([f, x]) => [f, x.bilet, money(x.ciro)]), [1, 2])}`;
  const html = repDoc(`${y} arşiv raporu`, body);
  modal(`<div class="mh"><b>${y} arşiv raporu</b><span style="flex:1"></span><button class="btn sm dark" id="ar_pdf">${ic("download")}PDF kaydet</button><button class="btn sm" onclick="closeModal()">Kapat</button></div><iframe class="rpv" sandbox="" srcdoc="${esc(html)}"></iframe>`, 900);
  $("#ar_pdf").onclick = async () => { const r = await window.db.savePdf(html, `Arsiv_Raporu_${y}`); toast(r.ok ? "Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop() : "PDF oluşturulamadı", 5000); };
}

/* ---------- İlk kurulum sihirbazı ---------- */
function setupWizard(first) {
  const B = ST().brand;
  modal(`<div class="mh"><b>${first ? "Hoş geldiniz — ilk kurulum" : "Kurulum sihirbazı"}</b>${first ? "" : `<button class="btn sm" onclick="closeModal()">Kapat</button>`}</div>
   <div class="small">Bu program herhangi bir sinemaya uyarlanabilir bir bilet & davetiye şablonudur. Bilgileri sonra Ayarlar'dan değiştirebilirsiniz.</div>
   <div class="sgrid fl" style="margin-top:6px"><div><label>Sinema adı</label><input id="sw_c" value="${esc(B.cinema)}"></div><div><label>Şube / konum</label><input id="sw_b" value="${esc(B.branch)}"></div><div><label>Uygulama adı</label><input id="sw_a" value="${esc(B.appName)}"></div></div>
   <div class="fl"><label>Fişteki karşılama yazısı</label><input id="sw_w" value="${esc(B.welcome)}"></div>
   <label style="display:block;font-size:12px;font-weight:700;color:#6b6b6b;margin:14px 0 6px">SALONLAR</label>
   <div class="seg" id="sw_h" style="grid-template-columns:1fr 1fr"><button data-k="tpl" class="on">Örnek 5 salonla başla<small>Şablon düzen + seanslar</small></button><button data-k="none">Boş başla<small>Salonları sihirbazla ekleyeceğim</small></button></div>
   <div class="hint">Örnek salonlardaki bilet fiyatları ve koltuk farkları (yataklı, çift koltuk) <b>örnektir</b>; kurulumdan sonra Ayarlar → Fiyat & Tarife'den kendi fiyatlarınızı girin.</div>
   <label style="display:block;font-size:12px;font-weight:700;color:#6b6b6b;margin:14px 0 6px">YAZDIRMA</label>
   <div class="seg" id="sw_p" style="grid-template-columns:1fr 1fr"><button data-k="excel" class="${pmethod() === "excel" ? "on" : ""}">Excel üzerinden<small>Excel kurulu</small></button><button data-k="app" class="${pmethod() === "app" ? "on" : ""}">Doğrudan<small>Excel gerekmez, sormadan basar</small></button></div>
   <div class="row2" style="margin-top:18px"><button class="btn dark big1" id="sw_ok">Kaydet ve başla</button></div>`, 760);
  let HK = first ? "tpl" : "keep"; if (!first) $("#sw_h").outerHTML = `<div class="small">Salonlar: Ayarlar → Salonlar</div>`;
  bind("#sw_h button", "onclick", e => { HK = e.dataset.k; $$("#sw_h button").forEach(x => x.classList.toggle("on", x === e)); });
  let PK = pmethod(); bind("#sw_p button", "onclick", e => { PK = e.dataset.k; $$("#sw_p button").forEach(x => x.classList.toggle("on", x === e)); });
  $("#sw_ok").onclick = () => {
    Object.assign(ST().brand, { cinema: $("#sw_c").value.trim(), branch: $("#sw_b").value.trim(), appName: $("#sw_a").value.trim() || "Sinema Bilet", welcome: $("#sw_w").value.trim() });
    if (HK === "none") { ST().halls = []; ST().schedule = {}; }
    ST().print.method = PK; ST().setupDone = true; saveST(); logAct("ayar", "Kurulum sihirbazı tamamlandı"); closeModal(); refreshBrand(); S.hall = ST().halls[0] && ST().halls[0].id; S.time = nextTime(); go(ST().halls.length ? "satis" : "ayar");
    if (!ST().halls.length) { ATAB = "salon"; drawSet(); }
  };
}
