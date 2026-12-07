/* ===== AYARLAR → Fiş & Mola, Yazdırma ve yazıcı profilleri (v5.7'de ayarlar.js'ten ayrıldı) ===== */
/* ---------- Fiş & Mola ---------- */
AT.fis = () => {
  const T = ST().ticket, M = ST().mola, h = ST().halls[0];
  $("#abody").innerHTML = `<div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:start;max-width:1250px"><div>`
  + box("Bilet teması ve doğrulama", `<div id="thbox"></div>`)
  + box("Fiş boyutu", `<label class="k">Kâğıt genişliği</label><div class="seg" id="tw" style="grid-template-columns:repeat(3,110px)">${[5, 7, 9].map(w => `<button data-w="${w}" class="${T.width === w ? "on" : ""}">${w} cm<small>${w === 7 ? "varsayılan" : w === 5 ? "dar rulo" : "geniş rulo"}</small></button>`).join("")}</div>
     <label class="k">Yazı boyutu: <b id="tf_v">%${T.font}</b></label><input type="range" id="tf" min="80" max="150" step="5" value="${T.font}" style="max-width:360px">
     <div class="inl" style="margin-top:10px"><label><input type="checkbox" id="tl" ${T.logo ? "checked" : ""}> Koltuk fişinde logo bas</label></div>
     <div class="inl" style="margin-top:10px"><span>Üst boşluk</span><input type="number" id="tp" min="0" max="20" value="${T.topPad}" style="width:80px;flex:none"><span>mm · Alt boşluk (kesim payı)</span><input type="number" id="bp" min="0" max="30" value="${T.botPad}" style="width:80px;flex:none"><span>mm</span></div>
     <div class="hint">Fiş uzunluğu salon büyüklüğüne göre kendiliğinden ayarlanır. "Doğrudan" yazdırmada genişlik bu ayardan alınır; Excel yolu yazıcının kâğıt genişliğine sığdırır.</div>`)
  + box("Mola", `<div class="inl"><label><input type="checkbox" id="mo" ${M.on ? "checked" : ""}> Filmlerde mola var</label><label style="margin-left:14px"><input type="checkbox" id="ms" ${M.show ? "checked" : ""}> Fişte göster</label></div>
     <label class="k">Mola süresi</label><div class="inl"><div class="seg" id="mm" style="grid-template-columns:repeat(3,80px)">${[10, 15, 20].map(m => `<button data-m="${m}" class="${M.min === m ? "on" : ""}">${m} dk</button>`).join("")}</div><input type="number" id="mmc" min="1" max="60" value="${M.min}" style="width:80px;flex:none"><span>dk</span></div>
     <label class="k">Şu saatten itibaren başlayan seanslarda mola yok</label><div class="inl"><input id="mna" value="${M.noMolaAfter || ""}" placeholder="21:00" style="width:100px;flex:none"><span class="small">Boş bırakılırsa tüm seanslarda mola olur.</span></div>
     <div class="hint">Fişteki mola yazısı kutu içinde, her zaman ayrı satırdadır; film adı ne kadar uzun olursa olsun kaybolmaz.</div>`)
  + box("Fişte görünecekler", `<div class="mods">${[["film", "Film adı"], ["age", "Yaş sınıfı (büyük)"], ["welcome", "Karşılama yazısı"], ["date", "Tarih"], ["total", "Tutar"], ["pre", "Film başlangıcı (reklam sonrası)"], ["tickets", "Bilet satırı (Tam: 2 · Öğrenci: 1)"], ["map", "Koltuk haritası ve perde"], ["stairs", "Merdiven satırı"], ["mola", "Mola bilgisi"],
      ["footer", "Alt yazı"], ["no", "Fiş numarası"], ["pay", "Ödeme tipi"], ["vno", "İşlem / doğrulama numarası"], ["en", "İngilizce satırlar (Show, Total, Your seats)"]].map(([k, l]) => `<label class="modc"><input type="checkbox" data-shw="${k}" ${tShow()[k] ? "checked" : ""}><b>${l}</b></label>`).join("")}</div>
     <div class="hint">Salon adı, seans saati ve koltuklar her zaman basılır; logo, koltuk tipi ve replik kendi kutularından açılıp kapanır. İşlem numarası gizlenirse bilet doğrulama yapılamaz. Koltuk haritası kapatılırsa fiş kısalır. Değişiklik önizlemede hemen görünür.</div>`)
  + box("Fiş repliği", `<div id="qbox"></div>`)
  + `</div><div class="sbox" style="position:sticky;top:0"><h3>Önizleme <span class="small">(gerçek boyuta yakın)</span></h3><div style="background:#e9e9e6;padding:12px;border-radius:10px;display:flex;gap:12px;align-items:flex-start"><div class="pvbox" id="tpv"></div><div class="pvbox" id="tpv2"></div></div></div></div>`;
  const sample = () => { if (!h) return ""; const rows = hallRows(h), mid = rows[Math.floor(rows.length / 2)], cs = mid.cells.filter(Boolean); const seats = cs.slice(Math.floor(cs.length / 2) - 1, Math.floor(cs.length / 2) + 1).map(c => c.id);
    const f = ST().films.find(f => f.dur) || { name: "Örnek Uzun Film Adı: İkinci Bölüm Başlıyor", dur: 128 };
    return ticketHTML({ hall: h, time: "19:45", film: filmLabel(f), seats, ticketsText: `${types()[0].name}: 2`, totalText: money(priceOf(autoTariff(), types()[0].id) * 2), date: today(), no: 128, pay: "nakit", counts: { [types()[0].id]: 2 }, dav: 0 }); };
  const pv = () => { $("#tpv").innerHTML = sample(); $("#tpv2").innerHTML = invHTML({ no: "DV-00000", code: "ORNEK47", name: "Örnek Müşteri", persons: 2, remaining: 2, expires: addDays(today(), 182), createdAt: new Date().toISOString(), uses: [], limit: { days: [], halls: [] } }); };
  pv();
  const up = () => { saveST(); pv(); };
  bind("#tw button", "onclick", e => { T.width = +e.dataset.w; saveST(); AT.fis(); });
  $("#tf").oninput = e => { T.font = +e.target.value; $("#tf_v").textContent = "%" + T.font; up(); };
  $("#tl").onchange = e => { T.logo = e.target.checked; up(); };
  $("#tp").onchange = e => { T.topPad = Math.max(0, +e.target.value || 0); up(); }; $("#bp").onchange = e => { T.botPad = Math.max(0, +e.target.value || 0); up(); };
  $("#mo").onchange = e => { M.on = e.target.checked; up(); }; $("#ms").onchange = e => { M.show = e.target.checked; up(); };
  bind("#mm button", "onclick", e => { M.min = +e.dataset.m; saveST(); AT.fis(); });
  $("#mmc").onchange = e => { M.min = Math.max(1, +e.target.value || 10); saveST(); AT.fis(); };
  drawQuotes(pv); drawThemeBox(pv);
  bind("[data-shw]", "onchange", e => { T.show = { ...tShow(), [e.dataset.shw]: e.checked }; saveST(); pv(); });
  $("#mna").onchange = e => { const v = e.target.value.trim(); if (v && !normT(v)) return toast("Saat biçimi: 21:00"); M.noMolaAfter = v ? normT(v) : ""; up(); };
};

/* fiş repliği havuzu: listele, ekle, sil, varsayılana dön (Fiş & Mola) */
function drawQuotes(pv) {
  const P = quotePool(), own = Array.isArray(ST().quotes), q = (drawQuotes.q || "").toLocaleLowerCase("tr-TR");
  const rows = P.map((r, i) => [r, i]).filter(([r]) => !q || (r[0] + " " + (r[1] || "")).toLocaleLowerCase("tr-TR").includes(q));
  $("#qbox").innerHTML = `<div class="inl"><label><input type="checkbox" id="qt_on" ${ST().quoteOnTicket !== false ? "checked" : ""}> Koltuk fişinin altına rastgele bir film repliği yaz</label><span class="small">Havuzda <b>${P.length}</b> replik${own ? "" : " (varsayılan liste)"} · her fişte biri seçilir, art arda aynısı gelmez</span></div>
    <div class="mods" style="margin-top:10px">${Object.entries(REPLIK_KAT).map(([k, l]) => `<label class="modc"><input type="checkbox" data-qk="${k}" ${quoteCats().includes(k) ? "checked" : ""}><b>${l}</b><span class="small">${P.filter(r => r[2] === k).length} replik</span></label>`).join("")}</div>
    <div class="small" style="margin-top:4px">Her fişte önce açık kategorilerden biri, sonra o kategoriden bir replik seçilir; böylece kategoriler dengeli gelir.</div>
    <div class="inl" style="margin-top:10px"><input id="q_new" maxlength="${REPLIK_MAX}" placeholder="Yeni replik (en çok ${REPLIK_MAX} karakter; tırnak koymayın)" style="flex:2"><input id="q_film" maxlength="${REPLIK_FILM_MAX}" placeholder="Film adı (isteğe bağlı)" style="flex:1"><select id="q_cat" aria-label="Kategori" style="max-width:170px;flex:none">${Object.entries(REPLIK_KAT).map(([k, l]) => `<option value="${k}" ${k === (drawQuotes.cat || "yer") ? "selected" : ""}>${l}</option>`).join("")}</select><button class="btn dark" id="q_add">${ic("plus")}Ekle</button></div>
    <div class="inl" style="margin-top:8px"><input id="q_s" placeholder="Havuzda ara…" value="${esc(drawQuotes.q || "")}" style="max-width:280px"><span class="small">${rows.length !== P.length ? rows.length + " sonuç" : ""}</span>${own ? `${REPLIKLER.some(d => !P.some(r => r[0] === d[0])) ? `<button class="btn sm" id="q_mrg" style="margin-left:auto">Yeni varsayılan replikleri ekle (${REPLIKLER.filter(d => !P.some(r => r[0] === d[0])).length})</button>` : ""}<button class="btn sm" id="q_def" ${REPLIKLER.some(d => !P.some(r => r[0] === d[0])) ? "" : 'style="margin-left:auto"'}>Varsayılan ${REPLIKLER.length} repliğe dön</button>` : ""}</div>
    <div style="max-height:340px;overflow:auto;margin-top:8px;border:1px solid var(--line);border-radius:10px"><table class="ed" style="margin:0"><tbody>${rows.map(([r, i]) => `<tr><td style="width:1%;color:var(--mute)">${i + 1}</td><td><b>"${esc(r[0])}"</b>${r[1] ? ` <span class="small">${esc(r[1])}</span>` : ""}${r[2] && REPLIK_KAT[r[2]] ? ` <span class="pill">${REPLIK_KAT[r[2]]}</span>` : ""}</td><td style="width:1%"><button class="btn sm danger" data-qx="${i}">Sil</button></td></tr>`).join("") || `<tr><td class="small">${P.length ? "Aramayla eşleşen replik yok." : "Havuz boş: replik ekleyin ya da varsayılana dönün."}</td></tr>`}</tbody></table></div>
    <div class="hint">Kısa replikler fişte daha düzgün durur. Liste ayarlarla birlikte kaydedilir ve yedeklenir; kayıtlarla başka bilgisayara taşınır.</div>`;
  const redraw = () => { saveST(); drawQuotes(pv); if (pv) pv(); };
  $("#qt_on").onchange = e => { ST().quoteOnTicket = e.target.checked; logAct("ayar", `Fiş repliği: ${e.target.checked ? "açık" : "kapalı"}`); redraw(); };
  const add = () => { const t = $("#q_new").value.trim().replace(/^["“”']+|["“”']+$/g, "").trim(), f = $("#q_film").value.trim();
    if (!t) return toast("Replik yazın"); if (t.length > REPLIK_MAX) return toast(`Replik en çok ${REPLIK_MAX} karakter olabilir`);
    const L = ownQuotes(); if (L.some(r => r[0].toLocaleLowerCase("tr-TR") === t.toLocaleLowerCase("tr-TR"))) return toast("Bu replik havuzda zaten var");
    drawQuotes.cat = $("#q_cat").value; L.push([t, f, drawQuotes.cat]); logAct("ayar", `Replik eklendi: "${t}"`); drawQuotes.q = ""; redraw(); toast("Replik eklendi"); setTimeout(() => $("#q_new") && $("#q_new").focus(), 30); };
  $("#q_add").onclick = add; $("#q_new").onkeydown = $("#q_film").onkeydown = e => { if (e.key === "Enter") add(); };
  $("#q_s").oninput = e => { drawQuotes.q = e.target.value; const pos = e.target.selectionStart; drawQuotes(pv); const s = $("#q_s"); s.focus(); s.setSelectionRange(pos, pos); };
  bind("[data-qx]", "onclick", e => { const L = ownQuotes(), i = +e.dataset.qx, r = L[i]; if (!r) return; L.splice(i, 1); logAct("ayar", `Replik silindi: "${r[0]}"`); redraw(); });
  bind("[data-qk]", "onchange", () => { const on = [...document.querySelectorAll("[data-qk]")].filter(x => x.checked).map(x => x.dataset.qk); if (!on.length) { toast("En az bir kategori açık kalmalı"); return drawQuotes(pv); } ST().quoteCats = on; logAct("ayar", "Replik kategorileri: " + on.map(k => REPLIK_KAT[k]).join(", ")); redraw(); });
  if ($("#q_mrg")) $("#q_mrg").onclick = () => { const n = mergeDefaultQuotes(); logAct("ayar", `Varsayılan havuzdan ${n} replik eklendi`); redraw(); toast(`${n} replik eklendi`); };
  if ($("#q_def")) $("#q_def").onclick = () => confirmBox(`Kendi listeniz silinip varsayılan ${REPLIKLER.length} replik geri yüklensin mi?`, () => { delete ST().quotes; logAct("ayar", "Replik havuzu varsayılana döndü"); redraw(); }, { yes: "Varsayılana dön", cls: "dark" });
}

/* ---------- Yazdırma ---------- */
AT.yazdir = async () => {
  const P = ST().print;
  $("#abody").innerHTML = box("Yazdırma yöntemi", `<div class="seg pmseg" style="max-width:460px"></div>
     <div class="hint"><b>Excel üzerinden:</b> fiş arka planda Excel ile Windows'un <b>varsayılan yazıcısına</b> basılır (Excel kurulu olmalı). En koyu/net baskıyı verir.<br><b>Doğrudan:</b> Excel gerekmez; fiş aşağıda seçilen yazıcıya Windows'a sormadan basılır. Her ekrandaki "Yazıcı seçerek…" bağlantısı o fişi bir kerelik Windows yazdırma penceresiyle basar.</div>`)
  + box("Doğrudan yazdırma", `<label class="k">Yazıcı</label><div class="inl"><select id="pr" style="min-width:320px"><option value="">Windows varsayılan yazıcısı</option></select><button class="btn sm" id="pr_r">Listeyi yenile</button></div>
     <div class="inl" style="margin-top:10px"><label><input type="checkbox" id="pr_s" ${P.silent ? "checked" : ""}> Sormadan yazdır (sessiz baskı)</label></div>
     <div class="inl" style="margin-top:6px"><label><input type="checkbox" id="pr_co" ${P.confirmOcc ? "checked" : ""}> Fiş basmadan önce "şu koltuklar dolu işaretlenecek" diye sor</label></div>
     <div class="hint" style="margin-top:4px">"Yazdırınca koltukları dolu yap" kapalıyken basılan her fişte zaten uyarı çıkar. Koltuk ve bilet sayısı tutmazsa da sorulur.</div>
     <div class="row2" style="margin-top:12px;max-width:640px"><button class="btn dark" id="pt_1">${ic("printer")}Test fişi (doğrudan)</button><button class="btn" id="pt_2">Test fişi (yazıcı seçerek)</button></div>`)
  + box("Yazıcı profilleri", `<div id="pf_box"></div>
     <div class="hint">Birden fazla yazıcı ya da kâğıt kullanıyorsanız (ör. gişe termal 7 cm, yedek yazıcı 5 cm) her birini profil olarak kaydedin. Etkin profil, satış ekranındaki "Yazdırma" kartından da değiştirilebilir. Yazdırma başarısız olursa program "Tekrar dene" ve "Yazıcı ayarları" seçeneklerini sunar; satış ancak fiş basılınca kaydedilir.</div>`)
  + box("Test fişi paketi (yazıcı denemesi)", `<div class="row2" style="max-width:640px"><button class="btn dark" id="tp_p">${ic("printer")}Paketi bas (6 fiş)</button><button class="btn" id="tp_v">${ic("eye")}Ekranda göster</button></div>
     <div class="hint">Yazıcıyı bir kerede denemek için: 5, 7 ve 9 cm koltuk fişi (yataklı, çift, VIP, engelli ve kapalı koltuklu örnek salon) ile 5 ve 7 cm barkodlu davetiye ve bir kullanım fişi basılır. Küçük yazıların, koltuk şekillerinin ve barkodun okunduğunu kontrol edin (barkodu okuyucuyla deneyin). Kayıtlara hiçbir şey yazılmaz.</div>`)
  + box("Excel ile kontrol", `<div class="row2" style="max-width:640px"><button class="btn" id="xp1">Koltuk fişini Excel'de aç</button><button class="btn" id="xp2">Davetiye fişini Excel'de aç</button></div><div class="hint">Excel'de açılan fişi Dosya → Yazdır ile deneyebilirsiniz. Excel yolu Windows varsayılan yazıcısını kullanır: termal yazıcıyı Windows'ta "Varsayılan" yapın.</div>`);
  drawPM();
  const fill = async () => { const ps = await window.db.printers(); if (!$("#pr")) return; $("#pr").innerHTML = `<option value="">Windows varsayılan yazıcısı${(ps.find(p => p.def) || {}).name ? ` (${esc(ps.find(p => p.def).display)})` : ""}</option>` + ps.map(p => `<option value="${esc(p.name)}" ${P.printer === p.name ? "selected" : ""}>${esc(p.display)}${p.def ? " ★" : ""}</option>`).join("")
    + (P.printer && !ps.some(p => p.name === P.printer) ? `<option value="${esc(P.printer)}" selected>${esc(P.printer)} (bulunamadı)</option>` : ""); };
  fill(); $("#pr_r").onclick = fill; drawProfiles();
  $("#pr").onchange = e => { P.printer = e.target.value; saveST(); logAct("ayar", `Yazıcı: ${P.printer || "varsayılan"}`); };
  $("#pr_s").onchange = e => { P.silent = e.target.checked; saveST(); };
  $("#pr_co").onchange = e => { P.confirmOcc = e.target.checked; saveST(); };
  const test = async dlg => { const h = ST().halls[0]; if (!h) return toast("Önce salon ekleyin"); const html = printDocHTML(seatReceipt({ hall: h, time: "20:00", film: "TEST FİŞİ", seats: [], ticketsText: "Yazıcı testi", totalText: money(0), date: today() }));
    const r = await window.db.printHtml(html, { silent: dlg ? false : P.silent, deviceName: P.printer || undefined, widthMm: tW() }); toast(r.ok ? "Test fişi gönderildi" : "Yazdırılamadı: " + errText(r.err || "", "yazdir")); };
  $("#pt_1").onclick = () => test(false); $("#pt_2").onclick = () => test(true);
  $("#tp_v").onclick = () => modal(`<div class="mh"><b>Test fişi paketi</b><button class="btn sm" onclick="closeModal()">Kapat</button></div><div class="tpk">${testPack().map(x => `<div><div class="small">${esc(x.name)}</div><div class="pvbox">${x.inner}</div></div>`).join("")}</div>`, 1100);
  $("#tp_p").onclick = async () => { const L = testPack(); let ok = 0;
    for (const [i, x] of L.entries()) { toast(`Test fişi ${i + 1} / ${L.length}: ${x.name}`, 4000);
      const r = await window.db.printHtml(printDocHTML(x.inner), { silent: P.silent, deviceName: P.printer || undefined, widthMm: x.w * 10 }); if (r && r.ok) ok++; else { toast("Yazdırılamadı: " + errText((r && r.err) || "", "yazdir"), 5000); break; } }
    if (ok) { toast(`${ok} test fişi gönderildi`); logAct("yazdırma", `Test fişi paketi (${ok} fiş)`); } };
  const sh = () => { const h = ST().halls[0]; const c = hallRows(h).flatMap(r => r.cells.filter(Boolean)).slice(3, 5).map(c => c.id); return { hall: h, time: "20:00", film: "Örnek Film (120 dk)", seats: c, ticketsText: "Tam: 2", totalText: money(880), date: today() }; };
  $("#xp1").onclick = async () => { if (!ST().halls[0]) return; const r = await window.db.printExcel("seat", seatExcel(sh()), true); toast(r.ok ? "Excel dosyası açıldı" : "Açılamadı"); };
  $("#xp2").onclick = async () => { const r = await window.db.printExcel("inv", invExcel({ no: "DV-00000", code: "ORNEK47", name: "Örnek Müşteri", persons: 2, remaining: 2, expires: "", createdAt: new Date().toISOString(), uses: [] }), true); toast(r.ok ? "Excel dosyası açıldı" : "Açılamadı"); };
};

/* ---------- yazıcı profilleri ---------- */
const PROFS = () => ST().print.profiles = ST().print.profiles || [];
function useProfile(p) { const P = ST().print; P.printer = p.printer || ""; P.method = p.method || "app"; P.silent = p.silent !== false; P.profile = p.id; ST().ticket.width = p.width || 7; saveST(); logAct("yazdırma", `Yazıcı profili: ${p.name}`, { to: `${p.printer || "varsayılan"} · ${p.width} cm` }); }
async function drawProfiles() {
  let el = $("#pf_box"); if (!el) return; const ps = await window.db.printers(), L = PROFS(), P = ST().print;
  el = $("#pf_box"); if (!el) return;                       // yazıcı listesi gelene kadar sekme değiştiyse çizme
  el.innerHTML = (L.length ? `<table class="ed"><thead><tr><th>Profil</th><th>Yazıcı</th><th>Kâğıt</th><th>Yöntem</th><th></th></tr></thead><tbody>${L.map((p, i) => `<tr class="${P.profile === p.id ? "on" : ""}">
      <td><input data-pn="${i}" value="${esc(p.name)}" aria-label="Profil adı"></td><td><select data-pp="${i}" aria-label="Yazıcı"><option value="">Windows varsayılanı</option>${ps.map(x => `<option value="${esc(x.name)}" ${p.printer === x.name ? "selected" : ""}>${esc(x.display)}</option>`).join("")}${p.printer && !ps.some(x => x.name === p.printer) ? `<option selected value="${esc(p.printer)}">${esc(p.printer)} (bulunamadı)</option>` : ""}</select></td>
      <td><select data-pw="${i}" aria-label="Kâğıt genişliği">${[5, 7, 9].map(w => `<option value="${w}" ${(p.width || 7) === w ? "selected" : ""}>${w} cm</option>`).join("")}</select></td><td><select data-pm="${i}" aria-label="Yöntem"><option value="app" ${p.method !== "excel" ? "selected" : ""}>Doğrudan</option><option value="excel" ${p.method === "excel" ? "selected" : ""}>Excel</option></select></td>
      <td style="white-space:nowrap">${P.profile === p.id ? `<span class="pill p-adv">ETKİN</span>` : `<button class="btn sm dark" data-pu="${i}">Kullan</button>`}<button class="btn sm danger" data-px="${i}">Sil</button></td></tr>`).join("")}</tbody></table>` : `<div class="small">Profil yok: tek yazıcı kullanılıyor (yukarıdaki ayar).</div>`)
    + `<div class="row2" style="margin-top:8px;max-width:520px"><button class="btn" id="pf_add">Şu anki ayardan profil ekle</button></div>`;
  const up = (i, k, v) => { const p = L[i]; p[k] = v; if (P.profile === p.id) useProfile(p); else saveST(); };
  bind("[data-pn]", "onchange", e => { L[+e.dataset.pn].name = e.value.trim() || "Profil"; saveST(); });
  bind("[data-pp]", "onchange", e => up(+e.dataset.pp, "printer", e.value)); bind("[data-pw]", "onchange", e => up(+e.dataset.pw, "width", +e.value)); bind("[data-pm]", "onchange", e => up(+e.dataset.pm, "method", e.value));
  bind("[data-pu]", "onclick", e => { useProfile(L[+e.dataset.pu]); AT.yazdir(); toast("Profil etkin"); });
  bind("[data-px]", "onclick", e => { const p = L[+e.dataset.px]; L.splice(+e.dataset.px, 1); if (P.profile === p.id) P.profile = ""; saveST(); drawProfiles(); });
  $("#pf_add").onclick = () => { const p = { id: uid("p"), name: `Profil ${L.length + 1}`, printer: P.printer || "", width: ST().ticket.width || 7, method: P.method || "app", silent: P.silent !== false }; L.push(p); P.profile = p.id; saveST(); drawProfiles(); };
}
/** satış ekranındaki hızlı profil seçimi (2 ve daha fazla profil varsa) */
function drawProfSel() {
  $$(".profsel").forEach(el => { const L = ST().print.profiles || []; if (L.length < 2) { el.innerHTML = ""; return; }
    el.innerHTML = `<select aria-label="Yazıcı profili">${L.map(p => `<option value="${p.id}" ${ST().print.profile === p.id ? "selected" : ""}>${esc(p.name)} · ${p.width || 7} cm</option>`).join("")}</select>`;
    el.querySelector("select").onchange = e => { const p = L.find(x => x.id === e.target.value); if (p) { useProfile(p); drawPM(); toast(`Yazıcı: ${p.name}`); } }; });
}
/** test fişi paketi: örnek salonla 5/7/9 cm koltuk fişi + 5/7 cm davetiye + kullanım fişi. Ayarlara ve kayıtlara dokunmaz. */
function testPack() {
  const TH = { id: "_test", no: 0, name: "Test Salonu", width: 9, dir: "LTR", stairs: "L", gaps: ["B"],
    rows: [{ r: "D", cells: "111101111" }, { r: "C", cells: "111101111" }, { r: "B", cells: "111101111" }, { r: "A", cells: "111101111" }],
    blocked: ["A8"], vip: ["B4"], dis: ["A1"], bed: ["C1", "C2", "C3", "C4"], pairs: [["D1", "D2"], ["D3", "D4"], ["D5", "D6"], ["D7", "D8"]] };
  const T = ST().ticket, keep = T.width, out = [];
  const inv = { no: "DV-TEST", code: "TEST4AY", name: "Test Müşteri", persons: 3, remaining: 3, expires: addMonths(today(), 1), createdAt: new Date().toISOString(), uses: [], limit: { days: [], halls: [] } };
  try {
    for (const w of [5, 7, 9]) { T.width = w; const seats = ["D3", "D4", "C2", "B4", "B5"], ex = seatExtras(TH, seats, seats.length);
      out.push({ w, name: `Koltuk fişi ${w} cm`, inner: seatReceipt({ hall: TH, time: "20:00", film: `TEST FİŞİ ${w} cm · Uzun Bir Film Adı: İkinci Bölüm (128 dk)`, seats,
        ticketsText: countsText({ [types()[0].id]: 3, [(types()[1] || types()[0]).id]: 2 }, 0, "", ex.lines), totalText: money(0), date: today() }) }); }
    for (const w of [5, 7]) { T.width = w; out.push({ w, name: `Davetiye ${w} cm (barkod)`, inner: invHTML(inv) }); }
    T.width = 7; const used = { ...inv, remaining: 1, uses: [{ at: new Date().toISOString(), by: "Gişe", n: 2 }] }; out.push({ w: 7, name: "Davetiye kullanım fişi 7 cm", inner: usedHTML(used) });
  } finally { T.width = keep; }
  return out;
}
