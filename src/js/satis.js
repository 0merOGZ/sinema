/* ===== SATIŞ ===== */
/* davPend: davetiye kodla getirildi ama hakkı henüz düşülmedi; fiş basılınca kullanılmış sayılır */
/* day: ileri tarihli satışta seçilen gün (null = bugün) · exch: değiştirilen eski bilet · quote: bu fişin repliği (önizleme ile aynı) */
const S = { hall: null, time: null, mode: "sel", sel: new Set(), counts: {}, firstManual: false, dav: 0, davCode: "", davPend: null, tariff: null, markOcc: true, zoom: 1, extraTimes: {},
  day: null, pay: null, quote: undefined, tk: null, exch: null, blockN: 0, blockI: 0 };
const H = () => hallById(S.hall) || ST().halls[0];
const sday = () => S.day || today();
const isToday = () => sday() === today();
const okey = (hid = S.hall, t = S.time, d = sday()) => `${d}|${hid}|${t}`;
/** dolu koltuklar; bilet değiştirirken eski biletin koltukları boş sayılır (aynı seansta koltuk değişimi) */
const occSet = (hid, t) => { const k = okey(hid, t), o = new Set(OCC()[k] || []); if (S.exch && S.exch.okey === k) S.exch.seats.forEach(x => o.delete(x)); return o; };
const curTariff = () => S.tariff || autoTariff(sday());
/** satış kapanışı: seans başlayalı kaç dakika oldu (bugün değilse null) */
const lateBy = t => isToday() && t ? nowOrder() - seansOrder(t) : null;
const saleClosed = t => { const c = +ST().sale.closeAfter || 0, l = lateBy(t); return c > 0 && l != null && l > c; };
const curFilm = () => { const s = seansOf(S.hall, S.time); return s && filmById(s.film); };
function timesOf(hid) { const ts = seansList(hid).map(x => x.t); for (const t of (S.extraTimes[hid] || [])) if (!ts.includes(t)) ts.push(t); return sortTimes(ts); }
function nextTime(hid = S.hall) { const ts = timesOf(hid), n = nowOrder(); if (!isToday()) return ts[0] || null; return ts.find(t => seansOrder(t) >= n - 10) || ts[ts.length - 1] || null; }

function drawSalons() {
  const hs = ST().halls; $("#salons").style.gridTemplateColumns = `repeat(${Math.min(5, Math.max(1, hs.length))},minmax(0,1fr))`;
  $("#salons").innerHTML = hs.map(h => { const std = /^salon\s*\d+$/i.test(h.name.trim()); return `<button data-s="${h.id}" class="${h.id === S.hall ? "on" : ""}" title="${esc(h.name)}"><small>${std ? "SALON" : esc(h.name)}</small>${std ? esc(h.name.replace(/^salon\s*/i, "")) : h.no || "•"}</button>`; }).join("")
    || `<span class="small">Salon yok. Ayarlar → Salonlar'dan ekleyin.</span>`;
  $$("#salons button").forEach(b => b.onclick = () => { S.hall = b.dataset.s; S.sel.clear(); S.time = nextTime(); resetCounts(true); drawAll(); announce(`${H().name}${S.time ? `, ${S.time} seansı` : ""}`); });
}
function drawTimes() {
  const ts = timesOf(S.hall), n = nowOrder(), nx = nextTime(), h = H(), tot = h ? hallSeatCount(h) : 0, td = isToday();
  drawDays();
  $("#times").innerHTML = ts.map(t => {
    const c = (OCC()[okey(S.hall, t)] || []).length, s = seansOf(S.hall, t), f = s && filmById(s.film), pc = tot ? Math.round(c / tot * 100) : 0, cl = saleClosed(t);
    return `<button data-t="${t}" class="${t === S.time ? "on" : ""} ${td && seansOrder(t) < n - 10 ? "past" : ""} ${cl ? "closed" : ""} ${td && t === nx ? "next" : ""}"${cl ? ` title="Satış kapandı: seans ${ST().sale.closeAfter} dakikadan önce başladı"` : ""}>${t}${c ? `<span class="n">%${pc}</span>` : ""}<span class="f">${f ? esc(f.name) : "&nbsp;"}</span></button>`;
  }).join("") || `<span class="small" style="grid-column:1/-1">Bu salonda seans yok. "Başka saat…" ya da Vizyon sekmesi.</span>`;
  $$("#times button").forEach(b => b.onclick = () => { S.time = b.dataset.t; S.sel.clear(); resetCounts(true); drawAll(); announce(`${S.time} seansı`); });
  const f = curFilm();
  $("#seansfilm").innerHTML = S.time ? `<span class="small">Film:</span><b>${f ? esc(filmLabel(f)) + (f.age ? ` · ${esc(f.age)}` : "") : "— seçilmedi"}</b><a id="setfilm">Değiştir</a>` : "";
  const sf = $("#setfilm"); if (sf) sf.onclick = pickFilm;
}
/** ileri tarihli satış: bugün, yarın ve sonraki günler (aynı seans programı) */
function drawDays() {
  const el = $("#sdays"); if (!el) return;
  if (!mod("advance")) { el.innerHTML = ""; el.style.display = "none"; if (S.day) S.day = null; return; }
  el.style.display = "";
  const t = today(), n = Math.max(1, Math.min(13, +ST().sale.advanceDays || 6)), days = []; for (let i = 0; i <= n; i++) days.push(addDays(t, i));
  el.innerHTML = days.map((d, i) => `<button data-d="${d}" class="${d === sday() ? "on" : ""}" title="${longDate(d)}">${i === 0 ? "Bugün" : i === 1 ? "Yarın" : DSH[dow(d)] + " " + +d.slice(8)}</button>`).join("");
  el.querySelectorAll("button").forEach(b => b.onclick = () => { S.day = b.dataset.d === t ? null : b.dataset.d; S.tariff = null; S.sel.clear(); S.blockN = 0; S.time = nextTime(); resetCounts(true); drawAll(); });
}
function pickFilm() {
  const vp = vizActive(sday());
  if (vp) return confirmBox(`${longDate(sday())} seansları vizyon programından gelir (${dd(vp.a)}${vp.b !== vp.a ? " – " + dd(vp.b) : ""}). Film ya da saat değişikliği Vizyon sekmesinde yapılır.`, () => { VZP = vp.id; VZT = "program"; go("vizyon"); }, { yes: "Vizyon'u aç", cls: "dark" });
  const s = seansOf(S.hall, S.time), cur = s ? s.film : "";
  modal(`<div class="mh"><b>${esc(H().name)} · ${S.time} seansının filmi</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
   <div class="films" style="max-height:60vh;display:flex;flex-wrap:wrap;gap:6px"><button data-f="" class="${cur ? "" : "on"}">— Film yok</button>${ST().films.map(f => `<button data-f="${f.id}" class="${f.id === cur ? "on" : ""}">${esc(filmLabel(f))}</button>`).join("")}</div>
   <div class="small" style="margin-top:12px">Film listesi ve sabit seans programı: Vizyon → Filmler ve sabit program. Seçim bu salonun bu saatteki seansına kaydedilir.</div>`, 760);
  $$("#mg .films button").forEach(b => b.onclick = () => {
    let x = seansOf(S.hall, S.time); if (!x) { x = { t: S.time, film: "", lang: "" }; seansList(S.hall).push(x); sortSched(S.hall); }
    x.film = b.dataset.f; saveST(); closeModal(); drawTimes(); drawMapTitle();
  });
}
const sortSched = hid => seansList(hid).sort((a, b) => seansOrder(a.t) - seansOrder(b.t));
function drawDay() {
  const a = autoTariff(sday()); $("#dayauto").textContent = (isToday() ? "Bugün: " : `${DSH[dow(sday())]} ${dd(sday()).slice(0, 5)}: `) + tariffById(a).name;
  $("#dayb").innerHTML = ST().tariffs.map(t => `<button data-k="${t.id}" class="${curTariff() === t.id ? "on" : ""}">${esc(t.short || t.name)}<small>${esc(WEEK.filter(d => ST().dayTariff[d] === t.id).map(d => DSH[d]).join("·") || t.name)}</small></button>`).join("");
  $$("#dayb button").forEach(b => b.onclick = () => { S.tariff = b.dataset.k === autoTariff(sday()) ? null : b.dataset.k; drawDay(); drawRight(); });
}
/* notlar */
let NK = "G"; const noteKey = () => NK === "G" ? "G:" + today() : "H:" + isoWeek(new Date(today() + "T12:00"));
function drawNote() { $$("#nseg button").forEach(b => b.classList.toggle("on", b.dataset.n === NK)); $("#note").value = D.notes[noteKey()] || ""; $("#note").placeholder = NK === "G" ? "Günün notu…" : "Haftanın notu…"; $("#nsaved").textContent = ""; }
$$("#nseg button").forEach(b => b.onclick = () => { NK = b.dataset.n; drawNote(); });
let notePend = null;                       // yazılıp henüz kaydedilmemiş not (kapanışta da yazılır)
function noteCommit() { if (!notePend) return; const { k, v } = notePend; notePend = null; clearTimeout(drawNote.h); if (v.trim()) D.notes[k] = v; else delete D.notes[k]; return save("notes", true); }
FLUSHERS.push(noteCommit);
$("#note").oninput = () => { notePend = { k: noteKey(), v: $("#note").value }; clearTimeout(drawNote.h); $("#nsaved").textContent = "…";
  drawNote.h = setTimeout(async () => { await noteCommit(); $("#nsaved").textContent = "kaydedildi"; }, 600); };

/* ---------- koltuk haritası ---------- */
function drawMapTitle() { const f = curFilm(), h = H(), a = ageNum(f);
  $("#stitle").innerHTML = h ? `${esc(h.name.toLocaleUpperCase("tr-TR"))} · ${S.time || "--:--"}${!isToday() ? ` <span class="advb">İLERİ TARİH · ${esc(longDate(sday()))}</span>` : ""}${saleClosed(S.time) ? ` <span class="advb red">SATIŞ KAPANDI</span>` : ""}${f && (f.age || (f.cw || []).length) ? ` ${marksHTML(f, 26)}` : ""}${f ? `<small>${esc(filmLabel(f))}</small>` : ""}` : ""; }
/** koltuk göstergesi: yalnızca bu salonda bulunan koltuk türleri (kapalı, VIP, yataklı, çift, engelli) */
function drawLegend(h, meta = seatMeta(h), T = seatTypes()) {
  const el = $("#lgx"); if (!el) return; const tags = new Set(Object.values(meta.tag)), L = [];
  if ((h.blocked || []).length) L.push(["blk", "Kapalı"]);
  for (const k of ["vip", "bed"]) if (tags.has(k)) L.push([k, T[k].name]);
  if ((h.pairs || []).length) L.push(["pair", T.pair.name.replace(/ koltuk$/i, "")]);
  if (tags.has("dis")) L.push(["dis", T.dis.name]);
  el.innerHTML = L.map(([k, n]) => `<span><i class="lg-${k}"></i>${esc(n)}</span>`).join("");
}
function drawMap() {
  const h = H(); if (!h || !S.time) { $("#mapbox").innerHTML = `<div class="small" style="padding:40px">Salon ve seans seçin.</div>`; $("#sinfo").textContent = ""; drawMapTitle(); return; }
  const occ = occSet(S.hall, S.time), blk = new Set(h.blocked || []), vip = new Set(h.vip || []), dis = new Set(h.dis || []), rows = hallRows(h);
  drawMapTitle();
  const tot = hallSeatCount(h), sp = occSplitter()(okey()), spt = S.exch ? "" : splitText(sp); $("#sinfo").innerHTML = `${tot} koltuk · ${occ.size} dolu (%${tot ? Math.round(occ.size / tot * 100) : 0}) · ${tot - occ.size - S.sel.size} boş${spt ? `<small>${spt}</small>` : ""}`;
  const W = h.width + 2, R = rows.length + rows.filter(r => r.gapAfter).length * 0.4, box = $("#mapscroll").getBoundingClientRect();
  const fit = Math.min(58, Math.floor((box.width - 20) / W) - 4, Math.floor((box.height - 90) / R) - 4);
  const minC = ST().ui.bigSeats ? 34 : 13;                // dokunmatik: büyük koltuk modu (en küçük dokunma alanı)
  const cs = Math.max(minC, Math.round(Math.max(minC, fit) * S.zoom));
  let html = `<div class="map" style="grid-template-columns:repeat(${W},${cs}px);grid-auto-rows:${cs}px;font-size:${Math.round(cs * 0.38)}px">`;
  const focusId = document.activeElement && document.activeElement.classList.contains("seat") ? document.activeElement.dataset.id : null;
  const meta = seatMeta(h), T = seatTypes(), ciOf = {}; rows.forEach(r => r.cells.forEach((c, ci) => { if (c) ciOf[c.id] = ci; }));
  // dolu koltuk kimden: gişe fişi mi, "Dolu işaretle" mi
  const soldBy = {}; for (const s of SALES()) if (s.okey === okey() && !s.refundedAt) for (const id of s.seats) soldBy[id] = s;
  rows.forEach((r, ri) => {
    html += `<div class="rl" aria-hidden="true">${esc(r.r)}</div>`;
    r.cells.forEach((c, ci) => { if (!c) { html += "<div></div>"; return; }
      const k = blk.has(c.id) ? "blk" : S.sel.has(c.id) ? "sel" : occ.has(c.id) ? "occ" : "", st = k === "blk" ? "kapalı" : k === "sel" ? "seçili" : k === "occ" ? "dolu" : "boş";
      const tn = seatTypeName(c.id, meta, T), ex = seatExtra(c.id, meta, T), p = meta.pair[c.id], sb = k === "occ" && soldBy[c.id];
      const extra = (tn ? ", " + tn : "") + (p ? ` (${p} ile birlikte)` : "") + (ex ? `, +${money(ex)}` : "");
      const who = k !== "occ" ? "" : sb ? ` — gişeden satıldı ${new Date(sb.at).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })} · ${countsText(sb.counts, sb.dav, sb.davCode)}` : " — \"Dolu işaretle\" ile işaretlendi";
      const cls = [k, meta.tag[c.id] || "", p ? (ciOf[c.id] < ciOf[p] ? "pl" : "pr") : ""].join(" ");
      html += `<button type="button" class="seat ${cls}" data-id="${c.id}" data-r="${ri}" data-c="${ci}" tabindex="-1" aria-label="Koltuk ${c.id}: ${esc(r.r)} sırası ${c.n} numara, ${st}${extra}${esc(who)}" aria-pressed="${k === "sel"}"${k === "blk" ? ' aria-disabled="true"' : ""} title="${c.id}${extra}${esc(who)}">${c.n}</button>`; });
    html += `<div class="rl" aria-hidden="true">${esc(r.r)}</div>`;
    if (r.gapAfter) html += `<div class="gaprow" style="height:${Math.round(cs * 0.45)}px"></div>`;
  });
  const w = W * (cs + 4);
  html += `</div><div class="perde" style="width:${w}px;margin-left:auto;margin-right:auto">PERDE</div><div class="mside" style="width:${w}px;margin:6px auto 0;text-align:${h.stairs === "R" ? "right" : h.stairs === "B" ? "center" : "left"}">${stairsText(h)}</div>`;
  $("#mapbox").innerHTML = html;
  drawLegend(h, meta, T);
  $$("#mapbox .seat").forEach(e => e.onclick = ev => { if (ev.pointerType === "mouse") return; tapSeat(e.dataset.id); });
  // klavye: haritaya Tab ile tek durak; içinde yön tuşları, Enter/Boşluk seçer
  const seats = [...$$("#mapbox .seat")], start = seats.find(e => e.dataset.id === focusId) || seats.find(e => !e.classList.contains("blk")) || seats[0];
  if (start) { start.tabIndex = 0; if (focusId) start.focus(); }
}
$("#mapbox").addEventListener("keydown", e => {
  const cur = e.target.closest && e.target.closest(".seat"); if (!cur) return;
  const dr = { ArrowUp: -1, ArrowDown: 1 }[e.key] || 0, dc = { ArrowLeft: -1, ArrowRight: 1 }[e.key] || 0; if (!dr && !dc) return;
  e.preventDefault();
  const seats = [...$$("#mapbox .seat")], r = +cur.dataset.r, c = +cur.dataset.c;
  let best = null, bd = 1e9;
  for (const s of seats) { const sr = +s.dataset.r, sc = +s.dataset.c;
    if (dr && Math.sign(sr - r) !== dr) continue; if (dc && (sr !== r || Math.sign(sc - c) !== dc)) continue;
    const d = dr ? Math.abs(sr - r) * 100 + Math.abs(sc - c) : Math.abs(sc - c); if (d < bd) { bd = d; best = s; } }
  if (best) { cur.tabIndex = -1; best.tabIndex = 0; best.focus(); }
});
/* v5.7: sürükleyerek seçim — fare basılıyken üstünden geçilen koltuklar da seçilir (ya da bırakılır); "Dolu işaretle" modunda dolu / boş yapılır.
   İlk koltuktaki işlem (seç / bırak, dolu / boş) sürükleme boyunca aynı kalır; dolu işaretleri tek kayıtla İşlem geçmişine yazılır. */
let DRAG = null;
const seatOn = id => S.mode === "occ" ? occSet(S.hall, S.time).has(id) : S.sel.has(id);
$("#mapbox").addEventListener("pointerdown", e => {
  const el = e.target.closest && e.target.closest(".seat"); if (!el || e.pointerType !== "mouse" || e.button !== 0) return;
  e.preventDefault();
  const id = el.dataset.id; DRAG = { want: !seatOn(id), seen: new Set([id]), ids: [] };
  tapSeat(id, DRAG);
});
$("#mapbox").addEventListener("pointerover", e => {
  if (!DRAG || !(e.buttons & 1)) return; const el = e.target.closest && e.target.closest(".seat"); if (!el) return;
  const id = el.dataset.id; if (DRAG.seen.has(id)) return; DRAG.seen.add(id);
  const h = H(); if (!h || (h.blocked || []).includes(id) || seatOn(id) === DRAG.want) return;
  if (S.mode !== "occ" && DRAG.want && occSet(S.hall, S.time).has(id)) return;          // dolu koltuk sürüklerken sessizce atlanır
  seatGroup(h, id).forEach(x => DRAG.seen.add(x)); tapSeat(id, DRAG);
});
document.addEventListener("pointerup", () => { if (!DRAG) return; const d = DRAG; DRAG = null;
  if (d.ids.length) { const h = H(); logAct("dolu işaretle", `${h.name} ${S.time}${isToday() ? "" : " (" + dd(sday()) + ")"} · ${d.ids.join(" ")} → ${d.want ? "dolu" : "boş"}`); }
  if (d.seen.size > 1 && S.mode !== "occ" && S.sel.size) announce(`${S.sel.size} koltuk seçili`); });
function tapSeat(id, drag) {
  const h = H(); if ((h.blocked || []).includes(id)) return toast(`${id} kapalı koltuk (Ayarlar → Salonlar)`);
  const k = okey(), occ = occSet(S.hall, S.time);
  const grp = seatGroup(h, id), blkd = grp.filter(x => (h.blocked || []).includes(x));   // çift koltuk: iki yarısı birlikte
  if (S.mode === "occ" && S.exch) return toast("Bilet değiştirirken dolu işaretleme yapılamaz");
  if (S.mode === "occ") { const on = !occ.has(id); grp.forEach(x => { if (blkd.includes(x)) return; if (on) { occ.add(x); S.sel.delete(x); } else occ.delete(x); });
    if (occ.size) OCC()[k] = [...occ]; else dropOcc(k); save("sales", true);
    if (drag) { drag.ids.push(...grp.filter(x => !blkd.includes(x))); drawAll(); return; }
    logAct("dolu işaretle", `${h.name} ${S.time}${isToday() ? "" : " (" + dd(sday()) + ")"} · ${grp.filter(x => !blkd.includes(x)).join(" ")} → ${on ? "dolu" : "boş"}`); drawAll(); return; }
  if (occ.has(id)) return toast(`${id} dolu. Boşaltmak için "Dolu işaretle" modunu kullanın.`);
  if (S.sel.has(id)) grp.forEach(x => S.sel.delete(x));
  else { const busy = grp.filter(x => x !== id && (occ.has(x) || blkd.includes(x)));
    if (busy.length) toast(`Çift koltuğun diğer yarısı (${busy.join(" ")}) dolu ya da kapalı; yalnızca ${id} seçildi`);
    grp.filter(x => !busy.includes(x)).forEach(x => S.sel.add(x));
    if (grp.length > 1 && !busy.length && !(drag && drag.seen.size > 1)) toast(`${seatTypes().pair.name}: ${grp.join(" + ")} birlikte seçildi`, 1800); }
  fixCounts(); drawMap(); drawRight();
}
$$(".modes [data-m]").forEach(b => b.onclick = () => { S.mode = b.dataset.m; $$(".modes [data-m]").forEach(x => x.classList.toggle("on", x === b)); if (S.mode === "occ") toast("Dolu işaretle: koltuğa dokununca dolu/boş olur; fareyle sürükleyerek birden çok koltuk"); });
$("#zoomIn").onclick = () => { S.zoom = Math.min(2.2, S.zoom + 0.15); drawMap(); };
$("#zoomOut").onclick = () => { S.zoom = Math.max(0.5, S.zoom - 0.15); drawMap(); };
$("#clearSel").onclick = () => { S.sel.clear(); S.blockN = 0; resetCounts(true); drawMap(); drawRight(); };
$("#clearOcc").onclick = () => S.exch ? toast("Bilet değiştirirken seans sıfırlanamaz") : confirmBox(`${H().name} · ${S.time} seansındaki tüm dolu işaretleri silinsin mi?`, () => {
  const n = (OCC()[okey()] || []).length; dropOcc(okey()); save("sales", true); logAct("seans", `${H().name} ${S.time}${isToday() ? "" : " (" + dd(sday()) + ")"} dolu işaretleri sıfırlandı`, { from: n + " dolu koltuk", to: "0" }); drawAll(); }, { yes: "Evet, sıfırla" });
/** yan yana n boş koltuk: aynı sayıya tekrar dokununca sıradaki uygun blok */
function pickBlock(n) {
  const h = H(); if (!h || !S.time) return toast("Salon ve seans seçin");
  const L = MS.findBlocks(h, n, occSet(S.hall, S.time)); if (!L.length) return toast(`${n} kişilik yan yana boş yer yok`);
  S.blockI = S.blockN === n ? (S.blockI + 1) % L.length : 0; S.blockN = n;
  S.sel = new Set(L[S.blockI]); fixCounts(); drawMap(); drawRight();
  toast(`${seatSort(h, S.sel).join(" ")} seçildi${L.length > 1 ? ` · başka yer için tekrar "${n}" (${S.blockI + 1}/${L.length})` : ""}`, 2600);
}

/* ---------- sağ panel ---------- */
const types = () => ST().ticketTypes;
function resetCounts(keepDav) { S.counts = {}; types().forEach(t => S.counts[t.id] = 0); S.firstManual = false;
  if (S.exch) { Object.assign(S.counts, S.exch.counts || {}); S.dav = S.exch.dav || 0; S.davCode = S.exch.davCode || ""; S.davPend = null; S.firstManual = true; return; }   // değişim: eski biletin türleri
  if (!keepDav) { S.dav = 0; S.davCode = ""; S.davPend = null; } fixCounts(); }
const pendTicket = () => S.davPend && D.invites.tickets.find(x => x.code === S.davPend.code);
/** tek dokunuş: seçili koltukların (davetiye dışındakiler) hepsi bu türden */
function allType(id) { types().forEach(t => S.counts[t.id] = 0); S.counts[id] = Math.max(0, S.sel.size - S.dav); S.firstManual = id !== types()[0].id; drawRight(); }
function fixCounts() { const f = types()[0]; if (!f || S.firstManual) return; const others = types().slice(1).reduce((a, t) => a + (S.counts[t.id] || 0), 0); S.counts[f.id] = Math.max(0, S.sel.size - others - S.dav); }
const ticketSum = () => types().reduce((a, t) => a + (S.counts[t.id] || 0) * priceOf(curTariff(), t.id), 0);
const paidN = () => types().reduce((a, t) => a + (S.counts[t.id] || 0), 0);
/** koltuk tipi farkları (yataklı, çift, VIP…): ücretli bilet sayısı kadar, en pahalı koltuklardan */
const curExtras = () => H() ? seatExtras(H(), [...S.sel], paidN()) : { total: 0, lines: [] };
const total = () => ticketSum() + curExtras().total;
const nSel = () => paidN() + S.dav;
function drawCounters() {
  $("#counters").innerHTML = types().map(t => `<div class="cnt"><div class="nm">${esc(t.name)}<small id="p_${t.id}"></small></div><button data-c="${t.id}" data-d="-1" aria-label="${esc(t.name)} azalt">−</button><div class="v" id="v_${t.id}" aria-live="polite" aria-label="${esc(t.name)} sayısı">0</div><button data-c="${t.id}" data-d="1" aria-label="${esc(t.name)} artır">+</button></div>`).join("")
    + `<div class="cnt dav"><div class="nm">Davetiye<small id="p_dav">₺0,00</small></div><button data-c="dav" data-d="-1">−</button><div class="v" id="v_dav">0</div><button data-c="dav" data-d="1">+</button></div>`;
  $$("#counters button").forEach(b => b.onclick = () => { const c = b.dataset.c, d = +b.dataset.d * (S.step || 1);   // adım: + / − birer, ikişer ya da üçer
    if (c === "dav") {
      const t = pendTicket(), max = t ? t.remaining : 99;
      if (d > 0 && S.dav >= max) return toast(`Davetiye ${t.code}: kalan hak ${max} kişi`);
      S.dav = Math.max(0, Math.min(max, S.dav + d)); if (!S.dav) { S.davCode = ""; S.davPend = null; }
    } else { S.counts[c] = Math.max(0, (S.counts[c] || 0) + d); if (c === types()[0].id) S.firstManual = true; }
    fixCounts(); drawRight(); });
  $("#allt").innerHTML = (types().length > 1 ? `<div class="ar"><span class="k">Hepsi:</span>${types().map(t => `<button data-all="${t.id}">${esc(t.name)}</button>`).join("")}</div>` : "")
    + `<div class="ar"><span class="k">Adım:</span>${[1, 2, 3].map(n => `<button data-step="${n}" class="${(S.step || 1) === n ? "on" : ""}" title="+ / − düğmeleri ${n} artırır / azaltır (grup gelince bir dokunuşta ${n} bilet)">${n}</button>`).join("")}</div>`;
  $("#blkbar").innerHTML = `<span class="k">Yan yana boş:</span>${[2, 3, 4, 5, 6, 8].map(n => `<button data-blk="${n}" title="${n} kişilik yan yana boş koltuk seç (tekrar dokununca başka yer)" aria-label="${n} kişilik yan yana boş koltuk bul">${n}</button>`).join("")}`;
  $$("#blkbar [data-blk]").forEach(b => b.onclick = () => pickBlock(+b.dataset.blk));
  $$("#allt [data-all]").forEach(b => b.onclick = () => { if (!S.sel.size) return toast("Önce koltuk seçin"); allType(b.dataset.all); });
  $$("#allt [data-step]").forEach(b => b.onclick = () => { S.step = +b.dataset.step; drawCounters(); drawRight(); });
}
function drawRight() {
  if (!$("#v_dav") || types().some(t => !$("#v_" + t.id))) drawCounters();
  types().forEach(t => { $("#v_" + t.id).textContent = S.counts[t.id] || 0; $("#p_" + t.id).textContent = money(priceOf(curTariff(), t.id)); });
  $("#v_dav").textContent = S.dav; $("#p_dav").textContent = S.davCode ? `₺0,00 · ${S.davCode}` : "₺0,00";
  const h = H(), ex = curExtras(), tt = S.sel.size && h ? seatTypeText(h, [...S.sel]) : "";
  $("#seatsel").innerHTML = S.sel.size && h ? esc(seatSort(h, S.sel).join(" · ")) + (tt ? `<small>${esc(tt)}</small>` : "") : "—"; $("#total").textContent = money(total());
  $("#extras").innerHTML = ex.total ? ex.lines.map(l => `<div><span>${esc(l.name)} farkı · ${l.n} × ${money(l.unit)}</span><b>+${money(l.unit * l.n)}</b></div>`).join("") : "";
  const n = nSel(), w = $("#swarn"), show = (icon, txt, cls = "") => { w.innerHTML = ic(icon) + `<span>${esc(txt)}</span>`; w.className = "swarn show " + cls; };
  if (S.sel.size && n !== S.sel.size) show("warn", `Dikkat: ${S.sel.size} koltuk seçili, ${n} bilet girildi.`);
  else if (S.davPend && S.dav) show("mail", `Davetiye ${S.davCode} · ${S.dav} kişi${S.sel.size ? "" : ": koltukları seçin"}. Hak, fiş basılınca düşülür; "Yeni" derseniz davetiye kullanılmamış kalır.`, "dv");
  else if (!S.sel.size && S.dav) show("mail", `Davetiye ${S.davCode} · ${S.dav} kişi: koltukları seçin.`, "dv");
  else w.className = "swarn";
  $("#print").disabled = !(S.sel.size && n && S.time);
  $("#reprint").disabled = !SALES().length;
  drawPay(); drawExch();
}
/** ödeme tipi: nakit / kart / havale (kapanış fişinde ayrılır) */
const payOn = () => mod("pay") && ST().sale.pay !== false;
/** ödeme dökümü gösterilsin mi: yalnızca ödeme tipi seçimi açıksa (kapalıyken eski satışların ödeme bilgisi dosyada kalır ama hiçbir yerde gösterilmez) */
const payVisible = () => payOn();
/** bir satışın ödeme adı; ödeme tipi kapalıysa boş */
const payName = s => s && s.pay && payOn() ? MS.PAY[s.pay] || "" : "";
function drawPay() {
  const el = $("#paycard"); if (!el) return; el.style.display = payOn() ? "" : "none"; if (!payOn()) return;
  if (!S.pay) S.pay = ST().sale.defaultPay || "nakit";
  $("#payseg").innerHTML = Object.entries(MS.PAY).map(([k, l]) => `<button data-pay="${k}" class="${S.pay === k ? "on" : ""}" aria-pressed="${S.pay === k}">${l}</button>`).join("");
  $$("#payseg button").forEach(b => b.onclick = () => { S.pay = b.dataset.pay; drawPay(); });
}
/** bilet değiştirme modu: eski bilet, fark */
function drawExch() {
  const el = $("#exbar"); if (!el) return;
  if (!S.exch) { el.className = "exbar"; el.innerHTML = ""; return; }
  const o = S.exch, d = total() - o.total;
  el.className = "exbar on";
  el.innerHTML = `<b>${ic("repeat")} Bilet değiştirme</b><div class="small">Eski bilet${o.no ? " #" + o.no : ""}: ${esc(o.hallName)} ${o.time}${o.bday !== today() ? " (" + dd(o.bday) + ")" : ""} · ${esc(o.seats.join(" "))} · ${money(o.total)}</div>
    <div class="small">Yeni seansı ve koltukları seçin; bilet türleri korunur. Fiş basılınca eski bilet "değişim" olarak kapanır, koltukları boşalır.</div>
    <div class="exd ${d > 0 ? "up" : d < 0 ? "dn" : ""}">${S.sel.size ? (d > 0 ? `Müşteriden alınacak fark: <b>${money(d)}</b>` : d < 0 ? `Müşteriye iade edilecek fark: <b>${money(-d)}</b>` : "Fark yok") : "Yeni koltukları seçin"}</div>
    <button class="btn sm" id="ex_x">Değiştirmekten vazgeç</button>`;
  $("#ex_x").onclick = () => { S.exch = null; S.day = null; S.sel.clear(); resetCounts(); S.time = nextTime(); drawAll(); toast("Değiştirme iptal edildi; eski bilet aynen geçerli"); };
}
/** Satış Kayıt'tan: satılmış bileti başka seansa / koltuğa taşı */
function startExchange(s) {
  if (!s || s.refundedAt) return;
  if (s.bday < today()) return toast("Geçmiş günün bileti değiştirilemez");
  if (!hallById(s.hallId)) return toast("Bu biletin salonu artık yok");
  S.exch = s; S.day = s.bday === today() ? null : s.bday; S.hall = s.hallId; S.time = s.time; S.tariff = null; S.sel.clear(); S.pay = s.pay || null; S.quote = undefined; S.tk = null;
  resetCounts(); go("satis"); toast("Bilet değiştirme: yeni seans ve koltukları seçin", 3500);
}
$("#markocc").onclick = () => { S.markOcc = !S.markOcc; $("#markocc").classList.toggle("on", S.markOcc); $("#markocc").setAttribute("aria-checked", String(S.markOcc)); };
$("#markocc").onkeydown = e => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); $("#markocc").click(); } };
$("#newsale").onclick = () => { const had = S.davPend && S.dav; if (S.exch) { S.exch = null; toast("Değiştirme iptal edildi"); } S.sel.clear(); S.blockN = 0; S.quote = undefined; S.tk = null; resetCounts(); drawAll(); if (had) toast("Davetiye kullanılmadı, hakkı duruyor"); };

/* ---------- yaş onayı aralığı: aynı film için sale.ageEvery saatte bir sorulur (0 = her satışta) ---------- */
const AGE_OK = {};
const ageDue = f => { const h = ST().sale.ageEvery ?? 6; if (!h) return true; const t = AGE_OK[f.id]; return !t || Date.now() - t >= h * 36e5; };

/* ---------- fiş ---------- */
function curReceipt() {
  const f = curFilm(), a = ageNum(f);
  if (S.quote === undefined) S.quote = randomReplik();          // önizlemede görülen replik basılır
  const V = ST().verify || {}, d = sday(), k = `${d}|${V.on ? 1 : 0}|${V.len}|${V.pos}|${V.rotate ? 1 : 0}|${V.mode}|${V.key}`;   // doğrulama no ve süs barkod da önizlemedekiyle aynı kalır
  if (!S.tk || S.tk.k !== k) S.tk = { k, vno: V.on ? MANTIK.dogrulama.makeNumber(V, d) : "", bar: (Math.random() * 4294967295) >>> 0 || 1 };
  return { vno: S.tk.vno, bar: S.tk.bar, hall: H(), time: S.time, film: f ? filmLabel(f) : "", seats: [...S.sel], ticketsText: countsText(S.counts, S.dav, S.davCode, curExtras().lines), totalText: money(total()), date: sday(),
    no: (D.sales.seq || 0) + 1, pay: payOn() && total() > 0 ? S.pay || ST().sale.defaultPay || "nakit" : "", age: a ? ageInfo(f.age).txt : "", quote: S.quote, counts: { ...S.counts }, dav: S.dav };
}
function saleReceipt(s) { const h = hallById(s.hallId) || { ...ST().halls[0], name: s.hallName };
  return { hall: h, time: s.time, film: s.film, seats: s.seats, ticketsText: countsText(s.counts, s.dav, s.davCode, s.extras), totalText: money(s.total), date: s.bday, no: s.no, pay: s.pay || "", age: s.age || "", counts: s.counts, dav: s.dav, at: s.at }; }
const printReceipt = o => ticketPrint(o);
$("#preview").onclick = () => { if (!S.time) return toast("Seans seçin"); showPreview(ticketHTML(curReceipt()), { requote: true }); };
$("#reprint").onclick = async () => { const s = [...SALES()].reverse().find(x => !x.refundedAt); if (!s) return toast("Kayıtlı fiş yok"); if (await printReceipt(saleReceipt(s))) logAct("tekrar baskı", `${s.hallName} ${s.time} ${s.seats.join(" ")}`); };
$("#print").onclick = async () => {
  const h = H();
  if (S.davPend) { const t = pendTicket(), st = t && invStatus(t);
    if (!t || st === "kullanildi" || st === "iptal") { S.dav = 0; S.davCode = ""; S.davPend = null; fixCounts(); drawRight(); return toast("Davetiye artık geçerli değil; davetiye satırı kaldırıldı"); }
    if (S.dav > t.remaining) { S.dav = t.remaining; fixCounts(); drawRight(); return toast(`Davetiye ${t.code}: kalan hak ${t.remaining} kişi; sayı düzeltildi, tekrar basın`); } }
  // basmadan önce dikkat gerektirenler tek pencerede sorulur
  const warn = [], n = nSel();
  if (n !== S.sel.size) warn.push(`${S.sel.size} koltuk seçili ama ${n} bilet girildi${curExtras().lines.length ? " (koltuk farkı yalnızca ücretli bilet sayısı kadar alınır)" : ""}.`);
  if (S.davCode) { const t = D.invites.tickets.find(x => x.code === S.davCode); if (t && t.limit && t.limit.halls && t.limit.halls.length && !t.limit.halls.includes(h.id))
    warn.push(`Davetiye ${t.code} yalnızca şu salonlarda geçerli: ${t.limit.halls.map(id => (hallById(id) || {}).name).join(", ")}.`); }
  if (!S.markOcc) warn.push(`"Yazdırınca koltukları dolu yap" kapalı: ${seatSort(h, S.sel).join(" ")} dolu işaretlenmeyecek.`);
  else if (ST().print.confirmOcc) warn.push(`${S.sel.size} koltuk dolu işaretlenecek: ${seatSort(h, S.sel).join(" ")}.`);
  // satış kapanışı: seans başlayalı süre dolduysa
  if (saleClosed(S.time)) { const l = lateBy(S.time);
    if (ST().sale.allowLate === false) return toast(`Satış kapandı: ${S.time} seansı ${l} dakika önce başladı (sınır ${ST().sale.closeAfter} dk). Ayarlar → İşletme ve satış → Satış kuralları.`, 6000);
    warn.push(`SATIŞ KAPANDI: ${S.time} seansı ${l} dakika önce başladı (sınır ${ST().sale.closeAfter} dk). Yine de satılsın mı?`); }
  const f = curFilm(), a = ageNum(f);
  const askAge = a && ST().sale.ageConfirm !== false && a >= (+ST().sale.ageMin || 13) && ageDue(f); if (askAge) warn.push(ageWarnText(f));
  if (SAVE_FAIL) warn.push(`DİKKAT: kayıtlar son denemede yazılamadı (${SAVE_FAIL.err}). Bellek takılı mı? Satış kaydedilemeyebilir.`);
  if (S.exch) { const d = total() - S.exch.total; warn.unshift(`Bilet değiştirme: eski bilet (${S.exch.hallName} ${S.exch.time} · ${S.exch.seats.join(" ")}) kapanır, yeni bilet basılır. ${d > 0 ? `Müşteriden ${money(d)} fark alın.` : d < 0 ? `Müşteriye ${money(-d)} iade edin.` : "Fark yok."}`); }
  if (warn.length) return confirmBox(warn.join("\n") + "\n\nFiş basılsın mı?", () => { if (askAge) AGE_OK[f.id] = Date.now(); doPrint(); }, { yes: saleClosed(S.time) ? "Yine de sat" : "Evet, bas", cls: "dark" });
  doPrint();
};
/* klavye kısayolları (satış ekranı): F1 fiş yazdır · F2 yeni · F3 seçimi temizle · F4 önizle · F5 son fiş */
document.addEventListener("keydown", e => {
  if (!$("#satis.on") || $$(".modal.on").length || !/^F[1-5]$/.test(e.key)) return;
  e.preventDefault();
  const b = { F1: "#print", F2: "#newsale", F3: "#clearSel", F4: "#preview", F5: "#reprint" }[e.key];
  if (b && !$(b).disabled) $(b).click();
});
async function doPrint() {
  $("#print").disabled = true; let ok = false; const o = curReceipt();
  try { ok = await printReceipt(o); } finally { $("#print").disabled = false; }
  if (!ok) { drawRight(); printFail(doPrint); return; }
  await recordSale(o);
}
/** fiş basıldıktan sonra satışı kaydeder (koltuklar, davetiye hakkı, değişim) */
async function recordSale(o) {
  const h = H();
  const tid = curTariff(), unit = {}; types().forEach(t => unit[t.id] = priceOf(tid, t.id));
  const counts = {}; types().forEach(t => { if (S.counts[t.id]) counts[t.id] = S.counts[t.id]; });
  D.sales.seq = (D.sales.seq || 0) + 1;
  const sale = { id: uid("s"), no: D.sales.seq, at: new Date().toISOString(), bday: sday(), okey: okey(), hallId: h.id, hallName: h.name, time: S.time, film: o.film, seats: seatSort(h, S.sel),
    counts, unit, dav: S.dav, davCode: S.davCode, tariff: tariffById(tid).name, total: total(), ...(() => { const ex = curExtras(); return ex.total ? { extras: ex.lines, extra: ex.total } : {}; })() };
  if (o.pay) sale.pay = o.pay; if (o.age) sale.age = o.age;
  if (S.exch) {                             // değişim: eski bilet kapanır, koltukları boşalır; yeni bilet ona bağlanır
    const old = SALES().find(x => x.id === S.exch.id);
    if (old && !old.refundedAt) { freeSeats(old); old.refundedAt = sale.at; old.refundReason = `Değişim → #${sale.no} ${h.name} ${S.time}${sale.bday !== today() ? " " + dd(sale.bday) : ""}`; old.exchangedTo = sale.id;
      sale.exchangeOf = old.id; sale.exchangeFrom = old.total; if (!sale.pay && old.pay && payOn()) sale.pay = old.pay;
      logAct("değişim", `#${old.no || "?"} → #${sale.no} · fark ${money(sale.total - old.total)}`, { from: `${old.hallName} ${old.time} ${dd(old.bday)} ${old.seats.join(" ")} ${money(old.total)}`, to: `${h.name} ${S.time} ${dd(sale.bday)} ${sale.seats.join(" ")} ${money(sale.total)}` }); }
    S.exch = null;
  }
  SALES().push(sale);
  if (S.markOcc) { const oc = occSet(S.hall, S.time); S.sel.forEach(x => oc.add(x)); OCC()[okey()] = [...oc]; }
  if (S.davPend && S.dav) {                 // davetiye hakkı ancak fiş basılınca düşülür
    const t = pendTicket();
    if (t) { const n = Math.min(S.dav, t.remaining); t.uses.push({ at: sale.at, by: S.davPend.by || "", n, hall: h.name, time: S.time, seats: sale.seats }); t.remaining -= n;
      sale.dav = n; await save("invites", true); logAct("davetiye", `Kullanıldı ${t.code} · ${n} kişi · ${h.name} ${S.time}${t.remaining ? ` (kalan ${t.remaining})` : ""}`); }
  }
  await save("sales", true);
  S.sel.clear(); S.blockN = 0; S.quote = undefined; S.tk = null; S.pay = null; resetCounts(); drawAll();
  announce(`Fiş ${sale.no} kaydedildi: ${sale.seats.length} koltuk, ${money(sale.total)}`);
  return sale;
}
const QUARTERS = []; for (let m = 9 * 60; m <= 23 * 60 + 45; m += 15) QUARTERS.push(fromMin(m)); for (let m = 0; m <= 2 * 60; m += 15) QUARTERS.push(fromMin(m));
$("#othertime").onclick = () => {
  const n = nowOrder(); $("#mq_t").textContent = `Başka seans saati seç (${isToday() ? "bugün" : longDate(sday())})`;
  $("#qg").innerHTML = QUARTERS.map(t => `<button class="${t === S.time ? "on" : ""} ${isToday() && seansOrder(t) < n - 10 ? "past" : ""}">${t}</button>`).join("");
  $$("#qg button").forEach(b => b.onclick = () => { S.time = b.textContent; (S.extraTimes[S.hall] = S.extraTimes[S.hall] || []).push(S.time); S.sel.clear(); resetCounts(true); $("#mq").classList.remove("on"); drawAll(); });
  $("#mq").classList.add("on");
};
$("#mqx").onclick = () => $("#mq").classList.remove("on");
function drawAll() { if (!H()) S.hall = ST().halls[0] && ST().halls[0].id; drawSalons(); drawTimes(); drawDay(); drawMap(); drawRight(); drawPM(); drawProfSel(); }
