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
  const n = bugunAlerts().length + bugunTodos().length, b = $("#bbadge"); if (b) { b.textContent = n || ""; b.style.display = n ? "" : "none"; }
}
/** Bugün ekranındaki uyarılar */
function bugunAlerts() {
  if (!D || !D.settings) return [];
  const A = healthWarnings().map(x => ({ ...x, go: "yedek" })), t = today();
  for (const pc of ST().priceChanges || []) { const n = Math.round((new Date(pc.from + "T12:00") - new Date(t + "T12:00")) / 864e5); if (n >= 0 && n <= 7) A.push({ t: `Planlanan fiyat değişikliği ${n === 0 ? "bugün" : n === 1 ? "yarın" : n + " gün sonra"} (${dd(pc.from)}) uygulanacak.`, go: "fiyat" }); }
  if (ERRN) A.push({ t: `Bugün ${ERRN} beklenmeyen hata kaydı var. Sürerse: Ayarlar → Yedek & Veri → Destek paketi.`, go: "yedek" });
  if ((D.meta.fixes || []).length) A.push({ t: `Açılışta veri kontrolü ${D.meta.fixes.length} düzeltme yaptı (İşlem geçmişi → "veri kontrolü").`, go: "gecmis" });
  if (mod("geri")) { const o = fbOpen().filter(f => f.kind === "sikayet"); if (o.length) A.push({ t: `${o.length} açık şikayet var: ${o.slice(0, 2).map(f => (f.topic ? f.topic + " — " : "") + f.text.slice(0, 40)).join(" · ")}${o.length > 2 ? " …" : ""}`, go: "geri", red: true }); }
  const halls = ST().halls.filter(h => !seansList(h.id, t).length); if (halls.length && ST().halls.length) A.push({ t: `Seansı olmayan salon: ${halls.map(h => h.name).join(", ")}.`, go: "film" });
  const nofilm = ST().halls.reduce((a, h) => a + seansList(h.id, t).filter(x => !x.film).length, 0); if (nofilm) A.push({ t: `${nofilm} seansın filmi seçilmemiş.`, go: "film" });
  return A;
}
/** Bugün → Yapılacaklar: kurulum rehberinde sonraya bırakılanlar, kapanış fişi, vizyon programı, günün görevleri */
function bugunTodos() {
  if (!D || !D.settings) return [];
  const L = [], t = today();
  for (const g of (typeof guideTodos === "function" ? guideTodos() : [])) L.push({ t: `Kurulum: ${g.t}`, gd: g.id });
  const sold = liveSales().some(x => bdayOf(new Date(x.at)) === t), closed = D.log.some(l => l.type === "kapanış fişi" && bdayOf(new Date(l.at)) === t);
  if (sold && !closed && nowOrder() >= 22 * 60) L.push({ t: "Bugünün kapanış fişini alın (Satış Kayıt → Kapanış fişi).", go: "kapanis" });
  const tm = addDays(t, 1), vt = vizActive(t), vn = vizActive(tm), draft = VZD().progs.find(p => !p.active && MV.covers(p, tm));
  if (!vn && draft) L.push({ t: `Yarının vizyon programını (${vzShort(draft)}) satışa aktarın: şu an taslakta.`, go: "film" });
  else if (vt && !vn) L.push({ t: `Vizyon programı bugün bitiyor (${vzShort(vt)}): yeni programı hazırlayıp satışa aktarın; yoksa yarın sabit program kullanılır.`, go: "film" });
  else if (vt && vt.b === addDays(t, 1) && !VZD().progs.some(p => p !== vt && p.a === addDays(vt.b, 1))) L.push({ t: `Vizyon programı yarın bitiyor: sonraki programı hazırlayın (Vizyon → Yeni program).`, go: "film" });
  if (mod("gorev") && typeof TK === "function" && TK() && TK().tasks) { const n = TK().tasks.filter(x => MG.isDue(x, t)).length; if (n) L.push({ t: `Bugün ${n} görev var.`, go: "gorev" }); }
  return L;
}
/** Bugün → Öneriler: zorunlu olmayan ama işe yarayacak küçük işler */
function bugunTips() {
  if (!D || !D.settings) return [];
  const L = [], t = today(), S = ST();
  if (!S.backup2) L.push({ t: "İkinci yedek konumu seçin (ör. başka bir bellek): bellek bozulursa kayıtlar oradan döner.", go: "yedek" });
  if (!D.meta.customLogo && !(S.guide && S.guide.skip.includes("logo"))) L.push({ t: "Kendi logonuzu ekleyin: fişte ve ekranlarda görünür.", go: "genel" });
  const used = new Set(); for (const h of S.halls) for (const x of seansList(h.id, t)) if (x.film) used.add(x.film);
  const films = [...used].map(filmById).filter(Boolean), noDur = films.filter(f => !f.dur), noAge = films.filter(f => !f.age);
  if (noDur.length) L.push({ t: `${noDur.length} filmin süresi girilmemiş (${noDur.slice(0, 2).map(f => f.name).join(", ")}${noDur.length > 2 ? "…" : ""}): seans arası ve çakışma hesaplanamıyor.`, go: "film" });
  if (noAge.length) L.push({ t: `${noAge.length} filmin yaş sınıfı boş: satışta yaş rozeti görünmez.`, go: "film" });
  let short = 0; for (const h of S.halls) { const ss = seansList(h.id, t).filter(x => x.film); const c = MS.conflicts(ss, x => timingOf(x.film, x.t), seansOrder); short += c.filter(x => x.short || x.clash).length; }
  if (short) L.push({ t: `Bugün ${short} seans arasında temizlik süresi yetmiyor ya da çakışma var.`, go: "film" });
  const n = nowOrder(); for (const h of S.halls) for (const x of seansList(h.id, t)) { const o = seansOrder(x.t), tot = hallSeatCount(h), oc = (OCC()[`${t}|${h.id}|${x.t}`] || []).length;
    if (o > n && o <= n + 180 && tot && oc / tot >= 0.85) L.push({ t: `${h.name} ${x.t} seansı %${Math.round(oc / tot * 100)} dolu: aynı filmin sonraki seansını önerin.`, go: "" }); }
  return L.slice(0, 6);
}
/* ---------- v5.7: canlı salon durumu — reklam, film, mola, jenerik ve temizlik sürelerinden ---------- */
const hm = v => fromMin(v);
/** seansın evresi: n = şimdiki dakika (iş günü sırası). Film süresi yoksa null */
function liveState(x, n) {
  const T = timingOf(x.film, x.t); if (!T) return null;
  const f = filmById(x.film), o = seansOrder(x.t), fs = o + T.pre, mAt = T.mola ? fs + Math.max(5, Math.min(T.dur - 5, +f.molaAt || Math.round(T.dur / 2))) : null, mEnd = mAt != null ? mAt + T.mola : null;
  const end = o + T.pre + T.dur + T.mola, free = end - (+T.credits || 0), ready = free + (+T.clean || 0);
  if (n < o || n >= Math.max(end, ready)) return null;
  const left = v => Math.max(1, Math.ceil(v - n)), P = [];
  if (n < fs) P.push({ k: "pre", t: `Reklam · film ${hm(fs)}'de (${left(fs)} dk)` });
  else if (mAt != null && n < mAt) P.push({ k: "on", t: `Oynuyor · Mola ${hm(mAt)} (${left(mAt)} dk)` });
  else if (mAt != null && n < mEnd) P.push({ k: "mola", t: `Molada · ${hm(mEnd)}'de devam (${left(mEnd)} dk)` });
  else if (n < free) P.push({ k: "on", t: `Oynuyor · jenerik ${hm(free)} (${left(free)} dk)` });
  else if (n < end) P.push({ k: "out", t: `Jenerik · çıkış ${hm(end)}` });
  else P.push({ k: "clean", t: `Temizlik · hazır ${hm(ready)} (${left(ready)} dk)` });
  P.push({ k: "end", t: `Bitiş ${hm(end)} · temizlik ${hm(ready)}` });
  return { P, o, end, ready };
}
/** her salonda şu an ne var: oynayan seans ve evresi, yoksa sıradaki seans */
function liveHalls(n) {
  const t = today(), rows = ST().halls.map(h => { const L = seansList(h.id, t), cur = L.map(x => ({ x, s: liveState(x, n) })).filter(z => z.s).pop();
    if (cur) { const f = filmById(cur.x.film); return `<tr><td><b>${esc(h.name)}</b></td><td><b>${cur.x.t}</b> ${esc(f ? f.name : "")}<div class="lvs">${cur.s.P.map(p => `<span class="lv ${p.k}">${esc(p.t)}</span>`).join("")}</div></td></tr>`; }
    const nx = L.filter(x => seansOrder(x.t) > n).sort((a, b) => seansOrder(a.t) - seansOrder(b.t))[0], f = nx && filmById(nx.film);
    return `<tr class="idle"><td><b>${esc(h.name)}</b></td><td>${nx ? `Boş · sıradaki <b>${nx.t}</b> ${esc(f ? f.name : "")}` : "Bugün başka seans yok"}</td></tr>`; });
  return ST().halls.length ? `<div class="card" id="bg_live"><h3>Salonlar şimdi</h3><table class="bglive"><caption class="sr">Salonların canlı durumu</caption><tbody>${rows.join("")}</tbody></table>
    <div class="small" style="margin-top:6px">Reklam, mola, jenerik ve temizlik süreleri: Vizyon → salon süreleri. Film süresi girilmemiş seansta durum gösterilmez.</div></div>` : "";
}
function drawBugun() {
  const t = today(), m = metrics(t, t), c = closeSum(t), n = nowOrder(), A = bugunAlerts(), TD = bugunTodos(), TP = bugunTips();
  const sp = occSplitter(), up = []; for (const h of ST().halls) for (const x of seansList(h.id, t)) { const o = seansOrder(x.t); if (o >= n - 30 && o <= n + 300) { const k = `${t}|${h.id}|${x.t}`, tot = hallSeatCount(h), oc = (OCC()[k] || []).length, f = filmById(x.film);
    up.push({ h, t: x.t, o, f, oc, tot, sp: sp(k), closed: (+ST().sale.closeAfter || 0) > 0 && n - o > +ST().sale.closeAfter, now: o <= n }); } }
  up.sort((a, b) => a.o - b.o || vzHallIdx(a.h.id) - vzHallIdx(b.h.id));
  const adv = liveSales().filter(s => s.bday > t);
  const kpi = (l, v, s = "") => `<div class="kpi"><span>${l}</span><b>${v}</b>${s ? `<small>${s}</small>` : ""}</div>`;
  const li = (a, i, kind) => `<li class="${a.red ? "red" : ""}">${ic(kind === "todo" ? "circle" : kind === "tip" ? "star" : a.red ? "warn" : "info")}<span>${esc(a.t)}</span>${a.gd ? `<a class="lnk" data-gd="${a.gd}">Aç</a><a class="lnk" data-gx="${a.gd}" title="Yapıldı olarak işaretle">Yapıldı</a>` : a.go ? `<a class="lnk" data-ag="${a.go}">Aç</a>` : ""}</li>`;
  $("#bgbody").innerHTML = `<div class="inl" style="margin-bottom:12px"><h2 style="margin:0">${esc(longDate(t))}</h2><span style="flex:1"></span>
      <button class="btn dark" id="bg_cf">${ic("cash")}Kapanış fişi</button>${mod("board") ? `<button class="btn" id="bg_bd">${ic("monitor")}Seans panosu</button>` : ""}<button class="btn" id="bg_s">${ic("ticket")}Satışa git</button></div>
    <div class="kpis">${kpi("Ciro", money(m.ciro), `${m.fis} fiş`)}${kpi("Bilet", m.bilet, Object.keys(m.counts).filter(k => m.counts[k]).map(k => `${esc(typeName(k))} ${m.counts[k]}`).concat(m.dav ? [`Davetiye ${m.dav}`] : []).join(" · "))}
      ${kpi("Kasa (net)", money(c.net), (payVisible(c.pays) ? c.pays.filter(p => p.net).map(p => `${p.name} ${money(p.net)}`).join(" · ") : "") || "ödeme tipi yok")}${kpi("Doluluk", pct(m.doluluk), `${m.seansN} seans${m.harici ? ` · ${m.gise} gişe + ${m.harici} harici` : ""}`)}
      ${kpi("İleri tarihli", adv.length, adv.length ? `${money(adv.reduce((a, s) => a + s.total, 0))} · sonraki günler` : "")}</div>
    <div class="rgrid bgrid" style="margin-top:14px">
      <div class="bgcol">
        ${typeof bugunShare === "function" ? bugunShare() : ""}
        <div class="card"><h3>Yapılacaklar ${TD.length ? `<span class="nbadge on">${TD.length}</span>` : ""}</h3>${TD.length ? `<ul class="alerts todo">${TD.map((a, i) => li(a, i, "todo")).join("")}</ul>` : `<div class="small">Bekleyen iş yok.</div>`}</div>
        <div class="card"><h3>Uyarılar ${A.length ? `<span class="nbadge on">${A.length}</span>` : ""}</h3>${A.length ? `<ul class="alerts">${A.map((a, i) => li(a, i, "warn")).join("")}</ul>` : `<div class="banner okb">${ic("check")} Her şey yolunda: kayıtlar yazılıyor, yedek güncel.</div>`}
          <div class="small" style="margin-top:8px">Son yedek: <b>${HEALTH.lastOk ? dt(HEALTH.lastOk) : "—"}</b>${HEALTH.free != null ? ` · boş yer ${Math.round(HEALTH.free / 1048576).toLocaleString("tr-TR")} MB` : ""}</div></div>
        ${TP.length ? `<div class="card"><h3>Öneriler</h3><ul class="alerts tips">${TP.map((a, i) => li(a, i, "tip")).join("")}</ul></div>` : ""}
      </div>
      <div class="bgcol">${liveHalls(n)}<div class="card"><h3>Yaklaşan seanslar</h3><div class="tscroll"><table class="bgup"><caption class="sr">Önümüzdeki 5 saatin seansları</caption><thead><tr><th>Saat</th><th>Salon</th><th>Film</th><th>Satılan</th><th></th></tr></thead><tbody>${up.map(x => `<tr class="${x.closed ? "past" : ""}"><td><b>${x.t}</b>${x.now && !x.closed ? ` <span class="pill ok">başladı</span>` : ""}</td><td>${esc(x.h.name)}</td><td>${x.f ? esc(x.f.name) + (x.f.age ? ` <span class="agebd">${esc(ageInfo(x.f.age).txt)}</span>` : "") : `<span class="small">film yok</span>`}</td><td style="white-space:nowrap"><b>${x.oc}</b>/${x.tot}${x.sp.harici ? `<small class="spl">${x.sp.gise} gişe + ${x.sp.harici} harici</small>` : ""}</td><td style="width:24%">${bar(x.oc, x.tot)}</td></tr>`).join("") || `<tr><td colspan="5" class="small">Önümüzdeki 5 saatte seans yok</td></tr>`}</tbody></table></div></div></div>
    </div>`;
  $("#bg_cf").onclick = closeDialog; $("#bg_s").onclick = () => go("satis"); if ($("#bg_bd")) $("#bg_bd").onclick = openBoard;
  bind("[data-ag]", "onclick", e => { const g = e.dataset.ag; if (g === "kapanis") return closeDialog(); if (g === "geri" || g === "gorev") return go(g); if (g === "film") { VZT = "program"; return go("vizyon"); } go("ayar"); ATAB = g; drawSet(); });
  bind("[data-gd]", "onclick", e => guideOpen(GUIDE.findIndex(x => x.id === e.dataset.gd)));
  bind("[data-gx]", "onclick", e => { guideTodoDone(e.dataset.gx); drawBugun(); drawHealth(); });
  if (typeof bugunShareBind === "function") bugunShareBind();
}

/* ---------- seans panosu: lobideki ikinci ekranda bugünün filmleri ve seansları ----------
   v5.7: logo Ekran'daki "logoyu beyaza çevir" ayarına uyar (renkli logo bozulmaz), film satırında küçük afiş, renkler Ekran temasından */
const BOARD_IMG = { lkey: "", logo: "", pos: {} };
const imgLoad = src => new Promise(r => { if (!src) return r(null); const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
/** logo: beyaz seçiliyse koyu kısımlar beyaz, açık zemin saydam (Ekran motorundaki yöntem); değilse olduğu gibi */
function boardLogo(img, white) {
  const w = img.naturalWidth, h = img.naturalHeight, k = Math.min(1, 240 / h), c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w * k)); c.height = Math.max(1, Math.round(h * k));
  const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height);
  if (white) try { const d = x.getImageData(0, 0, c.width, c.height), q = d.data; for (let i = 0; i < q.length; i += 4) { const l = .299 * q[i] + .587 * q[i + 1] + .114 * q[i + 2]; q[i + 3] = Math.round((255 - l) * q[i + 3] / 255); q[i] = q[i + 1] = q[i + 2] = 255; } x.putImageData(d, 0, 0); } catch (e) {}
  return c.toDataURL("image/png");
}
/** afiş küçüğü (2:3, kırpılarak doldurulur) */
function boardThumb(img) { const c = document.createElement("canvas"); c.width = 120; c.height = 180; const x = c.getContext("2d"), k = Math.max(120 / img.naturalWidth, 180 / img.naturalHeight), w = img.naturalWidth * k, h = img.naturalHeight * k;
  x.drawImage(img, (120 - w) / 2, (180 - h) / 2, w, h); return c.toDataURL("image/jpeg", .82); }
/** pano görsellerini hazırla: logo ve bugünkü filmlerin afişleri (Ekran stüdyosunda seçilen afişler) */
async function boardPrep() {
  const B = typeof eBrand === "function" ? eBrand() : { logo: LOGO, white: true }, lk = (B.logo || "") + "|" + B.white;
  if (BOARD_IMG.lkey !== lk) { const im = await imgLoad(B.logo); BOARD_IMG.logo = im ? boardLogo(im, B.white) : ""; BOARD_IMG.lkey = lk; }
  const M = typeof E_MEDIA === "function" ? E_MEDIA() : {};
  for (const h of ST().halls) for (const x of seansList(h.id, today())) { const f = filmById(x.film); if (!f) continue;
    const m = M[fkey(f.name)] || {}, src = m.poster ? medyaURL(m.poster) : "", cur = BOARD_IMG.pos[f.id];
    if (cur && cur.src === src) continue; const im = await imgLoad(src); BOARD_IMG.pos[f.id] = { src, url: im ? boardThumb(im) : "" }; }
}
/** pano renkleri: Ekran stüdyosunun tonu; ton seçilmemişse koyu zemin ve marka rengi */
function boardTheme() {
  const E = typeof EST === "function" ? EST() : {}, T = MANTIK.sosyal.THEMES[E.theme], acc = /^#[0-9a-f]{6}$/i.test(E.accent || "") ? E.accent : "#c8102e";
  if (!T) return { bg: "#0d0d0d", bg2: "#151515", fg: "#f2f2f2", mute: "#aaaaaa", card: "#1a1a1a", chip: "#262626", acc, accInk: "#ffffff", light: false };
  const c = T.bg.c, light = !!T.light, a = T.acc || acc;
  return { bg: c[c.length - 1], bg2: c[0], fg: T.fg, mute: T.mute, card: light ? "#ffffff" : "rgba(255,255,255,.06)", chip: light ? "#eef0f3" : "rgba(255,255,255,.09)", acc: a, accInk: contrastInk(a), light };
}
function boardBody(n = nowOrder()) {
  const t = today(), B = ST().brand, cut = +ST().sale.closeAfter || 0, G = {}, logo = BOARD_IMG.logo;
  for (const h of ST().halls) for (const x of seansList(h.id, today())) { const o = seansOrder(x.t); if (o < n - cut) continue; const f = filmById(x.film), key = f ? f.id : "_" + h.id;
    const tot = hallSeatCount(h), oc = (OCC()[`${t}|${h.id}|${x.t}`] || []).length;
    (G[key] = G[key] || { f, list: [] }).list.push({ h, t: x.t, o, lang: x.lang || "", full: tot && oc >= tot, few: tot && oc / tot >= 0.9 }); }
  const films = Object.values(G).sort((a, b) => Math.min(...a.list.map(x => x.o)) - Math.min(...b.list.map(x => x.o)));
  return `<header>${logo ? `<img src="${logo}">` : ""}<div><b>${esc(B.cinema || B.appName)}</b><span>${esc(longDate(t))}</span></div><time id="ck"></time></header>
   <main>${films.map(g => { g.list.sort((a, b) => a.o - b.o); const f = g.f, po = f && BOARD_IMG.pos[f.id] && BOARD_IMG.pos[f.id].url;
     return `<section class="${po ? "wp" : ""}">${po ? `<img class="po" src="${po}" alt="">` : ""}<div class="sb"><h2>${f ? esc(f.name) : "Film"}${marksHTML(f, 38, true)}</h2><p>${[f && f.dur ? f.dur + " dk" : "", [...new Set(g.list.map(x => x.lang).filter(Boolean))].join(" · ")].filter(Boolean).join(" · ")}</p>
       <div class="ts">${g.list.map((x, i) => `<span class="${i === 0 && x.o <= n + 60 ? "nx" : ""} ${x.full ? "full" : ""}"><b>${x.t}</b><small>${esc(x.h.name)}${x.full ? " · DOLU" : x.few ? " · son koltuklar" : ""}</small></span>`).join("")}</div></div></section>`; }).join("")
     || `<section class="empty"><div class="sb"><h2>Bugün başka seans yok</h2></div></section>`}</main>`;
}
function boardDoc(n) {
  const c = boardTheme();
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8"><title>Seans panosu</title><style>
:root{--bg:${c.bg};--bg2:${c.bg2};--fg:${c.fg};--mute:${c.mute};--card:${c.card};--chip:${c.chip};--acc:${c.acc};--ai:${c.accInk}}
*{box-sizing:border-box}body{margin:0;background:linear-gradient(160deg,var(--bg2),var(--bg) 70%) fixed;color:var(--fg);font-family:"Segoe UI",Arial,sans-serif;overflow:hidden;min-height:100vh}
header{display:flex;align-items:center;gap:22px;padding:18px 34px;border-bottom:4px solid var(--acc);background:rgba(0,0,0,${c.light ? ".03" : ".25"})}header img{height:54px;max-width:260px;object-fit:contain}header div{display:flex;flex-direction:column}
header b{font-size:30px;letter-spacing:1px}header span{color:var(--mute);font-size:18px}header time{margin-left:auto;font-size:46px;font-weight:700;font-variant-numeric:tabular-nums}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(560px,1fr));gap:18px;padding:22px 34px}
section{background:var(--card);border-radius:16px;padding:16px 20px;border-left:6px solid var(--acc);display:flex;gap:18px;align-items:flex-start${c.light ? ";box-shadow:0 2px 10px rgba(0,0,0,.08)" : ""}}
section .po{width:84px;height:126px;object-fit:cover;border-radius:8px;flex:none;box-shadow:0 4px 14px rgba(0,0,0,.35)}.sb{flex:1;min-width:0}
h2{margin:0;font-size:30px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
p{margin:4px 0 10px;color:var(--mute);font-size:17px;min-height:4px}
.mkrow{display:inline-flex;gap:6px;align-items:center}.ts{display:flex;flex-wrap:wrap;gap:10px}.ts span{display:flex;flex-direction:column;align-items:center;background:var(--chip);border-radius:10px;padding:6px 14px;min-width:104px}
.ts b{font-size:30px;font-variant-numeric:tabular-nums}.ts small{font-size:14px;color:var(--mute)}.ts .nx{background:var(--acc);color:var(--ai)}.ts .nx small{color:var(--ai);opacity:.85}.ts .full{opacity:.45}.empty{border-left-color:var(--mute)}
</style></head><body><div id="b">${boardBody(n)}</div><script>setInterval(()=>{const d=new Date(),e=document.getElementById("ck");if(e)e.textContent=String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0")},1000)</script></body></html>`;
}
let BOARD_T = null;
async function openBoard() {
  try { await boardPrep(); } catch (e) {}
  const r = await window.db.boardOpen(boardDoc()); if (!r || !r.ok) return toast("Pano açılamadı");
  toast(r.ext ? "Seans panosu ikinci ekranda açıldı" : "Seans panosu açıldı: pencereyi lobideki ekrana taşıyıp F11 ile tam ekran yapın", 5000);
  logAct("pano", "Seans panosu açıldı");
  clearInterval(BOARD_T); BOARD_T = setInterval(async () => { try { await boardPrep(); } catch (e) {} if (!await window.db.boardUpdate(boardBody())) { clearInterval(BOARD_T); BOARD_T = null; } }, 30000);
}
