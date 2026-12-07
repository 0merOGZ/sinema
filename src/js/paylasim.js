/* ===== v5.6: Paylaşım programı — Vizyon → Paylaşım programı (haftalık sosyal medya planı), Bugün → Bugün paylaş =====
   Mantık: src/mantik/paylasim.js. Ayar ve durumlar: ST().share. Görseli çalışan Ekran → Sosyal medya'da üretir; otomatik paylaşım yoktur. */
const PY = () => MANTIK.paylasim;
let ESHARE = null;
const SHR = () => (ST().share = PY().norm(ST().share));
const PY_TITLES = { sonhafta: ["SON HAFTA", "Kaçırmayın: bu hafta son gösterimler.", ["sonhafta"]], aile: ["ÇOCUK VE AİLE SEANSLARI", "Hafta sonu ailece sinema keyfi.", []], gece: ["GECE SEANSI", "Bu akşam gece seansı var.", []],
  sonkoltuk: ["SON KOLTUKLAR", "Bu seansta az sayıda koltuk kaldı.", []], halkgunu: ["HALK GÜNÜ", "Bugün bütün seanslar halk günü fiyatıyla.", ["halkgunu"]] };
/** haftanın programı (satıştaki önce) */
const pyProg = w => VZD().progs.filter(p => p.a <= w.b && p.b >= w.a).sort((a, b) => (b.active ? 1 : 0) - (a.active ? 1 : 0) || b.a.localeCompare(a.a))[0] || null;
/** vizyondaki gelecek filmler (bu haftanın programında olmayanlar) → [{ name, date }] */
function pySoon() {
  const t = today(), w = PY().weekOf(t), cur = pyProg(w), have = new Set(((cur || {}).films || []).map(x => x.f)), out = [], seen = new Set();
  for (const p of VZD().progs.filter(p => p.a > w.b).sort((a, b) => a.a.localeCompare(b.a))) for (const x of p.films || []) { const f = filmById(x.f);
    if (!f || have.has(f.id) || seen.has(f.id)) continue; seen.add(f.id); out.push({ name: f.name, date: new Date(p.a + "T12:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long" }) }); }
  return out;
}
/** plan girdisi: haftanın filmleri, seanslı günler, gece günleri, etkinlikler, Yakında, halk günü, dolu seanslar */
function pyCtx(w) {
  const p = pyProg(w), next = pyProg({ a: PY().addDays(w.b, 1), b: PY().addDays(w.b, 7) }), M = E_MEDIA(), so = EST().soc = MANTIK.sosyal.normSoc(EST().soc), t = today();
  const films = p ? (p.films || []).map(x => { const f = filmById(x.f) || {}; return { id: f.id || x.f, name: f.name || "", age: f.age || "", isNew: +x.week === 1, last: !!next && !(next.films || []).some(y => y.f === x.f),
    late: (p.rows || []).some(r => r.f === x.f && (r.late || []).length), konu: !!(M[fkey(f.name)] || {}).konu }; }).filter(f => f.name)
    : [...new Set(Object.values(schedOf(t)).flat().map(x => x.film).filter(Boolean))].map(filmById).filter(Boolean).map(f => ({ id: f.id, name: f.name, age: f.age || "", konu: !!(M[fkey(f.name)] || {}).konu }));
  const showDays = {}; for (let i = 0; i < 7; i++) { const d = PY().addDays(w.a, i); showDays[d] = Object.values(schedOf(d) || {}).some(a => (a || []).some(x => x.film)); }
  const evs = [...(so.evs || [])]; if (so.ev && so.ev.title && !evs.some(e => e.id && e.id === so.ev.id)) evs.push({ ...so.ev, id: so.ev.id || "guncel" });
  const halk = ST().tariffs.filter(x => /halk/i.test(x.name || "")).map(x => x.id), DT = ST().dayTariff || {};
  const hot = {}; if (t >= w.a && t <= w.b) { const n = nowOrder(); for (const h of ST().halls) for (const x of seansList(h.id, t)) { const tot = hallSeatCount(h), oc = (OCC()[`${t}|${h.id}|${x.t}`] || []).length, f = filmById(x.film);
    if (f && tot && seansOrder(x.t) > n && oc / tot >= .8) (hot[t] = hot[t] || []).push({ film: f.id, name: f.name, hall: h.name, t: x.t, pct: Math.round(oc / tot * 100) }); } }
  return { films, showDays, lateDays: p ? vzLateDays(p) : [], events: evs.map(e => ({ id: e.id, title: e.title, dates: (e.dates || []).map(d => d.d).filter(Boolean) })),
    soon: so.soon.filter(x => x.name).length ? so.soon.filter(x => x.name).map(x => x.name) : pySoon().map(x => x.name), halkDays: [0, 1, 2, 3, 4, 5, 6].filter(d => halk.includes(DT[d])), hot, today: t };
}
const pyPlan = w => PY().plan(w, pyCtx(w), SHR());
const PY_ST = { bekliyor: ["Bekliyor", ""], uretildi: ["Üretildi", "ok"], paylasildi: ["Paylaşıldı", "ok"], atlandi: ["Atlandı", ""] };
function pyMark(it, st) {
  const c = SHR(); if (st === "bekliyor") delete c.done[it.id]; else c.done[it.id] = { st, at: new Date().toISOString() };
  PY().prune(c, today()); saveST(); if (st !== "bekliyor") logAct("paylaşım", `${it.name}${it.refName ? " · " + it.refName : ""} (${dd(it.date)}): ${PY_ST[st][0].toLocaleLowerCase("tr-TR")}`);
}
/** Üret: Ekran → Sosyal medya bu maddeye göre ayarlanıp açılır */
function pyOpen(it) {
  if (!mod("ekran")) return toast("Ekran sekmesi kapalı (Ayarlar → Görünüm ve modüller)");
  pyApply(it); ESHARE = it; saveST(); go("ekran"); toast(`${it.name}: görseli üretin, paylaştıktan sonra "Paylaştım" deyin`, 5000);
}
/** Ekran → Sosyal medya ayarlarını maddeye göre kur (tür, boyut, film, etkinlik, bayram, hafta) */
function pyApply(it, base) {   // base: toplu üretimde başlangıçtaki sosyal ayar (güncel etkinlik arşivde değilse oradan)
  eMigrate(); const E = EST(), so = E.soc; E.tpl = "sosyal"; so.kind = it.kind; so.size = it.size; so.title = ""; so.badges = [];
  const film = it.ref && filmById(it.ref), key = film ? fkey(film.name) : "";
  if (it.kind === "film" || it.kind === "konu") { if (key) so.film = key; so.title = it.key === "yeni" ? "YENİ FİLM" : ""; if (it.key === "yeni") so.badges = ["yeni"]; }
  if (it.kind === "hatirlatma") { const T = PY_TITLES[it.key] || ["HATIRLATMA", "", []]; so.rem = { title: T[0], text: T[1] + (it.note && it.key === "sonkoltuk" ? " " + it.note.replace(/ · %\d+ dolu/, "") : ""), film: key }; so.badges = [...T[2]]; }
  if (it.kind === "etkinlik") { const b = base && base.ev, e = (so.evs || []).find(x => x.id === it.ref) || (b && b.title && (b.id || "guncel") === it.ref ? b : null); if (e) so.ev = clone(e); }
  if (it.kind === "bayram" && it.ref) { so.bay.preset = it.ref; so.bay.msg = ""; }
  if (it.kind === "yakinda" && !so.soon.some(x => x.name)) so.soon = pySoon().slice(0, 6);
  if (it.kind === "haftalik") { const p = pyProg(PY().weekOf(it.date)); if (p) E.vzProg = p.id; }
}
/* ---------- v5.7: haftanın paylaşımlarını toplu üret ----------
   Bekleyen her madde kendi ayarıyla (tür, boyut, film, etkinlik) sırayla görsele çevrilir; görsel ve paylaşım metni Ekran'ın çıktı klasöründe "Paylasim_<hafta>" klasörüne yazılır.
   Hareketli hikâye (MP4) seçiliyse toplu üretimde PNG yapılır. Afişi ya da içeriği eksik maddeler atlanır ve listelenir. Ekran'daki ayarlar sonunda eski haline döner. */
function pyNeed(it) {
  const M = E_MEDIA(), f = it.ref && filmById(it.ref), m = f ? M[fkey(f.name)] || {} : {}, so = EST().soc;
  if ((it.kind === "film" || it.kind === "konu") && !f) return "film bulunamadı";
  if ((it.kind === "film" || it.kind === "konu") && !m.poster) return "afiş yok (Ekran → Filmler)";
  if (it.kind === "konu" && !m.konu) return "konu yazısı yok";
  if (it.kind === "bugun" && it.date !== today()) return "günün seansları gününde üretilir";
  if (it.kind === "etkinlik" && !(so.ev && so.ev.title && ((so.ev.id || "guncel") === it.ref || (so.evs || []).some(x => x.id === it.ref)))) return "etkinlik bulunamadı";
  if (it.kind === "yakinda" && !so.soon.some(x => x.name && (M[fkey(x.name)] || {}).poster)) return "yakında filmlerinin afişi yok";
  return "";
}
const pyBulkList = items => items.filter(it => PY().stateOf(SHR(), it.id) === "bekliyor");
async function pyBulk(items) {
  if (!mod("ekran")) return toast("Ekran sekmesi kapalı (Ayarlar → Görünüm ve modüller)");
  if (typeof EBUSY !== "undefined" && EBUSY) return toast("Ekran stüdyosu şu an başka bir üretim yapıyor");
  const L = pyBulkList(items); if (!L.length) return toast("Bu hafta bekleyen paylaşım yok");
  eMigrate(); const E = EST(), keep = { tpl: E.tpl, soc: clone(E.soc), vzProg: E.vzProg }, fmt = /^(png|jpg)$/.test(E.soc.fmt) ? E.soc.fmt : "png", sub = `Paylasim_${PY().weekOf(L[0].date).a}`;
  const done = [], skip = [], cancel = { on: false };
  const row = (it, st, cls = "") => `<tr><td style="white-space:nowrap"><b>${esc(DSH[dow(it.date)])}</b> ${esc(dd(it.date).slice(0, 5))}</td><td>${esc(it.name)}${it.refName ? " · " + esc(it.refName) : ""}</td><td><span class="pill ${cls}">${esc(st)}</span></td></tr>`;
  const paint = (i, msg) => { const b = $("#pyb_l"); if (!b) return; b.innerHTML = L.map((it, k) => { const d = done.find(x => x.it === it), s = skip.find(x => x.it === it);
      return row(it, d ? "Üretildi" : s ? "Atlandı: " + s.why : k === i ? msg || "Üretiliyor…" : "Sırada", d ? "ok" : s ? "warn" : ""); }).join("");
    const bar = $("#pyb_bar"); if (bar) bar.style.width = Math.round((done.length + skip.length) / L.length * 100) + "%"; };
  modal(`<div class="mh"><b>${ic("image")} Haftanın paylaşımları (${L.length})</b></div>
    <div class="small" style="margin-bottom:8px">Görseller ve paylaşım metinleri <b>${esc(sub)}</b> klasörüne kaydediliyor (${fmt.toUpperCase()}). Paylaşmak yine sizde.</div>
    <div class="tscroll" style="max-height:50vh"><table class="pytbl"><tbody id="pyb_l"></tbody></table></div><div class="ekbar"><i id="pyb_bar" style="width:0"></i></div>
    <div class="row2" style="margin-top:12px" id="pyb_btn"><button class="btn" id="pyb_x">Durdur</button></div>`, 720);
  $("#mg_box").dataset.lock = "1"; $("#pyb_x").onclick = () => { cancel.on = true; $("#pyb_x").disabled = true; $("#pyb_x").textContent = "Durduruluyor…"; };
  EBUSY = true; let err = null;
  try {
    for (let i = 0; i < L.length && !cancel.on; i++) { const it = L[i]; paint(i);
      pyApply(it, keep.soc); const why = pyNeed(it); if (why) { skip.push({ it, why }); continue; }
      const cfg = eCfg(); cfg.anim = false;
      if ((it.kind === "haftalik" || it.kind === "bugun") && !(cfg.vz && cfg.vz.films.length)) { skip.push({ it, why: "programda film yok" }); continue; }
      const r = await eImage(cfg, fmt), base = `${it.date}_${(it.time || "").replace(":", "")}_${eSocName(cfg)}`.replace(/_+/g, "_");
      const w = await window.db.outWrite(E.outDir || "", `${base}.${fmt}`, r.data, false, sub);
      if (!w.ok) throw new Error(`Dosya yazılamadı (${w.err}). Çıktı klasörü / USB bellek takılı ve yazılabilir mi kontrol edin.`);
      await window.db.outWrite(E.outDir || "", `${base}_metin.txt`, new TextEncoder().encode("\ufeff" + eCaption(cfg).replace(/\n/g, "\r\n")), false, sub);
      done.push({ it, file: w.file }); pyMark(it, "uretildi"); }
  } catch (e) { err = e; try { window.db.logError("paylaşım", e.stack || String(e)); } catch (x) {} }
  finally { EBUSY = false; E.tpl = keep.tpl; E.soc = keep.soc; E.vzProg = keep.vzProg; saveST(); delete $("#mg_box").dataset.lock; }
  paint(-1, "Sırada"); if (done.length) logAct("paylaşım", `Toplu üretim: ${done.length} görsel${skip.length ? `, ${skip.length} atlandı` : ""}`);
  $("#pyb_btn").innerHTML = `<span class="small ${err ? "warn" : ""}" style="flex:1">${err ? esc(errText(err, "video")) : `${done.length} görsel üretildi${skip.length ? `, ${skip.length} madde atlandı` : ""}${cancel.on ? " (durduruldu)" : ""}.`}</span>
    ${done.length ? `<button class="btn dark" id="pyb_o">${ic("folder")}Klasörü aç</button>` : ""}<button class="btn" id="pyb_c">Kapat</button>`;
  if ($("#pyb_o")) $("#pyb_o").onclick = () => window.db.revealFile(done[0].file);
  $("#pyb_c").onclick = () => { closeModal(); if ($("#vizyon.on") && VZT === "paylasim") drawShare(); if ($("#bugun.on")) drawBugun(); };
}
/** üretim bitince: maddeyi "üretildi" yap */
function pyProduced() { if (!ESHARE) return; const it = ESHARE; if (PY().stateOf(SHR(), it.id) === "bekliyor") pyMark(it, "uretildi"); }
const pyRow = (it, opt = {}) => { const st = PY().stateOf(SHR(), it.id), late = st === "bekliyor" && it.date < today();
  return `<tr class="${st === "atlandi" ? "past" : ""}"><td style="white-space:nowrap">${opt.noDate ? "" : `<b>${esc(DSH[dow(it.date)])}</b> ${esc(dd(it.date).slice(0, 5))} `}${esc(it.time || "gün içinde")}</td>
    <td><b>${esc(it.name)}</b>${it.refName ? ` · ${esc(it.refName)}` : ""}${it.note ? `<div class="small">${esc(it.note)}</div>` : ""}</td><td class="small">${esc(MANTIK.sosyal.KINDS[it.kind] ? MANTIK.sosyal.KINDS[it.kind][0] : it.kind)} · ${esc((MANTIK.sosyal.SIZES[it.size] || [0, 0, it.size])[2])}</td>
    <td><span class="pill ${late ? "warn" : PY_ST[st][1]}">${late ? "Gecikti" : PY_ST[st][0]}</span></td>
    <td style="white-space:nowrap">${st === "paylasildi" || st === "atlandi" ? `<a class="lnk" data-pyu="${esc(it.id)}">Geri al</a>` : `<button class="btn sm dark" data-pyo="${esc(it.id)}">Üret</button> <button class="btn sm" data-pyd="${esc(it.id)}">Paylaştım</button> <a class="lnk" data-pyx="${esc(it.id)}">Atla</a>`}</td></tr>`; };
function pyBind(items, redraw) {
  const by = id => items.find(x => x.id === id);
  bind("[data-pyo]", "onclick", e => { const it = by(e.dataset.pyo); if (it) pyOpen(it); });
  bind("[data-pyd]", "onclick", e => { const it = by(e.dataset.pyd); if (it) { pyMark(it, "paylasildi"); redraw(); } });
  bind("[data-pyx]", "onclick", e => { const it = by(e.dataset.pyx); if (it) { pyMark(it, "atlandi"); redraw(); } });
  bind("[data-pyu]", "onclick", e => { const it = by(e.dataset.pyu); if (it) { pyMark(it, "bekliyor"); redraw(); } });
}
/** Vizyon → Paylaşım programı */
function drawShare() {
  const c = SHR(), P = PY(), t = today(), w1 = P.weekOf(t), w2 = P.weekOf(P.addDays(w1.b, 1)), body = $("#vbody");
  const L1 = pyPlan(w1), L2 = pyPlan(w2), all = [...L1, ...L2], dsel = (k, s) => `<span class="pydays">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button class="${s.days.includes(d) ? "on" : ""}" data-pyday="${k}|${d}" aria-pressed="${s.days.includes(d)}">${DSH[d]}</button>`).join("")}</span>`;
  const auto = { sonkoltuk: "dolu seans olduğunda", bayram: "sabit tarihli özel günlerde", halkgunu: "halk günü tarifeli günlerde" };
  const tbl = L => L.length ? `<div class="tscroll"><table class="pytbl"><thead><tr><th>Gün</th><th>Paylaşım</th><th>Şablon</th><th>Durum</th><th></th></tr></thead><tbody>${L.map(it => pyRow(it)).join("")}</tbody></table></div>` : `<div class="small">Bu hafta için paylaşım çıkmadı (programda film, etkinlik ya da seçili tarz yok).</div>`;
  body.innerHTML = `<div class="rgrid" style="grid-template-columns:minmax(0,1.25fr) minmax(320px,1fr);align-items:start">
    <div>${box(`Bu hafta · ${esc(vzRangeText(w1))}`, (pyBulkList(L1).length && mod("ekran") ? `<div class="inl" style="margin-bottom:8px"><button class="btn dark" id="py_all">${ic("image")}Bu haftanın hepsini üret (${pyBulkList(L1).length})</button><span class="small">Bekleyen maddeler sırayla görsel ve paylaşım metni olarak bir klasöre kaydedilir.</span></div>` : "") + tbl(L1))}${box(`Gelecek hafta · ${esc(vzRangeText(w2))}`, tbl(L2))}</div>
    ${box("Paylaşım tarzları", `<label class="inl"><input type="checkbox" id="py_on" ${c.on ? "checked" : ""}> Bugün ekranında "Bugün paylaş" kartını göster</label>
      <div class="inl" style="margin:10px 0"><span class="small">Hazır seçim</span><div class="seg mini" id="py_pre">${Object.entries(P.PRESETS).map(([k, [n]]) => `<button data-v="${k}" class="${c.preset === k ? "on" : ""}">${n}</button>`).join("")}${c.preset === "ozel" ? `<button class="on" disabled>Özel</button>` : ""}</div></div>
      <div class="pyst">${Object.keys(P.STYLES).map(k => { const s = P.styleOf(c, k);
        return `<div class="pys ${s.on ? "on" : ""}"><label class="inl"><input type="checkbox" data-pyon="${k}" ${s.on ? "checked" : ""}><b>${esc(s.name)}</b></label><div class="small">${esc(P.STYLES[k][1])}</div>
          ${s.on ? `<div class="inl" style="flex-wrap:wrap;margin-top:4px">${auto[k] ? `<span class="small">Kendiliğinden: ${auto[k]}</span>` : dsel(k, s)}${k === "sonkoltuk" ? "" : `<input type="time" data-pytm="${k}" value="${esc(s.time)}" aria-label="Saat" style="max-width:110px;flex:none">`}
          <select data-pysz="${k}" aria-label="Boyut" style="max-width:150px">${Object.entries(MANTIK.sosyal.SIZES).map(([v, [, , n]]) => `<option value="${v}" ${s.size === v ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></div>` : ""}</div>`; }).join("")}</div>
      <div class="hint">Program her vizyon haftası (Cuma–Perşembe) film programına bakar: yeni giren film, son haftası olan film, gece seansı, önümüzdeki günlerin etkinlikleri (Ekran → Sosyal medya → Etkinlik arşivi). <b>Üret</b> Ekran'ı hazır ayarlarla açar; görseli paylaştıktan sonra <b>Paylaştım</b> deyin. Otomatik paylaşım yapılmaz.</div>`)}</div>`;
  const re = () => { saveST(); drawShare(); }, own = (k, fn) => { const s = P.styleOf(c, k); c.styles[k] = { ...(c.styles[k] || {}), on: s.on, days: s.days, time: s.time, size: s.size }; fn(c.styles[k]); c.preset = "ozel"; re(); };
  $("#py_on").onchange = e => { c.on = e.target.checked; re(); };
  $$("#py_pre button").forEach(b => b.onclick = () => { if (b.disabled) return; c.preset = b.dataset.v; c.styles = {}; re(); });
  bind("[data-pyon]", "onchange", e => own(e.dataset.pyon, o => { o.on = e.checked; }));
  bind("[data-pyday]", "onclick", e => { const [k, d] = e.dataset.pyday.split("|"); own(k, o => { o.days = o.days.includes(+d) ? o.days.filter(x => x !== +d) : [...o.days, +d]; }); });
  bind("[data-pytm]", "onchange", e => own(e.dataset.pytm, o => { o.time = e.value; }));
  bind("[data-pysz]", "onchange", e => own(e.dataset.pysz, o => { o.size = e.value; }));
  pyBind(all, drawShare);
  if ($("#py_all")) $("#py_all").onclick = () => pyBulk(L1);
}
/** Bugün → Bugün paylaş: bugünün maddeleri ve bu haftanın gecikenleri */
function bugunShare() {
  const c = SHR(); if (!c.on || !mod("ekran")) return ""; const t = today(), L = pyPlan(PY().weekOf(t)).filter(it => it.date === t || (it.date < t && PY().stateOf(c, it.id) === "bekliyor"));
  return `<div class="card" id="bg_share"><h3>Bugün paylaş ${L.filter(x => PY().stateOf(c, x.id) === "bekliyor").length ? `<span class="nbadge on">${L.filter(x => PY().stateOf(c, x.id) === "bekliyor").length}</span>` : ""}</h3>
    ${L.length ? `<div class="tscroll"><table class="pytbl"><tbody>${L.map(it => pyRow(it, { noDate: it.date === t })).join("")}</tbody></table></div>` : `<div class="small">Bugün paylaşım yok.</div>`}
    <div class="small" style="margin-top:6px"><a class="lnk" id="bg_shp">Paylaşım programı</a></div></div>`;
}
function bugunShareBind() {
  if (!$("#bg_share")) return; const t = today(); pyBind(pyPlan(PY().weekOf(t)), drawBugun);
  $("#bg_shp").onclick = () => { VZT = "paylasim"; go("vizyon"); };
}
