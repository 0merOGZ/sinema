/* ===== v5: Şikayet & tavsiye ===== */
const FB = () => D.sales.fb || (D.sales.fb = []);
const FB_KIND = { sikayet: "Şikayet", tavsiye: "Tavsiye", tesekkur: "Teşekkür" };
const FB_TOPIC = ["Ses / görüntü", "Koltuk", "Temizlik", "Personel", "Fiyat", "Isı / klima", "Seans / program", "Bilet / gişe", "Büfe", "Diğer"];
let GF = { per: "w1", kind: "", st: "", q: "" };
const fbDay = f => f.bday || bdayOf(new Date(f.at));
const fbIn = (a, b) => FB().filter(f => { const d = fbDay(f); return d >= a && d <= b; });
const fbOpen = () => FB().filter(f => f.status !== "cozuldu");
function geriBadge() { const b = $("#gbadge"); if (!b || !D || !D.settings) return; const n = mod("geri") ? fbOpen().filter(f => f.kind === "sikayet").length : 0; b.textContent = n || ""; b.classList.toggle("on", !!n); }
/** kapanış fişi / raporlar için sayılar */
function fbCount(a, b) { const L = fbIn(a, b); return { n: L.length, sikayet: L.filter(f => f.kind === "sikayet").length, tavsiye: L.filter(f => f.kind === "tavsiye").length, tesekkur: L.filter(f => f.kind === "tesekkur").length, acik: L.filter(f => f.status !== "cozuldu").length, list: L }; }
function fbRow(f) { return [dt(f.at), FB_KIND[f.kind] || f.kind, f.topic || "", [f.hallName, f.time].filter(Boolean).join(" "), f.text, f.contact || "", f.by || "", f.status === "cozuldu" ? "Çözüldü" : "Açık", f.solution || ""]; }
const FB_HEAD = ["Zaman", "Tür", "Konu", "Salon / seans", "Metin", "İletişim", "Kaydeden", "Durum", "Çözüm"];
const fbSheet = L => ({ name: "Şikayet ve tavsiye", head: FB_HEAD, widths: [16, 10, 14, 14, 60, 18, 12, 10, 40], rows: L.map(fbRow) });
/** hazır raporlar ve günlük kapanış için HTML bölümü */
function fbRepHTML(a, b, withTitle = true) {
  const c = fbCount(a, b); if (!c.n) return "";
  const rows = c.list.map(f => `<tr><td>${dt(f.at)}</td><td>${esc(FB_KIND[f.kind] || "")}</td><td>${esc(f.topic || "")}</td><td>${esc([f.hallName, f.time].filter(Boolean).join(" "))}</td><td>${esc(f.text)}${f.solution ? `<br><i>Çözüm: ${esc(f.solution)}</i>` : ""}</td><td>${f.status === "cozuldu" ? "Çözüldü" : "<b>Açık</b>"}</td></tr>`).join("");
  return `${withTitle ? `<h2>Şikayet ve tavsiye</h2>` : ""}<p>Şikayet <b>${c.sikayet}</b> · Tavsiye <b>${c.tavsiye}</b> · Teşekkür <b>${c.tesekkur}</b> · Açık <b>${c.acik}</b></p>
  <table><thead><tr><th>Zaman</th><th>Tür</th><th>Konu</th><th>Salon / seans</th><th>Metin</th><th>Durum</th></tr></thead><tbody>${rows}</tbody></table>`;
}
function repFeedback(a, b) {
  const c = fbCount(a, b), topics = {}; for (const f of c.list) topics[f.topic || "Diğer"] = (topics[f.topic || "Diğer"] || 0) + 1;
  const body = `<h1>Şikayet ve tavsiye</h1><div class="sub">${dd(a)} – ${dd(b)} · ${esc([ST().brand.cinema, ST().brand.branch].filter(Boolean).join(" · "))}</div>`
    + (c.n ? `<h2>Konulara göre</h2><table><thead><tr><th>Konu</th><th>Adet</th></tr></thead><tbody>${Object.entries(topics).sort((x, y) => y[1] - x[1]).map(([k, v]) => `<tr><td>${esc(k)}</td><td>${v}</td></tr>`).join("")}</tbody></table>${fbRepHTML(a, b)}` : `<p>Bu dönemde kayıt yok.</p>`);
  return { name: `Şikayet ve tavsiye · ${dd(a)} – ${dd(b)}`, title: `Sikayet_Tavsiye_${a}_${b}`, html: repDoc("Şikayet ve tavsiye", body), sheets: [fbSheet(c.list)] };
}

function drawGeri() {
  const t = today(), per = periodRange(GF.per) || periodRange("w1"), q = trLow(GF.q);
  const L = FB().filter(f => { const d = fbDay(f); return d >= per[0] && d <= per[1] && (!GF.kind || f.kind === GF.kind) && (!GF.st || (GF.st === "acik" ? f.status !== "cozuldu" : f.status === "cozuldu"))
    && (!q || trLow([f.text, f.topic, f.hallName, f.contact, f.by, f.solution].join(" ")).includes(q)); }).sort((a, b) => b.at.localeCompare(a.at));
  const c = fbCount(per[0], per[1]), hs = ST().halls, now = S.time || "";
  $("#gbody2").innerHTML = `<div class="grid2 fbgrid">
   <div class="card f"><h2>Yeni kayıt</h2>
     <label>Tür</label><div class="seg" id="fb_k" style="grid-template-columns:repeat(3,1fr)">${Object.entries(FB_KIND).map(([k, l], i) => `<button data-v="${k}" class="${(drawGeri.k || "sikayet") === k ? "on" : ""}">${l}</button>`).join("")}</div>
     <label>Konu</label><div class="chips" id="fb_t">${FB_TOPIC.map(x => `<button class="${drawGeri.t === x ? "on" : ""}">${x}</button>`).join("")}</div>
     <div class="frow"><div><label for="fb_h">Salon <small>(isteğe bağlı)</small></label><select id="fb_h"><option value="">—</option>${hs.map(h => `<option value="${h.id}">${esc(h.name)}</option>`).join("")}</select></div>
       <div><label for="fb_s">Seans <small>(isteğe bağlı)</small></label><input id="fb_s" placeholder="20:00" value=""></div></div>
     <label for="fb_x">Ne oldu / ne öneriliyor *</label><textarea id="fb_x" placeholder="Müşterinin söylediği, sizin gözleminiz…" style="min-height:110px"></textarea>
     <div class="frow"><div><label for="fb_c">Müşteri iletişimi <small>(isteğe bağlı, KVKK: yalnızca geri dönülecekse)</small></label><input id="fb_c" placeholder="Ad / telefon"></div>
       <div><label for="fb_b">Kaydeden <small>(isteğe bağlı)</small></label><input id="fb_b" value="${esc(drawGeri.by || "")}"></div></div>
     <div class="actions"><button class="btn red big1" id="fb_save">Kaydet</button></div>
     <div class="hint">Kayıtlar satış kayıtlarıyla birlikte saklanır ve yedeklenir; Bugün ekranında, kapanış fişinde ve Rapor → Hazır raporlar'da görünür.</div></div>
   <div><div class="stat">${[["Şikayet", c.sikayet], ["Tavsiye", c.tavsiye], ["Teşekkür", c.tesekkur], ["Açık", c.acik]].map(([l, v]) => `<div class="sc"><span>${l}</span><b>${v}</b></div>`).join("")}</div>
     <div class="inl" style="margin:10px 0;flex-wrap:wrap"><div class="seg" id="fb_p" style="grid-template-columns:repeat(4,auto)">${[["today", "Bugün"], ["week", "Bu hafta"], ["m1", "Son 30 gün"], ["all", "Tümü"]].map(([k, l]) => `<button data-v="${k}" class="${GF.per === k || (k === "week" && GF.per === "w1") ? "on" : ""}">${l}</button>`).join("")}</div>
       <select id="fb_fk"><option value="">Tüm türler</option>${Object.entries(FB_KIND).map(([k, l]) => `<option value="${k}" ${GF.kind === k ? "selected" : ""}>${l}</option>`).join("")}</select>
       <select id="fb_fs"><option value="">Tüm durumlar</option><option value="acik" ${GF.st === "acik" ? "selected" : ""}>Açık</option><option value="cozuldu" ${GF.st === "cozuldu" ? "selected" : ""}>Çözüldü</option></select>
       <input id="fb_q" placeholder="Ara…" value="${esc(GF.q)}" style="max-width:180px"><span style="flex:1"></span>
       <button class="btn sm" id="fb_x1">${ic("download")}Excel</button><button class="btn sm" id="fb_x2">CSV</button><button class="btn sm" id="fb_x3">${ic("printer")}PDF</button></div>
     <div class="fblist">${L.length ? L.map(f => `<div class="fbi ${f.kind} ${f.status === "cozuldu" ? "done" : ""}"><div class="fbh"><span class="pill">${FB_KIND[f.kind] || ""}</span>${f.topic ? `<b>${esc(f.topic)}</b>` : ""}<span class="small">${dt(f.at)}${f.hallName ? ` · ${esc(f.hallName)} ${esc(f.time || "")}` : ""}${f.by ? ` · ${esc(f.by)}` : ""}</span><span style="flex:1"></span>
         ${f.status === "cozuldu" ? `<span class="pill ok">Çözüldü</span><a class="lnk" data-gfo="${f.id}">Yeniden aç</a>` : `<a class="lnk" data-gfd="${f.id}">Çözüldü olarak işaretle</a>`}<a class="lnk danger" data-gfx="${f.id}">Sil</a></div>
         <div class="fbt">${esc(f.text)}</div>${f.contact ? `<div class="small">İletişim: ${esc(f.contact)}</div>` : ""}${f.solution ? `<div class="small"><b>Çözüm:</b> ${esc(f.solution)}</div>` : ""}</div>`).join("") : `<div class="small c" style="padding:24px">Bu filtrede kayıt yok.</div>`}</div></div></div>`;
  bind("#fb_k button", "onclick", b => { drawGeri.k = b.dataset.v; $$("#fb_k button").forEach(x => x.classList.toggle("on", x === b)); });
  $$("#fb_t button").forEach(b => b.onclick = () => { drawGeri.t = drawGeri.t === b.textContent ? "" : b.textContent; $$("#fb_t button").forEach(x => x.classList.toggle("on", x.textContent === drawGeri.t)); });
  $("#fb_save").onclick = () => {
    const text = $("#fb_x").value.trim(); if (!text) return toast("Ne olduğunu yazın");
    const hid = $("#fb_h").value, h = hid && hallById(hid), tm = $("#fb_s").value.trim(); if (tm && !normT(tm)) return toast("Seans saati biçimi: 20:00");
    const kind = drawGeri.k || "sikayet", f = { id: uid("g"), at: new Date().toISOString(), bday: t, kind, topic: drawGeri.t || "", hallId: hid || "", hallName: h ? h.name : "", time: tm ? normT(tm) : "",
      text, contact: $("#fb_c").value.trim(), by: $("#fb_b").value.trim(), status: f0(kind) };
    if (D.meta.host) f.pc = D.meta.host;
    drawGeri.by = f.by; FB().push(f); save("sales"); logAct("geri bildirim", `${FB_KIND[f.kind]}${f.topic ? " · " + f.topic : ""}: ${text.slice(0, 80)}`);
    drawGeri.t = ""; toast(`${FB_KIND[f.kind]} kaydedildi`); geriBadge(); drawGeri();
  };
  const f0 = k => k === "sikayet" ? "acik" : "cozuldu";       // tavsiye / teşekkür bekleyen iş değildir
  bind("[data-gfd]", "onclick", e => { const f = FB().find(x => x.id === e.dataset.gfd); if (!f) return;
    askText("Nasıl çözüldü? (isteğe bağlı)", f.solution || "", v => { f.status = "cozuldu"; f.solvedAt = new Date().toISOString(); f.solution = v; save("sales"); logAct("geri bildirim", `Çözüldü: ${f.text.slice(0, 60)}`, { from: "açık", to: "çözüldü" }); geriBadge(); drawGeri(); }, { yes: "Çözüldü" }); });
  bind("[data-gfo]", "onclick", e => { const f = FB().find(x => x.id === e.dataset.gfo); if (!f) return; f.status = "acik"; delete f.solvedAt; save("sales"); logAct("geri bildirim", `Yeniden açıldı: ${f.text.slice(0, 60)}`, { from: "çözüldü", to: "açık" }); geriBadge(); drawGeri(); });
  bind("[data-gfx]", "onclick", e => { const i = FB().findIndex(x => x.id === e.dataset.gfx); if (i < 0) return;
    confirmBox("Bu kayıt silinsin mi?", () => { const [f] = FB().splice(i, 1); save("sales"); logAct("geri bildirim", `Silindi: ${f.text.slice(0, 60)}`); geriBadge(); drawGeri(); }, { yes: "Sil" }); });
  bind("#fb_p button", "onclick", b => { GF.per = b.dataset.v; drawGeri(); });
  $("#fb_fk").onchange = e => { GF.kind = e.target.value; drawGeri(); }; $("#fb_fs").onchange = e => { GF.st = e.target.value; drawGeri(); };
  $("#fb_q").oninput = e => { GF.q = e.target.value; const p = e.target.selectionStart; drawGeri(); const s = $("#fb_q"); s.focus(); s.setSelectionRange(p, p); };
  const R = () => repFeedback(per[0] === "0000" ? (FB()[0] ? fbDay(FB()[0]) : t) : per[0], per[1] === "9999" ? t : per[1]);
  $("#fb_x1").onclick = async () => { const r = await window.db.exportXlsx([fbSheet(L)], "Sikayet_Tavsiye"); if (r.ok) toast("Masaüstüne kaydedildi", 3500); };
  $("#fb_x2").onclick = async () => { const r = await window.db.exportCsv([fbSheet(L)], "Sikayet_Tavsiye"); if (r.ok) toast("Masaüstüne kaydedildi", 3500); };
  $("#fb_x3").onclick = async () => { const x = R(), r = await window.db.savePdf(x.html, x.title); toast(r.ok ? "Masaüstüne kaydedildi" : "PDF oluşturulamadı", 3500); };
}
