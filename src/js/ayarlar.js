/* ===== AYARLAR ===== */
let ATAB = "genel", AHALL = null, VZ = null, ABODY = "#abody";   // ABODY: Film & Seans içeriği Vizyon sekmesinde de çizilir
const AGES = AGE_LIST;
function drawSet() { if (ATAB === "film") { ATAB = "genel"; VZT = "sabit"; return go("vizyon"); } ABODY = "#abody"; $$("#anav button").forEach(b => b.classList.toggle("on", b.dataset.a === ATAB)); (AT[ATAB] || AT.genel)(); }
$$("#anav button").forEach(b => b.onclick = () => { ATAB = b.dataset.a; drawSet(); });
const box = (title, inner, extra = "") => `<div class="sbox" ${extra}>${title ? `<h3>${title}</h3>` : ""}${inner}</div>`;
const bind = (sel, ev, fn) => $$(sel).forEach(e => e[ev] = () => fn(e));
function pushPriceHistory(note) { ST().priceHistory.push({ at: new Date().toISOString(), note, tariffs: clone(ST().tariffs), types: clone(ST().ticketTypes), seatTypes: clone(ST().seatTypes) }); if (ST().priceHistory.length > 300) ST().priceHistory.shift(); }
function refreshBrand() {
  const B = ST().brand; $("#appname").textContent = (B.appName || "Sinema Bilet").toLocaleUpperCase("tr-TR"); $("#branch").textContent = [B.cinema, B.branch].filter(Boolean).join(" · ");
  $("#hlogo").src = LOGO; $("#hlogo").classList.toggle("custom", !!D.meta.customLogo); document.title = B.appName; window.db.setTitle(`${B.appName} — ${B.cinema} ${B.branch}`.trim());
  if (typeof fitNav === "function") requestAnimationFrame(fitNav);   // ad uzunluğu menünün sığmasını etkiler
}
const AT = {};

/* ---------- Genel ---------- */
AT.genel = () => {
  const B = ST().brand;
  $("#abody").innerHTML = box("Görünüm (tema)", `<div class="themes">${THEMES.map(t => `<button class="thc ${ST().ui.theme === t.id ? "on" : ""}" data-uith="${t.id}"><span class="sw sw-${t.id}"><i></i><i></i><i></i><i></i></span><b>${t.name}${t.id === "sade" ? " <small>(varsayılan)</small>" : ""}</b><span class="small">${t.desc}</span></button>`).join("")}</div>
     ${ST().ui.theme === "kurumsal" ? `<div class="inl" style="margin-top:12px"><span><b>Vurgu (marka) rengi</b></span><input type="color" id="ui_acc" value="${/^#[0-9a-f]{6}$/i.test(ST().ui.accent || "") ? ST().ui.accent : ACC_DEF}" aria-label="Vurgu rengi" style="width:64px;flex:none"><button class="btn sm" id="ui_acc_e">Ekran stüdyosundaki marka rengini kullan</button><button class="btn sm" id="ui_acc_r">Varsayılan lacivert</button><span class="small">Seçili düğmeler, sekmeler ve koltuk seçimi bu renkte olur; üstündeki yazı rengi okunurluğa göre seçilir.</span></div>` : ""}
     <div class="inl" style="margin-top:12px"><label><input type="checkbox" id="ui_big" ${ST().ui.bigSeats ? "checked" : ""}> <b>Dokunmatik mod</b>: büyük koltuklar, düğmeler ve sayaçlar (koltuklar küçülmez; salon sığmazsa harita kaydırılır)</label></div>
     <div class="inl" style="margin-top:10px"><span><b>Yazı boyutu</b></span><select id="ui_ts" aria-label="Yazı boyutu">${TEXT_SCALES.map(v => `<option value="${v}" ${(ST().ui.textScale || 100) === v ? "selected" : ""}>%${v}${v === 100 ? " (varsayılan)" : ""}</option>`).join("")}</select><span class="small">Kısayol: Ctrl + / Ctrl − / Ctrl 0. Bütün ekranı büyütür; fişler değişmez.</span></div>
     <div class="hint">Tema yalnızca ekran görünümünü değiştirir; fişler ve raporlar her temada aynı (siyah-beyaz) basılır. Seçim kayıtlarla birlikte saklanır.</div>`)
  + box("Marka ve metinler", `<div class="sgrid fl">
    <div><label>Uygulama adı</label><input data-b="appName" value="${esc(B.appName)}"></div>
    <div><label>Sinema adı</label><input data-b="cinema" value="${esc(B.cinema)}"></div>
    <div><label>Şube / konum</label><input data-b="branch" value="${esc(B.branch)}"></div></div>
    <div class="fl"><label>Fişteki karşılama yazısı</label><input data-b="welcome" value="${esc(B.welcome)}"><label>Fiş alt yazısı</label><input data-b="footer" value="${esc(B.footer)}"></div>
    <div class="sgrid fl" style="grid-template-columns:2fr 1fr"><div><label>Adres (isteğe bağlı)</label><input data-b="address" value="${esc(B.address || "")}"></div><div><label>Telefon (isteğe bağlı)</label><input data-b="phone" value="${esc(B.phone || "")}"></div></div>`)
  + box("Logo", `<div class="inl"><div style="background:#141414;padding:10px;border-radius:8px"><img src="${LOGO}" style="height:40px;max-width:220px;object-fit:contain;${D.meta.customLogo ? "" : "filter:invert(1)"}"></div>
     <button class="btn" id="lg_c">PNG logo seç…</button>${D.meta.customLogo ? `<button class="btn danger" id="lg_r">Varsayılan logoya dön</button>` : ""}</div>
     <div class="hint">Önerilen: <b>600 × 200 piksel</b> (3:1), şeffaf veya beyaz arka planlı, <b>siyah</b> logo PNG. Termal yazıcıda en net sonuç tek renk siyah logoyla alınır. Logo, uygulama klasöründeki Data\\logo.png olarak saklanır. Koltuk fişinde gösterilmesi: Fiş & Mola sekmesi.</div>`)
  + box("Satış kuralları", `<div class="sgrid fl" style="grid-template-columns:repeat(3,minmax(0,1fr))">
      <div><label>Satış kapanışı</label><select id="sk_c">${[0, 5, 10, 15, 20, 30, 45].map(m => `<option value="${m}" ${(+ST().sale.closeAfter || 0) === m ? "selected" : ""}>${m ? `seans başladıktan ${m} dk sonra` : "kapalı (her zaman satılır)"}</option>`).join("")}</select></div>
      <div><label>Süre dolunca</label><select id="sk_l"><option value="1" ${ST().sale.allowLate !== false ? "selected" : ""}>Sor: "Yine de sat"</option><option value="0" ${ST().sale.allowLate === false ? "selected" : ""}>Satma</option></select></div>
      <div><label>İleri tarihli satış</label><select id="sk_a">${[1, 2, 3, 6, 13].map(n => `<option value="${n}" ${(+ST().sale.advanceDays || 6) === n ? "selected" : ""}>${n === 1 ? "yalnızca yarın" : n + 1 + " gün (bugün dahil)"}</option>`).join("")}</select></div>
      <div><label>Yaş sınırı uyarısı</label><select id="sk_y"><option value="0" ${ST().sale.ageConfirm === false ? "selected" : ""}>Sorma</option>${[6, 10, 13, 16, 18].map(n => `<option value="${n}" ${ST().sale.ageConfirm !== false && (+ST().sale.ageMin || 13) === n ? "selected" : ""}>${n}A / ${n}+ ve üstü filmlerde sor</option>`).join("")}</select></div>
      <div><label>Yaş uyarısı ne sıklıkla</label><select id="sk_ye">${[[0, "her satışta"], [1, "aynı film için saatte bir"], [3, "aynı film için 3 saatte bir"], [6, "aynı film için 6 saatte bir"], [12, "aynı film için 12 saatte bir"]].map(([v, l]) => `<option value="${v}" ${(ST().sale.ageEvery ?? 6) === v ? "selected" : ""}>${l}</option>`).join("")}</select></div>
      <div><label>Ödeme tipi seçimi</label><select id="sk_po"><option value="1" ${mod("pay") ? "selected" : ""}>Açık (nakit / kart / havale)</option><option value="0" ${mod("pay") ? "" : "selected"}>Kapalı</option></select></div>
      <div ${mod("pay") ? "" : 'style="display:none"'}><label>Varsayılan ödeme</label><select id="sk_p">${Object.entries(MS.PAY).map(([k, l]) => `<option value="${k}" ${(ST().sale.defaultPay || "nakit") === k ? "selected" : ""}>${l}</option>`).join("")}</select></div></div>
     <div class="hint">Satış kapanışı: seans başladıktan belirtilen süre sonra o seansa bilet kesilirken uyarılır ("Yine de sat") ya da hiç kesilmez. Yaş sınıfı filmin bilgisinden (Vizyon sekmesi) alınır; satış ekranında her zaman rozet olarak görünür, fişe büyük harfle basılır. "A" sınıflarında (ör. 13A) yaş altı izleyiciler aile eşliğinde girebilir. Ödeme tipi kapatılırsa satışta, fişte, kayıtta, raporda ve kapanışta ödeme tipi görünmez; kapanış nakit / kart ayrımı yapmadan tek kasa sayar. Eski satışların ödeme bilgisi silinmez, yeniden açılınca görünür.</div>`)
  + box("Modüller", `<div class="mods">${MODULES.map(([k, n, d]) => `<label class="modc"><input type="checkbox" data-mod="${k}" ${mod(k) ? "checked" : ""}><b>${n}</b><span class="small">${d}</span></label>`).join("")}</div>
     <div class="hint">Kapatılan bölüm menüden ve ekranlardan kalkar; kayıtları silinmez, yeniden açınca aynen gelir. Küçük bir sinemada program sade kalsın diye.</div>`)
  + box("Gün değişimi", `<div class="inl"><span>İş günü saat</span><select id="bdh">${[0, 1, 2, 3, 4, 5, 6].map(h => `<option value="${h}" ${ST().businessDayHour === h ? "selected" : ""}>${pad(h)}:00</option>`).join("")}</select><span>'de değişir.</span></div>
     <div class="hint">Gece yarısından sonraki seanslar (örn. 00:30) ve satışlar bu saate kadar önceki günün kaydına yazılır.</div>`)
  + box("Ekran", `<div class="hint" style="margin-top:0">Program tam ekran (büyütülmüş) açılır. <span class="kbd">F11</span> tam ekran aç/kapat, <span class="kbd">Esc</span> tam ekrandan çık.</div>
     <div class="row2" style="margin-top:10px;max-width:640px"><button class="btn dark" id="gd_open">${ic("list")}Kurulum rehberini aç (9 adım)</button><button class="btn" id="wz_open">Kısa kurulum sihirbazı</button></div>
     <div class="hint">Rehber; işletme bilgileri, logo, salonlar, koltuk tipleri, fiyatlar, yazdırma, modüller, yedek ve vizyon programını sırayla gösterir. Kayıtlara kendiliğinden dokunmaz.</div>`);
  $("#ui_ts").onchange = e => { setTextScale(+e.target.value); logAct("ayar", `Yazı boyutu: %${e.target.value}`); };
  $("#ui_big").onchange = e => { ST().ui.bigSeats = e.target.checked; saveST(); applyTouch(); logAct("ayar", `Dokunmatik mod: ${e.target.checked ? "açık" : "kapalı"}`); };
  const sk = (k, v, lab) => { const old = ST().sale[k]; ST().sale[k] = v; saveST(); logAct("ayar", `Satış kuralı: ${lab}`, { from: old, to: v }); if ($("#satis.on")) drawAll(); };
  $("#sk_c").onchange = e => sk("closeAfter", +e.target.value, "satış kapanışı (dk)");
  $("#sk_l").onchange = e => sk("allowLate", e.target.value === "1", "süre dolunca yine de sat");
  $("#sk_a").onchange = e => sk("advanceDays", +e.target.value, "ileri tarihli satış (gün)");
  $("#sk_y").onchange = e => { const v = +e.target.value; ST().sale.ageConfirm = v > 0; if (v) ST().sale.ageMin = v; saveST(); logAct("ayar", `Yaş sınırı uyarısı: ${v ? v + "+" : "kapalı"}`); };
  $("#sk_p").onchange = e => sk("defaultPay", e.target.value, "varsayılan ödeme");
  $("#sk_ye").onchange = e => sk("ageEvery", +e.target.value, "yaş uyarısı aralığı (saat)");
  $("#sk_po").onchange = e => { ST().modules.pay = e.target.value === "1"; saveST(); applyModules(); logAct("ayar", `Ödeme tipi seçimi: ${mod("pay") ? "açık" : "kapalı"}`); if ($("#satis.on")) drawAll(); AT.genel(); };
  bind("[data-mod]", "onchange", e => { ST().modules[e.dataset.mod] = e.checked; saveST(); applyModules(); logAct("ayar", `Modül ${(MODULES.find(m => m[0] === e.dataset.mod) || [])[1]}: ${e.checked ? "açık" : "kapalı"}`); });
  const setAcc = v => { ST().ui.accent = v; saveST(); applyTheme(ST().ui.theme); logAct("ayar", `Vurgu rengi: ${v || "varsayılan"}`); AT.genel(); };
  if ($("#ui_acc")) { $("#ui_acc").onchange = e => setAcc(e.target.value); $("#ui_acc_r").onclick = () => setAcc("");
    $("#ui_acc_e").onclick = () => setAcc((ST().studio && ST().studio.accent) || ACC_DEF); }
  bind("[data-uith]", "onclick", e => { ST().ui.theme = e.dataset.uith; saveST(); applyTheme(e.dataset.uith); logAct("ayar", `Tema: ${e.dataset.uith}`); AT.genel(); });
  bind("[data-b]", "onchange", e => { ST().brand[e.dataset.b] = e.value.trim(); saveST(); refreshBrand(); logAct("ayar", `Marka: ${e.dataset.b} = ${e.value.trim()}`); });
  $("#lg_c").onclick = async () => { const u = await window.db.chooseLogo(); if (u) { LOGO = u; D.meta.customLogo = true; refreshBrand(); AT.genel(); toast("Logo kaydedildi"); logAct("ayar", "Logo değiştirildi"); } };
  if ($("#lg_r")) $("#lg_r").onclick = async () => { LOGO = await window.db.removeLogo(); D.meta.customLogo = false; refreshBrand(); AT.genel(); };
  $("#bdh").onchange = e => { ST().businessDayHour = +e.target.value; saveST(); };
  $("#wz_open").onclick = () => setupWizard();
  $("#gd_open").onclick = () => guideOpen();
};

/* ---------- Fiyat & Tarife ---------- */
AT.fiyat = () => {
  const T = ST().ticketTypes, TR = ST().tariffs;
  const ptable = (tars, pfx) => `<table class="ed"><thead><tr><th>Tarife</th>${T.map(t => `<th>${esc(t.name)}</th>`).join("")}</tr></thead><tbody>${tars.map(r => `<tr><td><b>${esc(r.name)}</b></td>${T.map(t => `<td><input class="num" type="number" min="0" step="5" data-${pfx}="${r.id}|${t.id}" value="${(r.prices || {})[t.id] ?? 0}"></td>`).join("")}</tr>`).join("")}</tbody></table>`;
  $("#abody").innerHTML = box("Bilet türleri", `<table class="ed" style="max-width:560px"><tbody>${T.map((t, i) => `<tr><td><input data-tt="${t.id}" value="${esc(t.name)}"></td><td style="width:1%">${i === 0 ? `<span class="small">otomatik dolar</span>` : `<button class="btn sm danger" data-ttx="${t.id}">Sil</button>`}</td></tr>`).join("")}</tbody></table>
     <div class="inl" style="margin-top:8px;max-width:560px"><input id="tt_new" placeholder="Yeni bilet türü (örn. Emekli, Kamu, Çocuk)"><button class="btn" id="tt_add">Ekle</button></div>
     <div class="hint">İlk tür (${esc(T[0] ? T[0].name : "")}) seçilen koltuk sayısına göre otomatik dolar. "Davetiye" her zaman 0 TL'dir ve ayrıca bulunur.</div>`)
  + box("Tarifeler ve fiyatlar", `${`<table class="ed"><thead><tr><th>Tarife adı</th><th>Kısa</th>${T.map(t => `<th>${esc(t.name)} ₺</th>`).join("")}<th></th></tr></thead><tbody>${TR.map(r => `<tr><td><input data-tn="${r.id}" value="${esc(r.name)}"></td><td><input data-ts="${r.id}" value="${esc(r.short || "")}" style="width:70px"></td>${T.map(t => `<td><input class="num" type="number" min="0" step="5" data-pr="${r.id}|${t.id}" value="${(r.prices || {})[t.id] ?? 0}"></td>`).join("")}<td>${TR.length > 1 ? `<button class="btn sm danger" data-tx="${r.id}">Sil</button>` : ""}</td></tr>`).join("")}</tbody></table>`}
     <div class="row2" style="margin-top:8px;max-width:300px"><button class="btn" id="tr_add">＋ Tarife ekle</button></div>`)
  + box("Koltuk tipleri ve ek ücret", `<table class="ed stbl" style="max-width:760px"><thead><tr><th>Koltuk tipi</th><th>Adı (fişte ve ekranda)</th><th>Ek ücret ₺ / koltuk</th></tr></thead><tbody>${Object.entries(ST().seatTypes).map(([k, v]) => `<tr><td>${ic(k === "pair" ? "pair" : k === "bed" ? "bed" : k === "vip" ? "star" : "access")} <span class="small">${{ vip: "VIP", bed: "Yataklı", pair: "Çift (ikili, birleşik)", dis: "Engelli" }[k]}</span></td><td><input data-stn="${k}" value="${esc(v.name)}"></td><td><input class="num" type="number" min="0" step="5" data-ste="${k}" value="${Math.max(0, +v.extra || 0)}"></td></tr>`).join("")}</tbody></table>
     <div class="inl" style="margin-top:10px"><label><input type="checkbox" id="st_tk" ${ST().seatTypeOnTicket !== false ? "checked" : ""}> Fişte koltuk tipini yaz (ör. "Çift koltuk: J1-J2 · Yataklı: I5")</label></div>
     <div class="hint">Ek ücret, bilet fiyatına koltuk başına eklenir ve tutarda ayrı satır olarak görünür (ör. yataklı +₺100). Çift koltuğun iki yarısı birlikte satılır; ek ücret her iki koltuğa uygulanır. Bir koltuk hem yataklı hem çift ise iki fark toplanır. Davetiyeyle girenler farksız koltuklara sayılır; fark ücretli biletlerden alınır. Hangi koltuğun ne olduğu Ayarlar → Salonlar'da işaretlenir.${(DEF.seatTypes && Object.values(DEF.seatTypes).some(s => +s.extra)) ? ` <b>Not:</b> şablondaki ek ücretler (${Object.values(DEF.seatTypes).filter(s => +s.extra).map(s => `${esc(s.name)} ${money(s.extra)}`).join(", ")}) örnek fiyattır; kendi fiyatlarınızı girin.` : ""}</div>`)
  + box("Hangi gün hangi tarife?", `<div class="sgrid" style="grid-template-columns:repeat(7,minmax(110px,1fr))">${WEEK.map(d => `<div><div class="small" style="font-weight:700;margin-bottom:4px">${DAYS[d]}</div><select data-dt="${d}">${TR.map(r => `<option value="${r.id}" ${ST().dayTariff[d] === r.id ? "selected" : ""}>${esc(r.name)}</option>`).join("")}</select></div>`).join("")}</div>
     <div class="hint">Örn. halk günü Çarşamba, hafta sonu Cuma–Cumartesi–Pazar. Satış ekranında gerektiğinde elle başka tarife seçilebilir.</div>`)
  + box("İleri tarihli fiyat değişikliği", `<div class="inl" style="margin-bottom:8px"><span>Geçerlilik başlangıcı</span><input type="date" id="pc_from" style="max-width:180px;flex:none" value="${addDays(today(), 1)}"></div>${ptable(TR, "pc")}
     <div class="row2" style="margin-top:8px;max-width:300px"><button class="btn dark" id="pc_add">Planla</button></div>
     ${ST().priceChanges.length ? `<table class="ed" style="margin-top:12px"><thead><tr><th>Tarih</th><th>Yeni fiyatlar</th><th></th></tr></thead><tbody>${ST().priceChanges.map((p, i) => `<tr><td><b>${dd(p.from)}</b></td><td>${p.tariffs.map(t => `${esc((tariffById(t.id) || {}).name || t.id)}: ${T.map(x => `${esc(x.name)} ${money(t.prices[x.id] || 0)}`).join(", ")}`).join("<br>")}</td><td><button class="btn sm danger" data-pcx="${i}">Kaldır</button></td></tr>`).join("")}</tbody></table>` : `<div class="hint">Planlanmış değişiklik yok. Tarihi gelince fiyatlar kendiliğinden güncellenir.</div>`}`)
  + box("Fiyat geçmişi", ST().priceHistory.length ? `<table class="ed"><thead><tr><th>Tarih</th><th>Açıklama</th><th>Fiyatlar</th></tr></thead><tbody>${[...ST().priceHistory].reverse().slice(0, 25).map(h => `<tr><td style="white-space:nowrap">${dt(h.at)}</td><td>${esc(h.note)}</td><td class="small">${h.tariffs.map(t => `${esc(t.name)}: ${Object.entries(t.prices).map(([k, v]) => `${esc(((h.types || T).find(x => x.id === k) || { name: k }).name)} ${v}`).join(" / ")}`).join(" · ")}${h.seatTypes ? `<br>Koltuk farkı: ${Object.values(h.seatTypes).filter(s => +s.extra).map(s => `${esc(s.name)} +${s.extra}`).join(" · ") || "yok"}` : ""}</td></tr>`).join("")}</tbody></table>` : `<div class="hint">Henüz kayıt yok. Her satış, o anki birim fiyatlarıyla kaydedilir; fiyat değişse de eski satış tutarları değişmez.</div>`);
  const chg = (note, x) => { pushPriceHistory(note); saveST(); logAct("fiyat", note, x); };
  bind("[data-tt]", "onchange", e => { const t = T.find(x => x.id === e.dataset.tt); t.name = e.value.trim() || t.name; chg(`Bilet türü adı: ${t.name}`); AT.fiyat(); });
  bind("[data-ttx]", "onclick", e => { const t = T.find(x => x.id === e.dataset.ttx); confirmBox(`"${t.name}" bilet türü silinsin mi? Eski satış kayıtları etkilenmez.`, () => { ST().ticketTypes = T.filter(x => x !== t); chg(`Bilet türü silindi: ${t.name}`); resetCounts(true); AT.fiyat(); }, { yes: "Sil" }); });
  $("#tt_add").onclick = () => { const n = $("#tt_new").value.trim(); if (!n) return; const id = uid("t"); T.push({ id, name: n }); TR.forEach(r => r.prices[id] = r.prices[T[0].id] || 0); chg(`Bilet türü eklendi: ${n}`); resetCounts(true); AT.fiyat(); };
  bind("[data-tn]", "onchange", e => { tariffById(e.dataset.tn).name = e.value.trim() || "Tarife"; chg(`Tarife adı: ${e.value.trim()}`); });
  bind("[data-ts]", "onchange", e => { tariffById(e.dataset.ts).short = e.value.trim(); saveST(); });
  bind("[data-pr]", "onchange", e => { const [r, t] = e.dataset.pr.split("|"), tr = tariffById(r), old = tr.prices[t]; tr.prices[t] = Math.max(0, +e.value || 0); chg(`${tr.name} · ${(T.find(x => x.id === t) || {}).name}: ${money(tr.prices[t])}`, { from: money(old), to: money(tr.prices[t]) }); });
  bind("[data-tx]", "onclick", e => { const r = tariffById(e.dataset.tx); confirmBox(`"${r.name}" tarifesi silinsin mi?`, () => { ST().tariffs = TR.filter(x => x !== r); for (const d of Object.keys(ST().dayTariff)) if (ST().dayTariff[d] === r.id) ST().dayTariff[d] = ST().tariffs[0].id; chg(`Tarife silindi: ${r.name}`); AT.fiyat(); }, { yes: "Sil" }); });
  $("#tr_add").onclick = () => askText("Yeni tarife adı (örn. Sabah seansı, Bayram):", "", n => { if (!n) return; const prices = {}; T.forEach(t => prices[t.id] = TR[0] ? TR[0].prices[t.id] || 0 : 0); TR.push({ id: uid("r"), name: n, short: n.slice(0, 3).toLocaleUpperCase("tr-TR"), prices }); chg(`Tarife eklendi: ${n}`); AT.fiyat(); }, { yes: "Ekle" });
  bind("[data-dt]", "onchange", e => { ST().dayTariff[e.dataset.dt] = e.value; saveST(); logAct("fiyat", `${DAYS[e.dataset.dt]} → ${tariffById(e.value).name}`); });
  $("#pc_add").onclick = () => { const from = $("#pc_from").value; if (!from || from <= today()) return toast("Yarın veya sonraki bir tarih seçin");
    const tars = TR.map(r => ({ id: r.id, prices: {} })); $$("[data-pc]").forEach(e => { const [r, t] = e.dataset.pc.split("|"); tars.find(x => x.id === r).prices[t] = Math.max(0, +e.value || 0); });
    ST().priceChanges = ST().priceChanges.filter(p => p.from !== from); ST().priceChanges.push({ from, tariffs: tars }); saveST(); logAct("fiyat", `Fiyat değişikliği planlandı: ${dd(from)}`); toast(`${dd(from)} için planlandı`); AT.fiyat(); };
  bind("[data-pcx]", "onclick", e => { ST().priceChanges.splice(+e.dataset.pcx, 1); saveST(); AT.fiyat(); });
  bind("[data-stn]", "onchange", e => { const t = ST().seatTypes[e.dataset.stn]; t.name = e.value.trim() || SEAT_TYPE_DEF[e.dataset.stn].name; saveST(); logAct("fiyat", `Koltuk tipi adı: ${t.name}`); });
  bind("[data-ste]", "onchange", e => { const t = ST().seatTypes[e.dataset.ste], old = t.extra; t.extra = Math.max(0, +e.value || 0); e.value = t.extra; chg(`Koltuk tipi ek ücreti: ${t.name} ${money(t.extra)}`, { from: money(old), to: money(t.extra) }); });
  $("#st_tk").onchange = e => { ST().seatTypeOnTicket = e.target.checked; saveST(); };
};

/* ---------- Film & Seans ---------- */
AT.film = () => {
  if (!AHALL || !hallById(AHALL)) AHALL = ST().halls[0] && ST().halls[0].id;
  const F = ST().films, h = hallById(AHALL), sl = h ? seansList(h.id) : [];
  const CF = {}; if (h) MS.conflicts(sl, s => timingOf(s.film, s.t), seansOrder).forEach(c => CF[c.t] = c);
  const fopt = cur => `<option value="">— film yok</option>` + F.map(f => `<option value="${f.id}" ${f.id === cur ? "selected" : ""}>${esc(filmLabel(f))}</option>`).join("");
  $(ABODY).innerHTML = box("Film kataloğu", `<table class="ed"><thead><tr><th>Film adı</th><th>Süre (dk)</th><th>Yaş sınırı</th><th title="Afişte yaş rozetinin yanında görünür">İçerik</th><th>Sabit programda seans</th><th></th></tr></thead><tbody>${F.map(f => `<tr><td><input data-fn="${f.id}" value="${esc(f.name)}"></td><td><input class="num" type="number" min="0" max="400" data-fd="${f.id}" value="${f.dur || ""}"></td>
     <td><select data-fa="${f.id}">${AGES.map(a => `<option ${a === (f.age || "") ? "selected" : ""} value="${a}">${a || "—"}</option>`).join("")}</select></td><td>${cwChecks(f, "fcw")}</td><td class="small">${ST().halls.reduce((a, x) => a + seansList(x.id).filter(s => s.film === f.id).length, 0)}</td><td><button class="btn sm danger" data-fx="${f.id}">Sil</button></td></tr>`).join("") || `<tr><td colspan="6" class="small">Henüz film yok.</td></tr>`}</tbody></table>
     <div class="inl" style="margin-top:8px"><input id="nf_n" placeholder="Film adı"><input id="nf_d" type="number" placeholder="Süre dk" style="max-width:110px;flex:none"><button class="btn" id="nf_add">＋ Film ekle</button></div>
     <div class="hint">Süre girilirse fişte "Film adı (120 dk)" yazar, seans görev listesinde bitiş saati hesaplanır. Format, dil, şirket, mola ve jenerik Vizyon programındaki film tablosundan düzenlenir. İçerik simgeleri (şiddet / korku, cinsellik / çıplaklık, olumsuz örnek) afişlerde yaş rozetinin yanında görünür.</div>`)
  + box("Vizyon listesini yapıştır (otomatik doldur)", `<textarea id="vz_in" style="min-height:120px;font-family:Consolas,monospace;font-size:13px" placeholder="Örnek:\nSALON 1\nAvatar: Ateş ve Kül (195 dk) TR Dublaj 11:00 14:30 18:00 21:30\nSALON 2\nZootropolis 2 - 108 dk - Altyazılı - 11:15 13:30 15:45\n\nya da her satırda salon numarası:\n3 | Film Adı | 120 | 12:00 14:30 17:00"></textarea>
     <div class="row2" style="margin-top:8px;max-width:520px"><button class="btn dark" id="vz_go">Çözümle</button><button class="btn" id="vz_clr">Temizle</button></div><div id="vz_out"></div>`)
  + box("Salon süreleri <span class=\"small\">(çakışma ve temizlik kontrolü; Vizyon ile ortak)</span>", timingBox())
  + box("Sabit seans programı <span class=\"small\">(vizyon programı olmayan günlerde)</span>", h ? `<div class="salons" id="fs_h" style="grid-template-columns:repeat(${Math.min(8, ST().halls.length)},minmax(0,1fr));margin-bottom:10px">${ST().halls.map(x => `<button data-h="${x.id}" class="${x.id === AHALL ? "on" : ""}" style="height:44px;font-size:15px">${esc(x.name)}</button>`).join("")}</div>
     <table class="ed"><caption class="sr">${esc(h.name)} seans programı</caption><thead><tr><th>Saat</th><th>Film</th><th>Dil / format</th><th>Bitiş</th><th>Sonraki seansa</th><th></th></tr></thead><tbody>${sl.map((s, i) => { const c = CF[s.t] || {};
       return `<tr class="${c.clash ? "clash" : c.short ? "short" : ""}"><td><input data-st="${i}" value="${s.t}" style="width:80px" aria-label="Seans saati"></td><td><select data-sf="${i}" aria-label="Film">${fopt(s.film)}</select></td><td><input data-sl="${i}" value="${esc(s.lang || "")}" placeholder="TR Dublaj / Altyazılı" style="width:170px" aria-label="Dil / format"></td><td class="small">${c.end != null ? fromMin(c.end % 1440) : "—"}</td>
       <td class="small">${c.clash ? `<b class="redt">ÇAKIŞMA: salon ${fromMin(c.free % 1440)}'de boşalıyor, ${c.next} seansı ${-c.gap} dk önce</b>` : c.short ? `<b class="warnt">${c.gap} dk kalıyor (temizlik ${+ST().cleanMin} dk)</b>` : c.gap != null ? `${c.gap} dk kalıyor` : "—"}</td><td><button class="btn sm danger" data-sx="${i}">Sil</button></td></tr>`; }).join("") || `<tr><td colspan="6" class="small">Seans yok.</td></tr>`}</tbody></table>
     <div class="inl" style="margin-top:8px"><span class="small">Salon süreleri: reklam ${timing().pre} dk · jenerik ${timing().credits} dk · temizlik ${timing().clean} dk</span>
       <span class="small">${Object.values(CF).some(c => c.clash) ? `<b class="redt">${Object.values(CF).filter(c => c.clash).length} çakışma</b> (yine de kaydedilir)` : "Çakışma yok"}</span><span style="flex:1"></span><button class="btn sm" id="ns_cp">Bu programı başka salona kopyala…</button></div>
     <div class="inl" style="margin-top:8px"><input id="ns_t" placeholder="Saat ekle: 14:15  (birden fazla: 11:00 12:45 14:30)"><button class="btn" id="ns_add">＋ Ekle</button></div>
     <div class="inl" style="margin-top:8px"><span class="small">Tüm seansları şu filme ata:</span><select id="ns_all">${fopt("")}</select><button class="btn sm" id="ns_allb">Uygula</button><span style="flex:1"></span><button class="btn sm danger" id="ns_clear">Bu salonun seanslarını temizle</button></div>
     <div class="hint">Satış ekranında seansa dokununca bu film görünür. Satış ekranındaki "Değiştir" ile de seansın filmi değiştirilebilir. Anons saatleri bu programdan alınır. Bitiş = seans + reklam/fragman + film süresi + mola; çakışma kontrolüne temizlik payı da eklenir. Reklam süresi girilirse fişte "film başlangıcı" saati de yazar.</div>` : `<div class="small">Önce salon ekleyin.</div>`)
  + box("Program şablonları", `${(ST().schedTemplates || []).length ? `<table class="ed" style="max-width:760px"><thead><tr><th>Şablon</th><th>Kayıt</th><th>Seans</th><th></th></tr></thead><tbody>${ST().schedTemplates.map((t, i) => `<tr><td><b>${esc(t.name)}</b></td><td class="small">${dt(t.at)}</td><td>${Object.values(t.schedule).reduce((a, l) => a + l.length, 0)}</td><td style="white-space:nowrap"><button class="btn sm dark" data-tl="${i}">Yükle</button><button class="btn sm danger" data-tx="${i}">Sil</button></td></tr>`).join("")}</tbody></table>` : `<div class="small">Kayıtlı şablon yok.</div>`}
     <div class="row2" style="margin-top:8px;max-width:520px"><button class="btn" id="tp_s">Şu anki programı şablon olarak kaydet…</button></div>
     <div class="hint">Bütün salonların seans programı (saatler, filmler, dil) bir adla saklanır; vizyon değişiminde ya da bayram programında tek dokunuşla geri yüklenir. Yüklemeden önce mevcut program da otomatik şablon olarak saklanır.</div>`);
  bind("[data-fn]", "onchange", e => { filmById(e.dataset.fn).name = e.value.trim(); saveST(); });
  bind("[data-fd]", "onchange", e => { filmById(e.dataset.fd).dur = Math.max(0, +e.value || 0); saveST(); AT.film(); });
  bind("[data-fa]", "onchange", e => { filmById(e.dataset.fa).age = e.value; saveST(); });
  bind("[data-fcw]", "onchange", e => { const [id, k] = e.dataset.fcw.split("|"), f = filmById(id); if (!f) return; cwToggle(f, k, e.checked); saveST(); logAct("ayar", `İçerik simgesi: ${f.name} → ${(f.cw || []).map(x => MANTIK.sosyal.CW[x].n).join(", ") || "yok"}`); });
  bind("[data-fx]", "onclick", e => { const f = filmById(e.dataset.fx); confirmBox(`"${f.name}" silinsin mi? Bağlı olduğu seanslar "film yok" olur.`, () => { ST().films = F.filter(x => x !== f); ST().halls.forEach(x => seansList(x.id).forEach(s => { if (s.film === f.id) s.film = ""; })); saveST(); AT.film(); }, { yes: "Sil" }); });
  const addF = () => { const n = $("#nf_n").value.trim(); if (!n) return; if (F.some(f => trLow(f.name) === trLow(n))) return toast("Bu film zaten listede"); F.push({ id: uid("f"), name: n, dur: Math.max(0, +$("#nf_d").value || 0), age: "" }); saveST(); AT.film(); toast(`"${n}" eklendi`); };
  $("#nf_add").onclick = addF; $("#nf_n").onkeydown = e => { if (e.key === "Enter") addF(); };
  $("#vz_go").onclick = () => vizyonParse($("#vz_in").value); $("#vz_clr").onclick = () => { $("#vz_in").value = ""; $("#vz_out").innerHTML = ""; };
  bind("[data-tl]", "onclick", e => { const t = ST().schedTemplates[+e.dataset.tl]; confirmBox(`"${t.name}" şablonu yüklensin mi? Bütün salonların seans programı bu şablonla değişir (eski program "Yüklemeden önce" adıyla saklanır).`, () => {
    saveTemplate(`Yüklemeden önce ${dt(new Date().toISOString())}`); const fids = new Set(ST().films.map(f => f.id)); ST().schedule = clone(t.schedule);
    for (const L of Object.values(ST().schedule)) for (const x of L) if (x.film && !fids.has(x.film)) x.film = ""; for (const h2 of ST().halls) if (!ST().schedule[h2.id]) ST().schedule[h2.id] = [];
    saveST(); logAct("seans", `Program şablonu yüklendi: ${t.name}`); AT.film(); toast("Program yüklendi"); }, { yes: "Yükle", cls: "dark" }); });
  bind("[data-tx]", "onclick", e => { const i = +e.dataset.tx, t = ST().schedTemplates[i]; confirmBox(`"${t.name}" şablonu silinsin mi?`, () => { ST().schedTemplates.splice(i, 1); saveST(); AT.film(); }, { yes: "Sil" }); });
  $("#tp_s").onclick = () => askText("Şablon adı (örn. 5 Aralık haftası, Bayram):", `Program ${dd(today())}`, n => { if (!n) return; saveTemplate(n); saveST(); logAct("seans", `Program şablonu kaydedildi: ${n}`); AT.film(); toast("Şablon kaydedildi"); });
  if (!h) return;
  $("#ns_cp").onclick = () => { const others = ST().halls.filter(x => x.id !== h.id); if (!others.length) return toast("Başka salon yok");
    confirmBox(`${h.name} programı (${sl.length} seans) hangi salona kopyalansın? Seçilen salonun mevcut programı silinir.`, null, { yes: "Kapat", cls: "", html: `<div class="row2 wrap" style="margin-top:10px">${others.map(x => `<button class="btn" data-cp="${x.id}">${esc(x.name)}</button>`).join("")}</div>` });
    setTimeout(() => bind("[data-cp]", "onclick", e => { const to = hallById(e.dataset.cp); ST().schedule[to.id] = clone(sl); saveST(); logAct("seans", `${h.name} programı ${to.name} salonuna kopyalandı`); $("#mc").classList.remove("on"); toast(`${to.name} programı güncellendi`); }), 0); };
  bind("#fs_h button", "onclick", e => { AHALL = e.dataset.h; AT.film(); });
  bind("[data-st]", "onchange", e => { const t = normT(e.value); if (!t) { toast("Saat biçimi: 14:30"); return AT.film(); } sl[+e.dataset.st].t = t; sortSched(h.id); saveST(); AT.film(); });
  bind("[data-sf]", "onchange", e => { sl[+e.dataset.sf].film = e.value; saveST(); AT.film(); });
  bind("[data-sl]", "onchange", e => { sl[+e.dataset.sl].lang = e.value.trim(); saveST(); });
  bind("[data-sx]", "onclick", e => { const x = sl[+e.dataset.sx]; sl.splice(+e.dataset.sx, 1); saveST(); logAct("seans", `${h.name} ${x.t} seansı silindi`, { from: `${x.t} ${(filmById(x.film) || {}).name || ""}`, to: "—" }); AT.film(); });
  const addT = () => { const ts = $("#ns_t").value.split(/[\s,;]+/).map(normT).filter(Boolean); if (!ts.length) return toast("Saat biçimi: 14:30"); ts.forEach(t => { if (!sl.some(s => s.t === t)) sl.push({ t, film: "", lang: "" }); }); sortSched(h.id); saveST(); AT.film(); };
  bindTiming(() => AT.film());
  $("#ns_add").onclick = addT; $("#ns_t").onkeydown = e => { if (e.key === "Enter") addT(); };
  $("#ns_allb").onclick = () => { sl.forEach(s => s.film = $("#ns_all").value); saveST(); AT.film(); };
  $("#ns_clear").onclick = () => confirmBox(`${h.name} için tüm seanslar silinsin mi?`, () => { ST().schedule[h.id] = []; saveST(); AT.film(); }, { yes: "Temizle" });
};
/** bütün salonların programını adıyla sakla (en fazla 20 şablon) */
function saveTemplate(name) { const L = ST().schedTemplates = ST().schedTemplates || []; L.unshift({ name, at: new Date().toISOString(), schedule: clone(ST().schedule) }); L.splice(20); }
/* vizyon listesi çözümleyici: salon başlıkları, süre (dk), dil etiketi ve saatleri ayıklar */
function vizyonParse(txt) {
  const out = parseVizyon(txt, ST().halls);
  drawVizyon(out);
}
/** saf çözümleyici: src/mantik/vizyon.js */
const parseVizyon = MV.parseVizyon;
function drawVizyon(out) {
  VZ = out.filter(x => x.hall && x.name);
  const miss = out.filter(x => !x.hall || x.hall.missing || !x.name);
  VZ = VZ.filter(x => !x.hall.missing);
  $("#vz_out").innerHTML = (VZ.length ? `<table class="ed" style="margin-top:10px"><thead><tr><th>Salon</th><th>Film</th><th>Süre</th><th>Dil</th><th>Saatler</th></tr></thead><tbody>${VZ.map(x => `<tr><td>${esc(x.hall.name)}</td><td><b>${esc(x.name)}</b></td><td>${x.dur || "—"}</td><td>${esc(x.lang)}</td><td>${x.times.join(" ")}</td></tr>`).join("")}</tbody></table>
    <div class="inl" style="margin-top:10px"><label><input type="checkbox" id="vz_rep" checked> Listede geçen salonların eski seanslarını sil</label><button class="btn green" id="vz_apply">Uygula</button></div>` : `<div class="banner" style="margin-top:10px">Satırlardan seans bulunamadı. Salon başlığı (SALON 1) ve saatleri (14:30) yazdığınızdan emin olun.</div>`)
    + (miss.length ? `<div class="small" style="margin-top:6px">Anlaşılamayan ${miss.length} satır atlandı${miss.some(x => x.hall && x.hall.missing) ? " (bulunmayan salon numarası var)" : ""}.</div>` : "");
  if ($("#vz_apply")) $("#vz_apply").onclick = () => {
    const rep = $("#vz_rep").checked, done = new Set(); let nf = 0, ns = 0;
    for (const x of VZ) {
      let f = ST().films.find(f => trLow(f.name) === trLow(x.name)); if (!f) { f = { id: uid("f"), name: x.name, dur: x.dur, age: "" }; ST().films.push(f); nf++; } else if (x.dur) f.dur = x.dur;
      if (rep && !done.has(x.hall.id)) { ST().schedule[x.hall.id] = []; done.add(x.hall.id); }
      const sl = seansList(x.hall.id); for (const t of x.times) { const s = sl.find(s => s.t === t); if (s) { s.film = f.id; s.lang = x.lang; } else sl.push({ t, film: f.id, lang: x.lang }); ns++; }
      sortSched(x.hall.id);
    }
    saveST(); logAct("seans", `Vizyon listesi uygulandı: ${ns} seans, ${nf} yeni film`); toast(`${ns} seans ve ${nf} yeni film eklendi`); VZ = null; AT.film();
  };
}

/* ---------- Salonlar ---------- */
const EH = { tool: "seat", zoom: 1 };
AT.salon = () => {
  if (!AHALL || !hallById(AHALL)) AHALL = ST().halls[0] && ST().halls[0].id;
  const h = hallById(AHALL);
  $("#abody").innerHTML = `<div class="hedit"><div><div class="hlist">${ST().halls.map(x => `<button data-h="${x.id}" class="${x.id === AHALL ? "on" : ""}">${esc(x.name)}<small>${hallSeatCount(x)} koltuk</small></button>`).join("")}</div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px"><button class="btn dark" id="h_new">＋ Yeni salon (sihirbaz)</button><button class="btn" id="h_tpl">Örnek 5 salonu ekle</button></div>
    <div class="hint">Örnek salonlar: programla gelen 5 salonluk şablon. Kendi salonlarınızı sihirbazla oluşturun.</div></div><div id="hed">${h ? "" : `<div class="sbox">Salon yok. "Yeni salon" ile başlayın.</div>`}</div></div>`;
  bind(".hlist button", "onclick", e => { AHALL = e.dataset.h; AT.salon(); });
  $("#h_new").onclick = hallWizard;
  $("#h_tpl").onclick = () => confirmBox("Örnek 5 salon (Salon 1–5, şablon düzen ve seanslar) listeye eklensin mi?", () => {
    for (const t of DEF.halls) { const n = clone(t); const exists = hallById(n.id); if (exists) { n.id = uid("h"); n.name += " (örnek)"; } ST().schedule[n.id] = (n.times || []).map(x => ({ t: x, film: "", lang: "" })); delete n.times; ST().halls.push(n); }
    saveST(); logAct("salon", "Örnek salonlar eklendi"); AT.salon(); }, { yes: "Ekle", cls: "dark" });
  if (h) drawHallEditor(h);
};
/* salon yardımcıları: src/mantik/koltuk.js (kapalı koltuk çift olamaz; tek sayılı sırada çift kur / çöz tutarlı) */
const hallClean = h => MK.cleanHall(h);
const togglePair = (h, rows, ri, ci) => MK.togglePair(h, ri, ci);
const pairRow = (h, rows, ri) => MK.pairRow(h, ri);
function rowNames(n, scheme) { const out = []; for (let i = 0; i < n; i++) out.push(scheme === "num" ? String(i + 1) : i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(65 + Math.floor(i / 26) - 1) + String.fromCharCode(65 + i % 26)); return out; }
const schemeOf = h => h.rows.length && /^\d+$/.test(h.rows[h.rows.length - 1].r) ? "num" : "abc";
function drawHallEditor(h) {
  const rows = hallRows(h), blk = new Set(h.blocked || []), vip = new Set(h.vip || []), dis = new Set(h.dis || []), bed = new Set(h.bed || []), meta = seatMeta(h);
  const cs = Math.round(Math.max(16, Math.min(34, 760 / (h.width + 2))) * EH.zoom);
  let g = `<div class="egrid" style="grid-template-columns:repeat(${h.width + 2},${cs}px);grid-auto-rows:${cs}px">`;
  rows.forEach((r, ri) => {
    const ciOf = {}; r.cells.forEach((c, ci) => { if (c) ciOf[c.id] = ci; });
    g += `<div class="rl" data-r="${ri}" title="${EH.tool === "pair" || EH.tool === "bed" ? "Bütün sırayı değiştir" : "Sıra adını değiştir"}">${esc(r.r)}</div>`;
    r.cells.forEach((c, ci) => { const p = c && meta.pair[c.id];
      const cls = !c ? "empty" : [blk.has(c.id) ? "blk" : vip.has(c.id) ? "vip" : dis.has(c.id) ? "dis" : bed.has(c.id) ? "bed" : "", p ? (ciOf[c.id] < ciOf[p] ? "pl" : "pr") : ""].join(" ");
      g += `<div class="ec ${cls}" data-p="${ri}|${ci}">${c ? (blk.has(c.id) ? "×" : dis.has(c.id) ? "♿" : c.n) : ""}</div>`; });
    g += `<div class="rl" data-r="${ri}">${esc(r.r)}</div>`;
    if (r.gapAfter) g += `<div class="gp"></div>`;
  });
  g += `</div><div class="perde" style="width:${(h.width + 2) * (cs + 3)}px;margin:10px auto 0">PERDE</div><div class="mside" style="width:${(h.width + 2) * (cs + 3)}px;margin:4px auto 0;text-align:${h.stairs === "R" ? "right" : h.stairs === "B" ? "center" : "left"}">${stairsText(h)}</div>`;
  const T = seatTypes(), tools = [["seat", "Koltuk / boşluk"], ["blk", "✕ Kapalı"], ["dis", `♿ ${T.dis.name}`], ["vip", `★ ${T.vip.name}`], ["bed", `${ic("bed")} ${T.bed.name}`], ["pair", `${ic("pair")} ${T.pair.name}`], ["gap", "Sıra arası boşluk"]];
  const np = (h.pairs || []).length, nb = (h.bed || []).length;
  $("#hed").innerHTML = `<div class="sbox" style="max-width:none">
   <div class="sgrid fl" style="grid-template-columns:2fr 1fr 1.3fr 1.3fr"><div><label>Salon adı</label><input id="he_n" value="${esc(h.name)}"></div><div><label>Salon no</label><input id="he_no" type="number" min="1" value="${h.no || ""}"></div>
    <div><label>1 numaralı koltuk</label><select id="he_dir"><option value="LTR" ${h.dir === "LTR" ? "selected" : ""}>Solda (perdeye bakarken)</option><option value="RTL" ${h.dir === "RTL" ? "selected" : ""}>Sağda (perdeye bakarken)</option></select></div>
    <div><label>Merdiven</label><select id="he_st"><option value="L" ${h.stairs === "L" ? "selected" : ""}>Sol taraf</option><option value="R" ${h.stairs === "R" ? "selected" : ""}>Sağ taraf</option><option value="B" ${h.stairs === "B" ? "selected" : ""}>Her iki taraf</option></select></div></div>
   <div class="inl" style="margin:12px 0 8px"><b>${hallSeatCount(h)} satışa açık koltuk</b><span class="small">· ${h.rows.length} sıra · genişlik ${h.width}${nb ? ` · ${nb} ${esc(T.bed.name.toLocaleLowerCase("tr-TR"))}` : ""}${np ? ` · ${np} ${esc(T.pair.name.toLocaleLowerCase("tr-TR"))}` : ""}</span><span style="flex:1"></span>
    <button class="btn sm" id="ez_o">－</button><button class="btn sm" id="ez_i">＋</button></div>
   <div class="tools">${tools.map(([k, l]) => `<button data-t="${k}" class="${EH.tool === k ? "on" : ""}">${l}</button>`).join("")}</div>
   <div class="tools"><button data-sz="rowTop">＋ Arka sıra</button><button data-sz="rowBot">＋ Ön sıra</button><button data-sz="delTop">− Arka sıra</button><button data-sz="delBot">− Ön sıra</button>
    <button data-sz="colL">＋ Sol sütun</button><button data-sz="colR">＋ Sağ sütun</button><button data-sz="delL">− Sol sütun</button><button data-sz="delR">− Sağ sütun</button>
    <button data-sz="ren">Sıraları yeniden adlandır</button></div>
   <div class="escroll">${g}</div>
   <div class="hint">Araç seçip hücrelere dokunun. "Koltuk / boşluk" hücreyi koltuk ya da koridor yapar (numaralar kendiliğinden yeniden dizilir). Sıra adına dokunarak adını değiştirebilirsiniz. "Sıra arası boşluk" aracında bir sıraya dokunmak, o sıranın önüne geniş boşluk koyar/kaldırır.<br>
     <b>${esc(T.bed.name)}</b>: koltuğa dokunun (sıra adına dokunursanız bütün sıra). <b>${esc(T.pair.name)}</b>: koltuğa dokunun, sağındaki koltukla birleşir; çiftteki koltuğa tekrar dokunmak ayırır; sıra adına dokunmak bütün sırayı ikişer ikişer çift yapar. Ek ücretler: Ayarlar → Fiyat & Tarife → Koltuk tipleri.</div>
   <div class="row2" style="margin-top:12px;max-width:760px"><button class="btn" id="he_dup">Kopyasını oluştur</button><button class="btn" id="he_cpf">Yerleşimi başka salondan al…</button><button class="btn danger" id="he_del">Salonu sil</button></div></div>`;
  const ch = () => { hallClean(h); saveST(); drawHallEditor(h); };
  $("#he_n").onchange = e => { h.name = e.target.value.trim() || h.name; saveST(); AT.salon(); };
  $("#he_no").onchange = e => { h.no = +e.target.value || h.no; saveST(); };
  $("#he_dir").onchange = e => { h.dir = e.target.value; ch(); };
  $("#he_st").onchange = e => { h.stairs = e.target.value; ch(); };
  $("#ez_o").onclick = () => { EH.zoom = Math.max(0.5, EH.zoom - 0.15); drawHallEditor(h); }; $("#ez_i").onclick = () => { EH.zoom = Math.min(2, EH.zoom + 0.15); drawHallEditor(h); };
  bind("#hed .tools [data-t]", "onclick", e => { EH.tool = e.dataset.t; drawHallEditor(h); });
  bind("#hed .egrid .ec", "onclick", e => {
    const [ri, ci] = e.dataset.p.split("|").map(Number), row = h.rows[ri], c = rows[ri].cells[ci];
    if (EH.tool === "gap") { togGap(h, row.r); return ch(); }
    if (EH.tool === "seat") { const a = row.cells.split(""); a[ci] = a[ci] === "1" ? "0" : "1"; row.cells = a.join(""); return ch(); }
    if (EH.tool === "pair") { const r = togglePair(h, rows, ri, ci); if (r !== true) return toast(r); return ch(); }
    if (!c) return toast("Önce burayı koltuk yapın");
    const k = EH.tool === "blk" ? "blocked" : EH.tool, arr = h[k] = h[k] || []; const i = arr.indexOf(c.id); if (i >= 0) arr.splice(i, 1); else { arr.push(c.id); for (const o of ["blocked", "vip", "dis", "bed"]) if (o !== k) h[o] = (h[o] || []).filter(x => x !== c.id); }
    ch();
  });
  bind("#hed .egrid .rl", "onclick", e => { const ri = +e.dataset.r, row = h.rows[ri]; if (EH.tool === "gap") { togGap(h, row.r); return ch(); }
    if (EH.tool === "pair") { pairRow(h, rows, ri); return ch(); }
    if (EH.tool === "bed") { const ids = rows[ri].cells.filter(Boolean).map(c => c.id), all = ids.every(id => (h.bed || []).includes(id));
      h.bed = (h.bed || []).filter(x => !ids.includes(x)); if (!all) { h.bed.push(...ids); for (const o of ["vip", "dis"]) h[o] = (h[o] || []).filter(x => !ids.includes(x)); } return ch(); }
    askText("Sıra adı:", row.r, v => { if (!v) return; if (h.rows.some(r => r !== row && r.r === v)) return toast("Bu adla başka sıra var"); const old = row.r; row.r = v; renameRowIds(h, { [old]: v }); ch(); }); });
  bind("#hed [data-sz]", "onclick", e => {
    const k = e.dataset.sz, sc = schemeOf(h), names = new Set(h.rows.map(r => r.r));
    const nextName = () => { let i = h.rows.length; for (;;) { const n = rowNames(i + 1, sc)[i]; if (!names.has(n)) return n; i++; } };
    if (k === "rowTop") h.rows.unshift({ r: nextName(), cells: "1".repeat(h.width) });
    if (k === "rowBot") { h.rows.push({ r: "_", cells: "1".repeat(h.width) }); renameRows(h, sc); }
    if (k === "delTop" && h.rows.length > 1) h.rows.shift();
    if (k === "delBot" && h.rows.length > 1) { h.rows.pop(); }
    if (k === "colL") { h.width++; h.rows.forEach(r => r.cells = "0" + r.cells); }
    if (k === "colR") { h.width++; h.rows.forEach(r => r.cells += "0"); }
    if (k === "delL" && h.width > 1) { h.width--; h.rows.forEach(r => r.cells = r.cells.slice(1)); }
    if (k === "delR" && h.width > 1) { h.width--; h.rows.forEach(r => r.cells = r.cells.slice(0, -1)); }
    if (k === "ren") return confirmBox("Sıralar perdeye en yakından başlayarak yeniden adlandırılsın mı?", null, { html: `<div class="row2" style="margin-top:12px"><button class="btn" id="rn_a">A, B, C…</button><button class="btn" id="rn_n">1, 2, 3…</button></div>`, yes: "Kapat", cls: "" }) || setTimeout(() => {
      $("#rn_a").onclick = () => { renameRows(h, "abc"); $("#mc").classList.remove("on"); ch(); }; $("#rn_n").onclick = () => { renameRows(h, "num"); $("#mc").classList.remove("on"); ch(); }; }, 0);
    ch();
  });
  $("#he_cpf").onclick = () => { const others = ST().halls.filter(x => x.id !== h.id); if (!others.length) return toast("Başka salon yok");
    confirmBox(`${h.name} yerleşimi hangi salondan alınsın? Sıralar, koridorlar, kapalı / VIP / engelli / yataklı / çift koltuklar ve numaralama yönü kopyalanır; adı, numarası ve seansları değişmez.`, null, { yes: "Kapat", cls: "", html: `<div class="row2 wrap" style="margin-top:10px">${others.map(x => `<button class="btn" data-lf="${x.id}">${esc(x.name)} <small>(${hallSeatCount(x)})</small></button>`).join("")}</div>` });
    setTimeout(() => bind("[data-lf]", "onclick", e => { const src = hallById(e.dataset.lf); for (const k of ["width", "dir", "stairs", "rows", "gaps", "blocked", "vip", "dis", "bed", "pairs"]) h[k] = clone(src[k] !== undefined ? src[k] : (k === "width" ? h.width : []));
      hallClean(h); saveST(); logAct("salon", `${h.name} yerleşimi ${src.name} salonundan alındı`); $("#mc").classList.remove("on"); AT.salon(); }), 0); };
  $("#he_dup").onclick = () => { const n = clone(h); n.id = uid("h"); n.name += " (kopya)"; ST().halls.push(n); ST().schedule[n.id] = clone(seansList(h.id)); AHALL = n.id; saveST(); AT.salon(); };
  $("#he_del").onclick = () => confirmBox(`${h.name} silinsin mi? Seans programı da silinir. Eski satış kayıtları kalır.`, () => { ST().halls = ST().halls.filter(x => x !== h); delete ST().schedule[h.id]; AHALL = null; saveST(); logAct("salon", `${h.name} silindi`); AT.salon(); }, { yes: "Sil" });
}
function togGap(h, r) { h.gaps = h.gaps || []; const i = h.gaps.indexOf(r); if (i >= 0) h.gaps.splice(i, 1); else h.gaps.push(r); }
/** sıraları perdeden başlayarak yeniden adlandırır; kapalı / VIP / engelli işaretleri sırasıyla birlikte taşınır */
function renameRows(h, sc) { const n = rowNames(h.rows.length, sc).reverse(), map = {}; h.rows.forEach((r, i) => { map[r.r] = n[i]; r.r = n[i]; }); renameRowIds(h, map); }
function hallWizard() {
  const W = { name: `Salon ${ST().halls.length + 1}`, no: ST().halls.length + 1, rows: 10, seats: 14, scheme: "abc", dir: "LTR", stairs: "L", aisle: 0, gaps: [] };
  const draw = () => {
    const names = rowNames(W.rows, W.scheme), total = W.rows * W.seats;
    modal(`<div class="mh"><b>Yeni salon sihirbazı</b><button class="btn sm" onclick="closeModal()">Kapat</button></div><div class="wz">
     <div class="grid3"><div><label>Salon adı</label><input id="w_n" value="${esc(W.name)}"></div><div><label>Salon no</label><input id="w_no" type="number" min="1" value="${W.no}"></div><div></div>
      <div><label>Sıra sayısı</label><input id="w_r" type="number" min="1" max="40" value="${W.rows}"></div><div><label>Her sırada koltuk</label><input id="w_s" type="number" min="1" max="45" value="${W.seats}"></div>
      <div><label>Orta koridor (koltuktan sonra)</label><input id="w_a" type="number" min="0" max="44" value="${W.aisle}" placeholder="0 = yok"></div>
      <div><label>Sıra adları</label><select id="w_sc"><option value="abc" ${W.scheme === "abc" ? "selected" : ""}>A, B, C… (A perdeye en yakın)</option><option value="num" ${W.scheme === "num" ? "selected" : ""}>1, 2, 3… (1 perdeye en yakın)</option></select></div>
      <div><label>1 numaralı koltuk</label><select id="w_d"><option value="LTR" ${W.dir === "LTR" ? "selected" : ""}>Solda (perdeye bakarken)</option><option value="RTL" ${W.dir === "RTL" ? "selected" : ""}>Sağda</option></select></div>
      <div><label>Merdiven</label><select id="w_st"><option value="L" ${W.stairs === "L" ? "selected" : ""}>Sol</option><option value="R" ${W.stairs === "R" ? "selected" : ""}>Sağ</option><option value="B" ${W.stairs === "B" ? "selected" : ""}>Her iki taraf</option></select></div></div>
     <label>Sıra arası büyük boşluk (hangi sıranın önünde?)</label><div class="chips tog" id="w_g">${names.slice(1).map(n => `<button data-g="${n}" class="${W.gaps.includes(n) ? "on" : ""}">${n}</button>`).join("")}</div>
     <div class="banner" style="margin-top:14px;${total > 400 ? "" : "background:#eef7f0;border-color:#1b8a3d;color:#0f5a27"}">Toplam <b>${total}</b> koltuk${total < 50 || total > 300 ? " — 50–300 arası önerilir" : ""}. Perde otomatik olarak ${names[0]} sırasının önüne yerleşir. Oluşturduktan sonra koridor, kapalı/engelli/VIP koltukları düzenleyicide dokunarak ayarlayabilirsiniz.</div>
     <div class="row2" style="margin-top:14px"><button class="btn dark big1" id="w_ok">Salonu oluştur</button></div></div>`, 820);
    const rd = () => { W.name = $("#w_n").value; W.no = +$("#w_no").value || W.no; W.rows = Math.max(1, Math.min(40, +$("#w_r").value || 1)); W.seats = Math.max(1, Math.min(45, +$("#w_s").value || 1)); W.aisle = Math.max(0, Math.min(W.seats - 1, +$("#w_a").value || 0));
      W.scheme = $("#w_sc").value; W.dir = $("#w_d").value; W.stairs = $("#w_st").value; };
    ["#w_r", "#w_s", "#w_sc", "#w_a"].forEach(s => $(s).onchange = () => { rd(); W.gaps = W.gaps.filter(g => rowNames(W.rows, W.scheme).includes(g)); draw(); });
    bind("#w_g button", "onclick", e => { rd(); const g = e.dataset.g; W.gaps = W.gaps.includes(g) ? W.gaps.filter(x => x !== g) : [...W.gaps, g]; draw(); });
    $("#w_ok").onclick = () => { rd(); const names = rowNames(W.rows, W.scheme);
      let cells = "1".repeat(W.seats); if (W.aisle) { const pos = W.dir === "LTR" ? W.aisle : W.seats - W.aisle; cells = cells.slice(0, pos) + "0" + cells.slice(pos); }
      const h = { id: uid("h"), no: W.no, name: W.name.trim() || `Salon ${W.no}`, width: cells.length, dir: W.dir, stairs: W.stairs, rows: [...names].reverse().map(r => ({ r, cells })), gaps: [...W.gaps], blocked: [], vip: [], dis: [] };
      ST().halls.push(h); ST().schedule[h.id] = []; AHALL = h.id; saveST(); logAct("salon", `${h.name} oluşturuldu (${hallSeatCount(h)} koltuk)`); closeModal(); ATAB = "salon"; drawSet(); toast(`${h.name} oluşturuldu`); };
  };
  draw();
}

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
