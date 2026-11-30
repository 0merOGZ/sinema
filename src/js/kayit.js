/* ===== SATIŞ KAYIT + RAPOR ===== */
let KP = "today";
const KPS = [["today", "Bugün"], ["yest", "Dün"], ["week", "Bu hafta"], ["lweek", "Geçen hafta"], ["m1", "Son 1 ay"], ["all", "Tümü"]];
const recRows = () => { const [a, b] = periodRange(KP); return SALES().filter(s => s.bday >= a && s.bday <= b).sort((x, y) => y.at.localeCompare(x.at)); };
function freeSeats(s) { const o = OCC()[s.okey]; if (!o) return; const rm = new Set(s.seats); OCC()[s.okey] = o.filter(x => !rm.has(x)); if (!OCC()[s.okey].length) dropOcc(s.okey); }
function drawRec() {
  $("#kper").innerHTML = KPS.map(([k, l]) => `<button class="btn ${k === KP ? "dark" : ""}" data-p="${k}">${l}</button>`).join("");
  $$("#kper button").forEach(b => b.onclick = () => { KP = b.dataset.p; drawRec(); });
  const rows = recRows(), live = rows.filter(s => !s.refundedAt), lab = periodRange(KP)[2];
  const sum = live.reduce((a, s) => a + s.total, 0), tk = live.reduce((a, s) => a + nTickets(s), 0), ref = rows.length - live.length;
  const T = types(), cnt = list => { const c = { dav: 0 }; list.forEach(s => { for (const [k, v] of Object.entries(s.counts || {})) c[k] = (c[k] || 0) + v; c.dav += s.dav || 0; }); return c; }, C = cnt(live);
  $("#kstat").innerHTML = `<div><b>${live.length}</b><span>${lab} · fiş</span></div><div><b>${tk}</b><span>Bilet</span></div>`
    + T.map(t => `<div class="tcnt"><b>${C[t.id] || 0}</b><span>${esc(t.name)}</span></div>`).join("") + `<div class="tcnt dv"><b>${C.dav}</b><span>Davetiye</span></div>`
    + `<div><b>${money(sum)}</b><span>Toplam tutar</span></div>${ref ? `<div><b>${ref}</b><span>İade</span></div>` : ""}`;
  const byDay = {}; live.forEach(s => { (byDay[s.bday] = byDay[s.bday] || []).push(s); });
  const days = Object.keys(byDay).sort().reverse();
  $("#kdays").innerHTML = (KP === "today" || KP === "yest" || !days.length) ? "" : `<table style="max-width:1100px"><thead><tr><th>Gün</th><th>Fiş</th><th>Bilet</th>${T.map(t => `<th>${esc(t.name)}</th>`).join("")}<th>Davetiye</th><th>Tutar</th></tr></thead><tbody>${days.map(k => { const L = byDay[k], c = cnt(L);
    return `<tr><td>${new Date(k + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" })}</td><td>${L.length}</td><td>${L.reduce((a, s) => a + nTickets(s), 0)}</td>${T.map(t => `<td>${c[t.id] || 0}</td>`).join("")}<td>${c.dav}</td><td><b>${money(L.reduce((a, s) => a + s.total, 0))}</b></td></tr>`; }).join("")}</tbody></table>`;
  $("#ktb").innerHTML = rows.map(s => `<tr class="${s.refundedAt ? "ref" : ""}"><td>${dd(s.bday)}</td><td>${new Date(s.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</td><td>${esc(s.hallName)}</td><td>${s.time}</td><td>${esc(s.film || "")}</td><td>${s.seats.join(" ")}</td>
   <td>${esc(countsText(s.counts, s.dav, s.davCode, s.extras))}</td><td>${esc(s.tariff)}</td><td><b>${money(s.total)}</b>${s.refundedAt ? `<div class="small"><span class="pill p-iade">İADE</span> ${dt(s.refundedAt)}</div>` : ""}</td>
   <td style="white-space:nowrap">${s.refundedAt ? "" : `<a class="lnk" data-rp="${s.id}">Yazdır</a><a class="lnk" data-rf="${s.id}" style="color:#c8102e">İade</a>`}</td></tr>`).join("") || `<tr><td colspan="10" class="small" style="padding:20px;text-align:center">Kayıt yok</td></tr>`;
  $$("[data-rp]").forEach(a => a.onclick = async () => { const s = SALES().find(x => x.id === a.dataset.rp); if (await printReceipt(saleReceipt(s))) logAct("tekrar baskı", `${s.hallName} ${s.time} ${s.seats.join(" ")}`); });
  $$("[data-rf]").forEach(a => a.onclick = () => refundDialog(SALES().find(x => x.id === a.dataset.rf)));
}
/** iade: neden zorunlu (hazır seçenek ya da yazılı) */
const REFUND_REASONS = ["Müşteri vazgeçti", "Seans iptali", "Teknik sorun", "Yanlış satış (salon / seans / koltuk)", "Fiyat hatası"];
function refundDialog(s) {
  let why = "";
  modal(`<div class="mh"><b>İade · ${esc(s.hallName)} ${s.time}</b><button class="btn sm" onclick="closeModal()">Vazgeç</button></div>
    <div>${esc(s.seats.join(" "))} · ${esc(countsText(s.counts, s.dav, s.davCode, s.extras))} · <b>${money(s.total)}</b></div>
    <div class="small" style="margin-top:6px">Kayıt silinmez, "İade" olarak işaretlenir; koltuklar yeniden boşalır ve tutar toplamlardan düşer.</div>
    <label style="display:block;font-size:12px;font-weight:700;color:var(--mute);margin:14px 0 6px">İADE NEDENİ (zorunlu)</label>
    <div class="chips tog" id="rf_c">${REFUND_REASONS.map(r => `<button data-r="${esc(r)}">${esc(r)}</button>`).join("")}</div>
    <input id="rf_t" style="margin-top:8px" placeholder="Başka bir neden ya da açıklama">
    <div class="row2" style="margin-top:14px"><button class="btn red big1" id="rf_ok" disabled>İade et</button></div>`, 620);
  const upd = () => { why = [($("#rf_c .on") || {}).dataset ? $("#rf_c .on").dataset.r : "", $("#rf_t").value.trim()].filter(Boolean).join(" — "); $("#rf_ok").disabled = !why; };
  $$("#rf_c button").forEach(b => b.onclick = () => { $$("#rf_c button").forEach(x => x.classList.toggle("on", x === b && !b.classList.contains("on"))); upd(); });
  $("#rf_t").oninput = upd;
  $("#rf_ok").onclick = () => { if (!why) return; s.refundedAt = new Date().toISOString(); s.refundReason = why; freeSeats(s); save("sales", true);
    logAct("iade", `${s.hallName} ${s.time} ${s.seats.join(" ")} ${money(s.total)} — ${why}`); closeModal(); drawRec(); toast("İade kaydedildi"); };
}
$("#delper").onclick = () => { const rows = recRows(); if (!rows.length) return toast("Bu dönemde kayıt yok");
  confirmBox(`${periodRange(KP)[2]}: ${rows.length} kaydın tamamı KALICI olarak silinsin mi?\nBu işlem geri alınamaz (yedeklerde kalır). Tek bir satışı geri almak için "İade" kullanın.`, () => {
    const ids = new Set(rows.map(s => s.id)); rows.forEach(s => !s.refundedAt && freeSeats(s)); D.sales.sales = SALES().filter(s => !ids.has(s.id)); save("sales", true);
    logAct("silme", `${periodRange(KP)[2]} dönemindeki ${rows.length} satış kaydı silindi`); drawRec(); toast(`${rows.length} kayıt silindi`); }, { yes: "Kalıcı sil" }); };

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
