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
/* v5.7: Ayarlar bölümleri numaralı başlık alır (Ekran'daki adım kartları gibi); her yeniden çizimde #abody'nin üst düzey kutuları sayılır */
function numberBoxes() { let n = 0; for (const h of document.querySelectorAll("#abody > .sbox > h3")) { n++; const b = h.querySelector(":scope > .ekno"); if (b) b.textContent = n; else h.insertAdjacentHTML("afterbegin", `<b class="ekno">${n}</b>`); } }
if (typeof MutationObserver !== "undefined" && $("#abody")) new MutationObserver(numberBoxes).observe($("#abody"), { childList: true });

/* ---------- İşletme ve satış (Genel) ---------- */
AT.genel = () => {
  const B = ST().brand;
  $("#abody").innerHTML = box("Marka ve metinler", `<div class="sgrid fl">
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
  + box("Gün değişimi", `<div class="inl"><span>İş günü saat</span><select id="bdh">${[0, 1, 2, 3, 4, 5, 6].map(h => `<option value="${h}" ${ST().businessDayHour === h ? "selected" : ""}>${pad(h)}:00</option>`).join("")}</select><span>'de değişir.</span></div>
     <div class="hint">Gece yarısından sonraki seanslar (örn. 00:30) ve satışlar bu saate kadar önceki günün kaydına yazılır.</div>`);
  const sk = (k, v, lab) => { const old = ST().sale[k]; ST().sale[k] = v; saveST(); logAct("ayar", `Satış kuralı: ${lab}`, { from: old, to: v }); if ($("#satis.on")) drawAll(); };
  $("#sk_c").onchange = e => sk("closeAfter", +e.target.value, "satış kapanışı (dk)");
  $("#sk_l").onchange = e => sk("allowLate", e.target.value === "1", "süre dolunca yine de sat");
  $("#sk_a").onchange = e => sk("advanceDays", +e.target.value, "ileri tarihli satış (gün)");
  $("#sk_y").onchange = e => { const v = +e.target.value; ST().sale.ageConfirm = v > 0; if (v) ST().sale.ageMin = v; saveST(); logAct("ayar", `Yaş sınırı uyarısı: ${v ? v + "+" : "kapalı"}`); };
  $("#sk_p").onchange = e => sk("defaultPay", e.target.value, "varsayılan ödeme");
  $("#sk_ye").onchange = e => sk("ageEvery", +e.target.value, "yaş uyarısı aralığı (saat)");
  $("#sk_po").onchange = e => { ST().modules.pay = e.target.value === "1"; saveST(); applyModules(); logAct("ayar", `Ödeme tipi seçimi: ${mod("pay") ? "açık" : "kapalı"}`); if ($("#satis.on")) drawAll(); AT.genel(); };
  bind("[data-b]", "onchange", e => { ST().brand[e.dataset.b] = e.value.trim(); saveST(); refreshBrand(); logAct("ayar", `Marka: ${e.dataset.b} = ${e.value.trim()}`); });
  $("#lg_c").onclick = async () => { const u = await window.db.chooseLogo(); if (u) { LOGO = u; D.meta.customLogo = true; refreshBrand(); AT.genel(); toast("Logo kaydedildi"); logAct("ayar", "Logo değiştirildi"); } };
  if ($("#lg_r")) $("#lg_r").onclick = async () => { LOGO = await window.db.removeLogo(); D.meta.customLogo = false; refreshBrand(); AT.genel(); };
  $("#bdh").onchange = e => { ST().businessDayHour = +e.target.value; saveST(); };
};

/* ---------- Görünüm ve modüller (v5.7: Genel'den ayrıldı) ---------- */
AT.gorunum = () => {
  $("#abody").innerHTML = box("Görünüm (tema)", `<div class="themes">${THEMES.map(t => `<button class="thc ${ST().ui.theme === t.id ? "on" : ""}" data-uith="${t.id}"><span class="sw sw-${t.id}"><i></i><i></i><i></i><i></i></span><b>${t.name}${t.id === "sade" ? " <small>(varsayılan)</small>" : ""}</b><span class="small">${t.desc}</span></button>`).join("")}</div>
     ${ST().ui.theme === "kurumsal" ? `<div class="inl" style="margin-top:12px"><span><b>Vurgu (marka) rengi</b></span><input type="color" id="ui_acc" value="${/^#[0-9a-f]{6}$/i.test(ST().ui.accent || "") ? ST().ui.accent : ACC_DEF}" aria-label="Vurgu rengi" style="width:64px;flex:none"><button class="btn sm" id="ui_acc_e">Ekran stüdyosundaki marka rengini kullan</button><button class="btn sm" id="ui_acc_r">Varsayılan lacivert</button><span class="small">Seçili düğmeler, sekmeler ve koltuk seçimi bu renkte olur; üstündeki yazı rengi okunurluğa göre seçilir.</span></div>` : ""}
     <div class="inl" style="margin-top:12px"><label><input type="checkbox" id="ui_big" ${ST().ui.bigSeats ? "checked" : ""}> <b>Dokunmatik mod</b>: büyük koltuklar, düğmeler ve sayaçlar (koltuklar küçülmez; salon sığmazsa harita kaydırılır)</label></div>
     <div class="inl" style="margin-top:10px"><span><b>Yazı boyutu</b></span><select id="ui_ts" aria-label="Yazı boyutu">${TEXT_SCALES.map(v => `<option value="${v}" ${(ST().ui.textScale || 100) === v ? "selected" : ""}>%${v}${v === 100 ? " (varsayılan)" : ""}</option>`).join("")}</select><span class="small">Kısayol: Ctrl + / Ctrl − / Ctrl 0. Bütün ekranı büyütür; fişler değişmez.</span></div>
     <div class="hint">Tema yalnızca ekran görünümünü değiştirir; fişler ve raporlar her temada aynı (siyah-beyaz) basılır. Seçim kayıtlarla birlikte saklanır.</div>`)
  + box("Modüller", `<div class="mods">${MODULES.map(([k, n, d]) => `<label class="modc"><input type="checkbox" data-mod="${k}" ${mod(k) ? "checked" : ""}><b>${n}</b><span class="small">${d}</span></label>`).join("")}</div>
     <div class="hint">Kapatılan bölüm menüden ve ekranlardan kalkar; kayıtları silinmez, yeniden açınca aynen gelir. Küçük bir sinemada program sade kalsın diye.</div>`)
  + box("Ekran", `<div class="hint" style="margin-top:0">Program tam ekran (büyütülmüş) açılır. <span class="kbd">F11</span> tam ekran aç/kapat, <span class="kbd">Esc</span> tam ekrandan çık.</div>
     <div class="row2" style="margin-top:10px;max-width:640px"><button class="btn dark" id="gd_open">${ic("list")}Kurulum rehberini aç (9 adım)</button><button class="btn" id="wz_open">Kısa kurulum sihirbazı</button></div>
     <div class="hint">Rehber; işletme bilgileri, logo, salonlar, koltuk tipleri, fiyatlar, yazdırma, modüller, yedek ve vizyon programını sırayla gösterir. Kayıtlara kendiliğinden dokunmaz.</div>`);
  $("#ui_ts").onchange = e => { setTextScale(+e.target.value); logAct("ayar", `Yazı boyutu: %${e.target.value}`); };
  $("#ui_big").onchange = e => { ST().ui.bigSeats = e.target.checked; saveST(); applyTouch(); logAct("ayar", `Dokunmatik mod: ${e.target.checked ? "açık" : "kapalı"}`); };
  bind("[data-mod]", "onchange", e => { ST().modules[e.dataset.mod] = e.checked; saveST(); applyModules(); logAct("ayar", `Modül ${(MODULES.find(m => m[0] === e.dataset.mod) || [])[1]}: ${e.checked ? "açık" : "kapalı"}`); });
  const setAcc = v => { ST().ui.accent = v; saveST(); applyTheme(ST().ui.theme); logAct("ayar", `Vurgu rengi: ${v || "varsayılan"}`); AT.gorunum(); };
  if ($("#ui_acc")) { $("#ui_acc").onchange = e => setAcc(e.target.value); $("#ui_acc_r").onclick = () => setAcc("");
    $("#ui_acc_e").onclick = () => setAcc((ST().studio && ST().studio.accent) || ACC_DEF); }
  bind("[data-uith]", "onclick", e => { ST().ui.theme = e.dataset.uith; saveST(); applyTheme(e.dataset.uith); logAct("ayar", `Tema: ${e.dataset.uith}`); AT.gorunum(); });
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
