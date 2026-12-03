/* ===== SATIŞ KAYIT + RAPOR ===== */
let KP = "today", KQ = "", KPG = 0, KR = { a: "", b: "" };          // dönem, arama, sayfa, özel aralık
const KPS = [["today", "Bugün"], ["yest", "Dün"], ["week", "Bu hafta"], ["lweek", "Geçen hafta"], ["m1", "Son 1 ay"], ["all", "Tümü"], ["range", "Aralık…"]];
const PAGE = 100;
const kRange = () => KP === "range" ? [KR.a || "0000", KR.b || "9999", `${KR.a ? dd(KR.a) : "…"} – ${KR.b ? dd(KR.b) : "…"}`] : periodRange(KP);
/** arama: fiş no (#12), film, salon, saat, koltuk, bilet türü, davetiye kodu, tutar, ödeme, iade nedeni */
function saleMatch(s, q) {
  if (!q) return true;
  const n = q.replace(/^#/, "");
  if (/^#?\d+$/.test(q) && String(s.no) === n) return true;
  const amt = q.replace(/[₺\s.]/g, "").replace(",", ".");
  if (/^\d+(\.\d+)?$/.test(amt) && Math.abs((+s.total || 0) - +amt) < 0.005) return true;
  const hay = trLow([s.no ? "#" + s.no : "", s.film, s.hallName, s.time, s.seats.join(" "), countsText(s.counts || {}, s.dav, s.davCode, s.extras), s.davCode, s.tariff, MS.PAY[s.pay] || "",
    s.refundReason || "", s.refundedAt ? "iade" : "", s.exchangeOf || s.exchangedTo ? "değişim" : "", s.bday > ymd(new Date(s.at)) ? "ileri" : ""].join(" "));
  return trLow(q).split(/\s+/).filter(Boolean).every(w => hay.includes(w));
}
const recRows = () => { const [a, b] = kRange(); return SALES().filter(s => s.bday >= a && s.bday <= b && saleMatch(s, KQ.trim())).sort((x, y) => y.at.localeCompare(x.at)); };
function freeSeats(s) { const o = OCC()[s.okey]; if (!o) return; const rm = new Set(s.seats); OCC()[s.okey] = o.filter(x => !rm.has(x)); if (!OCC()[s.okey].length) dropOcc(s.okey); }
function drawRec() {
  $("#kper").innerHTML = KPS.map(([k, l]) => `<button class="btn ${k === KP ? "dark" : ""}" data-p="${k}">${l}</button>`).join("")
    + (KP === "range" ? `<span class="inl" style="flex:none"><input type="date" id="kr_a" value="${KR.a}" aria-label="Başlangıç" style="width:160px"><span>–</span><input type="date" id="kr_b" value="${KR.b}" aria-label="Bitiş" style="width:160px"></span>` : "");
  $$("#kper button").forEach(b => b.onclick = () => { KP = b.dataset.p; KPG = 0; if (KP === "range" && !KR.a) { KR.a = addDays(today(), -6); KR.b = today(); } drawRec(); });
  if ($("#kr_a")) { $("#kr_a").onchange = e => { KR.a = e.target.value; KPG = 0; drawRec(); }; $("#kr_b").onchange = e => { KR.b = e.target.value; KPG = 0; drawRec(); }; }
  if ($("#kq") && $("#kq").value !== KQ) $("#kq").value = KQ;
  const rows = recRows(), live = rows.filter(s => !s.refundedAt), lab = kRange()[2];
  const sum = live.reduce((a, s) => a + s.total, 0), tk = live.reduce((a, s) => a + nTickets(s), 0), ref = rows.filter(s => s.refundedAt && !s.exchangedTo).length, exn = rows.filter(s => s.exchangedTo).length;
  const T = types(), cnt = list => { const c = { dav: 0 }; list.forEach(s => { for (const [k, v] of Object.entries(s.counts || {})) c[k] = (c[k] || 0) + v; c.dav += s.dav || 0; }); return c; }, C = cnt(live);
  const pays = {}; live.forEach(s => { if (s.pay) pays[s.pay] = (pays[s.pay] || 0) + s.total; });
  $("#kstat").innerHTML = `<div><b>${live.length}</b><span>${esc(lab)} · fiş${KQ.trim() ? " (arama)" : ""}</span></div><div><b>${tk}</b><span>Bilet</span></div>`
    + T.map(t => `<div class="tcnt"><b>${C[t.id] || 0}</b><span>${esc(t.name)}</span></div>`).join("") + `<div class="tcnt dv"><b>${C.dav}</b><span>Davetiye</span></div>`
    + `<div><b>${money(sum)}</b><span>Toplam tutar</span></div>${Object.keys(pays).length ? `<div><b style="font-size:16px">${Object.entries(pays).map(([k, v]) => `${MS.PAY[k] || k} ${money(v)}`).join("<br>")}</b><span>Ödeme</span></div>` : ""}`
    + `${ref ? `<div><b>${ref}</b><span>İade</span></div>` : ""}${exn ? `<div><b>${exn}</b><span>Değişim</span></div>` : ""}`;
  const byDay = {}; live.forEach(s => { (byDay[s.bday] = byDay[s.bday] || []).push(s); });
  const days = Object.keys(byDay).sort().reverse();
  $("#kdays").innerHTML = (KP === "today" || KP === "yest" || days.length < 2) ? "" : `<table style="max-width:1100px"><caption class="sr">Günlere göre satış özeti</caption><thead><tr><th>Gün</th><th>Fiş</th><th>Bilet</th>${T.map(t => `<th>${esc(t.name)}</th>`).join("")}<th>Davetiye</th><th>Tutar</th></tr></thead><tbody>${days.map(k => { const L = byDay[k], c = cnt(L);
    return `<tr><td>${new Date(k + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</td><td>${L.length}</td><td>${L.reduce((a, s) => a + nTickets(s), 0)}</td>${T.map(t => `<td>${c[t.id] || 0}</td>`).join("")}<td>${c.dav}</td><td><b>${money(L.reduce((a, s) => a + s.total, 0))}</b></td></tr>`; }).join("")}</tbody></table>`;
  const pages = Math.max(1, Math.ceil(rows.length / PAGE)); KPG = Math.min(KPG, pages - 1);
  const pageRows = rows.slice(KPG * PAGE, KPG * PAGE + PAGE), td = today();
  $("#ktb").innerHTML = pageRows.map(s => { const adv = s.bday > bdayOf(new Date(s.at));
    return `<tr class="${s.refundedAt ? "ref" : ""}"><td>${s.no ? `<b>#${s.no}</b>` : ""}</td><td>${dd(s.bday)}${adv ? ` <span class="pill p-adv" title="İleri tarihli satış: ${dt(s.at)} tarihinde kesildi">İLERİ</span>` : ""}</td><td>${new Date(s.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</td><td>${esc(s.hallName)}</td><td>${s.time}</td><td>${esc(s.film || "")}${s.age ? ` <b>${esc(s.age)}</b>` : ""}</td><td>${s.seats.join(" ")}</td>
   <td>${esc(countsText(s.counts, s.dav, s.davCode, s.extras))}</td><td>${esc(s.tariff)}${s.pay ? `<div class="small">${MS.PAY[s.pay] || ""}</div>` : ""}</td><td><b>${money(s.total)}</b>${s.refundedAt ? `<div class="small"><span class="pill p-iade">${s.exchangedTo ? "DEĞİŞİM" : s.partOf ? "KISMİ İADE" : "İADE"}</span> ${dt(s.refundedAt)}${s.refundReason ? ` · ${esc(s.refundReason)}` : ""}</div>` : ""}${s.exchangeOf ? `<div class="small"><span class="pill p-adv">DEĞİŞİMLE</span> fark ${money(s.total - (s.exchangeFrom || 0))}</div>` : ""}</td>
   <td style="white-space:nowrap">${s.refundedAt ? "" : `<a class="lnk" data-rp="${s.id}">Yazdır</a>${mod("exchange") && s.bday >= td ? `<a class="lnk" data-ex="${s.id}">Değiştir</a>` : ""}<a class="lnk" data-rf="${s.id}" style="color:#c8102e">İade</a>`}</td></tr>`; }).join("")
    || `<tr><td colspan="11" class="small" style="padding:20px;text-align:center">${KQ.trim() ? "Aramayla eşleşen kayıt yok" : "Kayıt yok"}</td></tr>`;
  $("#kpg").innerHTML = pages > 1 ? `<button class="btn sm" id="kpg_p" ${KPG ? "" : "disabled"}>◀ Önceki</button><span class="small">Sayfa ${KPG + 1} / ${pages} · ${rows.length} kayıt</span><button class="btn sm" id="kpg_n" ${KPG < pages - 1 ? "" : "disabled"}>Sonraki ▶</button>` : rows.length ? `<span class="small">${rows.length} kayıt</span>` : "";
  if ($("#kpg_p")) { $("#kpg_p").onclick = () => { KPG--; drawRec(); }; $("#kpg_n").onclick = () => { KPG++; drawRec(); }; }
  $$("[data-rp]").forEach(a => a.onclick = async () => { const s = SALES().find(x => x.id === a.dataset.rp); if (await printReceipt(saleReceipt(s))) logAct("tekrar baskı", `#${s.no || "?"} ${s.hallName} ${s.time} ${s.seats.join(" ")}`); });
  $$("[data-rf]").forEach(a => a.onclick = () => refundDialog(SALES().find(x => x.id === a.dataset.rf)));
  $$("[data-ex]").forEach(a => a.onclick = () => startExchange(SALES().find(x => x.id === a.dataset.ex)));
}
$("#kq").oninput = e => { KQ = e.target.value; KPG = 0; drawRec(); };
/** iade: neden zorunlu. Fişteki koltukların bir kısmı da iade edilebilir (kısmi iade); davetiye hakkı geri verilebilir */
const REFUND_REASONS = ["Müşteri vazgeçti", "Seans iptali", "Teknik sorun", "Yanlış satış (salon / seans / koltuk)", "Fiyat hatası"];
/** davetiye hakkını geri ver: satıştaki kullanım kaydından n kişi düşülür */
function giveBackInvite(s, n) {
  const t = s.davCode && D.invites.tickets.find(x => x.code === s.davCode); if (!t || !n) return 0;
  const u = (t.uses || []).find(x => x.at === s.at) || (t.uses || []).slice().reverse().find(x => x.hall === s.hallName && x.time === s.time);
  const k = Math.min(n, u ? u.n : n, t.persons - t.remaining); if (k <= 0) return 0;
  t.remaining += k; if (u) { u.n -= k; if (u.n <= 0) t.uses.splice(t.uses.indexOf(u), 1); }
  return k;
}
function refundDialog(s) {
  let why = ""; const h = hallById(s.hallId), types0 = Object.keys(s.counts || {}).filter(k => s.counts[k]);
  const multi = s.seats.length > 1;
  modal(`<div class="mh"><b>İade · ${s.no ? "#" + s.no + " · " : ""}${esc(s.hallName)} ${s.time}${s.bday !== today() ? " · " + dd(s.bday) : ""}</b><button class="btn sm" onclick="closeModal()">Vazgeç</button></div>
    <div>${esc(s.seats.join(" "))} · ${esc(countsText(s.counts, s.dav, s.davCode, s.extras))} · <b>${money(s.total)}</b>${s.pay ? " · " + (MS.PAY[s.pay] || "") : ""}</div>
    ${multi ? `<label class="k2">İADE EDİLECEK KOLTUKLAR <span class="small">(hepsi seçiliyse tüm fiş iade edilir)</span></label><div class="chips tog" id="rf_s">${s.seats.map(x => `<button data-s="${esc(x)}" class="on">${esc(x)}</button>`).join("")}</div>
      <div id="rf_part" style="display:none"><label class="k2">İADE EDİLEN BİLETLER</label><div class="inl" id="rf_cn">${[...types0.map(k => [k, typeName(k), s.counts[k]]), ...(s.dav ? [["dav", "Davetiye", s.dav]] : [])].map(([k, n, mx]) => `<span class="rfc"><span>${esc(n)}</span><button data-k="${k}" data-d="-1" aria-label="${esc(n)} azalt">−</button><b id="rfv_${k}">0</b><button data-k="${k}" data-d="1" aria-label="${esc(n)} artır">+</button><small>/ ${mx}</small></span>`).join("")}</div>
      <div class="inl" style="margin-top:8px"><span>İade tutarı</span><input id="rf_amt" type="number" min="0" step="0.01" style="width:140px;flex:none"><span class="small" id="rf_amt_h"></span></div></div>` : ""}
    ${s.dav && s.davCode ? `<label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="rf_dv" checked> Davetiye hakkını geri ver (${esc(s.davCode)})</label>` : ""}
    <div class="small" style="margin-top:6px">Kayıt silinmez, "İade" olarak işaretlenir; koltuklar yeniden boşalır ve tutar toplamlardan düşer.</div>
    <label class="k2">İADE NEDENİ (zorunlu)</label>
    <div class="chips tog" id="rf_c">${REFUND_REASONS.map(r => `<button data-r="${esc(r)}">${esc(r)}</button>`).join("")}</div>
    <input id="rf_t" style="margin-top:8px" placeholder="Başka bir neden ya da açıklama" aria-label="İade açıklaması">
    <div class="row2" style="margin-top:14px"><button class="btn red big1" id="rf_ok" disabled>İade et</button></div>`, 680);
  const R = { counts: {}, dav: 0 }, all = () => !multi || $$("#rf_s button.on").length === s.seats.length;
  const selSeats = () => multi ? [...$$("#rf_s button.on")].map(b => b.dataset.s) : s.seats;
  const exOf = seats => { if (!s.extra || !h) return 0; const ids = seats, paid = Object.values(R.counts).reduce((a, b) => a + b, 0); return Math.min(s.extra, seatExtras(h, ids, paid).total); };
  const updAmt = () => { const a = MS.refundAmount(s, R.counts, exOf(selSeats())); $("#rf_amt").value = Math.min(s.total, a).toFixed(2); $("#rf_amt_h").textContent = `önerilen: biletler${exOf(selSeats()) ? " + koltuk farkı" : ""}`; };
  const autoCounts = () => { // seçilen koltuk sayısı kadar bileti son türden başlayarak dağıt (kasiyer düzeltebilir)
    let n = selSeats().length; R.counts = {}; R.dav = 0; const order = [...types0].reverse(); for (const k of order) { const x = Math.min(n, s.counts[k]); if (x) R.counts[k] = x; n -= x; } if (n > 0 && s.dav) R.dav = Math.min(n, s.dav);
    for (const k of types0) $("#rfv_" + k).textContent = R.counts[k] || 0; if (s.dav && $("#rfv_dav")) $("#rfv_dav").textContent = R.dav; updAmt(); };
  const upd = () => { why = [($("#rf_c .on") || {}).dataset ? $("#rf_c .on").dataset.r : "", $("#rf_t").value.trim()].filter(Boolean).join(" — ");
    const part = !all(), nSel = selSeats().length; if (multi) $("#rf_part").style.display = part ? "" : "none";
    $("#rf_ok").disabled = !why || !nSel || (part && Object.values(R.counts).reduce((a, b) => a + b, 0) + R.dav !== nSel);
    $("#rf_ok").textContent = part ? `${nSel} koltuğu iade et` : "Tümünü iade et"; };
  if (multi) {
    $$("#rf_s button").forEach(b => b.onclick = () => { b.classList.toggle("on"); if (!all()) autoCounts(); upd(); });
    $$("#rf_cn button").forEach(b => b.onclick = () => { const k = b.dataset.k, mx = k === "dav" ? s.dav : s.counts[k], cur = k === "dav" ? R.dav : (R.counts[k] || 0), v = Math.max(0, Math.min(mx, cur + +b.dataset.d));
      if (k === "dav") R.dav = v; else R.counts[k] = v; $("#rfv_" + k).textContent = v; updAmt(); upd(); });
  }
  $$("#rf_c button").forEach(b => b.onclick = () => { $$("#rf_c button").forEach(x => x.classList.toggle("on", x === b && !b.classList.contains("on"))); upd(); });
  $("#rf_t").oninput = upd;
  $("#rf_ok").onclick = async () => { if (!why) return; const at = new Date().toISOString(), back = $("#rf_dv") && $("#rf_dv").checked;
    if (all()) { s.refundedAt = at; s.refundReason = why; freeSeats(s); let g = 0; if (back) { g = giveBackInvite(s, s.dav); if (g) s.davBack = g; }
      if (g) await save("invites", true); await save("sales", true);
      logAct("iade", `#${s.no || "?"} ${s.hallName} ${s.time} ${s.seats.join(" ")} ${money(s.total)} — ${why}${g ? ` · davetiye ${s.davCode} ${g} kişi geri verildi` : ""}`); }
    else {
      const seats = selSeats(), amount = Math.max(0, Math.min(s.total, +$("#rf_amt").value || 0)), extra = exOf(seats);
      const { keep, part } = MS.splitSale(s, { seats, counts: R.counts, dav: R.dav, amount, extra }, at, why, uid("s"));
      if (h && keep.extra) { const ex = seatExtras(h, keep.seats, Object.values(keep.counts).reduce((a, b) => a + b, 0)); keep.extras = ex.lines; }
      if (h && part.extra) part.extras = seatExtras(h, part.seats, Object.values(part.counts).reduce((a, b) => a + b, 0)).lines;
      let g = 0; if (back && R.dav) { g = giveBackInvite(s, R.dav); if (g) part.davBack = g; }
      const pOcc = { ...part, okey: s.okey }; freeSeats(pOcc);
      Object.keys(s).forEach(k => delete s[k]); Object.assign(s, keep); SALES().push(part);
      if (g) await save("invites", true); await save("sales", true);
      logAct("kısmi iade", `#${s.no || "?"} ${s.hallName} ${s.time} · ${seats.join(" ")} ${money(amount)} — ${why}${g ? ` · davetiye ${g} kişi geri verildi` : ""}`, { from: `${keep.seats.concat(seats).join(" ")} ${money(keep.total + amount)}`, to: `${keep.seats.join(" ")} ${money(keep.total)}` }); }
    closeModal(); drawRec(); toast("İade kaydedildi"); };
  upd();
}
/** seans iadesi: bir seansın (iptal, arıza) bütün biletleri tek seferde iade edilir */
function seansRefundDialog() {
  const d0 = today(), hs = ST().halls;
  modal(`<div class="mh"><b>Seans iadesi</b><button class="btn sm" onclick="closeModal()">Vazgeç</button></div>
    <div class="small">Seans iptal olduğunda o seansa kesilmiş bütün biletler iade edilir; koltuklar boşalır. Davetiyeyle girenlerin hakkı isteğe bağlı geri verilir.</div>
    <div class="inl" style="margin-top:12px"><span>Gün</span><input type="date" id="sr_d" value="${d0}" style="width:170px;flex:none"><span>Salon</span><select id="sr_h">${hs.map(h => `<option value="${h.id}">${esc(h.name)}</option>`).join("")}</select><span>Seans</span><select id="sr_t"></select></div>
    <div id="sr_info" style="margin-top:10px"></div>
    <label style="display:flex;gap:8px;align-items:center;margin-top:10px"><input type="checkbox" id="sr_dv" checked> Davetiye haklarını geri ver</label>
    <label class="k2">NEDEN (zorunlu)</label><input id="sr_w" value="Seans iptali" aria-label="İade nedeni">
    <div class="row2" style="margin-top:14px"><button class="btn red big1" id="sr_ok" disabled>Seansı iade et</button></div>`, 680);
  const list = () => { const k = `${$("#sr_d").value}|${$("#sr_h").value}|${$("#sr_t").value}`; return liveSales().filter(s => s.okey === k); };
  const fillT = () => { const d = $("#sr_d").value, hid = $("#sr_h").value; const ts = [...new Set([...seansList(hid).map(x => x.t), ...SALES().filter(s => s.bday === d && s.hallId === hid).map(s => s.time)])];
    $("#sr_t").innerHTML = sortTimes(ts).map(t => `<option>${t}</option>`).join(""); info(); };
  const info = () => { const L = list(), n = L.reduce((a, s) => a + nTickets(s), 0), sum = L.reduce((a, s) => a + s.total, 0), dv = L.reduce((a, s) => a + (s.dav || 0), 0);
    $("#sr_info").innerHTML = L.length ? `<div class="banner">${L.length} fiş · ${n} bilet · <b>${money(sum)}</b>${dv ? ` · ${dv} davetiyeli` : ""}${L.some(s => s.pay) ? " · " + Object.entries(L.reduce((a, s) => { a[s.pay || "-"] = (a[s.pay || "-"] || 0) + s.total; return a; }, {})).map(([k, v]) => `${MS.PAY[k] || "Belirtilmemiş"} ${money(v)}`).join(", ") : ""}</div>` : `<div class="small">Bu seansa kesilmiş (iade edilmemiş) bilet yok.</div>`;
    $("#sr_ok").disabled = !L.length || !$("#sr_w").value.trim(); };
  $("#sr_d").onchange = fillT; $("#sr_h").onchange = fillT; $("#sr_t").onchange = info; $("#sr_w").oninput = info; fillT();
  $("#sr_ok").onclick = () => { const L = list(), why = $("#sr_w").value.trim(), back = $("#sr_dv").checked; if (!L.length || !why) return;
    confirmBox(`${L.length} fiş (${money(L.reduce((a, s) => a + s.total, 0))}) iade edilsin mi?`, async () => { const at = new Date().toISOString(); let g = 0;
      for (const s of L) { s.refundedAt = at; s.refundReason = why; freeSeats(s); if (back && s.dav) { const k = giveBackInvite(s, s.dav); if (k) { s.davBack = k; g += k; } } }
      if (g) await save("invites", true); await save("sales", true);
      logAct("seans iadesi", `${L[0].hallName} ${L[0].time} ${dd(L[0].bday)} · ${L.length} fiş ${money(L.reduce((a, s) => a + s.total, 0))} — ${why}${g ? ` · ${g} davetiye hakkı geri verildi` : ""}`);
      closeModal(); drawRec(); if ($("#satis.on")) drawAll(); toast(`${L.length} fiş iade edildi`); }, { yes: "Evet, iade et" }); };
}
$("#seansref").onclick = seansRefundDialog;
$("#closefis").onclick = () => closeDialog();
/** kapanış fişi: günün (ya da bir saat aralığının, ör. vardiya) satış, iade ve ödeme özeti; termal yazıcıya basılır.
    Satışlar kesildiği güne, iadeler yapıldığı güne sayılır (ileri tarihli satış bugünün kasasına girer). */
const closeSum = (d, from, to) => MS.closeSummary(SALES(), d, iso => bdayOf(new Date(iso)), from, to);
function closeHTML(c) {
  const B = ST().brand, W = tW(), k = tK(), T = ST().ticketTypes, L = (a, b, cls = "") => `<div class="kv2 ${cls}"><span>${esc(a)}</span><b>${esc(b)}</b></div>`;
  return `<div class="rc" style="--k:${k.toFixed(3)};width:${W}mm;padding-top:${ST().ticket.topPad}mm;padding-bottom:${ST().ticket.botPad}mm">
<div class="s" style="font-size:calc(var(--k)*15pt)">KAPANIŞ FİŞİ</div><div class="w">${esc([B.cinema, B.branch].filter(Boolean).join(" · "))}</div>
<div class="dt">${esc(longDate(c.day))}${c.from || c.to ? `<br>${esc(c.from || "…")} – ${esc(c.to || "…")}` : ""}</div>
<div class="sec">SATIŞ</div>${L("Fiş", c.fis)}${L("Bilet", c.bilet)}${T.filter(t => c.counts[t.id]).map(t => L("  " + t.name, c.counts[t.id])).join("")}${c.dav ? L("  Davetiye", c.dav) : ""}${L("Satış toplamı", money(c.total))}
${c.pays.length ? `<div class="sec">ÖDEME</div>${c.pays.map(p => L(p.name, p.ref ? `${money(p.sold)} − ${money(p.ref)} = ${money(p.net)}` : money(p.net))).join("")}` : ""}
<div class="sec">İADE VE DEĞİŞİM</div>${L("İade", c.refN)}${L("Değişim", c.exN)}${L("İade toplamı", money(c.refSum))}${c.exch ? L("Değişim farkı", money(c.exchDiff)) : ""}
${L("NET KASA", money(c.net), "big")}
${typeof fbCount === "function" && fbCount(c.day, c.day).n ? (() => { const f = fbCount(c.day, c.day); return `<div class="sec">ŞİKAYET & TAVSİYE</div>${L("Şikayet", f.sikayet)}${L("Tavsiye / teşekkür", f.tavsiye + f.tesekkur)}${L("Açık kalan", f.acik)}`; })() : ""}
${c.adv ? `<div class="sec">İLERİ TARİHLİ</div>${L("Sonraki günlere satış", `${c.adv} fiş · ${money(c.advSum)}`)}` : ""}
<div class="mt">Basım: ${dt(new Date().toISOString())}${D.meta.host ? " · " + esc(D.meta.host) : ""}</div>
<div class="sg"><div>Teslim eden</div><div>Teslim alan</div></div></div>`;
}
function closeDialog() {
  let d = today(), from = "", to = "";
  modal(`<div class="mh"><b>Kapanış fişi</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <div class="inl"><span>Gün</span><input type="date" id="cf_d" value="${d}" style="width:170px;flex:none"><span>Saat aralığı <small>(isteğe bağlı, vardiya)</small></span><input id="cf_a" placeholder="09:00" style="width:80px;flex:none" aria-label="Başlangıç saati"><span>–</span><input id="cf_b" placeholder="17:00" style="width:80px;flex:none" aria-label="Bitiş saati"></div>
    <div class="small" style="margin-top:6px">Satışlar kesildiği saate, iadeler yapıldığı saate göre sayılır. Ödeme tipi seçilmeden yapılan satışlar "Belirtilmemiş" görünür.</div>
    <div style="background:#e9e9e6;padding:12px;border-radius:10px;margin-top:10px;display:flex;justify-content:center;max-height:52vh;overflow:auto"><div class="pvbox" id="cf_pv"></div></div>
    <div class="row2" style="margin-top:12px"><button class="btn dark big1" id="cf_p">${ic("printer")}Kapanış fişini yazdır</button></div>`, 720);
  const pv = () => { d = $("#cf_d").value || today(); from = normT($("#cf_a").value) || ""; to = normT($("#cf_b").value) || ""; $("#cf_pv").innerHTML = closeHTML(closeSum(d, from, to)); };
  ["#cf_d", "#cf_a", "#cf_b"].forEach(s => $(s).onchange = pv); pv();
  $("#cf_p").onclick = async () => { const c = closeSum(d, from, to), P = ST().print;
    const r = await window.db.printHtml(printDocHTML(closeHTML(c)), { silent: P.silent, deviceName: P.printer || undefined, widthMm: tW() });
    if (r && r.ok) { toast("Kapanış fişi yazdırıldı"); logAct("kapanış fişi", `${dd(d)}${from || to ? ` ${from}–${to}` : ""} · ${c.fis} fiş · net ${money(c.net)}`); }
    else if (r && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + r.err, 5000); };
}

/* ---------- aylık rapor ---------- */
let RM = new Date(); RM.setDate(1);
function drawReport() {
  const pre = `${RM.getFullYear()}-${pad(RM.getMonth() + 1)}`;
  $("#mname").textContent = RM.toLocaleDateString("tr-TR", { month: "long", year: "numeric" });
  const rows = liveSales().filter(s => s.bday.startsWith(pre));
  const sum = rows.reduce((a, s) => a + s.total, 0), tk = rows.reduce((a, s) => a + nTickets(s), 0), days = new Set(rows.map(s => s.bday)).size;
  const cnt = id => rows.reduce((a, s) => a + ((s.counts || {})[id] || 0), 0);
  $("#mstat").innerHTML = `<div><b>${rows.length}</b><span>Fiş</span></div><div><b>${tk}</b><span>Bilet</span></div><div><b>${money(sum)}</b><span>Toplam tutar</span></div><div><b>${days ? money(sum / days) : "—"}</b><span>Günlük ortalama (${days} gün)</span></div>
    <div><b>${[...types().map(t => cnt(t.id)), rows.reduce((a, s) => a + (s.dav || 0), 0)].join(" / ")}</b><span>${[...types().map(t => esc(t.name)), "Davetiye"].join(" / ")}</span></div>`;
  const group = (fn, lab) => { const g = {}; rows.forEach(s => { const k = fn(s); if (k == null) return; (g[k] = g[k] || { n: 0, t: 0, m: 0 }); g[k].n++; g[k].t += nTickets(s); g[k].m += s.total; });
    const ks = Object.keys(g).sort((a, b) => g[b].m - g[a].m), mx = Math.max(1, ...ks.map(k => g[k].t));
    return `<thead><tr><th>${lab}</th><th>Fiş</th><th>Bilet</th><th>Tutar</th><th></th></tr></thead><tbody>${ks.map(k => `<tr><td><b>${esc(k)}</b></td><td>${g[k].n}</td><td>${g[k].t}</td><td><b>${money(g[k].m)}</b></td><td><div class="barc"><i style="width:${g[k].t / mx * 100}%"></i></div></td></tr>`).join("") || `<tr><td colspan="5" class="small" style="text-align:center;padding:14px">Kayıt yok</td></tr>`}</tbody>`; };
  $("#msalon").innerHTML = group(s => s.hallName, "Salon");
  $("#mday").innerHTML = group(s => s.tariff || "—", "Tarife");
  $("#mfilm").innerHTML = group(s => s.film || "(film seçilmedi)", "Film");
  const g = {}; rows.forEach(s => { const k = s.bday; (g[k] = g[k] || { n: 0, t: 0, m: 0 }); g[k].n++; g[k].t += nTickets(s); g[k].m += s.total; });
  const mx = Math.max(1, ...Object.values(g).map(x => x.m));
  $("#mdays").innerHTML = `<thead><tr><th>Gün</th><th>Fiş</th><th>Bilet</th><th>Tutar</th><th style="width:35%"></th></tr></thead><tbody>${Object.keys(g).sort().map(k => `<tr><td>${new Date(k + "T12:00").toLocaleDateString("tr-TR", { weekday: "short", day: "numeric", month: "long" })}</td><td>${g[k].n}</td><td>${g[k].t}</td><td><b>${money(g[k].m)}</b></td><td><div class="barc"><i style="width:${g[k].m / mx * 100}%"></i></div></td></tr>`).join("") || `<tr><td colspan="5" class="small" style="text-align:center;padding:14px">Kayıt yok</td></tr>`}</tbody>`;
  const inv = D.invites.tickets, inM = iso => iso && ymd(new Date(iso)).startsWith(pre);
  const made = inv.filter(t => inM(t.createdAt)), uses = inv.flatMap(t => (t.uses || []).filter(u => inM(u.at))), canc = inv.filter(t => inM(t.cancelledAt)), exp = inv.filter(t => invStatus(t) === "suresi_doldu" && t.expires.startsWith(pre));
  $("#minv").innerHTML = `<div><b>${made.length}</b><span>Oluşturulan (${made.reduce((a, t) => a + t.persons, 0)} kişi)</span></div><div><b>${uses.length}</b><span>Kullanım (${uses.reduce((a, u) => a + u.n, 0)} kişi)</span></div><div><b>${canc.length}</b><span>İptal</span></div><div><b>${exp.length}</b><span>Süresi dolan</span></div>`;
  const r = {}; made.forEach(t => { const k = t.reason || "(neden yazılmadı)"; (r[k] = r[k] || { n: 0, p: 0 }); r[k].n++; r[k].p += t.persons; });
  $("#mreason").innerHTML = `<thead><tr><th>Neden</th><th>Davetiye</th><th>Kişi</th></tr></thead><tbody>${Object.keys(r).sort((a, b) => r[b].n - r[a].n).map(k => `<tr><td>${esc(k)}</td><td>${r[k].n}</td><td>${r[k].p}</td></tr>`).join("") || `<tr><td colspan="3" class="small" style="text-align:center;padding:14px">Bu ay davetiye yok</td></tr>`}</tbody>`;
}
$("#mprev").onclick = () => { RM.setMonth(RM.getMonth() - 1); drawReport(); };
$("#mnext").onclick = () => { RM.setMonth(RM.getMonth() + 1); drawReport(); };
/** ayın davetiyeleri: o ay oluşturulan, kullanılan ya da iptal edilenler */
const monthInvites = pre => D.invites.tickets.filter(t => [t.createdAt, t.cancelledAt, ...(t.uses || []).map(u => u.at)].some(iso => iso && ymd(new Date(iso)).startsWith(pre)));
$("#mexp").onclick = async () => { const pre = `${RM.getFullYear()}-${pad(RM.getMonth() + 1)}`; const rows = SALES().filter(s => s.bday.startsWith(pre)), inv = monthInvites(pre);
  if (!rows.length && !inv.length) return toast("Bu ay satış ya da davetiye kaydı yok");
  const r = await window.db.exportXlsx([...(rows.length ? salesSheets(rows) : []), invSheet(inv)], `Aylik_Rapor_${pre}`);
  if (r.ok) { toast("Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); logAct("dışa aktarma", `Aylık rapor ${pre}`); } };
$$("[data-export]").forEach(b => b.onclick = () => exportDialog(b.closest("#dkayit") ? { inv: true, period: "all" } : { period: KP === "today" ? "today" : KP === "m1" ? "m1" : KP === "all" ? "all" : "w1" }));
