/* ===== RAPOR: Pano (özet, doluluk, en çok satanlar, karşılaştırma) + hazır raporlar (Günlük kapanış, Aylık özet, Davetiye kullanımı) ===== */
let RTAB = "pano", PP = "week", PF = { hall: "", film: "" }, HM = "doluluk";   // pano filtresi: salon / film · ısı haritası ölçüsü
const pfLabel = () => [PF.hall ? (hallById(PF.hall) || {}).name : "", PF.film].filter(Boolean).join(" · ");
function drawRapor() {
  $$("#rnav button").forEach(b => b.classList.toggle("on", b.dataset.r === RTAB));
  $$("#rapor .rpane").forEach(p => p.style.display = p.id === "rp_" + RTAB ? "" : "none");
  if (RTAB === "pano") drawPano(); else if (RTAB === "aylik") drawReport(); else drawHazir();
}
$$("#rnav button").forEach(b => b.onclick = () => { RTAB = b.dataset.r; drawRapor(); });

/* ---------- dönemler: aynı uzunlukta önceki dönemle karşılaştırılır ---------- */
function panoPeriod(p, ref = today()) {
  if (p === "day") return { a: ref, b: ref, lab: "Bugün", pa: addDays(ref, -1), pb: addDays(ref, -1), plab: "Dün" };
  if (p === "d30") return { a: addDays(ref, -29), b: ref, lab: "Son 30 gün", pa: addDays(ref, -59), pb: addDays(ref, -30), plab: "Önceki 30 gün" };
  if (p === "week") { const n = (dow(ref) + 6) % 7, mon = addDays(ref, -n); return { a: mon, b: ref, lab: "Bu hafta", pa: addDays(mon, -7), pb: addDays(mon, n - 7), plab: "Geçen hafta" }; }
  const first = ref.slice(0, 8) + "01", n = +ref.slice(8, 10), pf = addMonths(first, -1);
  return { a: first, b: ref, lab: "Bu ay", pa: pf, pb: pf.slice(0, 8) + pad(Math.min(n, monthDays(pf))), plab: "Geçen ay" };
}
const monthRange = ym => [ym + "-01", ym + "-" + pad(monthDays(ym + "-01"))];

/** v5.7: kısa tutar (çubuk üstü): ₺14,2B · ₺1,3M */
const shortMoney = v => { const f = (x, u) => "₺" + (Math.round(x * 10) / 10).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + u; return v >= 1e6 ? f(v / 1e6, "M") : v >= 1e3 ? f(v / 1e3, "B") : "₺" + Math.round(v); };
/** günün türü: halk günü tarifesi (ad ya da kısa adında "halk") / hafta sonu / hafta içi */
const dayKind = d => { const t = tariffById(autoTariff(d)) || {}; return /halk/i.test((t.name || "") + " " + (t.short || "")) || t.id === "HG" ? "hg" : dow(d) === 0 || dow(d) === 6 ? "hs" : ""; };
/** v5.7: günlere göre ciro — yuvarlak köşeli çubuklar, en yüksek gün vurgu renginde, hafta sonu ve halk günü ayrı tonda, üstte kısa tutar */
function dayBars(days, m, mx) {
  const best = Math.max(0, ...days.map(d => (m.byDay[d] || {}).ciro || 0)), lab = days.length <= 16, kinds = new Set(days.map(dayKind));
  return `<div class="dbars v57">${days.map(d => { const x = m.byDay[d] || { ciro: 0, bilet: 0 }, k = dayKind(d), top = x.ciro && x.ciro === best;
    return `<div class="${x.ciro ? "" : "z"} ${k} ${top ? "top" : ""}" title="${dd(d)} · ${x.ciro ? money(x.ciro) + " · " + x.bilet + " bilet" : "satış yok"}">${x.ciro && (lab || top) ? `<em>${shortMoney(x.ciro)}</em>` : ""}<i style="height:${Math.max(2, x.ciro / mx * 100)}%"></i><span>${PP === "week" ? DSH[dow(d)] : +d.slice(8)}</span></div>`; }).join("")}</div>
   <div class="dleg"><span><i class="top"></i>En yüksek gün</span>${kinds.has("hs") ? `<span><i class="hs"></i>Hafta sonu</span>` : ""}${kinds.has("hg") ? `<span><i class="hg"></i>Halk günü</span>` : ""}<span><i></i>Hafta içi</span></div>`;
}
/** dönem ölçümleri. Doluluk: dolu işaretleri (gişe + dışarıdan satılıp işaretlenen) varsa onlar, yoksa gişe fişlerindeki koltuklar. */
function metrics(a, b, F = {}) {
  const fit = s => (!F.hall || s.hallId === F.hall) && (!F.film || (s.film || "") === F.film);
  const rows = liveSales().filter(s => s.bday >= a && s.bday <= b && fit(s)), all = SALES().filter(s => s.bday >= a && s.bday <= b && fit(s));
  const m = { a, b, rows, ciro: 0, bilet: 0, fis: rows.length, counts: {}, amounts: {}, dav: 0, extra: 0, extraN: {}, byDay: {}, films: {}, halls: {}, times: {}, seans: {}, tariffs: {},
    refunds: all.filter(s => s.refundedAt && !s.exchangedTo), refundSum: all.filter(s => s.refundedAt && !s.exchangedTo).reduce((x, s) => x + s.total, 0), exchanges: all.filter(s => s.exchangedTo),
    seatT: {} };
  const seatTypeOf = (h, meta, id) => meta.pair[id] ? "pair" : meta.tag[id] || "std";
  for (const s of rows) {
    const n = nTickets(s); m.ciro += s.total; m.bilet += n; m.dav += s.dav || 0; m.extra += s.extra || 0; for (const l of s.extras || []) { const E = m.extraN[l.name] = m.extraN[l.name] || { n: 0, sum: 0 }; E.n += l.n; E.sum += l.n * l.unit; }
    for (const [k, v] of Object.entries(s.counts || {})) { m.counts[k] = (m.counts[k] || 0) + v; m.amounts[k] = (m.amounts[k] || 0) + v * ((s.unit || {})[k] || 0); }
    const D1 = m.byDay[s.bday] = m.byDay[s.bday] || { ciro: 0, bilet: 0, fis: 0 }; D1.ciro += s.total; D1.bilet += n; D1.fis++;
    const f = s.film || "(film seçilmedi)", F = m.films[f] = m.films[f] || { bilet: 0, ciro: 0, keys: new Set() }; F.bilet += n; F.ciro += s.total; F.keys.add(`${s.bday}|${s.hallId}|${s.time}`);
    const T = m.times[s.time] = m.times[s.time] || { bilet: 0, ciro: 0 }; T.bilet += n; T.ciro += s.total;
    const R = m.tariffs[s.tariff || "—"] = m.tariffs[s.tariff || "—"] || { bilet: 0, ciro: 0, fis: 0 }; R.bilet += n; R.ciro += s.total; R.fis++;
    { const h = hallById(s.hallId), meta = h ? seatMeta(h) : { tag: {}, pair: {} }; for (const id of s.seats) { const ty = seatTypeOf(h, meta, id), E = m.seatT[ty] = m.seatT[ty] || { n: 0, extra: 0 }; E.n++; }
      for (const l of s.extras || []) { const ty = l.name === seatTypes().pair.name ? "pair" : Object.keys(seatTypes()).find(k => seatTypes()[k].name === l.name) || "std"; (m.seatT[ty] = m.seatT[ty] || { n: 0, extra: 0 }).extra += l.n * l.unit; } }
    const k = `${s.bday}|${s.hallId}|${s.time}`, X = m.seans[k] = m.seans[k] || { sold: 0, bilet: 0, ciro: 0, film: s.film, hall: s.hallName, time: s.time, bday: s.bday };
    X.sold += s.seats.length; X.bilet += n; X.ciro += s.total;
  }
  const hist = D.sales.occHist || {}, occ = OCC();
  for (const src of [hist, occ]) for (const k of Object.keys(src)) { const bd = k.slice(0, 10); if (bd < a || bd > b || m.seans[k]) continue;
    const [, hid, time] = k.split("|"); const h = hallById(hid); if ((src[k] || 0) === 0 || (Array.isArray(src[k]) && !src[k].length)) continue;
    const sc = seansOf(hid, time, bd), f = sc && filmById(sc.film); if ((F.hall && hid !== F.hall) || (F.film && (f ? filmLabel(f) : "") !== F.film)) continue; m.seans[k] = { sold: 0, bilet: 0, ciro: 0, film: f ? filmLabel(f) : "", hall: h ? h.name : hid, time, bday: bd }; }
  let taken = 0, cap = 0;
  for (const [k, x] of Object.entries(m.seans)) {
    const hid = k.split("|")[1], h = hallById(hid), c = h ? hallSeatCount(h) : 0; if (!c) continue;
    x.taken = Math.min(c, Math.max(x.sold, occ[k] ? occ[k].length : hist[k] || 0)); x.cap = c; taken += x.taken; cap += c;
    x.gise = Math.min(x.sold, x.taken); x.harici = x.taken - x.gise; m.gise = (m.gise || 0) + x.gise; m.harici = (m.harici || 0) + x.harici;   // v5.7: gişe / harici
    const H = m.halls[hid] = m.halls[hid] || { name: h.name, seans: 0, taken: 0, cap: 0, ciro: 0, bilet: 0 }; H.seans++; H.taken += x.taken; H.cap += c; H.ciro += x.ciro; H.bilet += x.bilet;
  }
  m.taken = taken; m.cap = cap; m.doluluk = cap ? taken / cap : null; m.seansN = Object.values(m.seans).filter(x => x.cap).length;
  for (const F of Object.values(m.films)) { let t = 0, c = 0; F.keys.forEach(k => { const x = m.seans[k]; if (x && x.cap) { t += x.taken; c += x.cap; } }); F.doluluk = c ? t / c : null; F.seans = F.keys.size; }
  const inR = iso => { if (!iso) return false; const d = ymd(new Date(iso)); return d >= a && d <= b; };
  const tk = D.invites.tickets;
  m.inv = { made: tk.filter(t => inR(t.createdAt)), uses: tk.flatMap(t => (t.uses || []).filter(u => inR(u.at)).map(u => ({ ...u, t }))), canc: tk.filter(t => inR(t.cancelledAt)),
    exp: tk.filter(t => invStatus(t) === "suresi_doldu" && t.expires >= a && t.expires <= b) };
  m.inv.madeP = m.inv.made.reduce((x, t) => x + t.persons, 0); m.inv.usedP = m.inv.uses.reduce((x, u) => x + u.n, 0);
  m.inv.rate = m.inv.madeP ? m.inv.made.reduce((x, t) => x + (t.persons - t.remaining), 0) / m.inv.madeP : null;   // dönemde verilenlerin kullanılan payı
  return m;
}
const pct = v => v == null ? "—" : "%" + Math.round(v * 100);
function delta(cur, prev, isPct) {
  if (cur == null || prev == null) return `<span class="dl">—</span>`;
  if (isPct) { const d = Math.round((cur - prev) * 100); return `<span class="dl ${d > 0 ? "up" : d < 0 ? "dn" : ""}">${d > 0 ? ic("up") : d < 0 ? ic("dn") : "="} ${Math.abs(d)} puan</span>`; }
  if (!prev) return `<span class="dl ${cur ? "up" : ""}">${cur ? "yeni" : "="}</span>`;
  const d = Math.round((cur - prev) / prev * 100); return `<span class="dl ${d > 0 ? "up" : d < 0 ? "dn" : ""}">${d > 0 ? ic("up") : d < 0 ? ic("dn") : "="} %${Math.abs(d)}</span>`;
}
const typeName = id => (ST().ticketTypes.find(t => t.id === id) || { name: id }).name;
const bar = (v, mx) => `<div class="barc"><i style="width:${mx ? Math.max(1, v / mx * 100) : 0}%"></i></div>`;

/* ---------- PANO ---------- */
function drawPano() {
  const P = panoPeriod(PP), m = metrics(P.a, P.b, PF), q = metrics(P.pa, P.pb, PF);
  const filmOpts = [...new Set([...SALES().filter(s => s.bday >= addDays(P.a, -62)).map(s => s.film || ""), ...ST().films.map(f => filmLabel(f))])].filter(Boolean).sort((x, y) => x.localeCompare(y, "tr"));
  const kpi = (lab, val, d, sub = "") => `<div class="kpi"><span>${lab}</span><b>${val}</b>${d}${sub ? `<small>${sub}</small>` : ""}</div>`;
  const days = []; for (let d = P.a; d <= P.b; d = addDays(d, 1)) days.push(d);
  const mxD = Math.max(1, ...days.map(d => (m.byDay[d] || {}).ciro || 0));
  const films = Object.entries(m.films).sort((x, y) => y[1].bilet - x[1].bilet).slice(0, 8), mxF = Math.max(1, ...films.map(f => f[1].bilet));
  const times = Object.entries(m.times).sort((x, y) => y[1].bilet - x[1].bilet).slice(0, 8), mxT = Math.max(1, ...times.map(t => t[1].bilet));
  const halls = Object.values(m.halls).sort((x, y) => (y.taken / y.cap) - (x.taken / x.cap));
  const typeIds = [...ST().ticketTypes.map(t => t.id), ...Object.keys(m.counts).filter(k => !ST().ticketTypes.some(t => t.id === k))];
  const W = panoPeriod("week"), M = panoPeriod("month"), w1 = PP === "week" ? m : metrics(W.a, W.b, PF), w0 = PP === "week" ? q : metrics(W.pa, W.pb, PF), m1 = PP === "month" ? m : metrics(M.a, M.b, PF), m0 = PP === "month" ? q : metrics(M.pa, M.pb, PF);
  const cmpRow = (lab, f, fmt, isPct) => `<tr><td><b>${lab}</b></td><td>${fmt(f(w1))}</td><td>${fmt(f(w0))}</td><td>${delta(f(w1), f(w0), isPct)}</td><td>${fmt(f(m1))}</td><td>${fmt(f(m0))}</td><td>${delta(f(m1), f(m0), isPct)}</td></tr>`;
  $("#rp_pano").innerHTML = `<div class="inl" style="margin-bottom:12px"><div class="seg" id="pp" style="grid-template-columns:repeat(4,110px)">${[["day", "Bugün"], ["week", "Bu hafta"], ["month", "Bu ay"], ["d30", "Son 30 gün"]].map(([k, l]) => `<button data-p="${k}" class="${PP === k ? "on" : ""}">${l}</button>`).join("")}</div>
     <span class="small">${dd(P.a)}${P.a !== P.b ? " – " + dd(P.b) : ""} · karşılaştırma: ${P.plab} (${dd(P.pa)}${P.pa !== P.pb ? " – " + dd(P.pb) : ""}, aynı gün sayısı)</span><span style="flex:1"></span>
     <button class="btn" id="pp_x">${ic("download")}Excel</button><button class="btn" id="pp_c">CSV</button></div>
   <div class="inl pf" style="margin:-4px 0 12px"><span class="small">Filtre:</span><select id="pf_h" aria-label="Salon filtresi"><option value="">Tüm salonlar</option>${ST().halls.map(h => `<option value="${h.id}" ${PF.hall === h.id ? "selected" : ""}>${esc(h.name)}</option>`).join("")}</select>
     <select id="pf_f" aria-label="Film filtresi" style="max-width:340px"><option value="">Tüm filmler</option>${filmOpts.map(f => `<option ${PF.film === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select>
     ${PF.hall || PF.film ? `<button class="btn sm" id="pf_x">Filtreyi kaldır</button><span class="small">Davetiye kartı filtreden etkilenmez.</span>` : ""}</div>
   <div class="kpis">${kpi("Ciro", money(m.ciro), delta(m.ciro, q.ciro))}${kpi("Bilet", m.bilet, delta(m.bilet, q.bilet), typeIds.filter(k => m.counts[k]).map(k => `${esc(typeName(k))} ${m.counts[k]}`).concat(m.dav ? [`Davetiye ${m.dav}`] : []).join(" · "))}
     ${kpi("Fiş", m.fis, delta(m.fis, q.fis), m.refunds.length ? `${m.refunds.length} iade (${money(m.refundSum)})` : "")}${kpi("Ortalama doluluk", pct(m.doluluk), delta(m.doluluk, q.doluluk, true), `${m.seansN} seans · ${m.taken}/${m.cap} koltuk`)}
     ${kpi("Davetiye", `${m.inv.usedP} kişi girdi`, delta(m.inv.usedP, q.inv.usedP), `${m.inv.made.length} davetiye verildi (${m.inv.madeP} kişi)${m.inv.rate != null ? ` · kullanım ${pct(m.inv.rate)}` : ""}`)}</div>
   <div class="rgrid" style="margin-top:14px">
    <div class="card"><h3>${PP === "day" ? "Seans saatlerine göre" : "Günlere göre ciro"}</h3>${PP === "day"
      ? `<table>${times.sort((x, y) => seansOrder(x[0]) - seansOrder(y[0])).map(([t, x]) => `<tr><td style="width:70px"><b>${t}</b></td><td style="width:90px">${x.bilet} bilet</td><td>${money(x.ciro)}</td><td style="width:40%">${bar(x.bilet, mxT)}</td></tr>`).join("") || `<tr><td class="small">Satış yok</td></tr>`}</table>`
      : dayBars(days, m, mxD)}</div>
    <div class="card"><h3>Bilet türleri</h3><table>${typeIds.filter(k => m.counts[k]).map(k => `<tr><td><b>${esc(typeName(k))}</b></td><td>${m.counts[k]} bilet</td><td>${money(m.amounts[k] || 0)}</td><td style="width:35%">${bar(m.counts[k], m.bilet)}</td></tr>`).join("")}${m.dav ? `<tr><td><b>Davetiye</b></td><td>${m.dav} bilet</td><td>${money(0)}</td><td>${bar(m.dav, m.bilet)}</td></tr>` : ""}${Object.entries(m.extraN).map(([k, e]) => `<tr><td><b>${esc(k)} farkı</b></td><td>${e.n} koltuk</td><td>${money(e.sum)}</td><td></td></tr>`).join("")}${!m.bilet ? `<tr><td class="small">Satış yok</td></tr>` : ""}</table></div>
    <div class="card"><h3>En çok satan filmler</h3><table><thead><tr><th>Film</th><th>Bilet</th><th>Seans</th><th>Doluluk</th><th>Ciro</th><th></th></tr></thead><tbody>${films.map(([f, x]) => `<tr><td><b>${esc(f)}</b></td><td>${x.bilet}</td><td>${x.seans}</td><td>${pct(x.doluluk)}</td><td>${money(x.ciro)}</td><td style="width:22%">${bar(x.bilet, mxF)}</td></tr>`).join("") || `<tr><td colspan="6" class="small">Satış yok</td></tr>`}</tbody></table></div>
    <div class="card"><h3>En çok satan seans saatleri</h3><table><thead><tr><th>Saat</th><th>Bilet</th><th>Ciro</th><th>Ort. bilet</th><th></th></tr></thead><tbody>${times.sort((x, y) => y[1].bilet - x[1].bilet).map(([t, x]) => `<tr><td><b>${t}</b></td><td>${x.bilet}</td><td>${money(x.ciro)}</td><td>${x.bilet ? money(x.ciro / x.bilet) : "—"}</td><td style="width:32%">${bar(x.bilet, mxT)}</td></tr>`).join("") || `<tr><td colspan="5" class="small">Satış yok</td></tr>`}</tbody></table></div>
   </div>
   <div class="card" style="margin-top:14px"><h3>Salon performansı</h3><table><thead><tr><th>Salon</th><th>Seans</th><th>Bilet</th><th>Dolu / kapasite</th><th>Ortalama doluluk</th><th>Ciro</th><th style="width:28%"></th></tr></thead><tbody>${halls.map(h => `<tr><td><b>${esc(h.name)}</b></td><td>${h.seans}</td><td>${h.bilet}</td><td>${h.taken} / ${h.cap}</td><td><b>${pct(h.taken / h.cap)}</b></td><td>${money(h.ciro)}</td><td>${bar(h.taken, h.cap)}</td></tr>`).join("") || `<tr><td colspan="7" class="small">Bu dönemde seans kaydı yok</td></tr>`}</tbody></table>
    <div class="hint">Doluluk, satış ekranındaki dolu işaretlerinden (gişeden kesilen ve "Dolu işaretle" ile işaretlenen koltuklar) hesaplanır; işaret yoksa gişe fişlerindeki koltuklar sayılır. Yalnızca satış ya da işaret olan seanslar hesaba girer.</div></div>
   <div class="rgrid" style="margin-top:14px">
    <div class="card"><h3>Isı haritası <span class="small">(gün × seans saati${PP === "day" ? "; geniş dönem için Bu hafta / Bu ay seçin" : ""})</span></h3>
      <div class="seg" id="hm_k" style="grid-template-columns:repeat(2,110px);margin-bottom:8px">${[["doluluk", "Doluluk"], ["bilet", "Bilet"]].map(([k, l]) => `<button data-hm="${k}" class="${HM === k ? "on" : ""}">${l}</button>`).join("")}</div>${heatHTML(m)}</div>
    <div class="card"><h3>Koltuk tiplerine göre</h3><table><caption class="sr">Koltuk tiplerine göre satılan koltuk ve ek ücret</caption><thead><tr><th>Koltuk tipi</th><th>Satılan koltuk</th><th>Ek ücret geliri</th></tr></thead><tbody>${Object.entries(m.seatT).sort((a, b) => b[1].n - a[1].n).map(([k, x]) => `<tr><td><b>${esc(k === "std" ? "Normal" : (seatTypes()[k] || { name: k }).name)}</b></td><td>${x.n}</td><td>${money(x.extra)}</td></tr>`).join("") || `<tr><td colspan="3" class="small">Satış yok</td></tr>`}</tbody></table>
      <div class="hint">Koltuk tipi, salonun bugünkü düzenine göre sayılır. Ek ücret geliri satış anındaki fiyattır.</div></div>
   </div>
   <div class="card" style="margin-top:14px"><h3>Karşılaştırma${pfLabel() ? ` <span class="small">(filtre: ${esc(pfLabel())})</span>` : ""}</h3><table class="cmpt"><thead><tr><th></th><th>Bu hafta</th><th>Geçen hafta</th><th>Değişim</th><th>Bu ay</th><th>Geçen ay</th><th>Değişim</th></tr></thead><tbody>
     ${cmpRow("Ciro", x => x.ciro, money)}${cmpRow("Bilet", x => x.bilet, v => v)}${cmpRow("Fiş", x => x.fis, v => v)}${cmpRow("Ortalama doluluk", x => x.doluluk, pct, true)}${cmpRow("Davetiyeyle giren", x => x.inv.usedP, v => v)}${cmpRow("İade", x => x.refunds.length, v => v)}</tbody></table>
    <div class="hint">Önceki dönem aynı gün sayısıyla alınır: ör. bu hafta Pazartesi–Perşembe ise geçen hafta da Pazartesi–Perşembe.</div></div>`;
  $$("#pp button").forEach(b => b.onclick = () => { PP = b.dataset.p; drawPano(); });
  $$("#hm_k button").forEach(b => b.onclick = () => { HM = b.dataset.hm; drawPano(); });
  $("#pf_h").onchange = e => { PF.hall = e.target.value; drawPano(); }; $("#pf_f").onchange = e => { PF.film = e.target.value; drawPano(); };
  if ($("#pf_x")) $("#pf_x").onclick = () => { PF = { hall: "", film: "" }; drawPano(); };
  $("#pp_x").onclick = async () => { const r = await window.db.exportXlsx(panoSheets(m, { ...P, lab: P.lab + (pfLabel() ? " (" + pfLabel() + ")" : "") }), `Pano_${P.lab.replace(/\s+/g, "_")}_${P.a}${pfLabel() ? "_filtreli" : ""}`); if (r.ok) toast("Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); };
  $("#pp_c").onclick = async () => { const r = await window.db.exportCsv(panoSheets(m, P), `Pano_${P.a}${pfLabel() ? "_filtreli" : ""}`); if (r.ok) toast(`${r.n} CSV dosyası masaüstüne kaydedildi`, 4500); };
}
/** ısı haritası: satır = haftanın günü, sütun = seans saati; renk koyuluğu doluluk ya da bilet */
function heatHTML(m) {
  const S = Object.values(m.seans).filter(x => x.cap); if (!S.length) return `<div class="small">Bu dönemde seans kaydı yok</div>`;
  const H = MS.heatmap(S, dow, seansOrder), rows = [1, 2, 3, 4, 5, 6, 0];
  let mx = 1; for (let w = 0; w < 7; w++) for (const t of H.times) { const c = H.cell(w, t); if (c) mx = Math.max(mx, HM === "bilet" ? c.bilet / c.n : c.taken / c.cap); }
  return `<div class="tw"><table class="heat"><caption class="sr">Gün ve saate göre ${HM === "bilet" ? "ortalama bilet" : "ortalama doluluk"}</caption><thead><tr><th></th>${H.times.map(t => `<th>${t}</th>`).join("")}</tr></thead><tbody>${rows.map((d, w) => `<tr><th>${DSH[d]}</th>${H.times.map(t => { const c = H.cell(w, t); if (!c) return `<td class="e"></td>`;
    const v = HM === "bilet" ? c.bilet / c.n : c.taken / c.cap, a = Math.max(0.08, v / mx); return `<td style="--a:${a.toFixed(2)}" title="${DAYS[d]} ${t} · ${c.n} seans · doluluk %${Math.round(c.taken / c.cap * 100)} · ${c.bilet} bilet">${HM === "bilet" ? Math.round(v) : "%" + Math.round(v * 100)}</td>`; }).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function panoSheets(m, P) {
  const halls = Object.values(m.halls);
  return [{ name: "Özet", title: `${P.lab} ${dd(P.a)} – ${dd(P.b)}`, head: ["Ölçü", "Değer"], widths: [26, 22], rows: [["Ciro", m.ciro], ["Bilet", m.bilet], ["Fiş", m.fis], ["İade", m.refunds.length], ["Değişim", (m.exchanges || []).length], ["Ortalama doluluk", m.doluluk == null ? "" : Math.round(m.doluluk * 100) + "%"],
      ["Davetiyeyle giren (kişi)", m.inv.usedP], ["Verilen davetiye", m.inv.made.length], ...Object.keys(m.counts).map(k => [typeName(k) + " (adet)", m.counts[k]]), ["Davetiye (adet)", m.dav]] },
    { name: "Salonlar", head: ["Salon", "Seans", "Bilet", "Dolu", "Kapasite", "Doluluk %", "Ciro"], widths: [16, 8, 8, 8, 10, 10, 12], rows: halls.map(h => [h.name, h.seans, h.bilet, h.taken, h.cap, Math.round(h.taken / h.cap * 100), h.ciro]) },
    { name: "Filmler", head: ["Film", "Bilet", "Seans", "Doluluk %", "Ciro"], widths: [36, 8, 8, 10, 12], rows: Object.entries(m.films).sort((x, y) => y[1].bilet - x[1].bilet).map(([f, x]) => [f, x.bilet, x.seans, x.doluluk == null ? "" : Math.round(x.doluluk * 100), x.ciro]) },
    { name: "Seanslar", head: ["Gün", "Salon", "Saat", "Film", "Bilet", "Dolu", "Kapasite", "Doluluk %", "Ciro"], widths: [11, 12, 7, 32, 7, 7, 9, 10, 11],
      rows: Object.values(m.seans).filter(x => x.cap).sort((x, y) => x.bday.localeCompare(y.bday) || seansOrder(x.time) - seansOrder(y.time)).map(x => [dd(x.bday), x.hall, x.time, x.film || "", x.bilet, x.taken, x.cap, Math.round(x.taken / x.cap * 100), x.ciro]) }];
}

/* ---------- HAZIR RAPORLAR ---------- */
const REPCSS = `@page{size:A4 portrait;margin:12mm}*{box-sizing:border-box}body{margin:0;font-family:Arial,Carlito,sans-serif;color:#000;font-size:9.5pt}
h1{font-size:17pt;margin:0}h2{font-size:11.5pt;margin:5mm 0 1.5mm;border-bottom:.4mm solid #000;padding-bottom:.6mm}.sub{font-size:9pt;color:#333;margin:1mm 0 3mm}
table{width:100%;border-collapse:collapse;font-size:8.8pt}th,td{border:.25mm solid #999;padding:1mm 1.6mm;text-align:left}th{background:#eee;-webkit-print-color-adjust:exact;print-color-adjust:exact}td.n,th.n{text-align:right}
.k{display:grid;grid-template-columns:repeat(4,1fr);gap:2mm;margin-top:2mm}.k div{border:.3mm solid #000;border-radius:1.5mm;padding:1.6mm 2mm}.k span{display:block;font-size:7.5pt;color:#333}.k b{font-size:13pt}
.two{display:grid;grid-template-columns:1fr 1fr;gap:5mm}.sig{display:grid;grid-template-columns:1fr 1fr;gap:12mm;margin-top:12mm}.sig div{border-top:.3mm solid #000;padding-top:1mm;font-size:8.5pt}
tr{page-break-inside:avoid}.ft{margin-top:6mm;font-size:7.5pt;color:#555}`;
const repDoc = (title, body) => `<!doctype html><html><head><meta charset="utf-8"><title>${esc(title)}</title><style>${REPCSS}</style></head><body><div>${body}<div class="ft">${esc(ST().brand.appName)} · oluşturma: ${dt(new Date().toISOString())}</div></div></body></html>`;
const repHead = (t, sub) => { const B = ST().brand; return `<h1>${esc(t)}</h1><div class="sub">${esc([B.cinema, B.branch].filter(Boolean).join(" · "))} · ${sub}</div>`; };
const tbl = (head, rows, num = []) => `<table><thead><tr>${head.map((h, i) => `<th class="${num.includes(i) ? "n" : ""}">${esc(h)}</th>`).join("")}</tr></thead><tbody>${rows.length ? rows.map(r => `<tr>${r.map((c, i) => `<td class="${num.includes(i) ? "n" : ""}">${esc(c)}</td>`).join("")}</tr>`).join("") : `<tr><td colspan="${head.length}">Kayıt yok</td></tr>`}</tbody></table>`;
const kbox = items => `<div class="k">${items.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join("")}</div>`;
const typeRows = m => [...Object.keys(m.counts).map(k => [typeName(k), m.counts[k], money(m.amounts[k] || 0)]), ...(m.dav ? [["Davetiye", m.dav, money(0)]] : []), ...Object.entries(m.extraN).map(([k, e]) => [`${k} farkı`, e.n, money(e.sum)])];
const hallRowsR = m => Object.values(m.halls).map(h => [h.name, h.seans, h.bilet, `${h.taken}/${h.cap}`, pct(h.taken / h.cap), money(h.ciro)]);

/** hazır raporların filtresi (salon / film) */
let RF = { hall: "", film: "" };
const rfLab = () => [RF.hall ? (hallById(RF.hall) || {}).name : "", RF.film].filter(Boolean).join(" · ");
function repDaily(d) {
  const m = metrics(d, d, RF), sn = Object.values(m.seans).filter(x => x.cap).sort((x, y) => String(x.hall).localeCompare(String(y.hall), "tr", { numeric: true }) || seansOrder(x.time) - seansOrder(y.time));
  const note = D.notes["G:" + d];
  const body = repHead("Günlük kapanış raporu", longDate(d) + (rfLab() ? ` · filtre: ${esc(rfLab())}` : ""))
    + kbox([["Ciro", money(m.ciro)], ["Bilet", m.bilet], ["Fiş", m.fis], ["Ortalama doluluk", pct(m.doluluk)], ["İade", `${m.refunds.length} · ${money(m.refundSum)}`], ["Davetiyeyle giren", `${m.inv.usedP} kişi`], ["Verilen davetiye", `${m.inv.made.length} (${m.inv.madeP} kişi)`], ["Seans", m.seansN]])
    + `<div class="two"><div><h2>Bilet türleri</h2>${tbl(["Tür", "Adet", "Tutar"], typeRows(m), [1, 2])}</div><div><h2>Tarifeler</h2>${tbl(["Tarife", "Fiş", "Bilet", "Tutar"], Object.entries(m.tariffs).map(([k, x]) => [k, x.fis, x.bilet, money(x.ciro)]), [1, 2, 3])}</div></div>`
    + `<h2>Salonlar</h2>${tbl(["Salon", "Seans", "Bilet", "Dolu/kapasite", "Doluluk", "Ciro"], hallRowsR(m), [1, 2, 4, 5])}`
    + `<h2>Seanslar</h2>${tbl(["Salon", "Saat", "Film", "Bilet", "Dolu/kapasite", "Doluluk", "Tutar"], sn.map(x => [x.hall, x.time, x.film || "", x.bilet, `${x.taken}/${x.cap}${x.harici ? ` (${splitText(x)})` : ""}`, pct(x.taken / x.cap), money(x.ciro)]), [3, 5, 6])}`
    + (closeSum(d).pays.length && payVisible(closeSum(d).pays) && !rfLab() ? `<h2>Ödeme tipleri (kasa)</h2>${tbl(["Ödeme", "Satış", "İade", "Net"], closeSum(d).pays.map(p => [p.name, money(p.sold), money(p.ref), money(p.net)]), [1, 2, 3])}` : "")
    + (m.refunds.length ? `<h2>İadeler</h2>${tbl(["Saat", "Salon", "Seans", "Koltuklar", "Tutar", "Neden"], m.refunds.map(s => [new Date(s.refundedAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" }), s.hallName, s.time, s.seats.join(" "), money(s.total), s.refundReason || ""]), [4])}` : "")
    + `<div class="two"><div><h2>Verilen davetiyeler</h2>${tbl(["No", "Kim adına", "Kişi", "Neden"], m.inv.made.map(t => [t.no, t.name, t.persons, t.reason || ""]), [2])}</div><div><h2>Kullanılan davetiyeler</h2>${tbl(["Kod", "Kişi", "Salon / seans"], m.inv.uses.map(u => [u.t.code, u.n, [u.hall, u.time].filter(Boolean).join(" ") || "fişsiz"]), [1])}</div></div>`
    + fbRepHTML(d, d)
    + (note ? `<h2>Günün notu</h2><div style="white-space:pre-line">${esc(note)}</div>` : "")
    + `<div class="sig"><div>Teslim eden (ad, imza)</div><div>Teslim alan (ad, imza)</div></div>`;
  const sheets = [{ name: "Özet", title: `Günlük kapanış ${dd(d)}`, head: ["Ölçü", "Değer"], widths: [24, 20], rows: [["Ciro", m.ciro], ["Bilet", m.bilet], ["Fiş", m.fis], ["İade adedi", m.refunds.length], ["İade tutarı", m.refundSum], ["Ortalama doluluk %", m.doluluk == null ? "" : Math.round(m.doluluk * 100)], ["Davetiyeyle giren", m.inv.usedP], ...typeRows(m).map(r => [r[0] + " (adet)", r[1]])] },
    ...panoSheets(m, { lab: "Gün", a: d, b: d }).slice(1), ...salesSheets(SALES().filter(s => s.bday === d && (!RF.hall || s.hallId === RF.hall) && (!RF.film || (s.film || "") === RF.film))).slice(0, 1), ...(fbCount(d, d).n ? [fbSheet(fbCount(d, d).list)] : [])];
  return { name: `Günlük kapanış · ${dd(d)}`, title: `Gunluk_Kapanis_${d}`, html: repDoc("Günlük kapanış " + dd(d), body), sheets };
}
function repMonth(ym) {
  const [a, b] = monthRange(ym), pa = addMonths(a, -1), m = metrics(a, b, RF), q = metrics(pa, monthRange(pa.slice(0, 7))[1], RF);
  const name = new Date(a + "T12:00").toLocaleDateString("tr-TR", { month: "long", year: "numeric" }), days = Object.keys(m.byDay).sort();
  const reasons = {}; m.inv.made.forEach(t => { const k = t.reason || "(neden yazılmadı)"; reasons[k] = reasons[k] || [0, 0]; reasons[k][0]++; reasons[k][1] += t.persons; });
  const body = repHead("Aylık özet", name + (rfLab() ? ` · filtre: ${esc(rfLab())}` : ""))
    + kbox([["Ciro", money(m.ciro)], ["Bilet", m.bilet], ["Fiş", m.fis], ["Ortalama doluluk", pct(m.doluluk)], ["Günlük ortalama ciro", days.length ? money(m.ciro / days.length) : "—"], ["İade", `${m.refunds.length} · ${money(m.refundSum)}`], ["Davetiyeyle giren", `${m.inv.usedP} kişi`], ["Verilen davetiye", `${m.inv.made.length} (${m.inv.madeP} kişi)`]])
    + `<h2>Geçen ayla karşılaştırma</h2>${tbl(["", "Bu ay", "Geçen ay", "Değişim"], [["Ciro", money(m.ciro), money(q.ciro), chg(m.ciro, q.ciro)], ["Bilet", m.bilet, q.bilet, chg(m.bilet, q.bilet)], ["Fiş", m.fis, q.fis, chg(m.fis, q.fis)], ["Ortalama doluluk", pct(m.doluluk), pct(q.doluluk), m.doluluk == null || q.doluluk == null ? "—" : `${Math.round((m.doluluk - q.doluluk) * 100)} puan`], ["Davetiyeyle giren", m.inv.usedP, q.inv.usedP, chg(m.inv.usedP, q.inv.usedP)]], [1, 2, 3])}`
    + `<div class="two"><div><h2>Bilet türleri</h2>${tbl(["Tür", "Adet", "Tutar"], typeRows(m), [1, 2])}</div><div><h2>Tarifeler</h2>${tbl(["Tarife", "Fiş", "Bilet", "Tutar"], Object.entries(m.tariffs).map(([k, x]) => [k, x.fis, x.bilet, money(x.ciro)]), [1, 2, 3])}</div></div>`
    + `<h2>Salon performansı</h2>${tbl(["Salon", "Seans", "Bilet", "Dolu/kapasite", "Doluluk", "Ciro"], hallRowsR(m), [1, 2, 4, 5])}`
    + `<h2>Filmler</h2>${tbl(["Film", "Bilet", "Seans", "Doluluk", "Ciro"], Object.entries(m.films).sort((x, y) => y[1].bilet - x[1].bilet).map(([f, x]) => [f, x.bilet, x.seans, pct(x.doluluk), money(x.ciro)]), [1, 2, 3, 4])}`
    + `<h2>Günlere göre</h2>${tbl(["Gün", "Fiş", "Bilet", "Ciro"], days.map(d => [new Date(d + "T12:00").toLocaleDateString("tr-TR", { weekday: "short", day: "numeric", month: "long" }), m.byDay[d].fis, m.byDay[d].bilet, money(m.byDay[d].ciro)]), [1, 2, 3])}`
    + `<h2>Davetiyeler</h2>${tbl(["Neden", "Davetiye", "Kişi"], Object.entries(reasons).sort((x, y) => y[1][0] - x[1][0]).map(([k, v]) => [k, v[0], v[1]]), [1, 2])}`;
  const sheets = [...panoSheets(m, { lab: name, a, b }), { name: "Günler", head: ["Gün", "Fiş", "Bilet", "Ciro"], widths: [14, 8, 8, 12], rows: days.map(d => [dd(d), m.byDay[d].fis, m.byDay[d].bilet, m.byDay[d].ciro]) }];
  return { name: `Aylık özet · ${name}`, title: `Aylik_Ozet_${ym}`, html: repDoc("Aylık özet " + name, body + fbRepHTML(a, b)), sheets: [...sheets, ...(fbCount(a, b).n ? [fbSheet(fbCount(a, b).list)] : [])] };
}
function chg(c, p) { if (!p) return c ? "yeni" : "—"; const d = Math.round((c - p) / p * 100); return (d > 0 ? "+" : "") + d + "%"; }
function repInvites(a, b) {
  const m = metrics(a, b), tk = D.invites.tickets.filter(t => [t.createdAt, t.cancelledAt, ...(t.uses || []).map(u => u.at)].some(iso => iso && ymd(new Date(iso)) >= a && ymd(new Date(iso)) <= b));
  const st = {}; tk.forEach(t => { const s = STL[invStatus(t)]; st[s] = (st[s] || 0) + 1; });
  const reasons = {}; m.inv.made.forEach(t => { const k = t.reason || "(neden yazılmadı)"; reasons[k] = reasons[k] || [0, 0, 0]; reasons[k][0]++; reasons[k][1] += t.persons; reasons[k][2] += t.persons - t.remaining; });
  const body = repHead("Davetiye kullanım raporu", `${dd(a)} – ${dd(b)}`)
    + kbox([["Verilen davetiye", `${m.inv.made.length} (${m.inv.madeP} kişi)`], ["Davetiyeyle giren", `${m.inv.usedP} kişi`], ["Verilenlerin kullanımı", pct(m.inv.rate)], ["İptal · süresi dolan", `${m.inv.canc.length} · ${m.inv.exp.length}`]])
    + `<div class="two"><div><h2>Nedenlere göre</h2>${tbl(["Neden", "Davetiye", "Kişi", "Kullanılan kişi"], Object.entries(reasons).sort((x, y) => y[1][0] - x[1][0]).map(([k, v]) => [k, ...v]), [1, 2, 3])}</div><div><h2>Durum</h2>${tbl(["Durum", "Adet"], Object.entries(st), [1])}</div></div>`
    + `<h2>Davetiyeler</h2>${tbl(["No", "Kod", "Kim adına", "Kişi", "Kalan", "Oluşturma", "Durum", "Kullanımlar"], tk.map(t => [t.no, t.code, t.name, t.persons, t.remaining, dd(ymd(new Date(t.createdAt))), STL[invStatus(t)], (t.uses || []).map(u => `${dd(ymd(new Date(u.at))).slice(0, 5)} ${u.n}k${u.hall ? " " + u.hall + " " + u.time : ""}`).join(", ")]), [3, 4])}`;
  return { name: `Davetiye kullanımı · ${dd(a)} – ${dd(b)}`, title: `Davetiye_Kullanimi_${a}_${b}`, html: repDoc("Davetiye kullanımı", body), sheets: [invSheet(tk)] };
}
/** iade ve değişim raporu: nedenlere göre, tam / kısmi / seans iadesi, değişim farkları */
function repRefunds(a, b) {
  const inR = iso => { const d = iso && bdayOf(new Date(iso)); return d && d >= a && d <= b; }, fit = s => (!RF.hall || s.hallId === RF.hall) && (!RF.film || (s.film || "") === RF.film);
  const R = SALES().filter(s => s.refundedAt && !s.exchangedTo && inR(s.refundedAt) && fit(s)), X = SALES().filter(s => s.exchangeOf && inR(s.at) && fit(s));
  const why = {}; R.forEach(s => { const k = (s.refundReason || "(neden yok)").split(" — ")[0]; (why[k] = why[k] || [0, 0, 0]); why[k][0]++; why[k][1] += nTickets(s); why[k][2] += s.total; });
  const sum = R.reduce((x, s) => x + s.total, 0), xd = X.reduce((x, s) => x + s.total - (s.exchangeFrom || 0), 0);
  const body = repHead("İade ve değişim raporu", `${dd(a)} – ${dd(b)}${rfLab() ? " · filtre: " + esc(rfLab()) : ""}`)
    + kbox([["İade", `${R.length} fiş`], ["İade tutarı", money(sum)], ["Kısmi iade", R.filter(s => s.partOf).length], ["Değişim", `${X.length} · fark ${money(xd)}`]])
    + `<h2>Nedenlere göre</h2>${tbl(["Neden", "Fiş", "Bilet", "Tutar"], Object.entries(why).sort((x, y) => y[1][0] - x[1][0]).map(([k, v]) => [k, v[0], v[1], money(v[2])]), [1, 2, 3])}`
    + `<h2>İadeler</h2>${tbl(["İade", "Fiş no", "Salon", "Seans günü", "Saat", "Koltuklar", "Tür", "Tutar", "Ödeme", "Neden"], R.sort((x, y) => x.refundedAt.localeCompare(y.refundedAt)).map(s => [dt(s.refundedAt), s.no ? "#" + s.no : "", s.hallName, dd(s.bday), s.time, s.seats.join(" "), s.partOf ? "kısmi" : "tam", money(s.total), payName(s), s.refundReason || ""]), [7])}`
    + `<h2>Değişimler</h2>${tbl(["Tarih", "Yeni fiş", "Yeni seans", "Koltuklar", "Eski tutar", "Yeni tutar", "Fark"], X.map(s => [dt(s.at), s.no ? "#" + s.no : "", `${s.hallName} ${s.time} ${dd(s.bday)}`, s.seats.join(" "), money(s.exchangeFrom || 0), money(s.total), money(s.total - (s.exchangeFrom || 0))]), [4, 5, 6])}`;
  const sheets = [{ name: "İadeler", head: ["İade tarihi", "Fiş no", "Salon", "Seans günü", "Saat", "Koltuklar", "Tür", "Tutar", "Ödeme", "Neden"], widths: [17, 8, 12, 11, 7, 22, 8, 11, 9, 40],
    rows: R.map(s => [dt(s.refundedAt), s.no || "", s.hallName, dd(s.bday), s.time, s.seats.join(" "), s.partOf ? "kısmi" : "tam", s.total, payName(s), s.refundReason || ""]) },
    { name: "Değişimler", head: ["Tarih", "Yeni fiş", "Salon", "Seans günü", "Saat", "Koltuklar", "Eski tutar", "Yeni tutar", "Fark"], widths: [17, 8, 12, 11, 7, 22, 11, 11, 11], rows: X.map(s => [dt(s.at), s.no || "", s.hallName, dd(s.bday), s.time, s.seats.join(" "), s.exchangeFrom || 0, s.total, s.total - (s.exchangeFrom || 0)]) }];
  return { name: `İade ve değişim · ${dd(a)} – ${dd(b)}`, title: `Iade_Degisim_${a}_${b}`, html: repDoc("İade ve değişim", body), sheets };
}
function drawHazir() {
  const t = today(), ym = t.slice(0, 7);
  const card = (id, title, desc, inputs) => `<div class="card rcard"><h3>${title}</h3><div class="small">${desc}</div><div class="inl" style="margin-top:10px">${inputs}</div>
    <div class="row2" style="margin-top:10px"><button class="btn dark" data-rp="${id}" data-o="pdf">${ic("download")}PDF kaydet</button><button class="btn" data-rp="${id}" data-o="print">${ic("printer")}Yazdır</button><button class="btn" data-rp="${id}" data-o="xlsx">${ic("list")}Excel</button><button class="btn" data-rp="${id}" data-o="csv">CSV</button><button class="btn" data-rp="${id}" data-o="pv">${ic("eye")}Önizle</button></div></div>`;
  $("#rp_hazir").innerHTML = `<div class="rgrid">${card("gun", "Günlük kapanış", "Günün cirosu, bilet türleri, tarifeler, salon ve seans dolulukları, iadeler, davetiyeler, not ve teslim imza alanı.", `<span>Gün</span><input type="date" id="rh_d" value="${t}" style="max-width:170px;flex:none">`)}
    ${card("ay", "Aylık özet", "Ayın cirosu, geçen ayla karşılaştırma, bilet türleri, salon performansı, filmler, günler ve davetiye nedenleri.", `<span>Ay</span><input type="month" id="rh_m" value="${ym}" style="max-width:170px;flex:none">`)}
    ${card("dav", "Davetiye kullanımı", "Verilen ve kullanılan davetiyeler, kullanım oranı, nedenler, iptal ve süresi dolanlar, tam liste.", `<span>Başlangıç</span><input type="date" id="rh_a" value="${ym}-01" style="max-width:170px;flex:none"><span>Bitiş</span><input type="date" id="rh_b" value="${t}" style="max-width:170px;flex:none">`)}
    ${card("iade", "İade ve değişim", "İadeler nedenlerine göre (tam / kısmi / seans iadesi), değişimler ve fiyat farkları, ödeme tipleri.", `<span>Başlangıç</span><input type="date" id="rh_ia" value="${ym}-01" style="max-width:170px;flex:none"><span>Bitiş</span><input type="date" id="rh_ib" value="${t}" style="max-width:170px;flex:none">`)}</div>
    ${mod("geri") ? card("geri", "Şikayet ve tavsiye", "Haftalık / aylık şikayet, tavsiye ve teşekkür kayıtları; konulara göre dağılım, açık kalanlar, çözümler.", `<span>Başlangıç</span><input type="date" id="rh_ga" value="${addDays(t, -((dow(t) + 6) % 7))}" style="max-width:170px;flex:none"><span>Bitiş</span><input type="date" id="rh_gb" value="${t}" style="max-width:170px;flex:none">`) : ""}
    <div class="inl pf" style="margin-top:12px"><span class="small">Filtre (günlük, aylık, iade raporları):</span><select id="rf_h" aria-label="Salon filtresi"><option value="">Tüm salonlar</option>${ST().halls.map(h => `<option value="${h.id}" ${RF.hall === h.id ? "selected" : ""}>${esc(h.name)}</option>`).join("")}</select>
      <select id="rf_f" aria-label="Film filtresi" style="max-width:340px"><option value="">Tüm filmler</option>${[...new Set([...SALES().filter(s => s.bday >= addDays(t, -62)).map(s => s.film || ""), ...ST().films.map(f => filmLabel(f))])].filter(Boolean).sort((x, y) => x.localeCompare(y, "tr")).map(f => `<option ${RF.film === f ? "selected" : ""}>${esc(f)}</option>`).join("")}</select></div>
    <div class="hint">PDF, Excel ve CSV dosyaları masaüstüne kaydedilir. "Yazdır" Windows yazdırma penceresini açar (A4 yazıcıyı seçin). Filtre seçilirse rapor başlığında yazar.</div>`;
  $("#rf_h").onchange = e => { RF.hall = e.target.value; }; $("#rf_f").onchange = e => { RF.film = e.target.value; };
  bind("[data-rp]", "onclick", async e => {
    const id = e.dataset.rp, o = e.dataset.o;
    const R = id === "geri" ? repFeedback($("#rh_ga").value || t, $("#rh_gb").value || t) : id === "gun" ? repDaily($("#rh_d").value || t) : id === "ay" ? repMonth($("#rh_m").value || ym) : id === "iade" ? repRefunds($("#rh_ia").value || ym + "-01", $("#rh_ib").value || t) : repInvites($("#rh_a").value || ym + "-01", $("#rh_b").value || t);
    if (o === "pdf") { const r = await window.db.savePdf(R.html, R.title); toast(r.ok ? "Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop() : "PDF oluşturulamadı: " + errText(r.err || "", "disa"), 5000); }
    else if (o === "print") { const r = await window.db.printHtml(R.html, { a4: true, landscape: false, silent: false }); if (r && !r.ok && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + errText(r.err, "yazdir")); }
    else if (o === "xlsx") { const r = await window.db.exportXlsx(R.sheets, R.title); if (r.ok) toast("Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); }
    else if (o === "csv") { const r = await window.db.exportCsv(R.sheets, R.title); if (r.ok) toast(`${r.n} CSV dosyası masaüstüne kaydedildi`, 4500); }
    else modal(`<div class="mh"><b>${esc(R.name)}</b><button class="btn sm" onclick="closeModal()">Kapat</button></div><iframe class="rpv" sandbox="" srcdoc="${esc(R.html)}"></iframe>`, 900);
  });
}
