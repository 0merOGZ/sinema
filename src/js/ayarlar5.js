/* ===== AYARLAR (v5): bilet teması düzenleyicisi, bilet doğrulama ===== */
/** Fiş & Mola → "Bilet teması ve doğrulama" kutusu */
function drawThemeBox(pv) {
  const T = ST().ticket, C = txtCfg(), V = VER(), el = $("#thbox"); if (!el) return;
  const seg = (id, opts, cur) => `<div class="seg mini" id="${id}">${opts.map(([k, l]) => `<button data-v="${k}" class="${cur === k ? "on" : ""}">${l}</button>`).join("")}</div>`;
  el.innerHTML = `<div class="inl" style="gap:10px;flex-wrap:wrap">
     <div class="seg" id="th_s" style="grid-template-columns:repeat(2,170px)">${[["gorsel", "Görsel bilet", "koltuk haritası, kutular"], ["metin", "Metin bilet", "sade satırlar (klasik fiş)"]].map(([k, a, b]) => `<button data-v="${k}" class="${theme() === k ? "on" : ""}">${a}<small>${b}</small></button>`).join("")}</div>
     <span class="pill ${V.on ? "ok" : ""}" id="th_v" style="cursor:pointer" title="Ayarlar → Doğrulama">${ic("key")} Bilet doğrulama: <b>${V.on ? "AÇIK" : "KAPALI"}</b>${V.on ? ` · kod ${MV5.posText(V, today())}` : ""}</span></div>
   <div class="hint">Tema satış ekranındaki "Görsel bilet / Metin bilet" düğmesiyle de değişir; seçilen tema bir sonraki seçime kadar kalır. Doğrulama açıksa her iki temada da bilete numara basılır.</div>
   ${theme() === "metin" ? `<div class="txed">
     <div class="sgrid fl" style="grid-template-columns:repeat(3,minmax(0,1fr))">
       <div><label>Üst başlık</label><input id="tx_h" value="${esc(C.header)}" placeholder="SATIŞ FİŞİ"></div>
       <div><label>İşletme adı <small>(boşsa sinema adı + şube)</small></label><input id="tx_n" value="${esc(C.name)}" placeholder="${esc([ST().brand.cinema, ST().brand.branch].filter(Boolean).join(" "))}"></div>
       <div><label>Alt not</label><input id="tx_no" value="${esc(C.note)}"></div></div>
     <div class="inl" style="margin-top:10px;flex-wrap:wrap;gap:14px">
       <label><input type="checkbox" id="tx_l" ${C.labels ? "checked" : ""}> Etiketler ("Salon :", "Koltuk :")</label>
       <span>Koltuk yazımı</span>${seg("tx_sf", SEAT_FMT, C.seatFmt)}</div>
     <div class="inl" style="margin-top:10px;flex-wrap:wrap;gap:14px"><span>Yazı tipi</span>${seg("tx_f", FONT_NAMES, C.font)}<span>Başlık yazı tipi</span>${seg("tx_hf", FONT_NAMES, C.hfont)}</div>
     <table class="ed txel" style="margin-top:10px"><thead><tr><th>Bilette</th><th>Öğe</th><th>Hiza</th><th>Boyut</th></tr></thead><tbody>
     ${TXT_EL.map(([k, l]) => `<tr><td><input type="checkbox" data-txo="${k}" ${C.el[k].on ? "checked" : ""} aria-label="${l}"></td><td><b>${l}</b>${k === "islem" ? `<div class="small">${V.on ? "doğrulama numarası basılır" : "fiş numarası basılır (doğrulama kapalı)"}</div>` : k === "barkod" ? `<div class="small">okunmaz, yalnızca görünüş</div>` : k === "replik" ? `<div class="small">${ST().quoteOnTicket !== false ? "havuzdan rastgele (Fiş repliği ayarı)" : "Fiş repliği kapalı: basılmaz"}</div>` : ""}</td>
       <td>${seg("", [["l", "Sol"], ["c", "Orta"], ["r", "Sağ"]], C.el[k].a).replace('<div class="seg mini" id="">', `<div class="seg mini" data-txa="${k}">`)}</td>
       <td>${k === "logo" || k === "barkod" ? seg("", [[1, "Küçük"], [2, "Orta"], [3, "Büyük"]], C.el[k].z).replace('<div class="seg mini" id="">', `<div class="seg mini" data-txz="${k}">`) : seg("", [[1, "Küçük"], [2, "Orta"], [3, "Büyük"]], C.el[k].z).replace('<div class="seg mini" id="">', `<div class="seg mini" data-txz="${k}">`)}</td></tr>`).join("")}
     </tbody></table>
     <div class="hint">Öğelerin sırası klasik fiş düzenindedir. Referans numarası basılmaz; süs barkodun okunabilir bir çıktısı yoktur. Excel ile yazdırmada logo ve barkod basılmaz.</div></div>` : ""}`;
  const set = (patch, log) => { T.text = { ...(T.text || {}), ...patch }; saveST(); if (log) logAct("ayar", log); pv(); };
  const setEl = (k, p) => { const e = { ...txtCfg().el }; e[k] = { ...e[k], ...p }; set({ el: e }); };
  $$("#th_s button").forEach(b => b.onclick = () => { T.theme = b.dataset.v; saveST(); logAct("ayar", `Bilet teması: ${b.dataset.v === "metin" ? "metin odaklı" : "görsel"}`); drawThSeg(); drawThemeBox(pv); pv(); });
  $("#th_v").onclick = () => { ATAB = "dogrula"; drawSet(); };
  if (theme() !== "metin") return;
  $("#tx_h").onchange = e => set({ header: e.target.value.trim() });
  $("#tx_n").onchange = e => set({ name: e.target.value.trim() });
  $("#tx_no").onchange = e => set({ note: e.target.value.trim() });
  $("#tx_l").onchange = e => set({ labels: e.target.checked });
  const segs = (sel, fn) => $$(sel).forEach(g => g.querySelectorAll("button").forEach(b => b.onclick = () => { fn(g, b.dataset.v); drawThemeBox(pv); }));
  segs("#tx_sf", (g, v) => set({ seatFmt: v })); segs("#tx_f", (g, v) => set({ font: v })); segs("#tx_hf", (g, v) => set({ hfont: v }));
  segs("[data-txa]", (g, v) => setEl(g.dataset.txa, { a: v })); segs("[data-txz]", (g, v) => setEl(g.dataset.txz, { z: +v }));
  bind("[data-txo]", "onchange", e => setEl(e.dataset.txo, { on: e.checked }));
}

/* ---------- Doğrulama ---------- */
AT.dogrula = () => {
  const V = ST().verify, t = today(), days = Array.from({ length: 14 }, (_, i) => addDays(t, i)), M = V.manual || (V.manual = {});
  let showKey = AT.dogrula.show || false;
  $("#abody").innerHTML = `<div style="max-width:1100px">`
  + box("Bilet doğrulama", `<div class="inl"><label class="bigchk"><input type="checkbox" id="vf_on" ${V.on ? "checked" : ""}> <b>Bilete doğrulama numarası bas</b></label></div>
     <p class="small" style="max-width:820px">Her bilete <b>${V.len} haneli</b> bir numara basılır (fişte "${esc(V.label || "İşlem No")}" yazar). Numaranın içinde, seçilen konumda o günün <b>4 haneli kodu</b> vardır; kalan haneler rastgeledir ve
     <b>hiçbir yere kaydedilmez</b>. Kapıda bileti kontrol eden personel yalnızca bugünün kodunun o konumda olup olmadığına bakar. Uygulamayı indirip kendi fişini basan biri kodu bilemez; kod her gün değiştiği için eski bir biletten de kopyalanamaz.
     İleri tarihli biletlere <b>seans gününün</b> kodu basılır.</p>
     <div class="sgrid fl" style="grid-template-columns:repeat(4,minmax(0,1fr))">
       <div><label>Fişteki etiket</label><input id="vf_lab" value="${esc(V.label || "İşlem No")}"></div>
       <div><label>Numara uzunluğu</label><div class="seg" id="vf_len" style="grid-template-columns:repeat(2,1fr)">${[7, 8].map(n => `<button data-v="${n}" class="${V.len === n ? "on" : ""}">${n} hane</button>`).join("")}</div></div>
       <div><label>Kodun konumu</label><select id="vf_pos" ${V.rotate ? "disabled" : ""}>${Array.from({ length: V.len - 3 }, (_, i) => `<option value="${i}" ${+V.pos === i ? "selected" : ""}>${i + 1}-${i + 4}. haneler${i === 0 ? " (soldan ilk 4)" : ""}</option>`).join("")}</select></div>
       <div><label>Konum her gün değişsin</label><label class="small" style="display:flex;gap:6px;align-items:center;height:46px"><input type="checkbox" id="vf_rot" ${V.rotate ? "checked" : ""}> Evet (ekranda yazar)</label></div></div>`)
  + box("Gün kodu", `<div class="seg" id="vf_mode" style="grid-template-columns:repeat(2,230px)">${[["auto", "Otomatik", "işletme anahtarından her gün yeni kod"], ["manual", "Elle", "kodu siz girersiniz (boşsa otomatik)"]].map(([k, a, b]) => `<button data-v="${k}" class="${V.mode === k ? "on" : ""}">${a}<small>${b}</small></button>`).join("")}</div>
     <div class="inl" style="margin-top:12px;flex-wrap:wrap"><span>İşletme anahtarı</span><input id="vf_key" value="${showKey ? esc(V.key) : "••••••••••••"}" ${showKey ? "" : "readonly"} style="max-width:220px;font-family:monospace;letter-spacing:1px">
       <button class="btn sm" id="vf_ks">${showKey ? "Gizle" : "Göster / değiştir"}</button><button class="btn sm danger" id="vf_kn">Yeni anahtar üret</button></div>
     <div class="hint">Birden fazla gişe bilgisayarı varsa <b>hepsine aynı anahtarı</b> girin; aynı gün aynı kodu üretirler. Anahtar değişince bugünden itibaren kodlar değişir (bugün basılmış biletler eskisiyle kalır).</div>
     <table class="ed" style="margin-top:12px"><thead><tr><th>Gün</th><th>Kod</th><th>Konum</th>${V.mode === "manual" ? "<th>Elle kod</th>" : ""}</tr></thead><tbody>
     ${days.map(d => `<tr class="${d === t ? "today" : ""}"><td>${d === t ? "<b>Bugün</b> · " : ""}${longDate(d)}</td><td><b class="mono">${MV5.dayCode(V, d) || "—"}</b></td><td>${MV5.posText(V, d)}</td>
       ${V.mode === "manual" ? `<td><input data-vm="${d}" value="${esc(M[d] || "")}" maxlength="4" placeholder="otomatik" style="width:110px" inputmode="numeric"></td>` : ""}</tr>`).join("")}</tbody></table>`)
  + box("Ekranda gösterme", `<div class="inl" style="flex-wrap:wrap;gap:16px"><label><input type="checkbox" id="vf_hd" ${V.header !== false ? "checked" : ""}> Bugünün kodu üst çubukta, saatin solunda görünsün</label>
       <label><input type="checkbox" id="vf_mk" ${V.mask !== false ? "checked" : ""}> Gizli dursun (••••), tıklayınca 15 saniye görünsün</label></div>
     <div class="hint">Gişe ekranını müşteri görebiliyorsa gizli kalması önerilir.</div>`)
  + box("Numara kontrol et", `<div class="inl" style="flex-wrap:wrap"><input id="vf_cn" placeholder="Bilet numarası (ör. ${MV5.makeNumber(V, t) || "9456782"})" style="max-width:260px" inputmode="numeric"><input type="date" id="vf_cd" value="${t}" style="max-width:180px;flex:none"><button class="btn dark" id="vf_cb">Kontrol et</button><span id="vf_cr" class="small"></span></div>`)
  + box("Örnek", `<div class="inl" style="gap:16px;flex-wrap:wrap">${[0, 1, 2].map(() => `<span class="pill mono" style="font-size:18px;letter-spacing:2px">${hlCode(MV5.makeNumber(V, t), V, t)}</span>`).join("")}</div><div class="hint">Kalın haneler bugünün kodu; diğerleri her bilette farklıdır.</div>`)
  + `</div>`;
  const up = log => { saveST(); if (log) logAct("ayar", log); drawVcode(); AT.dogrula(); };
  $("#vf_on").onchange = e => { V.on = e.target.checked; up(`Bilet doğrulama: ${V.on ? "açık" : "kapalı"}`); };
  $("#vf_lab").onchange = e => { V.label = e.target.value.trim() || "İşlem No"; up(); };
  bind("#vf_len button", "onclick", b => { V.len = +b.dataset.v; V.pos = Math.min(+V.pos || 0, V.len - 4); up(`Doğrulama numarası ${V.len} hane`); });
  $("#vf_pos").onchange = e => { V.pos = +e.target.value; up(`Doğrulama kodu konumu: ${V.pos + 1}-${V.pos + 4}. haneler`); };
  $("#vf_rot").onchange = e => { V.rotate = e.target.checked; up(`Doğrulama kodu konumu her gün değişsin: ${V.rotate ? "evet" : "hayır"}`); };
  bind("#vf_mode button", "onclick", b => { V.mode = b.dataset.v; if (V.mode === "auto") V.manual = {}; up(`Gün kodu: ${V.mode === "auto" ? "otomatik" : "elle"}`); });
  $("#vf_ks").onclick = () => { if (AT.dogrula.show) { const k = $("#vf_key").value.trim().toUpperCase(); if (k && k !== V.key) { if (k.length < 8) return toast("Anahtar en az 8 karakter olmalı"); V.key = k; logAct("ayar", "Doğrulama anahtarı değiştirildi"); saveST(); } }
    AT.dogrula.show = !AT.dogrula.show; drawVcode(); AT.dogrula(); };
  $("#vf_kn").onclick = () => confirmBox("Yeni anahtar üretilsin mi? Bugünden itibaren gün kodları değişir; başka gişe bilgisayarı varsa yeni anahtarı ona da girmeniz gerekir.", () => { V.key = MV5.newKey(); up("Doğrulama anahtarı yenilendi"); }, { yes: "Yeni anahtar" });
  bind("[data-vm]", "onchange", e => { const v = e.value.trim(); if (v && !/^\d{4}$/.test(v)) return toast("Kod 4 rakam olmalı"); if (v) M[e.dataset.vm] = v; else delete M[e.dataset.vm];
    for (const k of Object.keys(M)) if (k < addDays(t, -30)) delete M[k]; up(`Elle gün kodu: ${dd(e.dataset.vm)}`); });
  $("#vf_hd").onchange = e => { V.header = e.target.checked; up(); };
  $("#vf_mk").onchange = e => { V.mask = e.target.checked; up(); };
  $("#vf_cb").onclick = () => { const n = $("#vf_cn").value, d = $("#vf_cd").value || t, ok = MV5.check(V, d, n), r = $("#vf_cr");
    r.innerHTML = !n.trim() ? "Numara girin" : ok ? `<b style="color:var(--green)">GEÇERLİ</b> · ${longDate(d)} kodu ${MV5.dayCode(V, d)}` : `<b style="color:var(--red)">GEÇERSİZ</b> · ${longDate(d)} için ${MV5.posText(V, d)} ${MV5.dayCode(V, d)} olmalı`; };
};
/** numarada gün kodunu kalın gösterir */
function hlCode(n, V, d) { if (!n) return "—"; const p = MV5.posOf(V, d); return `${n.slice(0, p)}<b style="text-decoration:underline">${n.slice(p, p + 4)}</b>${n.slice(p + 4)}`; }
