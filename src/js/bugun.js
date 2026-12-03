/* ===== BUGÜN: günün özeti ve uyarı merkezi · yedek sağlığı · seans panosu (ikinci ekran) ===== */
let HEALTH = { lastOk: "", err: "", free: null, dataOk: true }, ERRN = 0;
async function refreshHealth() {
  try { HEALTH = await window.db.backupInfo(); } catch (e) {}
  try { const e = await window.db.errInfo(); ERRN = (e.last || []).filter(l => l.slice(1, 11) === ymd(new Date())).length; } catch (e) {}
  drawHealth(); if ($("#bugun.on")) drawBugun();
}
/** uyarılar: kırmızı olanlar satıştan önce de sorulur */
function healthWarnings() {
  const w = [], H = HEALTH || {}, MB = 1048576;
  if (SAVE_FAIL) w.push({ red: 1, t: `Kayıtlar yazılamıyor: ${errText(SAVE_FAIL.err, "kayit")}. Belleğin takılı olduğunu kontrol edin; programı kapatmayın, belleği yeniden takıp "Tekrar kaydet" deyin.` });
  if (H.dataOk === false) w.push({ red: 1, t: "Kayıt klasörüne ulaşılamıyor (bellek çıkarılmış olabilir)." });
  if (H.free != null && H.free < 200 * MB) w.push({ red: H.free < 50 * MB, t: `Kayıtların durduğu diskte az yer kaldı: ${Math.round(H.free / MB)} MB.` });
  if (H.err) w.push({ t: `Son yedek alınamadı: ${errText(H.err, "yedek")}` });
  if (H.pcOn && H.pcErr) w.push({ t: `Bilgisayardaki saatlik yedek alınamadı: ${errText(H.pcErr, "yedek")}. Ayarlar → Yedek & Veri.` });
  if (H.lastOk && Date.now() - new Date(H.lastOk) > 26 * 3600e3 && SALES().length) w.push({ t: `Son başarılı yedek ${dt(H.lastOk)}. Ayarlar → Yedek & Veri → Şimdi yedekle.` });
  return w;
}
function drawHealth() {
  const el = $("#healthbar"); if (!el || !D || !D.settings) return;
  const red = healthWarnings().filter(x => x.red);
  el.className = red.length ? "on" : ""; el.innerHTML = red.length ? `${ic("warn")}<span>${esc(red[0].t)}</span><button class="btn sm" id="hb_r">Tekrar kaydet</button>` : "";
  if ($("#hb_r")) $("#hb_r").onclick = async () => { for (const p of ["settings", "sales", "invites", "notes", "tasks", "log"]) if (D[p] != null) await save(p, true); await refreshHealth(); toast(SAVE_FAIL ? "Hâlâ yazılamıyor" : "Kayıtlar yazıldı"); };
  const n = bugunAlerts().length, b = $("#bbadge"); if (b) { b.textContent = n || ""; b.style.display = n ? "" : "none"; }
}
/** Bugün ekranındaki uyarılar */
function bugunAlerts() {
  if (!D || !D.settings) return [];
  const A = healthWarnings().map(x => ({ ...x, go: "yedek" })), t = today();
  for (const pc of ST().priceChanges || []) { const n = Math.round((new Date(pc.from + "T12:00") - new Date(t + "T12:00")) / 864e5); if (n >= 0 && n <= 7) A.push({ t: `Planlanan fiyat değişikliği ${n === 0 ? "bugün" : n === 1 ? "yarın" : n + " gün sonra"} (${dd(pc.from)}) uygulanacak.`, go: "fiyat" }); }
  if (ERRN) A.push({ t: `Bugün ${ERRN} beklenmeyen hata kaydı var. Sürerse: Ayarlar → Yedek & Veri → Destek paketi.`, go: "yedek" });
  if ((D.meta.fixes || []).length) A.push({ t: `Açılışta veri kontrolü ${D.meta.fixes.length} düzeltme yaptı (İşlem geçmişi → "veri kontrolü").`, go: "gecmis" });
  const sold = liveSales().some(s => bdayOf(new Date(s.at)) === t), closed = D.log.some(l => l.type === "kapanış fişi" && bdayOf(new Date(l.at)) === t);
  if (sold && !closed && nowOrder() >= 22 * 60) A.push({ t: "Bugünün kapanış fişi henüz alınmadı (Satış Kayıt → Kapanış fişi).", go: "kapanis" });
  if (mod("geri")) { const o = fbOpen().filter(f => f.kind === "sikayet"); if (o.length) A.push({ t: `${o.length} açık şikayet var: ${o.slice(0, 2).map(f => (f.topic ? f.topic + " — " : "") + f.text.slice(0, 40)).join(" · ")}${o.length > 2 ? " …" : ""}`, go: "geri", red: true }); }
  { const tm = addDays(t, 1), vt = vizActive(t), vn = vizActive(tm), draft = VZD().progs.find(p => !p.active && MV.covers(p, tm));
    if (!vn && draft) A.push({ t: `Yarının vizyon programı (${vzShort(draft)}) taslakta: satışa aktarılmadı.`, go: "film" });
    else if (vt && !vn) A.push({ t: `Vizyon programı bugün bitiyor (${vzShort(vt)}). Yeni programı hazırlayıp satışa aktarın; yoksa yarın sabit program kullanılır.`, go: "film" }); }
  const halls = ST().halls.filter(h => !seansList(h.id, t).length); if (halls.length && ST().halls.length) A.push({ t: `Seansı olmayan salon: ${halls.map(h => h.name).join(", ")}.`, go: "film" });
  const nofilm = ST().halls.reduce((a, h) => a + seansList(h.id, t).filter(x => !x.film).length, 0); if (nofilm) A.push({ t: `${nofilm} seansın filmi seçilmemiş.`, go: "film" });
  return A;
}
function drawBugun() {
  const t = today(), m = metrics(t, t), c = closeSum(t), n = nowOrder(), A = bugunAlerts();
  const up = []; for (const h of ST().halls) for (const x of seansList(h.id, t)) { const o = seansOrder(x.t); if (o >= n - 30 && o <= n + 240) { const k = `${t}|${h.id}|${x.t}`, tot = hallSeatCount(h), oc = (OCC()[k] || []).length, f = filmById(x.film);
    up.push({ h, t: x.t, o, f, oc, tot, closed: (+ST().sale.closeAfter || 0) > 0 && n - o > +ST().sale.closeAfter }); } }
  up.sort((a, b) => a.o - b.o);
  const adv = liveSales().filter(s => s.bday > t), tasks = mod("gorev") && typeof TK === "function" && TK() && TK().tasks ? TK().tasks.filter(x => MG.isDue(x, t)).length : 0;
  const kpi = (l, v, s = "") => `<div class="kpi"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  $("#bgbody").innerHTML = `<div class="inl" style="margin-bottom:12px"><h2 style="margin:0">${esc(longDate(t))}</h2><span style="flex:1"></span>
      <button class="btn dark" id="bg_cf">${ic("cash")}Kapanış fişi</button>${mod("board") ? `<button class="btn" id="bg_bd">${ic("monitor")}Seans panosu</button>` : ""}<button class="btn" id="bg_s">${ic("ticket")}Satışa git</button></div>
    <div class="kpis">${kpi("Ciro", money(m.ciro), `${m.fis} fiş`)}${kpi("Bilet", m.bilet, Object.keys(m.counts).filter(k => m.counts[k]).map(k => `${esc(typeName(k))} ${m.counts[k]}`).concat(m.dav ? [`Davetiye ${m.dav}`] : []).join(" · "))}
      ${kpi("Kasa (net)", money(c.net), (payVisible(c.pays) ? c.pays.filter(p => p.net).map(p => `${p.name} ${money(p.net)}`).join(" · ") : "") || "ödeme tipi yok")}${kpi("Doluluk", pct(m.doluluk), `${m.seansN} seans`)}
      ${kpi("İleri tarihli", adv.length, adv.length ? `${money(adv.reduce((a, s) => a + s.total, 0))} · sonraki günler` : "")}</div>
    <div class="rgrid" style="margin-top:14px">
      <div class="card"><h3>Uyarılar ${A.length ? `<span class="nbadge on">${A.length}</span>` : ""}</h3>${A.length ? `<ul class="alerts">${A.map((a, i) => `<li class="${a.red ? "red" : ""}">${ic(a.red ? "warn" : "info")}<span>${esc(a.t)}</span>${a.go ? `<a class="lnk" data-ag="${a.go}">Aç</a>` : ""}</li>`).join("")}</ul>` : `<div class="banner okb">${ic("check")} Her şey yolunda: kayıtlar yazılıyor, yedek güncel.</div>`}
        <div class="small" style="margin-top:8px">Son yedek: <b>${HEALTH.lastOk ? dt(HEALTH.lastOk) : "—"}</b>${HEALTH.free != null ? ` · boş yer ${Math.round(HEALTH.free / 1048576).toLocaleString("tr-TR")} MB` : ""}${tasks ? ` · bugün ${tasks} görev` : ""}</div></div>
      <div class="card"><h3>Sıradaki seanslar</h3><table><caption class="sr">Önümüzdeki 4 saatin seansları</caption><tbody>${up.map(x => `<tr class="${x.closed ? "past" : ""}"><td style="width:64px"><b>${x.t}</b></td><td>${esc(x.h.name)}</td><td>${x.f ? esc(x.f.name) + (x.f.age ? ` <b>${esc(x.f.age)}</b>` : "") : `<span class="small">film yok</span>`}</td><td style="width:90px">${x.oc}/${x.tot}</td><td style="width:26%">${bar(x.oc, x.tot)}</td></tr>`).join("") || `<tr><td class="small">Önümüzdeki 4 saatte seans yok</td></tr>`}</tbody></table></div>
    </div>`;
  $("#bg_cf").onclick = closeDialog; $("#bg_s").onclick = () => go("satis"); if ($("#bg_bd")) $("#bg_bd").onclick = openBoard;
  bind("[data-ag]", "onclick", e => { const g = e.dataset.ag; if (g === "kapanis") return closeDialog(); if (g === "geri") return go("geri"); if (g === "film") { VZT = "program"; return go("vizyon"); } go("ayar"); ATAB = g; drawSet(); });
}

/* ---------- seans panosu: lobideki ikinci ekranda bugünün filmleri ve seansları ---------- */
function boardBody(n = nowOrder()) {
  const t = today(), B = ST().brand, cut = +ST().sale.closeAfter || 0, G = {};
  for (const h of ST().halls) for (const x of seansList(h.id, today())) { const o = seansOrder(x.t); if (o < n - cut) continue; const f = filmById(x.film), key = f ? f.id : "_" + h.id;
    const tot = hallSeatCount(h), oc = (OCC()[`${t}|${h.id}|${x.t}`] || []).length;
    (G[key] = G[key] || { f, list: [] }).list.push({ h, t: x.t, o, lang: x.lang || "", full: tot && oc >= tot, few: tot && oc / tot >= 0.9 }); }
  const films = Object.values(G).sort((a, b) => Math.min(...a.list.map(x => x.o)) - Math.min(...b.list.map(x => x.o)));
  return `<header>${LOGO ? `<img src="${LOGO}">` : ""}<div><b>${esc(B.cinema || B.appName)}</b><span>${esc(longDate(t))}</span></div><time id="ck"></time></header>
   <main>${films.map(g => { g.list.sort((a, b) => a.o - b.o); const f = g.f;
     return `<section><h2>${f ? esc(f.name) : "Film"}${f && f.age ? `<em>${esc(f.age)}</em>` : ""}</h2><p>${[f && f.dur ? f.dur + " dk" : "", [...new Set(g.list.map(x => x.lang).filter(Boolean))].join(" · ")].filter(Boolean).join(" · ")}</p>
       <div class="ts">${g.list.map((x, i) => `<span class="${i === 0 && x.o <= n + 60 ? "nx" : ""} ${x.full ? "full" : ""}"><b>${x.t}</b><small>${esc(x.h.name)}${x.full ? " · DOLU" : x.few ? " · son koltuklar" : ""}</small></span>`).join("")}</div></section>`; }).join("")
     || `<section class="empty"><h2>Bugün başka seans yok</h2></section>`}</main>`;
}
function boardDoc(n) {
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Seans panosu</title><style>
*{box-sizing:border-box}body{margin:0;background:#0d0d0d;color:#f2f2f2;font-family:"Segoe UI",Arial,sans-serif;overflow:hidden}
header{display:flex;align-items:center;gap:22px;padding:18px 34px;border-bottom:4px solid #c8102e;background:#151515}header img{height:54px;filter:invert(1)}header div{display:flex;flex-direction:column}
header b{font-size:30px;letter-spacing:1px}header span{color:#aaa;font-size:18px}header time{margin-left:auto;font-size:46px;font-weight:700;font-variant-numeric:tabular-nums}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(520px,1fr));gap:18px;padding:22px 34px}
section{background:#1a1a1a;border-radius:16px;padding:16px 20px;border-left:6px solid #c8102e}h2{margin:0;font-size:30px;display:flex;gap:12px;align-items:center}
h2 em{font-style:normal;font-size:20px;border:2px solid #f2f2f2;border-radius:8px;padding:0 8px}p{margin:4px 0 10px;color:#aaa;font-size:17px;min-height:4px}
.ts{display:flex;flex-wrap:wrap;gap:10px}.ts span{display:flex;flex-direction:column;align-items:center;background:#262626;border-radius:10px;padding:6px 14px;min-width:104px}
.ts b{font-size:30px;font-variant-numeric:tabular-nums}.ts small{font-size:14px;color:#bbb}.ts .nx{background:#c8102e}.ts .nx small{color:#fff}.ts .full{opacity:.45}.empty{border-left-color:#444}
</style></head><body><div id="b">${boardBody(n)}</div><script>setInterval(()=>{const d=new Date(),e=document.getElementById("ck");if(e)e.textContent=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")},1000)</script></body></html>`;
}
let BOARD_T = null;
async function openBoard() {
  const r = await window.db.boardOpen(boardDoc()); if (!r || !r.ok) return toast("Pano açılamadı");
  toast(r.ext ? "Seans panosu ikinci ekranda açıldı" : "Seans panosu açıldı: pencereyi lobideki ekrana taşıyıp F11 ile tam ekran yapın", 5000);
  logAct("pano", "Seans panosu açıldı");
  clearInterval(BOARD_T); BOARD_T = setInterval(async () => { if (!await window.db.boardUpdate(boardBody())) { clearInterval(BOARD_T); BOARD_T = null; } }, 30000);
}
