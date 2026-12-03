/* ===== GÜN SONU / VARDİYA KAPANIŞI: önce kontrol listesi, sonra kapanış fişi ve rapor =====
   1) Kontrol: ödeme tipi belirtilmemiş satış, iade ve değişim, açık şikayet, günün görevleri, yedek, kasa sayımı
   2) Kapanış: fiş önizleme → yazdır ya da raporu kaydet (PDF + Excel). Kapanış kaydı D.sales.closes'a yazılır. */
const CLOSES = () => D.sales.closes || (D.sales.closes = []);
/** "1.250,50" / "1250.5" / "1 250" → sayı (boşsa null) */
function parseMoney(v) {
  let s = String(v || "").replace(/[\s₺TL]/gi, ""); if (!s) return null;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s); return Number.isFinite(n) ? Math.round(n * 100) / 100 : null;
}
/** kapanış aralığındaki ödeme tipi seçilmemiş (iade edilmemiş) satışlar */
function closeNoPay(d, from, to) {
  return SALES().filter(s => { if (s.refundedAt || s.pay) return false; const c = MS.closeSummary([s], d, iso => bdayOf(new Date(iso)), from, to); return c.fis > 0 || (s.partOf && c.bilet > 0); })
    .sort((a, b) => a.at.localeCompare(b.at));
}
/** günün görev listesindeki görevler: [{ L, t, ids, done }] */
function closeTasks(d) {
  if (!mod("gorev") || typeof TK !== "function" || !TK() || !TK().lists) return [];
  const L = TK().lists.filter(x => x.from <= d && d <= x.to && x.assign && x.assign[d]).pop(); if (!L) return [];
  return listTasks(L).filter(t => L.assign[d][t.id]).map(t => ({ L, t, ids: L.assign[d][t.id], done: !!((L.done || {})[d] || {})[t.id] }));
}
function setTaskDone(L, d, tid, on) {
  L.done = L.done || {}; const m = L.done[d] = L.done[d] || {};
  if (on) m[tid] = new Date().toISOString(); else delete m[tid];
  saveTK(); const t = listTasks(L).find(x => x.id === tid); logAct("görev", `${t ? t.name : "?"} ${dd(d)}: ${on ? "yapıldı" : "yapılmadı olarak geri alındı"}`);
}
/** işaretli tutar: +₺50,00 / −₺400,00 */
const moneySigned = v => (v > 0 ? "+" : v < 0 ? "−" : "") + money(Math.abs(v));
/** beklenen kasa: ödeme tipi açıksa nakit neti, değilse günün neti */
const closeExpected = c => payOn() ? ((c.pays.find(p => p.pay === "nakit") || { net: 0 }).net) : c.net;

function closeDialog(o = {}) {
  let d = o.d || today(), from = o.from || "", to = o.to || "", kasa = o.kasa ?? "", openPay = false;
  const sum = () => closeSum(d, from, to);
  const step1 = async () => {
    try { await refreshHealth(); } catch (e) {}
    const pc = await window.db.pcBackupInfo().catch(() => ({}));
    const c = sum(), np = payOn() ? closeNoPay(d, from, to) : [], fb = mod("geri") && typeof fbOpen === "function" ? fbOpen().filter(f => f.kind === "sikayet") : [];
    const tasks = closeTasks(d), tOpen = tasks.filter(x => !x.done).length, H = HEALTH || {};
    const bkOld = !H.lastOk || Date.now() - new Date(H.lastOk) > 26 * 3600e3, exp = closeExpected(c), k = parseMoney(kasa);
    const row = (st, title, det, act = "", extra = "") => `<li class="ck ck-${st}"><span class="ckm" aria-hidden="true">${st === "ok" ? ic("tick") : st === "warn" ? ic("warn") : ic("info")}</span>
      <div class="ckb"><b>${title}</b><span>${det}</span>${extra}</div>${act}<span class="sr">${st === "ok" ? "tamam" : st === "warn" ? "kontrol edilmeli" : "bilgi"}</span></li>`;
    const items = [];
    if (payOn()) items.push(row(np.length ? "warn" : "ok", "Ödeme tipi", np.length ? `${np.length} satışta ödeme tipi seçilmemiş (${money(np.reduce((a, s) => a + s.total, 0))}). Kapanışta "Belirtilmemiş" görünür.` : "Tüm satışlarda ödeme tipi seçili.",
      np.length ? `<button class="btn sm" id="ck_pay" aria-expanded="${openPay}">${openPay ? "Gizle" : "Ödeme tipini belirt"}</button>` : "",
      np.length && openPay ? `<table class="ed ckt"><thead><tr><th>Saat</th><th>Fiş</th><th>Salon / seans</th><th>Tutar</th><th>Ödeme</th></tr></thead><tbody>${np.map(s => `<tr><td>${new Date(s.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}</td><td>${esc(s.no || "")}</td><td>${esc(s.hallName)} ${esc(s.time)}</td><td><b>${money(s.total)}</b></td><td><select data-ckp="${esc(s.id)}" aria-label="Fiş ${esc(s.no || "")} ödeme tipi"><option value="">— seçin —</option>${Object.entries(MS.PAY).map(([v, l]) => `<option value="${v}">${l}</option>`).join("")}</select></td></tr>`).join("")}</tbody></table>` : ""));
    items.push(row(c.refN || c.exN ? "info" : "ok", "İade ve değişim", c.refN || c.exN ? `${c.refN} iade · ${c.exN} değişim · iade toplamı ${money(c.refSum)}${c.exch ? ` · değişim farkı ${money(c.exchDiff)}` : ""}` : "Bu aralıkta iade ya da değişim yok.",
      c.refN || c.exN ? `<button class="btn sm" id="ck_rec">Kayıtları aç</button>` : ""));
    if (mod("geri")) items.push(row(fb.length ? "warn" : "ok", "Şikayetler", fb.length ? `${fb.length} açık şikayet var: ${esc(fb.slice(0, 2).map(f => (f.topic ? f.topic + " — " : "") + f.text.slice(0, 40)).join(" · "))}${fb.length > 2 ? " …" : ""}` : "Açık şikayet yok.",
      fb.length ? `<button class="btn sm" id="ck_fb">Şikayetlere git</button>` : ""));
    if (tasks.length) items.push(row(tOpen ? "warn" : "ok", "Günün görevleri", tOpen ? `${tasks.length} görevden ${tOpen} tanesi yapıldı olarak işaretlenmedi.` : `${tasks.length} görevin hepsi yapıldı.`, "",
      `<div class="cktk">${tasks.map(x => `<label><input type="checkbox" data-ckt="${esc(x.t.id)}" ${x.done ? "checked" : ""}> <b>${esc(x.t.name)}</b> <span class="small">${esc(x.ids.map(sName).join(", ") || "atanmadı")}</span></label>`).join("")}</div>`));
    items.push(row(H.err || bkOld || (pc.on && pc.err) ? "warn" : "ok", "Yedek", `Son yedek: <b>${H.lastOk ? dt(H.lastOk) : "yok"}</b>${H.err ? ` · <b class="redt">hata: ${esc(errText(H.err, "yedek"))}</b>` : ""} · bilgisayar içi yedek: ${pc.on ? (pc.err ? `<b class="redt">${esc(errText(pc.err, "yedek"))}</b>` : pc.last ? dt(pc.last) : "henüz yok") : "kapalı"}`,
      `<button class="btn sm" id="ck_bk">${ic("shield")}Şimdi yedekle</button>`));
    items.push(row(k == null ? "info" : Math.abs(k - exp) < .005 ? "ok" : "warn", "Kasa sayımı <span class=\"small\">(isteğe bağlı)</span>",
      `Beklenen ${payOn() ? "nakit" : "kasa"}: <b>${money(exp)}</b>${k == null ? "" : ` · sayılan <b>${money(k)}</b> · fark <b class="${Math.abs(k - exp) < .005 ? "" : "redt"}">${moneySigned(k - exp)}</b>`}`,
      `<input id="ck_k" inputmode="decimal" placeholder="Sayılan tutar" value="${esc(kasa)}" style="width:150px;flex:none" aria-label="Kasada sayılan tutar">`));
    const warn = (np.length ? 1 : 0) + (fb.length ? 1 : 0) + (tOpen ? 1 : 0) + (H.err || bkOld ? 1 : 0) + (k != null && Math.abs(k - exp) >= .005 ? 1 : 0);
    modal(`<div class="mh"><b>Gün sonu kontrolü</b><span class="small">Adım 1 / 2</span><button class="btn sm" onclick="closeModal()">Kapat</button></div>
      <div class="inl"><span>Gün</span><input type="date" id="cf_d" value="${d}" style="width:170px;flex:none"><span>Saat aralığı <small>(isteğe bağlı, vardiya)</small></span><input id="cf_a" placeholder="09:00" value="${esc(from)}" style="width:80px;flex:none" aria-label="Vardiya başlangıç saati"><span>–</span><input id="cf_b" placeholder="17:00" value="${esc(to)}" style="width:80px;flex:none" aria-label="Vardiya bitiş saati"></div>
      <ul class="cklist" aria-label="Kapanış kontrol listesi">${items.join("")}</ul>
      <div class="small" role="status" style="margin-top:8px">${warn ? `${warn} madde kontrol edilmeli. Yine de kapanışa geçebilirsiniz.` : "Her şey tamam."}</div>
      <div class="row2" style="margin-top:12px"><button class="btn dark big1" id="ck_next">Kapanış fişine geç →</button></div>`, 820);
    const re = () => { d = $("#cf_d").value || today(); from = normT($("#cf_a").value) || ""; to = normT($("#cf_b").value) || ""; step1(); };
    ["#cf_d", "#cf_a", "#cf_b"].forEach(s => $(s).onchange = re);
    if ($("#ck_pay")) $("#ck_pay").onclick = () => { openPay = !openPay; step1(); };
    bind("[data-ckp]", "onchange", e => { const s = SALES().find(x => x.id === e.dataset.ckp), v = e.value; if (!s || !v) return;
      s.pay = v; s.payLate = new Date().toISOString(); save("sales"); logAct("ödeme", `Fiş ${s.no || s.id} (${s.hallName} ${s.time}, ${money(s.total)}) ödeme tipi sonradan girildi: ${MS.PAY[v]}`); step1(); });
    bind("[data-ckt]", "onchange", e => { const x = tasks.find(t => t.t.id === e.dataset.ckt); if (x) { setTaskDone(x.L, d, x.t.id, e.checked); step1(); } });
    if ($("#ck_rec")) $("#ck_rec").onclick = () => { closeModal(); go("skayit"); };
    if ($("#ck_fb")) $("#ck_fb").onclick = () => { closeModal(); go("geri"); };
    $("#ck_bk").onclick = async () => { await flushAll(); toast(await window.db.backupNow() ? "Yedek alındı" : "Yedek alınamadı"); step1(); };
    $("#ck_k").onchange = e => { kasa = e.target.value; step1(); };
    $("#ck_next").onclick = () => { kasa = $("#ck_k").value; step2(); };
  };
  const withKasa = () => { const c = sum(), k = parseMoney(kasa); if (k != null) c.kasa = { lab: payOn() ? "nakit" : "kasa", exp: closeExpected(c), counted: k, diff: Math.round((k - closeExpected(c)) * 100) / 100 }; return c; };
  const record = (how, c) => { CLOSES().push({ at: new Date().toISOString(), day: d, from, to, how, fis: c.fis, net: c.net, ...(c.kasa ? { expected: c.kasa.exp, counted: c.kasa.counted, diff: c.kasa.diff } : {}) }); save("sales");
    logAct("kapanış", `${dd(d)}${from || to ? ` ${from}–${to}` : ""} · ${how} · ${c.fis} fiş · net ${money(c.net)}${c.kasa ? ` · kasa sayımı ${money(c.kasa.counted)} (fark ${money(c.kasa.diff)})` : ""}`); };
  const step2 = () => {
    modal(`<div class="mh"><b>Kapanış fişi</b><span class="small">Adım 2 / 2 · ${esc(dd(d))}${from || to ? ` · ${esc(from || "…")}–${esc(to || "…")}` : ""}</span><button class="btn sm" onclick="closeModal()">Kapat</button></div>
      <div class="small">Satışlar kesildiği saate, iadeler yapıldığı saate göre sayılır.</div>
      <div style="background:#e9e9e6;padding:12px;border-radius:10px;margin-top:10px;display:flex;justify-content:center;max-height:52vh;overflow:auto"><div class="pvbox" id="cf_pv">${closeHTML(withKasa())}</div></div>
      <div class="row2" style="margin-top:12px"><button class="btn" id="cf_back">← Kontrol listesi</button><button class="btn" id="cf_s">${ic("download")}Raporu kaydet (PDF + Excel)</button><button class="btn dark big1" id="cf_p">${ic("printer")}Kapanış fişini yazdır</button></div>`, 760);
    $("#cf_back").onclick = step1;
    $("#cf_p").onclick = async () => { const c = withKasa(), P = ST().print;
      const r = await window.db.printHtml(printDocHTML(closeHTML(c)), { silent: P.silent, deviceName: P.printer || undefined, widthMm: tW() });
      if (r && r.ok) { toast("Kapanış fişi yazdırıldı"); record("fiş yazdırıldı", c); }
      else if (r && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + errText(r.err, "yazdir"), 5000); };
    $("#cf_s").onclick = async () => { const c = withKasa(), keep = { ...RF }; RF = { hall: "", film: "" }; let R; try { R = repDaily(d); } finally { RF = keep; }
      const ck = closeCheckHTML(c), html = /<\/body>/i.test(R.html) ? R.html.replace(/<\/body>/i, ck + "</body>") : R.html + ck, nm = `${R.title}${from || to ? `_${(from || "").replace(":", "")}-${(to || "").replace(":", "")}` : ""}`;
      const a = await window.db.savePdf(html, nm), b = await window.db.exportXlsx([...R.sheets, closeCheckSheet(c)], nm);
      if (a.ok || b.ok) { toast(`Masaüstüne kaydedildi: ${[a.ok ? "PDF" : "", b.ok ? "Excel" : ""].filter(Boolean).join(" + ")}`, 5000); record("rapor kaydedildi", c); } else toast("Rapor kaydedilemedi: " + errText(a.err || b.err || "", "disa"), 8000); };
  };
  step1();
}
/** rapora eklenen kapanış bölümü: vardiya aralığı, ödeme dökümü, kasa sayımı */
function closeCheckHTML(c) {
  const r = (a, b) => `<tr><td>${esc(a)}</td><td><b>${esc(b)}</b></td></tr>`;
  return `<h2>Kapanış${c.from || c.to ? ` (${esc(c.from || "…")} – ${esc(c.to || "…")})` : ""}</h2><table><tbody>${r("Fiş", c.fis)}${r("Satış toplamı", money(c.total))}${r("İade toplamı", money(c.refSum))}${r("Net kasa", money(c.net))}
    ${c.pays.length && payVisible(c.pays) ? c.pays.map(p => r(p.name, money(p.net))).join("") : ""}${c.kasa ? r(`Beklenen ${c.kasa.lab}`, money(c.kasa.exp)) + r("Sayılan", money(c.kasa.counted)) + r("Fark", moneySigned(c.kasa.diff)) : ""}</tbody></table>`;
}
function closeCheckSheet(c) {
  return { name: "Kapanış", title: `Kapanış ${dd(c.day)}${c.from || c.to ? ` ${c.from}–${c.to}` : ""}`, head: ["Ölçü", "Değer"], widths: [26, 18],
    rows: [["Fiş", c.fis], ["Satış toplamı", c.total], ["İade toplamı", c.refSum], ["Net kasa", c.net], ...(c.pays.length && payVisible(c.pays) ? c.pays.map(p => [p.name, p.net]) : []),
      ...(c.kasa ? [[`Beklenen ${c.kasa.lab}`, c.kasa.exp], ["Sayılan", c.kasa.counted], ["Fark", c.kasa.diff]] : [])] };
}
