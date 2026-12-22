/* ===== v5.1: Ekran içerikleri — televizyon ve monitörler için video (MP4) / afiş (PNG, JPG) üretimi ===== */
const EST = () => ST().studio;
const ETPL = { dikey: ["Dikey film kartı", "Dikey monitör: ad, fragman, afiş, salon ve saatler; düzeni seçilebilir"], yatay: ["Yatay film", "Televizyon: afiş, fragman ve saatler yan yana"],
  duvar: ["Afiş duvarı", "Lobi: 3–6 film yan yana; kırpılmamış afiş, büyük saatler"],
  izgara: ["Fragman ızgarası", "Televizyon: 3 / 4 / 6 / 9 film; fragman, film kartı ya da afiş"], vitrin: ["Kaydırmalı vitrin", "Seçilen filmler sırayla yana kayarak gelir"],
  program: ["Vizyon programı", "Metin odaklı: bütün filmler, salonlar ve saatler (Vizyon sekmesinden)"],
  pano: ["Program panosu", "Sıradaki seanslar, gün ızgarası, salon panosu, zaman çizelgesi, salon kapısı, kampanya…"],
  sosyal: ["Sosyal medya", "Instagram ve diğerleri: kare, dikey, hikâye, yatay; paylaşım metni ve etiketler"] };
const EFMT = { mp4: ["MP4 · uyumlu", "H.264, 30 kare/sn — çoğu TV ve USB oynatıcı"], mp4eski: ["MP4 · eski TV", "720p, en basit profil"], png: ["PNG", "durağan afiş"], jpg: ["JPG", "durağan afiş (TV fotoğraf gösterici)"], pdf: ["PDF", "yazdırmak / paylaşmak için"] };
const ELANGS = ["Dublaj", "Altyazılı", "Orijinal", "TR Dublaj", "3D Dublaj", "3D Altyazılı"];
let EBUSY = false, EPV = null, ELIVE = null, EMF = null;
const EOPEN = new Set();
const fkey = n => trLow(String(n || "").trim());
const medyaURL = m => m ? `medya://f/${encodeURIComponent(m.name)}?v=${m.size || 0}` : "";
const hallShort = n => { const m = /(\d+)/.exec(n || ""); return m ? "S" + m[1] : String(n || "").slice(0, 3).toLocaleUpperCase("tr-TR"); };
const eSortT = ts => [...new Set((ts || []).map(normT).filter(Boolean))].sort((a, b) => seansOrder(a) - seansOrder(b));
/** v5.8: film şablonlarının saat kaynağı olan vizyon programı (taslak dahil) ya da null = bugünün satış programı */
const eFsrcProg = () => { const E = EST(); return E.src !== "ext" && E.fsrc ? VZD().progs.find(x => x.id === E.fsrc) || null : null; };
/** program kaynağı: gişeden alınan dosya, seçilen vizyon programı (hafta ya da tek gün) ya da bugünün satış programı */
function eProgram() {
  const E = EST(); if (E.src === "ext" && E.ext) return E.ext;
  const halls = ST().halls.map(h => ({ id: h.id, name: h.name })), p = eFsrcProg();
  if (p) { const d = E.fday && MV.covers(p, E.fday) ? E.fday : null, ids = new Set((p.films || []).map(x => x.f)), sch = {};
    for (const r of p.rows || []) { if (!r.hall || !ids.has(r.f)) continue; const L = sch[r.hall] = sch[r.hall] || [], lang = r.lang || (filmById(r.f) || {}).lang || "";
      for (const t of d ? MV.rowTimes(p, r, d, vzBH()) : r.times || []) L.push({ t, film: r.f, lang });
      if (!d) for (const t of r.late || []) if (!(r.times || []).includes(t)) L.push({ t, film: r.f, lang, late: true }); }
    return { films: ST().films.filter(f => ids.has(f.id)), halls, schedule: sch, prog: p, day: d };
  }
  return { films: ST().films, halls, schedule: schedOf(today()) };
}
/** v5.8: listede tutulacak filmler — bugünün programı, sabit program ve son 2 haftada biten / gelecek vizyon programları */
function eRecentIds() {
  const t = today(), lim = addDays(t, -14), out = new Set();
  for (const L of Object.values(schedOf(t) || {})) for (const x of L || []) if (x.film) out.add(x.film);
  for (const L of Object.values(ST().schedule || {})) for (const x of L || []) if (x.film) out.add(x.film);
  for (const p of VZD().progs) if (p.b >= lim) for (const x of p.films || []) out.add(x.f);
  return out;
}
/** v5.8: medya anahtarı — yazılışı farklı aynı film (ör. "2 Aile Arasında" / "AİLE ARASINDA 2") aynı afişi kullanır */
function eMediaKey(name) { const k = fkey(name), M = E_MEDIA(); if (M[k]) return k; const fk = MV.filmKey(name); return Object.keys(M).find(x => MV.filmKey(x) === fk) || k; }
/** gece seansı açıklaması (bütün program gösterilirken): "* yalnızca Cuma ve Cumartesi" */
const eLateNote = () => { const P = eProgram(); if (!P.prog || P.day) return ""; const L = vzLateDays(P.prog); return L.length ? "* yalnızca " + [1, 2, 3, 4, 5, 6, 0].filter(d => L.includes(d)).map(d => DAYS[d]).join(", ") : ""; };
const eMediaFor = name => E_MEDIA()[eMediaKey(name)] || {};
/** v5.0'daki tek satırlık "saatleri elle yaz" metni → salon satırları ("SALON 4 · DUBLAJ 11:00 15:30 / SALON 2 20:00") */
function eMigrate() {
  const E = EST(); if (!E.rows) E.rows = {}; if (!E.lay) E.lay = {}; for (const k of ["dikey", "yatay"]) if (!E.lay[k]) E.lay[k] = clone(EM.LAY_DEF[k]);
  if (!E.layP) E.layP = { dikey: "dengeli", yatay: "afissol" }; if (!E.brand) E.brand = { on: false, pos: "alt", sub: "", logo: null, white: true };
  if (E.theme === undefined) E.theme = ""; if (!E.pLay) E.pLay = "liste"; if (!E.tbox) E.tbox = "duz"; if (!E.foot) E.foot = { phone: true, addr: false, txt: "" };
  E.soc = MANTIK.sosyal.normSoc(E.soc);
  if (E.times && Object.keys(E.times).length) {
    for (const [k, txt] of Object.entries(E.times)) if (!E.rows[k]) E.rows[k] = String(txt).split(/\n|\//).map(l => {
      const ts = (l.match(/\b\d{1,2}[:.]\d{2}\b/g) || []).map(normT).filter(Boolean), head = l.split(/\b\d{1,2}[:.]\d{2}\b/)[0].replace(/[·,\-–\s]+$/, "").trim(), [hall, lang] = head.split(/\s*·\s*/);
      return { hall: hall || "", lang: lang || "", times: ts }; }).filter(r => r.hall || r.times.length);
    E.times = {};
  }
}
function eFilms(all) {
  const P = eProgram(), M = E_MEDIA(), R = EST().rows || {}, out = [], keep = all || P.prog || EST().src === "ext" ? null : eRecentIds();
  for (const f of P.films || []) {
    if (keep && !keep.has(f.id)) continue;
    const groups = []; for (const h of P.halls || []) { const by = {};
      for (const x of (P.schedule[h.id] || [])) if (x.film === f.id) { const g = by[x.lang || ""] = by[x.lang || ""] || { t: [], l: [] }; (x.late ? g.l : g.t).push(x.t); }
      for (const [lang, g] of Object.entries(by)) groups.push({ hall: h.name, short: hallShort(h.name), lang, times: eSortT(g.t), late: eSortT(g.l) }); }
    const k = eMediaKey(f.name), man = (R[k] || []).filter(r => r.hall || (r.times || []).length);
    out.push({ key: k, name: f.name, age: f.age || "", cw: MANTIK.sosyal.cwList(f.cw), format: f.format || "", lang: f.lang || "", dur: f.dur || 0, prog: groups, week: eWeekOf(f.id), genre: f.genre || (M[k] || {}).genre || "", orig: (M[k] || {}).orig || "", manual: man.length > 0, m: M[k] || {},
      groups: man.length ? man.map(r => ({ hall: r.hall || "", short: hallShort(r.hall), lang: r.lang || "", times: eSortT(r.times) })) : groups });
  }
  return out;
}
const E_MEDIA = () => EST().media || (EST().media = {});
/* v5.9.1: her şablon hem televizyon hem sosyal medya için —
   Ekran şablonu "Kullanım: Sosyal medya" ile sosyal boyutta (kare, 4:5, 9:16, 16:9) üretilir;
   sosyal medya şablonu "Kullanım: Televizyon" ile döndürülür, kenar payı alır, eski TV MP4'ü seçilebilir */
const eSocUse = E => E.tpl !== "sosyal" && E.use === "sosyal";
const eSzOf = E => MANTIK.sosyal.SIZES[E.ssz] ? E.ssz : "kare";
const eSocTV = E => E.tpl === "sosyal" && E.soc.use === "tv";
/** çıktı çözünürlüğü (önizleme dışında): sosyal boyutlar 1080 tabanlı, eski TV MP4'ü 720p */
const eOutRes = E => E.tpl === "sosyal" ? (E.soc.fmt === "mp4eski" ? "720" : "1080") : E.fmt === "mp4eski" ? "720" : eSocUse(E) ? "1080" : E.res;
const eKind = E => eSocUse(E) ? (MANTIK.sosyal.isPortrait(eSzOf(E)) || eSzOf(E) === "kare" ? "dikey" : "yatay") : E.tpl === "dikey" || (["vitrin", "program", "duvar", "pano"].includes(E.tpl) && E.vdir === "dikey") ? "dikey" : "yatay";
const TSN = () => MANTIK.tasarim;
/** v5.9 D3: ekranda görünen ad (kısa ad + büyük harf kuralı; film başına ya da genel) */
function eNu(name, key) { const m = E_MEDIA()[key || eMediaKey(name)] || {}; return TSN().caps(m.disp || name, m.caps || EST().caps || "", false); }
/** v5.9 D8 / TS8: bilgi satırı ("3D · 149 dk · 2. hafta"); dil salon etiketinde olduğu için yazılmaz */
function eInfo9(f) {
  const I = { ...TSN().INFO_DEF, ...(EST().info || {}) }, out = [];
  if (I.orig && f.orig) out.push(f.orig);
  if (I.fmt && f.format) out.push(String(f.format).toLocaleUpperCase("tr-TR")); if (I.dur && f.dur) out.push(f.dur + " dk"); if (I.genre && f.genre) out.push(f.genre);
  if (I.week) { const nw = eNewOf(f.name, f.week); if (nw) out.push("YENİ"); else if (+f.week > 1) out.push(f.week + ". hafta"); }
  if (I.exit && f.dur) { const t = (f.groups || []).flatMap(g => g.times || [])[0]; const e = t && TSN().exitTime(t, f.dur, +ST().preShow || 0, eMolaMin(t)); if (e) out.push(`${t} → ${e}`); }
  if (I.feat) { const hs = new Set((f.groups || []).map(g => g.hall)); const ft = ST().halls.filter(h => hs.has(h.name)).flatMap(h => eHallFeat(h)); if (ft.length) out.push([...new Set(ft)].join(" · ")); }
  return out.join(" · ");
}
/** seansta mola var mı (Ayarlar → mola); dakika */
const eMolaMin = t => { try { return typeof hasMola === "function" && hasMola(t) ? +((ST().mola || {}).min || 10) : 0; } catch (e) { return 0; } };
/** salon özellikleri (koltuk türlerinden: VIP, çift koltuk…) */
const eHallFeat = h => { const T = seatTypes(), out = []; for (const k of ["vip", "bed", "dis"]) if ((h[k] || []).length && T[k]) out.push(T[k].name); if ((h.pairs || []).length && T.pair) out.push(T.pair.name); return out; };
/** filmin vizyon haftası (satıştaki / seçilen vizyon programından) */
/** v5.9.2: YENİ rozeti; film başına elle seçilebilir (Filmler kartı → YENİ rozeti). "yok": hiç gösterme, "yeni": 7 gün göster, boş: vizyon haftası 1 ise */
function eNewOf(name, week) { const m = E_MEDIA()[eMediaKey(name || "")] || {}; if (m.nw === "yok") return false; if (m.nw === "yeni" && (!m.nwTo || m.nwTo >= today())) return true; return +week === 1; }
function eWeekOf(id) { try { const p = eFsrcProg() || MV.progFor(VZD().progs, today()); const x = p && (p.films || []).find(y => y.f === id); return x ? +x.week || 0 : 0; } catch (e) { return 0; } }
function eBrand() {
  const E = EST(), B = E.brand || {}, b = ST().brand;
  return { on: !!B.on, pos: B.pos || "alt", name: [b.cinema, b.branch].filter(Boolean).join(" · "), sub: B.sub || "", logo: B.logo ? medyaURL(B.logo) : (typeof LOGO !== "undefined" && LOGO) || D.meta.logo || "", white: B.white !== false };
}
const eCfgFilm = f => ({ key: f.key, name: f.name, nu: eNu(f.name, f.key), age: f.age, cw: f.cw || [], dur: f.dur, groups: f.groups, poster: medyaURL(f.m.poster), trailer: medyaURL(f.m.trailer), crop: f.m.crop, focus: f.m.focus ?? 30, fx: f.m.fx ?? 50, zoom: f.m.zoom ?? 100, format: f.format || "", lang: f.lang || "",
  isNew: eNewOf(f.name, f.week), info9: eInfo9(f), genre: f.genre || "", orig: f.orig || "", tIn: f.m.tIn ?? null, tOut: f.m.tOut ?? null, tAuto: (f.m.info || {}).tAuto ?? null, cover: f.m.cover ?? (f.m.info || {}).cover ?? null });
function eCfg(over = {}) {
  eMigrate(); const E = EST(), all = eFilms(), sel = (E.films || []).map(k => all.find(f => f.key === k)).filter(Boolean);
  const pool = E.tpl === "program" ? [] : E.tpl === "pano" ? all.filter(f => f.groups.length || f.m.poster) : E.tpl === "izgara" || E.tpl === "vitrin" || E.tpl === "duvar" ? (sel.length ? sel : all.filter(f => E.tpl === "duvar" ? f.m.poster || f.groups.length : f.m.trailer || f.m.poster)) : [all.find(f => f.key === E.one) || all.find(f => f.m.trailer || f.m.poster) || all[0]].filter(Boolean);
  const fmt = over.fmt || E.fmt, rotOK = eKind(E) === "dikey";
  const c = { tpl: E.tpl, res: fmt === "mp4eski" ? "720" : E.res, rot: rotOK ? (E.rot === true ? "cw" : E.rot || "") : "", look: E.look, accent: E.accent, font: E.font || "Segoe UI", titleK: +E.titleK || 100,
    ratio: E.ratio || "169", cw: +E.cw || 0, ch: +E.ch || 0, safe: +E.safe || 0, vdir: E.vdir || "yatay", grid: +E.grid || 6, cell: E.cell || "fragman", empty: E.empty || "ortala", slide: +E.slide || 8,
    posterFit: E.posterFit, trailerFit: E.trailerFit, lay: E.lay, brand: eBrand(), films: pool.map(eCfgFilm), lateNote: eLateNote(), vz: E.tpl === "program" ? eFootVz(E, vzPoster(E)) : null,
    theme: E.theme || "", pLay: E.pLay, tbox: E.tbox, icons: eIcons(),
    deco: E.deco || "", tagS: E.tagS || "ok", titleS: E.titleS || "duz", lateMark: E.lateMark || "✱", skip: E.skip ?? 6, dynFit: E.dynFit || "", wcol: +E.wcol || 0, bleed: E.bleed !== false,
    ticker: E.ticker || "", clockOn: E.clock !== false, dayInfo: eDayInfo(), trans: E.trans || "kay",
    board: E.board || "siradaki", pano: ePanoCfg(E, all), noHall: !!E.noHall, info: { ...TSN().INFO_DEF, ...(E.info || {}) }, comp: E.tpl === "dikey" || E.tpl === "yatay" || E.tpl === "vitrin" ? E.comp || "blok" : "blok", type: E.type || "", dur: +E.dur || 30, ...(E.tpl === "sosyal" ? eSocCfg(E, all) : {}), ...over };
  if (c.vz && c.vz.films) c.vz = { ...c.vz, films: c.vz.films.map(f => ({ ...f, nu: eNu(f.name) })) };
  // v5.9.1: sosyal medya boyutu — televizyon ayarları (oran, kenar payı, döndürme) kullanılmaz
  if (eSocUse(E)) Object.assign(c, { ssz: eSzOf(E), sSafe: E.sSafe !== false, rot: "", safe: 0, ratio: "169", vdir: eKind(E), res: over.res || eOutRes(E) });
  return E.noHall ? eHideHalls(c) : c;
}
/* ---------- v5.9 CE5: canlı ekran sırası (bir TV'de birkaç şablon / kayıtlı tasarım sırayla; isteğe bağlı saat aralığı) ---------- */
function eSeqHTML(E) {
  const Q = E.seq || { on: false, items: [] }, D = E.designs || [], tp = Object.entries(ETPL).filter(([k]) => k !== "sosyal");
  return `<details class="ekseq" ${Q.on ? "open" : ""} style="margin-top:10px"><summary><b>Canlı ekran sırası</b> <span class="small">bir televizyonda birkaç şablon sırayla (ör. Program 60 sn → Vitrin 90 sn)</span></summary>
    <label class="small" style="display:block;margin:6px 0"><input type="checkbox" id="ek_sqon" ${Q.on ? "checked" : ""}> "Canlı ekranda oynat" sırayı oynatsın</label>
    ${Q.items.map((x, i) => `<div class="inl" style="margin-bottom:4px;flex-wrap:wrap"><select data-sqt="${i}" aria-label="Şablon" style="max-width:170px">${tp.map(([k, [n]]) => `<option value="${k}" ${x.tpl === k ? "selected" : ""}>${esc(n)}</option>`).join("")}</select>
      <select data-sqd="${i}" aria-label="Tasarım" style="max-width:170px"><option value="">Şu anki görünüm</option>${D.map(d => `<option value="${d.id}" ${x.design === d.id ? "selected" : ""}>${esc(d.name)}</option>`).join("")}</select>
      <input type="number" data-sqs="${i}" value="${x.sec || 60}" min="10" max="3600" style="width:70px" aria-label="Süre (sn)"><span class="small">sn</span>
      <input data-sqf="${i}" value="${esc(x.from || "")}" placeholder="11:00" style="width:64px" aria-label="Başlangıç saati"><span class="small">–</span><input data-sqe="${i}" value="${esc(x.to || "")}" placeholder="24:00" style="width:64px" aria-label="Bitiş saati">
      <a class="lnk danger" data-sqx="${i}">Sil</a></div>`).join("")}
    <button class="btn sm" id="ek_sqa">${ic("plus")}Adım ekle</button><div class="small" style="margin-top:4px">Saat aralığı boşsa her zaman oynar. Aynı anda tek sahne açık kalır; geçişte yalnızca sıradaki sahnenin videoları yüklenir.</div></details>`;
}
function eSeqBind(E, save1) {
  const Q = () => (E.seq = E.seq || { on: false, items: [] }), it = e => Q().items[+e.dataset[Object.keys(e.dataset)[0]]];
  if ($("#ek_sqon")) $("#ek_sqon").onchange = e => save1(() => { Q().on = e.target.checked; if (Q().on && !Q().items.length) Q().items.push({ tpl: E.tpl, design: "", sec: 60 }); });
  if ($("#ek_sqa")) $("#ek_sqa").onclick = () => save1(() => { Q().items.push({ tpl: E.tpl === "program" ? "vitrin" : "program", design: "", sec: 60 }); });
  bind("[data-sqt]", "onchange", e => save1(() => { it(e).tpl = e.value; })); bind("[data-sqd]", "onchange", e => save1(() => { it(e).design = e.value; }));
  bind("[data-sqs]", "onchange", e => save1(() => { it(e).sec = Math.max(10, Math.min(3600, +e.value || 60)); }));
  bind("[data-sqf]", "onchange", e => save1(() => { it(e).from = normT(e.value) || ""; })); bind("[data-sqe]", "onchange", e => save1(() => { it(e).to = normT(e.value) || ""; }));
  bind("[data-sqx]", "onclick", e => save1(() => { Q().items.splice(+e.dataset.sqx, 1); }));
}
/** sıradaki adımın yapılandırması: şablon ve tasarım geçici uygulanır, eCfg alınır, ayarlar geri konur */
function eSeqCfg(x) {
  const E = EST(), keys = ["tpl", ...TSN().DKEYS], keep = Object.fromEntries(keys.map(k => [k, clone(E[k] ?? null)])), d = (E.designs || []).find(y => y.id === x.design);
  try { E.tpl = x.tpl; if (d) for (const k of TSN().DKEYS) if (d.v[k] != null) E[k] = clone(d.v[k]); const c = eCfg({ live: true }); c.live = true; return c; }
  finally { for (const k of keys) if (keep[k] === null) delete E[k]; else E[k] = keep[k]; }
}
/** saat aralığına uyan adımlar (aralık boşsa her zaman) */
function eSeqActive(items) { const n = new Date(), v = n.getHours() * 60 + n.getMinutes(), m = t => { const [h, mm] = String(t).split(":").map(Number); return h * 60 + (mm || 0); };
  return items.filter(x => { if (!x.from && !x.to) return true; const a = x.from ? m(x.from) : 0, b = x.to ? m(x.to) : 1440; return a <= b ? v >= a && v < b : v >= a || v < b; }); }
/** v5.9 CE1: canlı ekranın saat etiketinde gün ve (varsayılan dışındaysa) günün tarifesi: "Cuma · Halk günü" */
function eDayInfo() { const d = today(), T = ST().tariffs || [], t = T.find(x => x.id === autoTariff(d)), dn = DAYS[new Date(d + "T12:00").getDay()]; return [dn, t && T.length > 1 && t !== T[0] && !/hafta (içi|sonu)/i.test(t.name) ? t.name : ""].filter(Boolean).join(" · "); }
/* ---------- v5.9: Program panosu verisi (sıradaki seanslar, gün ızgarası, salon panosu, zaman çizelgesi, kapı, kampanya, yakında, lobi) ---------- */
const DAYS3 = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
function ePanoCfg(E, all) {
  if (E.tpl !== "pano") return null;
  const T = TSN(), P = eProgram(), td = today(), halls = P.halls || [], fb = id => (P.films || []).find(f => f.id === id) || {}, M = E_MEDIA(), live = E.src !== "ext";
  const pre = +ST().preShow || 0, poster = name => { const m = M[eMediaKey(name)] || {}; return m.poster ? medyaURL(m.poster) : ""; };
  const occ = (hid, t) => { if (!live || !E.occ) return ""; try { const h = ST().halls.find(x => x.id === hid); if (!h) return ""; const cap = hallSeatCount(h) - (h.blocked || []).length, sold = (OCC()[`${td}|${hid}|${t}`] || []).length; return T.occLevel(sold, cap); } catch (e) { return ""; } };
  // bugünün seansları (satış programı ya da seçilen vizyon programının bugünü)
  const items = []; const sch = P.prog ? (eProgramDay(P.prog, P.day || (MV.covers(P.prog, td) ? td : P.prog.a))) : P.schedule || {};
  for (const h of halls) for (const x of sch[h.id] || []) { const f = fb(x.film); if (!f.name) continue;
    items.push({ t: x.t, late: !!x.late, name: f.name, nu: eNu(f.name), key: eMediaKey(f.name), hall: h.name, hid: h.id, short: hallShort(h.name), lang: x.lang || f.lang || "", age: f.age || "", cw: MANTIK.sosyal.cwList(f.cw), dur: +f.dur || 0, format: f.format || "",
      exit: T.exitTime(x.t, f.dur, pre, eMolaMin(x.t)), poster: poster(f.name), occ: occ(h.id, x.t) }); }
  items.sort((a, b) => T.ordM(a.t) - T.ordM(b.t));
  // hafta: gün ızgarası
  let week = null; const vp = eFsrcProg() || (E.src !== "ext" ? MV.progFor(VZD().progs, td) || VZD().progs.find(x => MV.covers(x, td)) : null);
  if (vp) { const days = []; for (let d = vp.a; d <= vp.b && days.length < 14; d = addDays(d, 1)) days.push(d);
    const films = (vp.films || []).map(x => { const f = ST().films.find(y => y.id === x.f) || {}, byDay = {};
      for (const d of days) { const L = []; for (const r of (vp.rows || []).filter(r => r.f === x.f)) for (const t of MV.rowTimes(vp, r, d, vzBH())) L.push(t); byDay[d] = eSortT(L); }
      return { name: f.name || "", nu: eNu(f.name || ""), age: f.age || "", cw: MANTIK.sosyal.cwList(f.cw), byDay, poster: poster(f.name || ""), week: +x.week || 0 }; }).filter(f => f.name);
    const G = T.dayGrid(days, films, d => DAYS3[new Date(d + "T12:00").getDay()]);
    week = { range: vzRangeText(vp), days, cols: G.cols, rows: G.rows.map(r => ({ ...r, ...films.find(f => f.name === r.name) })) }; }
  const B = ST().brand, tf = ST().tariffs || [], dt = ST().dayTariff || {}, halk = tf.find(x => /halk/i.test(x.name || ""));
  const halkDays = halk ? Object.entries(dt).filter(([, id]) => id === halk.id).map(([d]) => DAYS[+d]) : [];
  const K = E.kamp || {}, so = E.soc || {};
  return { pre, items, week, halls: halls.map(h => ({ id: h.id, name: h.name, short: hallShort(h.name), feat: eHallFeat(ST().halls.find(x => x.id === h.id) || {}) })), today: longDate(td), dow: DAYS[new Date(td + "T12:00").getDay()],
    kapi: E.kapiHall || (halls[0] || {}).id || "", open: +E.openMin || 15, n: +E.panoN || 8, day0: +((ST().businessDayHour ?? 4)),
    kamp: { title: K.title || (halk ? `${halk.name.toLocaleUpperCase("tr-TR")}` : "KAMPANYA"), sub: K.sub || (halkDays.length ? `Her ${halkDays.join(", ")}` : ""), txt: K.txt || "", price: K.price || "" },
    ev: so.ev ? { title: so.ev.title || "", sub: so.ev.sub || "", guest: so.ev.guest || "", dates: (so.ev.dates || []).filter(d => d.d || d.t) } : null,
    soon: (so.soon || []).filter(x => x.name).slice(0, 6).map(x => ({ name: x.name, nu: eNu(x.name), date: x.date || "", left: x.date ? T.daysTo(td, x.date) : null, poster: poster(x.name) })),
    ticker: E.ticker || "", cinema: B.cinema || "", tz: E.clock !== false };
}
/** vizyon programının bir günü → salon → [{t, film, lang, late}] */
function eProgramDay(p, d) { const sch = {}; for (const r of p.rows || []) { if (!r.hall) continue; const L = sch[r.hall] = sch[r.hall] || [], lang = r.lang || (filmById(r.f) || {}).lang || ""; for (const t of MV.rowTimes(p, r, d, vzBH())) L.push({ t, film: r.f, lang, late: (r.late || []).includes(t) }); } return sch; }
/** v5.8.2: müşteri ekranı için salon bilgisi gizlenir; saatler dile göre birleşir ve büyür */
function eHideHalls(c) {
  const m = g => MV.mergeHalls(g);
  return { ...c, films: (c.films || []).map(f => f && f.groups ? { ...f, groups: m(f.groups) } : f), vz: c.vz ? { ...c.vz, films: (c.vz.films || []).map(f => ({ ...f, groups: m(f.groups) })) } : c.vz };
}
/* ---------- v5.5: alt not ve sosyal medya ---------- */
/** yaş ve içerik simgesi görselleri (ör. Bakanlık simgeleri) → { siddet: url, "yas:13A": url } */
const eIcons = () => Object.fromEntries(Object.entries(EST().icons || {}).filter(([, m]) => m && m.name).map(([k, m]) => [k, medyaURL(m)]));
/** simge görselleri kartı */
function eIconsHTML(E) {
  const I = E.icons || {}, row = (k, label, vec) => `<div class="ekicr"><span class="ekicp">${I[k] ? `<img src="${medyaURL(I[k])}" alt="">` : vec}</span><span class="small" style="flex:1;min-width:0">${esc(label)}</span>
    <button class="btn sm ${I[k] ? "ok" : ""}" data-eic="${esc(k)}">${I[k] ? "Görsel" + okMark() : "Görsel seç…"}</button>${I[k] ? `<a class="lnk danger" data-eix="${esc(k)}">Çizime dön</a>` : ""}</div>`;
  const ageVec = a => `<b class="ekage">${esc(a)}</b>`;
  return `<details class="ekicons" ${E.icOpen ? "open" : ""} id="ek_icd"><summary>Yaş ve içerik simgeleri <span class="small">(${Object.keys(I).length ? Object.keys(I).length + " görsel seçili" : "uygulamanın çizimi"})</span></summary>
    <div class="hint" style="margin:6px 0">İşaretler Bakanlığın Değerlendirme ve Sınıflandırma İşaretleri biçiminde çizilir. İsterseniz resmî dosyaları (PNG / SVG, saydam zeminli) burada seçin; afişlerde ve sosyal medya görsellerinde çizimin yerine kullanılır. Dosyalar bu bilgisayarın Medya klasöründe durur.</div>
    ${MANTIK.sosyal.CW_KEYS.map(k => row(k, MANTIK.sosyal.CW[k].n, cwSVG(k, 30))).join("")}
    ${AGE_LIST.filter(Boolean).map(a => row("yas:" + a, "Yaş: " + a, ageVec(a))).join("")}</details>`;
}
/** alt not: gece seansı notu + telefon / adres / serbest metin (Ayarlar → İşletme ve satış'taki işletme bilgileri) */
function eFootVz(E, vz) { if (!vz) return vz; const B = ST().brand, F = E.foot || {}; return { ...vz, ...MANTIK.sosyal.footNote({ late: vz.note, phone: B.phone, address: B.address, txt: F.txt, usePhone: F.phone, useAddr: F.addr }) }; }
/** bugünün seansları (satış programından) vizyon programı biçiminde */
function eTodayPoster(all, title) {
  return { id: "bugun", title, sub: longDate(today()).toLocaleUpperCase("tr-TR"), label: "Bugün", note: "", empty: "Bugün seans yok",
    films: all.filter(f => f.groups.length).map(f => ({ name: f.name, age: f.age, cw: f.cw, isNew: false, meta: [f.format, f.dur ? f.dur + " dk" : ""].filter(Boolean).join(" · "),
      groups: f.groups.map(g => ({ hall: g.hall, short: g.short, lang: g.lang, times: g.times, late: [] })) })) };
}
const eBayText = b => b.msg || ((MANTIK.sosyal.BAYRAM.find(x => x[0] === b.preset) || [])[0] !== "ozel" ? (MANTIK.sosyal.BAYRAM.find(x => x[0] === b.preset) || [])[1] || "" : "");
/** sosyal medya şablonunun çizim verisi */
function eSocCfg(E, all) {
  const so = E.soc, M = E_MEDIA(), byKey = k => all.find(f => f.key === k), week = (E.src === "ext" && !(E.ext && E.ext.vizyon)) ? null : vzPoster({ ...E, vzDay: "hafta" });
  const weekOf = f => { const v = week && week.films.find(x => eMediaKey(x.name) === f.key); return v ? v.groups : f.groups.map(g => ({ ...g, late: [] })); };
  const full = f => f && { ...eCfgFilm(f), meta: [f.format, f.dur ? f.dur + " dk" : "", f.lang].filter(Boolean).join(" · "), groups: weekOf(f) };
  let films = [], vz = null; const k = so.kind;
  if (k === "haftalik") vz = week && week.films.length ? { ...week, title: so.title || week.title } : eTodayPoster(all, so.title || "VİZYON PROGRAMI");
  else if (k === "bugun") vz = eTodayPoster(all, so.title || "BUGÜN");
  else if (k === "film" || k === "konu") { const f = byKey(so.film) || all.find(x => x.m.poster) || all[0]; if (f) films = [full(f)]; }
  else if (k === "hatirlatma" && so.rem.film) { const f = byKey(so.rem.film); if (f) films = [{ ...full(f), groups: f.groups.map(g => ({ ...g, late: [] })) }]; }
  else if (k === "girenler") films = all.filter(f => eNewOf(f.name, f.week) && f.m.poster).slice(0, 6).map(full);
  else if (k === "enler") films = eTopFilms(all, 5).map(full);
  else if (k === "yakinda") films = so.soon.filter(x => x.name).slice(0, 6).map(x => { const kk = fkey(x.name), m = M[kk] || {}; return { key: kk, name: x.name, date: x.date || "", poster: medyaURL(m.poster), focus: m.focus ?? 30, fx: m.fx ?? 50 }; });
  const ev = so.ev, f0 = films[0];
  if (vz && (k === "haftalik" || k === "bugun") && MANTIK.sosyal.layOf(so, k) === "afisli") films = vz.films.map(x => { const kk = eMediaKey(x.name), m = M[kk] || {}; return m.poster ? { key: kk, name: x.name, poster: medyaURL(m.poster), focus: m.focus ?? 30, fx: m.fx ?? 50, zoom: m.zoom ?? 100 } : null; }).filter(Boolean);
  const tv = so.use === "tv";   // v5.9.1: televizyon için: dik ekranda döndürülmüş dosya, kenar payı, eski TV MP4'ü
  return { res: eOutRes(E), rot: tv && MANTIK.sosyal.isPortrait(so.size) ? so.rot || "" : "", safe: tv ? +so.tvSafe || 0 : 0, films, vz: vz ? eFootVz(E, vz) : null, brand: { ...eBrand(), on: !!so.brand, pos: "alt" }, anim: String(so.fmt).startsWith("mp4"),
    soc: { kind: k, size: so.size, lay: so.lay || {}, badges: so.badges || [], safe: !tv && so.safe !== false, use: so.use, title: so.title || "", konu: f0 && k === "konu" ? (M[f0.key] || {}).konu || "" : "", rem: so.rem, bay: { msg: eBayText(so.bay), sub: so.bay.sub || "" },
      ev: { ...ev, img: undefined, dates: ev.dates.filter(d => d.d || d.t).map(d => ({ text: d.d ? new Date(d.d + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" }) : "", times: eSortT(String(d.t || "").split(/[\s,;/]+/)) })) },
      img: k === "etkinlik" && ev.img ? medyaURL(ev.img) : "", kamp: eKampData(so.kamp), rep: eRepData(so), end: { title: (so.end || {}).title || "", phone: ST().brand.phone || "", addr: ST().brand.address || "", cinema: [ST().brand.cinema, ST().brand.branch].filter(Boolean).join(" · ") } } };
}
/** v5.9 SM5: son 7 günün en çok bilet satan filmleri (iade hariç; sayı gösterilmez) */
function eTopFilms(all, n) {
  const lim = addDays(today(), -7), cnt = {}; for (const s of SALES()) { if (s.refunded || !s.bday || s.bday < lim) continue; const nm = String(s.film || "").replace(/\s*\(\d+ dk\)$/, ""); cnt[nm] = (cnt[nm] || 0) + (s.seats || []).length; }
  return Object.entries(cnt).sort((a, b) => b[1] - a[1]).map(([nm]) => all.find(f => f.name === nm)).filter(f => f && f.m.poster).slice(0, n);
}
/** v5.9 SM3 / YŞ19: kampanya metni; boşsa tariften (halk günü: günler ve tam bilet fiyatı) */
function eKampData(K = {}) {
  const tf = ST().tariffs || [], dt = ST().dayTariff || {}, h = tf.find(x => /halk/i.test(x.name || "")), days = h ? Object.entries(dt).filter(([, id]) => id === h.id).map(([d]) => DAYS[+d]) : [], t0 = (ST().ticketTypes || [])[0];
  const pr = h && t0 && h.prices && +h.prices[t0.id] ? `${h.prices[t0.id]} ₺` : "";
  return { kick: K.kick || "KAMPANYA", title: K.title || (h ? h.name : "Kampanya"), sub: K.sub || (days.length ? `Her ${days.join(", ")} bütün seanslar` : ""), price: K.price ?? pr, txt: K.txt || "" };
}
/** v5.9 SM6: replik (Fiş repliği havuzundan; "Başka replik" ile değişir) */
function eRepData(so) { const P = typeof quotePool === "function" ? quotePool() : (typeof REPLIKLER !== "undefined" ? REPLIKLER : []); if (!P.length) return { q: "", film: "" }; const r = P[Math.abs(+so.repI || 0) % P.length]; return { q: r[0], film: r[1] }; }
/** paylaşım metni (otomatik paylaşım yok: kullanıcı kopyalar) */
function eCaption(cfg) {
  if (cfg.tpl !== "sosyal") return eCaptionE(cfg);
  const B = ST().brand, so = EST().soc, vz = cfg.vz, c = cfg.soc || {};
  return MANTIK.sosyal.caption({ kind: so.kind, brand: B.cinema || "", sub: vz ? vz.sub : "", films: vz ? vz.films : [], lateNote: vz ? vz.note : "",
    film: cfg.films[0], konu: c.konu, soon: cfg.films, ev: c.ev, bay: { ...c.bay, tag: so.bay.preset === "yilbasi" ? "#yeniyıl" : "" }, rem: c.rem, info: vz ? vz.info : eFootVz(EST(), { note: "" }).info, tags: so.tags });
}
/** v5.9.1: Ekran şablonunun sosyal medya paylaşım metni (program → haftalık, tek film → film, çok film → film listesi) */
function eCaptionE(cfg) {
  const B = ST().brand, so = EST().soc, vz = cfg.vz, info = eFootVz(EST(), { note: "" }).info, base = { brand: B.cinema || "", tags: so.tags, info };
  if (vz) return MANTIK.sosyal.caption({ ...base, kind: "haftalik", sub: vz.sub, films: vz.films, lateNote: vz.note, info: vz.info || info });
  const L = (cfg.films || []).filter(f => f && f.name);
  if (L.length === 1) return MANTIK.sosyal.caption({ ...base, kind: "konu", film: { ...L[0], meta: L[0].info9 || "" } });
  return MANTIK.sosyal.caption({ ...base, kind: "haftalik", sub: "", films: L, lateNote: cfg.lateNote || "" });
}
/** v5.9.1: televizyon / sosyal medya kullanım seçimi ve ölçü seçenekleri */
function eUseOpts(E, seg) {
  const S = MANTIK.sosyal, sz = Object.entries(S.SIZES).map(([v, [w, hh, n, u]]) => [v, `${n} · ${u}`]);
  if (E.tpl === "sosyal") { const so = E.soc, tv = so.use === "tv", port = S.isPortrait(so.size), z = S.SIZES[so.size] || [1080, 1080], rot = tv && port && so.rot;
    return `<span title="Sosyal medya için telefon ölçüsü; televizyon için döndürme, kenar payı ve eski TV videosu">Kullanım</span>${seg("ek_suse", [["sosyal", "Sosyal medya"], ["tv", "Televizyon"]], so.use || "sosyal")}
      <span>Boyut</span>${seg("ek_ssz", sz, so.size)}
      ${!tv && so.size === "hikaye" ? `<label><input type="checkbox" id="ek_ssf" ${so.safe !== false ? "checked" : ""}> Hikâye güvenli alanı: üst ve alt şeride yazı koyma (önizlemede kesik çizgi)</label>` : ""}
      ${tv && port ? `<span title="Dikey video açmayan televizyonlar için: dosya yatay kaydedilir, televizyon dik durduğu için görüntü dik görünür">Döndür</span>${seg("ek_srot", [["", "Yok (dikey dosya)"], ["cw", "90° sağa"], ["ccw", "90° sola"]], so.rot || "")}` : ""}
      ${tv ? `<span title="Eski televizyonlar görüntünün kenarını keser; içerik içeri alınır">TV kenar payı</span>${seg("ek_stvs", [[0, "Yok"], [3, "%3"], [5, "%5"], [8, "%8"]], +so.tvSafe || 0)}
      <span class="small" style="grid-column:1/-1">Televizyonlar en çok 1920 × 1080 video açar. Dik duran televizyon için <b>Hikâye 9:16</b> + <b>90° döndür</b> seçin: dosya ${rot ? `${z[1]} × ${z[0]}${so.fmt === "mp4eski" ? " (eski TV: 1280 × 720)" : ""}` : "yatay"} kaydedilir, görüntü ekranda dik görünür. Yatay televizyon için <b>Yatay 16:9</b>.</span>` : ""}`; }
  const use = eSocUse(E) ? "sosyal" : "tv";
  let h = `<span title="Televizyon: ekran oranı, kenar payı, döndürme. Sosyal medya: kare, 4:5, hikâye ya da yatay; paylaşım metniyle">Kullanım</span>${seg("ek_use", [["tv", "Televizyon"], ["sosyal", "Sosyal medya"]], use)}`;
  if (use === "sosyal") h += `<span>Boyut</span>${seg("ek_esz", sz, eSzOf(E))}
      ${eSzOf(E) === "hikaye" ? `<label><input type="checkbox" id="ek_essf" ${E.sSafe !== false ? "checked" : ""}> Hikâye güvenli alanı: üst ve alt şeride yazı koyma (önizlemede kesik çizgi)</label>` : ""}
      <span class="small" style="grid-column:1/-1">Sosyal medya boyutunda televizyon ayarları (oran, kenar payı, döndürme) kullanılmaz; paylaşım metni sağda hazırlanır.</span>`;
  return h;
}
/** sosyal medya seçenekleri */
function eSocOpts(E, seg, F) {
  const so = E.soc, S = MANTIK.sosyal, M = E_MEDIA(), k = so.kind, fopt = (cur, none) => (none ? `<option value="">${none}</option>` : "") + F.map(f => `<option value="${esc(f.key)}" ${f.key === cur ? "selected" : ""}>${esc(f.name)}</option>`).join("");
  const DT = { haftalik: "VİZYON PROGRAMI", bugun: "BUGÜN", film: "HAFTANIN FİLMİ", konu: "FİLMİN KONUSU", yakinda: "YAKINDA" };
  let h = `<span>Tür</span><div class="seg mini" id="ek_sk">${Object.entries(S.KINDS).map(([v, [n, d]]) => `<button data-v="${v}" class="${k === v ? "on" : ""}" title="${esc(d)}">${n}</button>`).join("")}</div>
    ${DT[k] ? `<span>Başlık</span><input id="ek_stt" value="${esc(so.title || "")}" placeholder="${DT[k]}" maxlength="40" style="max-width:260px">` : ""}`;
  if (k === "haftalik") { const L = vzProgs(); h += L.length ? `<span>Program</span><select id="ek_vzp" style="max-width:240px">${L.slice(0, 30).map(x => `<option value="${x.id}" ${x.id === (vzPoster(E) || {}).id ? "selected" : ""}>${esc(vzShort(x))} ${x.a.slice(0, 4)}${x.active ? " · satışta" : ""}</option>`).join("")}</select>` : `<span class="small" style="grid-column:1/-1">Vizyon programı yok; bugünkü seanslar kullanılır.</span>`; }
  if (k === "bugun") h += `<span class="small" style="grid-column:1/-1">Bugün satıştaki seanslar (Satış ekranındaki program).</span>`;
  if (k === "film" || k === "konu") { const cur = so.film && F.some(f => f.key === so.film) ? so.film : (F.find(f => f.m.poster) || F[0] || {}).key;
    h += `<span>Film</span><select id="ek_sfi" style="max-width:260px">${fopt(cur)}</select>`;
    if (k === "konu") h += `<span>Konu</span><textarea id="ek_sko" rows="4" maxlength="700" placeholder="Filmin kısa konusu (2–4 cümle)" style="max-width:420px">${esc((M[cur] || {}).konu || "")}</textarea>`;
    h += `<span class="small" style="grid-column:1/-1">Afiş aşağıdaki Filmler kartından seçilir. Yaş ve içerik simgeleri filmin bilgisinden gelir (Vizyon → film → Ayrıntılar).</span>`; }
  if (k === "yakinda") h += `<span>Filmler</span><div>${so.soon.map((x, i) => { const m = M[fkey(x.name)] || {}; return `<div class="inl" style="margin-bottom:4px"><input data-syn="${i}" value="${esc(x.name || "")}" placeholder="Film adı" aria-label="Film adı" style="max-width:200px"><input data-syd="${i}" value="${esc(x.date || "")}" placeholder="ör. 19 Aralık" aria-label="Çıkış tarihi" style="max-width:130px;flex:none">
      <button class="btn sm ${m.poster ? "ok" : ""}" data-syp="${i}" ${x.name ? "" : "disabled"}>${ic("image")}${m.poster ? "Afiş" + okMark() : "Afiş seç"}</button><button class="btn sm" data-syx="${i}" aria-label="Sil" title="Sil">×</button></div>`; }).join("")}
      <div class="inl" style="flex-wrap:wrap">${so.soon.length < 6 ? `<button class="btn sm" id="ek_sya">＋ Film ekle</button>` : ""}<button class="btn sm" id="ek_syv" title="Vizyon sekmesinde gelecek haftalara girilmiş filmler">Vizyondan öner</button></div></div>`;
  if (k === "etkinlik") { const e = so.ev, t = today(), last = x => (x.dates || []).map(d => d.d).filter(Boolean).sort().pop() || "", A = [...(so.evs || [])].sort((a, b) => (last(a) < t) - (last(b) < t) || last(a).localeCompare(last(b)));
    h += `<span>Arşiv</span><span class="inl" style="flex-wrap:wrap"><select id="ek_evl" style="max-width:260px"><option value="">${A.length ? "Kayıtlı etkinlikler (" + A.length + ")…" : "Kayıtlı etkinlik yok"}</option>${A.map(x => `<option value="${esc(x.id)}" ${x.id === e.id ? "selected" : ""}>${esc(x.title || "Adsız")}${last(x) ? " · " + dd(last(x)).slice(0, 5) : ""}${last(x) && last(x) < t ? " (geçmiş)" : ""}</option>`).join("")}</select>
      <button class="btn sm" id="ek_evsv" ${e.title ? "" : "disabled"}>${e.id && A.some(x => x.id === e.id) ? "Arşivde güncelle" : "Arşive kaydet"}</button><button class="btn sm" id="ek_evnw">Yeni etkinlik</button>${e.id && A.some(x => x.id === e.id) ? `<a class="lnk danger" id="ek_evdl">Arşivden sil</a>` : ""}</span>
      <span class="small" style="grid-column:1/-1">Arşivdeki etkinlikler paylaşım programında (Vizyon → Paylaşım programı) önümüzdeki günlerin duyurusu olarak çıkar.</span>
      <span>Etkinlik türü</span><select id="ek_evk" style="max-width:200px">${S.EVK.map(x => `<option ${x === e.kind ? "selected" : ""}>${x}</option>`).join("")}</select>
      <span>Ad</span><input id="ek_evt" value="${esc(e.title)}" placeholder="Oyunun / etkinliğin adı" maxlength="60" style="max-width:300px">
      <span>Alt bilgi</span><input id="ek_evs" value="${esc(e.sub)}" placeholder="Yazan, yöneten, topluluk…" maxlength="80" style="max-width:300px">
      <span>Tarih ve saat</span><div>${e.dates.map((d, i) => `<div class="inl" style="margin-bottom:4px"><input type="date" data-evd="${i}" value="${esc(d.d || "")}" aria-label="Tarih" style="max-width:160px;flex:none"><input data-evh="${i}" value="${esc(d.t || "")}" placeholder="15:00 20:00" aria-label="Saatler" style="max-width:150px;flex:none"><button class="btn sm" data-evx="${i}" aria-label="Sil" title="Sil">×</button></div>`).join("")}<button class="btn sm" id="ek_eva">＋ Tarih ekle</button></div>
      <span>Yer</span><input id="ek_evp" value="${esc(e.place)}" placeholder="ör. Salon 1" maxlength="60" style="max-width:260px">
      <span>Not</span><input id="ek_evn" value="${esc(e.note)}" placeholder="ör. Biletler gişede" maxlength="80" style="max-width:300px">
      <span>Görsel</span><span class="inl"><button class="btn sm ${e.img ? "ok" : ""}" id="ek_evi">${ic("image")}${e.img ? "Görsel" + okMark() : "Afiş / görsel seç…"}</button>${e.img ? `<a class="lnk danger" id="ek_evr">Kaldır</a>` : ""}</span>
      <span class="small" style="grid-column:1/-1">Yalnızca afiş: bilet satışı ve salon planı açılmaz.</span>`; }
  if (k === "bayram") h += `<span>Gün</span><select id="ek_bp" style="max-width:280px">${S.BAYRAM.map(([v, n]) => `<option value="${v}" ${v === so.bay.preset ? "selected" : ""}>${esc(v === "ozel" ? n : n.replace(/ kutlu olsun$/, ""))}</option>`).join("")}</select>
    <span>Mesaj</span><textarea id="ek_bm" rows="2" maxlength="160" placeholder="${esc(eBayText({ ...so.bay, msg: "" }) || "Mesajınız")}" style="max-width:420px">${esc(so.bay.msg || "")}</textarea>
    <span>Alt satır</span><input id="ek_bs" value="${esc(so.bay.sub || "")}" placeholder="ör. Sağlıkla, sevdiklerinizle…" maxlength="80" style="max-width:300px">`;
  if (k === "hatirlatma") h += `<span>Başlık</span><input id="ek_rt" value="${esc(so.rem.title || "")}" placeholder="ör. SON SEANSLAR BU AKŞAM" maxlength="50" style="max-width:300px">
    <span>Metin</span><textarea id="ek_rx" rows="2" maxlength="200" placeholder="ör. Biletinizi gişeden alabilirsiniz." style="max-width:420px">${esc(so.rem.text || "")}</textarea>
    <span>Film</span><select id="ek_rf" style="max-width:260px">${fopt(so.rem.film, "— film yok")}</select>`;
  // v5.9: yeni gönderi türleri
  if (k === "kampanya") { const K = so.kamp || {}, D = eKampData({}); h += `<span>Üst yazı</span><input id="ek_kpk" value="${esc(K.kick || "")}" placeholder="${esc(D.kick)}" maxlength="30" style="max-width:220px">
    <span>Başlık</span><input id="ek_kpt" value="${esc(K.title || "")}" placeholder="${esc(D.title)}" maxlength="40" style="max-width:300px">
    <span>Alt satır</span><input id="ek_kps" value="${esc(K.sub || "")}" placeholder="${esc(D.sub || "ör. Her Çarşamba bütün seanslar")}" maxlength="60" style="max-width:300px">
    <span>Fiyat</span><input id="ek_kpp" value="${esc(K.price || "")}" placeholder="${esc(D.price || "ör. 150 ₺")}" maxlength="20" style="max-width:140px">
    <span>Not</span><input id="ek_kpx" value="${esc(K.txt || "")}" placeholder="ör. Öğrenci kimliği gösterene ek indirim" maxlength="80" style="max-width:340px">
    <span class="small" style="grid-column:1/-1">Boş alanlar Ayarlar → Fiyat & Tarife'deki "Halk günü" tarifesinden dolar.</span>`; }
  if (k === "replik") { const R = eRepData(so); h += `<span>Replik</span><span class="inl"><span class="small">“${esc(R.q)}” · ${esc(R.film)}</span><button class="btn sm" id="ek_rpn">${ic("repeat")}Başka replik</button></span>
    <span class="small" style="grid-column:1/-1">Replikler Ayarlar → Fiş & Mola → Fiş repliği listesinden gelir.</span>`; }
  if (k === "bitis") h += `<span>Başlık</span><input id="ek_ent" value="${esc((so.end || {}).title || "")}" placeholder="BİLETLER GİŞEDE" maxlength="40" style="max-width:300px">
    <span class="small" style="grid-column:1/-1">Telefon ve adres Ayarlar → Marka ve metinler'den gelir. Kaydırmalı setin son görseli olarak kullanın.</span>`;
  if (k === "enler") h += `<span class="small" style="grid-column:1/-1">Son 7 günde en çok bilet satılan filmler (iadeler hariç). Bilet sayısı görselde yazmaz.</span>`;
  if (k === "girenler") h += `<span class="small" style="grid-column:1/-1">Vizyon haftası 1 olan (bu hafta başlayan) filmler.</span>`;
  return `<div class="eksoc">${h}</div>`;
}
/** v5.5: vizyon programı görünümü (liste / satır kartı, saat kutusu, alt not) */
function eStyleOpts(E, seg) {
  const F = E.foot, B = ST().brand;
  return `<div class="eksoc"><span>Düzen</span>${seg("ek_pl", [["liste", "Liste"], ["kart", "Satır kartı"]], E.pLay)}<span>Saat kutusu</span>${eTboxSel(E)}
    <span>Alt not</span><span class="inl" style="flex-wrap:wrap"><label class="small"><input type="checkbox" id="ek_ftp" ${F.phone ? "checked" : ""}> Telefon</label><label class="small"><input type="checkbox" id="ek_fta" ${F.addr ? "checked" : ""}> Adres</label><input id="ek_ftt" value="${esc(F.txt || "")}" placeholder="ör. Seans saatleri değişebilir" maxlength="80" style="max-width:240px"></span>
    ${(F.phone && !B.phone) || (F.addr && !B.address) ? `<span class="small" style="grid-column:1/-1">Telefon ve adres Ayarlar → İşletme ve satış → Marka ve metinler'den gelir.</span>` : ""}</div>`;
}
const pInfo = m => m && m.pinfo ? `${m.pinfo.w}×${m.pinfo.h} · ${EM.ratioName(m.pinfo.w, m.pinfo.h)} ${m.pinfo.h > m.pinfo.w * 1.05 ? "dikey" : m.pinfo.w > m.pinfo.h * 1.05 ? "yatay" : "kare"}` : "";
const tInfo = m => { const i = m && m.info; return i && i.w ? `${i.w}×${i.h} · ${EM.ratioName(i.w, i.h)}${i.dur ? ` · ${Math.floor(i.dur / 60)}:${String(Math.round(i.dur % 60)).padStart(2, "0")}` : ""}` : ""; };
function eRowsHTML(f) {
  const R = (EST().rows || {})[f.key] || [];
  return `<div class="ekrows" data-erk="${esc(f.key)}">${R.map((r, i) => `<div class="ekr">
      <input list="ek_halls" data-erh="${i}" value="${esc(r.hall || "")}" placeholder="Salon" aria-label="Salon" style="width:120px;flex:none">
      <input list="ek_langs" data-erl="${i}" value="${esc(r.lang || "")}" placeholder="Dil (isteğe bağlı)" aria-label="Dil" style="width:120px;flex:none">
      <div class="ekts">${(r.times || []).map((t, j) => `<span class="ektc"><input data-ert="${i}.${j}" value="${esc(t)}" maxlength="5" aria-label="Saat"><button data-erd="${i}.${j}" aria-label="Saati sil" title="Saati sil">×</button></span>`).join("")}
        <input class="ektn" data-era="${i}" placeholder="+ saat" maxlength="40" aria-label="Saat ekle (11:00 14:30 gibi)"></div>
      <button class="btn sm" data-erx="${i}" title="Satırı sil">${ic("trash")}</button></div>`).join("")}
    <div class="row2 wrap" style="margin-top:6px"><button class="btn sm" data-ern="1">＋ Salon satırı</button><button class="btn sm" data-erp="1">Programdan doldur</button>${R.length ? `<button class="btn sm" data-erc="1">Elle girişi kaldır (programa dön)</button>` : ""}</div>
    <div class="hint">Her salon ayrı satır; saatleri tek tek ekleyin (birden çoğunu boşlukla da yazabilirsiniz: 11:00 14:30). Elle girilen satırlar programın yerine geçer.</div></div>`;
}
function eLayHTML(E) {
  const kind = eKind(E), L = E.lay[kind], P = EM.PRESETS[kind], cur = E.layP[kind] || "";
  let h = `<div class="seg mini" id="ek_lp">${P.map(([id, n]) => `<button data-v="${id}" class="${cur === id ? "on" : ""}">${n}</button>`).join("")}${!cur ? `<button class="on" disabled>Özel</button>` : ""}</div>
    <label class="small" style="display:block;margin-top:8px"><input type="checkbox" id="ek_adv" ${E.adv ? "checked" : ""}> Gelişmiş: blokların sırası, yeri ve yüzdesi</label>`;
  if (!E.adv) return h;
  if (kind === "yatay") h += `<div class="ekopts" style="margin-top:8px"><span>Yan sütun</span><select id="ek_las">${[["afis", "Afiş"], ["fragman", "Fragman"], ["saat", "Salon ve saatler"], ["", "Yok"]].map(([v, n]) => `<option value="${v}" ${L.aside === v ? "selected" : ""}>${n}</option>`).join("")}</select>
    ${L.aside ? `<span>Yeri</span><div class="seg mini" id="ek_lsd"><button data-v="L" class="${L.side !== "R" ? "on" : ""}">Solda</button><button data-v="R" class="${L.side === "R" ? "on" : ""}">Sağda</button></div><span>Genişlik %</span><input type="number" id="ek_law" min="10" max="70" value="${L.aw}" style="width:70px">` : ""}</div>`;
  const ks = L.order.filter(k => k !== L.aside), tot = ks.reduce((a, k) => a + (+L.pct[k] || 0), 0);
  h += `<table class="eklt"><thead><tr><th>${kind === "dikey" ? "Yukarıdan aşağı" : "Diğer sütun, yukarıdan aşağı"}</th><th>Göster</th><th>Yer %</th><th></th></tr></thead><tbody>${ks.map((k, i) => `<tr><td><b>${EM.BLOCKS[k]}</b></td>
    <td><input type="checkbox" data-elv="${k}" ${+L.pct[k] > 0 ? "checked" : ""} aria-label="${EM.BLOCKS[k]} göster"></td><td><input type="number" data-elp="${k}" min="0" max="90" value="${+L.pct[k] || 0}" style="width:64px" aria-label="${EM.BLOCKS[k]} yüzdesi"></td>
    <td><button class="btn sm" data-elu="${k}" ${i ? "" : "disabled"} aria-label="Yukarı">↑</button><button class="btn sm" data-eld="${k}" ${i < ks.length - 1 ? "" : "disabled"} aria-label="Aşağı">↓</button></td></tr>`).join("")}</tbody></table>
    <div class="small ${tot === 100 ? "" : "warn"}">Toplam %${tot}${tot === 100 ? "" : " — çizimde 100'e oranlanır"}</div>`;
  return h;
}
function drawEkran() {
  eMigrate(); const E = EST(), F = eFilms(), P = eProgram(), sel = new Set(E.films || []), multi = E.tpl === "izgara" || E.tpl === "vitrin" || E.tpl === "duvar", B = E.brand, kind = eKind(E), soc = E.tpl === "sosyal", TH = MANTIK.sosyal.THEMES, th = E.theme === "oto" ? null : TH[E.theme];
  const seg = (id, opts, cur) => `<div class="seg mini" id="${id}">${opts.map(([k, l]) => `<button data-v="${k}" class="${String(cur) === String(k) ? "on" : ""}">${l}</button>`).join("")}</div>`;
  const fonts = EM.FONTS.filter(n => n === "Segoe UI" || EM.fontOK(n)), card1 = E.tpl === "dikey" || E.tpl === "yatay" || E.tpl === "vitrin", sk = E.soc.kind, video = !soc && E.fmt.startsWith("mp4");
  const socU = eSocUse(E), socTV = eSocTV(E), sFmt = String(E.soc.fmt || "png");
  const step = (n, t, body, extra = "") => `<div class="card ekstep"><div class="lbl"><span><b class="ekno">${n}</b>${t}</span>${extra}</div>${body}</div>`;
  // 3 · yerleşim seçenekleri (küçük önizlemeli kartlar)
  const layOpts = soc ? (MANTIK.sosyal.LAYS[sk] || []) : card1 ? [["blok", "Bloklar"], ...Object.entries(EM.COMPS).filter(([k]) => !(kind === "dikey" && (k === "bolunmus" || k === "diyagonal")))] : [];
  const layCur = soc ? MANTIK.sosyal.layOf(E.soc, sk) : E.comp || "blok";
  const layCards = layOpts.length > 1 ? `<div class="eklays">${layOpts.map(([k, n]) => `<button class="eklay ${layCur === k ? "on" : ""}" data-elay="${k}" title="${esc(n)}"><span class="eklth" data-elth="${k}"></span><b>${esc(n)}</b></button>`).join("")}</div>` : "";
  // 4 · ton: renk örnekli kartlar
  const swatch = (k, n, bg, acc) => `<button class="thsw ${(E.theme || "") === k ? "on" : ""}" data-eth="${k}" title="${esc(n)}"><i style="background:${bg}"></i>${acc ? `<em style="background:${acc}"></em>` : ""}<span>${esc(n)}</span></button>`;
  const sw = [swatch("", "Klasik", E.look === "acik" ? "#f2f1ee" : "#0b0b0d", E.accent), swatch("oto", "Afişten", "conic-gradient(#c0392b,#e2a93b,#2f8f5b,#2c6fbb,#7b3fa0,#c0392b)", ""),
    ...Object.entries(TH).map(([k, t]) => swatch(k, t.n, `linear-gradient(135deg,${t.bg.c[0]},${t.bg.c[t.bg.c.length - 1]})`, t.acc || E.accent))].join("");
  const types = Object.entries(MANTIK.sosyal.TYPES).map(([k, t]) => [k, t.n]);
  const designs = E.designs || [];
  $("#ebody").innerHTML = `<datalist id="ek_halls">${(P.halls || []).map(h => `<option value="${esc(h.name)}">`).join("")}</datalist><datalist id="ek_langs">${ELANGS.map(l => `<option value="${l}">`).join("")}</datalist>
  <div class="ekl">
  <div class="ekf">
   ${step(1, "İçerik", `<div class="ekamac"><span class="small">Ne için?</span>${Object.entries(TSN().AMAC).map(([k, a]) => `<button class="btn sm ${E.amac === k ? "dark" : ""}" data-eam="${k}" title="${esc(a.d)}">${esc(a.n)}</button>`).join("")}</div>
     <div class="seg" id="ek_tpl" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${Object.entries(ETPL).map(([k, [a, b]]) => `<button data-v="${k}" class="${E.tpl === k ? "on" : ""}">${a}<small>${b}</small></button>`).join("")}</div>
     <div class="ekopts">
       ${E.tpl === "izgara" ? `<span>Film sayısı</span>${seg("ek_grid", [[3, "3"], [4, "4"], [6, "6"], [9, "9"]], E.grid)}<span>Hücrede</span>${seg("ek_cell", [["fragman", "Fragman"], ["kart", "Film kartı"], ["afis", "Afiş"]], E.cell || "fragman")}
         <span>Boş hücre</span>${seg("ek_emp", [["ortala", "Filmleri ortala"], ["logo", "Logo koy"], ["bos", "Boş bırak"]], E.empty || "ortala")}` : ""}
       ${E.tpl === "vitrin" ? `<span>Film başına</span>${seg("ek_sl", [[6, "6 sn"], [8, "8 sn"], [12, "12 sn"], [15, "15 sn"]], E.slide)}<span>Geçiş</span>${seg("ek_trn", [["kay", "Kayma"], ["sol", "Yumuşak"], ["perde", "Perde"], ["ken", "Yavaş yakınlaşma"]], E.trans || "kay")}` : ""}
       ${E.tpl === "duvar" ? `<span title="Yatay ekranda yan yana kaç afiş (dikey ekranda 2–3 sütun)">Sütun</span>${seg("ek_wc", [[0, "Film sayısı kadar"], [3, "3"], [4, "4"], [5, "5"], [6, "6"]], +E.wcol || 0)}<span class="small" style="grid-column:1/-1">Filmler aşağıdan seçilir (seçilmezse afişi olan bütün filmler, en çok 8). Canlı ekranda geçen saatler gizlenir, sıradaki seans vurgulanır.</span>` : ""}
       ${E.tpl === "pano" ? ePanoOpts(E, seg, P) : ""}
       ${E.tpl === "program" ? eVzOpts(E, seg) : ""}
       ${soc ? eSocOpts(E, seg, F) : ""}
       ${!soc || ["haftalik", "bugun", "film", "hatirlatma"].includes(sk) ? `<span title="Müşteri ekranında salon numarası gerekmiyorsa: bütün salonların saatleri dile göre tek listede birleşir, yazı büyür">Salon bilgisi</span>${seg("ek_nh", [["", "Göster"], ["1", "Gizle · saatler büyür"]], E.noHall ? "1" : "")}` : ""}
       ${multi || E.tpl === "program" || soc ? "" : `<span class="small" style="grid-column:1/-1">Film, aşağıdaki Filmler · afiş ve fragman kartından seçilir.</span>`}</div>`)}
   ${step(2, "Ölçü", `<div class="ekopts">${eUseOpts(E, seg)}${soc || socU ? ""
     : `${eSummary(E)}${["vitrin", "program", "duvar", "pano"].includes(E.tpl) ? `<span>Yön</span>${seg("ek_vd", [["yatay", "Yatay (TV)"], ["dikey", "Dikey (monitör)"]], E.vdir || "yatay")}` : ""}
       <span title="Eski televizyonlar görüntünün kenarını keser (taşma); içerik içeri alınır, arka plan tam ekran kalır">TV kenar payı</span><span class="inl" style="flex-wrap:wrap">${seg("ek_safe", [[0, "Yok"], [3, "%3"], [5, "%5"], [8, "%8"]], +E.safe || 0)}<span class="small">Televizyon kenarı kesiyorsa %5 deneyin (önizlemede kesik çizgi)</span></span>
       <span title="Ekranın kendi oranı: kenarlarda boşluk kalmasın">Ekran oranı</span>${seg("ek_rat", [["169", "16:9"], ["1610", "16:10"], ["43", "4:3"], ...(E.tpl === "pano" ? [["a4", "A4"]] : []), ["ozel", "Özel"]], E.ratio || "169")}
       <span title="Okuma mesafesi uyarısı bu ekrana göre hesaplanır">Ekran ve mesafe</span><span class="inl" style="flex-wrap:wrap"><select id="ek_tvin" aria-label="Ekran boyu">${[32, 43, 50, 55, 65, 75, 85].map(n => `<option value="${n}" ${(+E.tvIn || 55) === n ? "selected" : ""}>${n}"</option>`).join("")}</select><select id="ek_dist" aria-label="İzleme mesafesi">${[1.5, 2, 3, 4, 5, 6, 8].map(n => `<option value="${n}" ${(+E.dist || 4) === n ? "selected" : ""}>${String(n).replace(".", ",")} m</option>`).join("")}</select><span class="small">izleyicinin uzaklığı</span></span>
       ${E.ratio === "ozel" ? `<span>Boyut</span><span class="inl"><input type="number" id="ek_cw" value="${+E.cw || 1200}" min="320" max="3840" style="width:80px" aria-label="Genişlik"> × <input type="number" id="ek_ch" value="${+E.ch || 1920}" min="320" max="3840" style="width:80px" aria-label="Yükseklik"> px</span>` : ""}
       ${E.fmt !== "mp4eski" ? `<span>Çözünürlük</span>${seg("ek_res", [["1080", "1080p"], ["720", "720p"]], E.res)}` : ""}
       ${kind === "dikey" ? `<span title="Dikey video açmayan oynatıcılar için: dosya yatay kaydedilir, monitör dik durduğu için görüntü dik görünür">Döndür</span>${seg("ek_rot", [["", "Yok (dikey dosya)"], ["cw", "90° sağa"], ["ccw", "90° sola"]], E.rot === true ? "cw" : E.rot || "")}` : ""}`}</div>`)}
   ${layCards || E.tpl === "program" || (soc && (sk === "haftalik" || sk === "bugun")) || card1 ? step(3, "Yerleşim", `${layCards}
     ${E.tpl === "program" || (soc && (sk === "haftalik" || sk === "bugun")) ? eStyleOpts(E, seg) : ""}
     ${card1 && (E.comp || "blok") === "blok" ? `<div class="small" style="margin:8px 0 4px">Blokların düzeni (${kind === "dikey" ? "dikey" : "yatay"})</div>${eLayHTML(E)}` : ""}
     ${card1 && E.comp === "dinamik" ? `<div class="hint">Video ve canlı ekranda: önce afiş ve saatler, sonra fragman büyür (altta ince bantta ad ve saatler), sonda seans kartı. Durağan afişte yüzen kart görünür.</div>` : ""}`) : ""}
   ${step(4, "Ton ve yazı", `${ePacksHTML(E)}<div class="thsws">${sw}</div>
     <div class="ekopts" style="margin-top:10px">${E.theme ? "" : `<span>Görünüm</span>${seg("ek_look", [["koyu", "Koyu"], ["acik", "Açık"]], E.look)}`}${th && th.acc ? "" : `<span>Marka rengi</span><span class="inl"><input type="color" id="ek_acc" value="${E.accent}" title="Marka / vurgu rengi" style="flex:none;width:44px">${E.theme === "oto" ? `<span class="small">Afişten seçilen ton kullanılır; afiş yoksa bu renk.</span>` : ""}</span>`}
       <span>Yazı karakteri</span>${seg("ek_type", types, E.type || "")}
       ${eStyle9HTML(E, seg, soc, sk)}
       ${soc && ["film", "konu", "hatirlatma"].includes(sk) ? `<span>Rozetler</span><span class="inl" style="flex-wrap:wrap">${["sonhafta", "onsatis", "halkgunu", "yeni"].map(k => `<label class="small"><input type="checkbox" data-ebg="${k}" ${(E.soc.badges || []).includes(k) ? "checked" : ""}> ${MANTIK.sosyal.BADGES[k]}</label>`).join("")}<span class="small">· 3D / IMAX / altyazılı / dublaj filmin bilgisinden gelir</span></span>` : ""}
       <span>Kayıtlı tasarım</span><span class="inl" style="flex-wrap:wrap">${designs.length ? `<select id="ek_dsel" style="max-width:200px"><option value="">Seçin…</option>${designs.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join("")}</select><a class="lnk danger" id="ek_dx" hidden>Sil</a>` : ""}<button class="btn sm" id="ek_dsv">Bu tasarımı kaydet…</button></span></div>
     ${(() => { const T = MANTIK.sosyal.TYPES[E.type || ""] || {}, ff = T.d || `"${E.font || "Segoe UI"}",sans-serif`; return `<div class="ektrk" style="font-family:${esc(ff)};font-weight:${T.dw || 800};${T.st ? "font-stretch:" + T.st + ";" : ""}${T.it ? "font-style:italic;" : ""}" title="Türkçe harf denemesi: ince tırnaklı yazı tiplerinde büyük Ğ ve İ'nin işareti kaybolabilir">Iğdır · İSTANBUL · ŞOFÖR · ÇİÇEK · DEĞİŞİKLİK</div>`; })()}
     <div class="small" style="margin-top:6px">${esc((MANTIK.sosyal.TYPES[E.type || ""] || {}).s || "")}${E.type ? "" : " · yazı tipi Gelişmiş'ten"}. Kayıtlı tasarım tema, yazı karakteri, süs, salon etiketi, saat kutusu, başlık biçimi, bilgi satırı, yerleşim ve alt notu saklar.</div>`)}
   ${step(5, "Çıktı", `<div class="ekopts">${soc ? `<span>Biçim</span>${seg("ek_sfm", socTV ? [["png", "PNG"], ["jpg", "JPG"], ["mp4", "MP4 · uyumlu"], ["mp4eski", "MP4 · eski TV"]] : [["png", "PNG"], ["jpg", "JPG"], ["pdf", "PDF"], ["mp4", "MP4 · hareketli"]], sFmt)}
       ${sFmt.startsWith("mp4") ? `<span>Süre</span>${seg("ek_sdu", [[12, "12 sn"], [15, "15 sn"], [30, "30 sn"], [60, "60 sn"], [120, "2 dk"]], E.soc.dur || 12)}
       <span title="İsteğe bağlı: videonun arkasında çalar; süreye göre kesilir ya da başa döner, başta ve sonda yumuşak geçiş">Arka plan müziği</span><span class="inl" style="flex-wrap:wrap">${E.soc.music ? `<b class="small">${esc(E.soc.music.orig || E.soc.music.name)}</b><button class="btn sm" id="ek_smu">Değiştir…</button><button class="btn sm" id="ek_smp">${ic("play")}Dinle</button><a class="lnk danger" id="ek_smx">Kaldır</a>` : `<button class="btn sm" id="ek_smu">MP3 seç…</button><span class="small">yok · sessiz video</span>`}</span>
       <span class="small" style="grid-column:1/-1">${socTV ? "Afiş yavaşça yakınlaşır, başlık belirir, saatler sırayla gelir. Televizyon sesi kapalıysa müzik duyulmaz." : "Hikâye / Reels: afiş yavaşça yakınlaşır, başlık belirir, saatler sırayla gelir. Müziğin kullanım hakkı sizde olmalı (telifli şarkı paylaşımda sessize alınabilir)."}</span>` : ""}
       <label><input type="checkbox" id="ek_sbr" ${E.soc.brand ? "checked" : ""}> Altta sinema kimliği bandı (logo ve sinema adı)</label>
       ${socTV ? "" : `<span>Ek etiketler</span><input id="ek_stg" value="${esc(E.soc.tags || "")}" placeholder="ör. #istanbul #hafta sonu" maxlength="120" style="max-width:300px">`}`
     : `<span>Biçim</span>${seg("ek_fmt", Object.entries(EFMT).filter(([k]) => !(socU && k === "mp4eski")).map(([k, [a]]) => [k, a]), E.fmt)}
       ${E.tpl === "vitrin" ? "" : `<span>Süre</span>${seg("ek_dur", [[15, "15 sn"], [30, "30 sn"], [60, "60 sn"], [120, "2 dk"]], E.dur)}`}
       ${(E.tpl === "dikey" || E.tpl === "yatay") && video ? `<label><input type="checkbox" id="ek_au" ${E.audio ? "checked" : ""}> Fragman sesi</label>` : ""}`}
       <span>Kayıt yeri</span><span class="inl" style="flex-wrap:wrap"><b class="small" id="ek_od">${esc(E.outDir || "Masaüstü")}</b><button class="btn sm" id="ek_odc">Klasör seç (USB)…</button>${E.outDir ? `<button class="btn sm" id="ek_odr">Masaüstü</button>` : ""}</span></div>
     <details class="ekadv" ${E.advOpen ? "open" : ""} id="ek_advd"><summary>Gelişmiş</summary><div class="ekopts">
       ${E.type ? "" : `<span>Yazı tipi</span><select id="ek_font" style="max-width:200px">${fonts.map(n => `<option value="${esc(n)}" ${(E.font || "Segoe UI") === n ? "selected" : ""} style="font-family:'${esc(n)}'">${esc(n)}</option>`).join("")}</select>`}
       <span>Film adı boyutu</span><span class="inl"><input type="range" id="ek_tk" min="60" max="140" step="5" value="${+E.titleK || 100}" style="max-width:140px" aria-label="Film adı boyutu"><b class="small" id="ek_tkv">%${+E.titleK || 100}</b></span>
       ${soc ? "" : `<span>Afiş</span>${seg("ek_pf", [["sigdir", "Sığdır"], ["doldur", "Doldur"]], E.posterFit)}<span>Fragman</span>${seg("ek_tf", [["doldur", "Doldur"], ["sigdir", "Sığdır"]], E.trailerFit)}
       <span class="small" style="grid-column:1/-1">Sığdır: görüntünün tamamı görünür, boş kenarlar bulanık dolar ve afiş gölgeli kart olur. Doldur: kutuyu doldurur, taşan kenar kesilir (afişte odak ve yakınlaştırmayla).</span>`}
       ${soc || E.tpl === "pano" ? "" : `<span title="Canlı ekranda ve videoda ekranın altında akar (boşsa yok)">Kayan duyuru</span><input id="ek_tic2" value="${esc(E.ticker || "")}" placeholder="ör. 3D gözlüklerinizi gişeden alabilirsiniz" maxlength="200" style="max-width:420px">
       <span>Canlı ekranda saat</span><label class="small"><input type="checkbox" id="ek_clk2" ${E.clock !== false ? "checked" : ""}> sağ üstte saat, gün ve günün tarifesi</label>`}
       ${soc ? "" : `<span title="Fragmanın başındaki dağıtımcı logosu ve siyah ekran atlanır (film başına ayrıca ayarlanır)">Fragman başlangıcı</span><span class="inl"><input type="number" id="ek_skip" min="0" max="60" step="1" value="${E.skip ?? 6}" style="width:70px" aria-label="Fragman başlangıcı (sn)"><span class="small">sn · fragman taranınca siyah / logo bölümü kendiliğinden atlanır</span></span>`}
       ${card1 && E.comp === "dinamik" && kind === "dikey" ? `<span>Dinamikte fragman</span>${seg("ek_dfit", [["", "Sığdır (kesilmez)"], ["doldur", "Doldur (kenarlar kesilir)"]], E.dynFit || "")}` : ""}
       ${!soc && E.safe ? `<label title="Zemin ve tam boy görseller ekranın kenarına kadar taşar; yalnızca yazılar içeri alınır"><input type="checkbox" id="ek_bld" ${E.bleed !== false ? "checked" : ""}> Kenar payında görseller tam ekran kalsın</label>` : ""}
       <span>Sistem</span><span class="inl"><button class="btn sm" id="ek_test">Sistem testi</button><span class="small">bilgisayarın hızı ve bu tasarımın çizim süresi</span></span></div></details>`)}
   <div class="card"><div class="lbl"><span>Filmler · afiş ve fragman</span><span class="small" id="ek_msz"></span></div>${eFsrcHTML(E, P)}<div id="ek_miss"></div>
     ${F.length ? F.map(f => { const m = f.m, inf = m.info || {}, low = inf.h && inf.h < (E.res === "720" ? 700 : 1000), open = EOPEN.has(f.key);
       const sched = f.groups.length ? f.groups.map(g => `${esc(g.hall)}${g.lang ? " · " + esc(g.lang) : ""}: ${g.times.join(" ")}${(g.late || []).length ? " · gece " + g.late.join(" ") : ""}`).join(" — ") : "Seans yok";
       return `<div class="ekfilm ${sel.has(f.key) || (!multi && (E.one === f.key || (!E.one && f === F[0]))) ? "on" : ""}">
       <div class="ekh">${multi ? `<input type="checkbox" data-es="${esc(f.key)}" ${sel.has(f.key) ? "checked" : ""} aria-label="${esc(f.name)} seç">` : `<input type="radio" name="ek_one" data-eo="${esc(f.key)}" ${E.one === f.key || (!E.one && f === F[0]) ? "checked" : ""} aria-label="${esc(f.name)} seç">`}<b>${esc(f.name)}</b>${f.age ? `<span class="pill">${esc(f.age)}</span>` : ""}
         ${!m.poster ? `<span class="pill warn">afiş yok</span>` : ""}${!m.trailer ? `<span class="pill">fragman yok</span>` : ""}<span class="pill warn" data-emiss="${esc(f.key)}" hidden></span></div>
       <div class="ekrow"><div class="ekth">${m.poster ? `<img data-epi="${esc(f.key)}" src="${medyaURL(m.poster)}" alt="">` : `<span>Afiş<br>yok</span>`}</div><div style="flex:1;min-width:0">
       <div class="ekm"><button class="btn sm ${m.poster ? "ok" : ""}" data-ep="${esc(f.key)}">${ic("image")}${m.poster ? "Afiş" + okMark() : "Afiş seç"}</button><span class="small" data-epn="${esc(f.key)}">${pInfo(m)}</span>
         <button class="btn sm ${m.trailer ? "ok" : ""}" data-etr="${esc(f.key)}">${ic("video")}${m.trailer ? "Fragman" + okMark() : "Fragman seç"}</button>
         ${m.trailer ? `<span class="small ${low ? "warn" : ""}">${tInfo(m)}${low ? " · düşük çözünürlük: çıktıda yumuşak görünür" : ""}</span>
           <label class="small"><input type="checkbox" data-ec="${esc(f.key)}" ${m.crop && (m.crop.t || m.crop.b) ? "checked" : ""}> Siyah bantları kırp</label>` : ""}
         ${m.poster || m.trailer ? `<a class="lnk danger" data-emx="${esc(f.key)}">Kaldır</a>` : ""}</div>
       ${m.poster ? `<div class="ekm ekkad"><span class="small">Kadraj</span><label class="small">Yakınlaştır <input type="range" min="100" max="160" step="5" value="${m.zoom ?? 100}" data-ezm="${esc(f.key)}" aria-label="Yakınlaştır"></label>
         <label class="small">Yatay <input type="range" min="0" max="100" value="${m.fx ?? 50}" data-efx="${esc(f.key)}" aria-label="Yatay odak"></label><label class="small">Dikey <input type="range" min="0" max="100" value="${m.focus ?? 30}" data-efo="${esc(f.key)}" aria-label="Dikey odak"></label>
         ${(m.zoom ?? 100) !== 100 || (m.fx ?? 50) !== 50 || (m.focus ?? 30) !== 30 ? `<a class="lnk" data-erz="${esc(f.key)}">Sıfırla</a>` : ""}</div>
         <div class="small" style="margin-top:2px">Afişin altındaki dağıtımcı logoları ya da "YAKINDA" şeridi yakınlaştırıp kaydırarak dışarıda bırakılır; önizlemede afişi sürükleyerek de ayarlanır.</div>` : ""}
       ${eFilm9HTML(E, f)}
       <div class="small"><b>${f.manual ? "Elle:" : "Programdan:"}</b> ${sched} · <a class="lnk" data-ero="${esc(f.key)}">${open ? "Kapat" : f.manual ? "Düzenle" : "Elle düzenle"}</a></div>
       ${open ? eRowsHTML(f) : ""}</div></div></div>`; }).join("")
       : `<div class="small">Programda film yok. Vizyon sekmesinden ekleyin ya da gişeden program dosyası alın.</div>`}${eOldHTML(E, F)}</div>
   <div class="card"><div class="lbl"><span>Sinema kimliği</span></div>
     <div class="ekopts"><label><input type="checkbox" id="ek_bon" ${B.on ? "checked" : ""}> Kimlik bandı (logo, sinema adı, alt başlık)</label>${B.on ? `<span>Yeri</span>${seg("ek_bpos", [["ust", "Üstte"], ["alt", "Altta"]], B.pos || "alt")}` : ""}
       <span>Alt başlık</span><input id="ek_bsub" value="${esc(B.sub || "")}" placeholder="ör. İyi seyirler · www…" maxlength="60" style="max-width:260px">
       <span>Logo</span><span class="inl"><button class="btn sm" id="ek_blg">${B.logo ? "Ekran logosu" + okMark() : "Ekran logosu seç…"}</button>${B.logo ? `<a class="lnk danger" id="ek_blx">Fiş logosuna dön</a>` : `<span class="small">(seçilmezse fiş logosu)</span>`}</span>
       <label><input type="checkbox" id="ek_bw" ${B.white !== false ? "checked" : ""}> Logoyu beyaza çevir (koyu zemin için; siyah fiş logosu koyu ekranda görünmez)</label></div>
     ${eIconsHTML(E)}
     <div class="hint">Sinema adı ve şube Ayarlar → İşletme ve satış'tan gelir: <b>${esc([ST().brand.cinema, ST().brand.branch].filter(Boolean).join(" · ") || "—")}</b>. Logo, ızgarada boş hücreye "Logo koy" seçilince de kullanılır.</div></div>
   <div class="card"><div class="lbl"><span>Program kaynağı</span><a id="ek_med">Medya klasörü</a></div>
     ${seg("ek_src", [["local", "Bu bilgisayar"], ["ext", E.ext ? `Alınan program (${dd(String(E.ext.at || "").slice(0, 10))})` : "Alınan program"]], E.src === "ext" && E.ext ? "ext" : "local")}
     <div class="row2 wrap" style="margin-top:8px"><button class="btn sm" id="ek_pex">${ic("download")}Programı dışa aktar</button><button class="btn sm" id="ek_pim">Program dosyası al…</button></div>
     <div class="row2 wrap" style="margin-top:6px"><button class="btn sm" id="ek_kex">${ic("archive")}Paket aktar (program + medya)…</button><button class="btn sm" id="ek_kim">Paket al…</button></div>
     <div class="hint">Program dosyası filmleri, salonları, saatleri ve vizyon programlarını taşır (satış kayıtları gelmez). Paket, afiş ve fragman dosyalarıyla seans satırlarını da bir klasöre koyar: başka bilgisayara taşırken medya yeniden seçilmez.</div></div>
  </div>
  <div class="ekp">
   <div class="card"><div class="lbl"><span>Önizleme</span><span class="small" id="ek_dim"></span></div><div class="ekpv" id="ek_pv"></div><div id="ek_warn"></div>
     <div class="row2 wrap" style="margin-top:10px">${soc ? `<button class="btn dark" id="ek_go">${ic("download")}${sFmt.startsWith("mp4") ? "Video üret" : "Görsel üret"}</button>${socTV ? "" : `<button class="btn" id="ek_s4">Dört boyutta üret</button>`}${sk === "haftalik" && !socTV ? `<button class="btn" id="ek_car" title="Aynı boyutta: (isteğe bağlı kapak) + bu program görseli + her film için afiş görseli; Instagram kaydırmalı gönderi">Program + afişler</button><label class="small" style="align-self:center"><input type="checkbox" id="ek_cov" ${E.soc.cover !== false ? "checked" : ""}> başta kapak</label>${E.soc.cover !== false ? `<select id="ek_kly" aria-label="Kapak düzeni" style="max-width:170px">${[["izgara", "3 × 2 afiş"], ["yelpaze", "Yelpaze"], ["buyuk", "Büyük afiş + liste"]].map(([v, n]) => `<option value="${v}" ${(E.soc.lay || {}).kapak === v ? "selected" : ""}>${n}</option>`).join("")}</select>` : ""}<label class="small" style="align-self:center"><input type="checkbox" id="ek_cend" ${E.soc.endCard ? "checked" : ""}> sonda bitiş kartı</label>` : ""}`
       : `<button class="btn" id="ek_play">${ic("play")}Önizlemeyi oynat</button><button class="btn dark" id="ek_go">${ic("download")}${E.fmt.startsWith("mp4") ? "Video üret" : "Afiş üret"}</button>
       ${E.tpl === "dikey" || E.tpl === "yatay" ? `<button class="btn" id="ek_all">Tüm filmler için üret</button>` : ""}${socU ? "" : `<button class="btn" id="ek_live">${ic("monitor")}Canlı ekranda oynat</button>`}`}</div>${soc || socU ? "" : eSeqHTML(E)}
     <div id="ek_prog"></div></div>
   ${(soc && !socTV) || socU ? `<div class="card"><div class="lbl"><span>Paylaşım metni</span><button class="btn sm" id="ek_cpy">Kopyala</button></div><textarea id="ek_cap" rows="8" aria-label="Paylaşım metni" style="width:100%;font-size:13px"></textarea>
     <div class="hint">Metin ve etiketler seçimlere göre hazırlanır; değiştirebilirsiniz. Otomatik paylaşım yapılmaz: görseli ve metni kendiniz yüklersiniz. "Görsel üret" metni de aynı klasöre .txt olarak kaydeder.</div></div>` : ""}
  </div></div>`;
  eMediaCheck(F);
  const save1 = (fn, redraw = true) => { fn(); saveST(); if (redraw) drawEkran(); };
  const pick = (sel, fn) => $$(sel + " button").forEach(b => b.onclick = () => { if (b.disabled) return; save1(() => fn(b.dataset.v)); });
  pick("#ek_src", v => { if (v === "ext" && !E.ext) return toast("Önce program dosyası alın"); E.src = v; });
  pick("#ek_tpl", v => { E.tpl = v; if (eKind(E) !== "dikey") E.rot = ""; }); pick("#ek_grid", v => { E.grid = +v; }); pick("#ek_sl", v => { E.slide = +v; }); pick("#ek_trn", v => { E.trans = v; }); pick("#ek_dur", v => { E.dur = +v; });
  pick("#ek_cell", v => { E.cell = v; }); pick("#ek_emp", v => { E.empty = v; }); pick("#ek_vd", v => { E.vdir = v; if (v !== "dikey") E.rot = ""; });
  pick("#ek_fmt", v => { E.fmt = v; }); pick("#ek_res", v => { E.res = v; }); pick("#ek_look", v => { E.look = v; }); pick("#ek_pf", v => { E.posterFit = v; }); pick("#ek_tf", v => { E.trailerFit = v; });
  pick("#ek_rot", v => { E.rot = v; }); pick("#ek_rat", v => { E.ratio = v; if (v === "ozel" && !E.cw) { E.cw = kind === "dikey" ? 1200 : 1920; E.ch = kind === "dikey" ? 1920 : 1200; } }); pick("#ek_safe", v => { E.safe = +v; }); pick("#ek_nh", v => { E.noHall = !!v; });
  pick("#ek_bpos", v => { B.pos = v; }); pick("#ek_vzm", v => { E.vzDay = v; });
  // v5.9.1: kullanım (televizyon / sosyal medya) ve sosyal boyut
  pick("#ek_use", v => { E.use = v === "sosyal" ? "sosyal" : "tv"; if (E.use === "sosyal") { if (!MANTIK.sosyal.SIZES[E.ssz]) E.ssz = eKind({ ...E, use: "tv" }) === "dikey" ? "hikaye" : "kare"; if (E.fmt === "mp4eski") E.fmt = "mp4"; } });
  pick("#ek_esz", v => { E.ssz = v; }); if ($("#ek_essf")) $("#ek_essf").onchange = e => save1(() => { E.sSafe = e.target.checked; });
  // v5.5: tema, program görünümü, alt not
  bind("[data-eth]", "onclick", e => save1(() => { E.theme = e.dataset.eth; }));
  pick("#ek_type", v => { E.type = v; });
  bind("[data-elay]", "onclick", e => save1(() => { const v = e.dataset.elay; if (soc) { E.soc.lay = { ...(E.soc.lay || {}), [sk]: v }; } else E.comp = v; }));
  bind("[data-ebg]", "onchange", e => save1(() => { const k = e.dataset.ebg, L = E.soc.badges || []; E.soc.badges = e.checked ? [...L.filter(x => x !== k), k] : L.filter(x => x !== k); }));
  if ($("#ek_ssf")) $("#ek_ssf").onchange = e => save1(() => { E.soc.safe = e.target.checked; });
  $("#ek_advd").ontoggle = e => { E.advOpen = e.target.open; };
  // v5.6: kayıtlı tasarımlar
  const DKEYS = TSN().DKEYS;
  $("#ek_dsv").onclick = () => askText("Tasarımın adı (ör. Hafta sonu koyu)", "", nm => { nm = String(nm || "").trim().slice(0, 40); if (!nm) return;
    const d = { id: uid(), name: nm, v: Object.fromEntries(DKEYS.map(k => [k, clone(E[k] ?? null)])), soc: { lay: clone(E.soc.lay || {}), badges: [...(E.soc.badges || [])] } };
    E.designs = [...(E.designs || []).filter(x => x.name !== nm), d].slice(-20); saveST(); logAct("ekran", "Tasarım kaydedildi: " + nm); toast("Tasarım kaydedildi"); drawEkran(); });
  if ($("#ek_dsel")) $("#ek_dsel").onchange = e => { const d = (E.designs || []).find(x => x.id === e.target.value); $("#ek_dx").hidden = !d; if (!d) return;
    save1(() => { for (const k of DKEYS) if (d.v[k] != null) E[k] = clone(d.v[k]); if (d.soc) { E.soc.lay = { ...(E.soc.lay || {}), ...d.soc.lay }; E.soc.badges = [...(d.soc.badges || [])]; } }); toast("Tasarım uygulandı: " + d.name); };
  if ($("#ek_dx")) $("#ek_dx").onclick = () => { const id = $("#ek_dsel").value, d = (E.designs || []).find(x => x.id === id); if (d) confirmBox(`"${d.name}" tasarımı silinsin mi?`, () => save1(() => { E.designs = E.designs.filter(x => x.id !== id); }), { yes: "Sil" }); };
  if ($("#ek_car")) $("#ek_car").onclick = () => eProduce(eCarousel());
  if ($("#ek_cov")) $("#ek_cov").onchange = e => { EST().soc.cover = e.target.checked; saveST(); drawEkran(); };
  if ($("#ek_kly")) $("#ek_kly").onchange = e => { (EST().soc.lay = EST().soc.lay || {}).kapak = e.target.value; saveST(); };
  if ($("#ek_cend")) $("#ek_cend").onchange = e => { EST().soc.endCard = e.target.checked; saveST(); };
  eLayThumbs(E, soc, sk); eBind9(E, save1, pick, F);
  pick("#ek_pl", v => { E.pLay = v; }); pick("#ek_tb", v => { E.tbox = v; });
  if ($("#ek_ftp")) { $("#ek_ftp").onchange = e => save1(() => { E.foot.phone = e.target.checked; }); $("#ek_fta").onchange = e => save1(() => { E.foot.addr = e.target.checked; }); $("#ek_ftt").onchange = e => save1(() => { E.foot.txt = e.target.value.trim(); }); }
  if (soc) eSocBind(E, save1, pick);
  $("#ek_icd").ontoggle = e => { E.icOpen = e.target.open; };
  bind("[data-eic]", "onclick", async e => { const k = e.dataset.eic, r = await window.db.mediaChoose("icon", MANTIK.sosyal.slug(k.replace("yas:", "yas_"))); if (!r) return; if (!r.ok) return toast("Görsel alınamadı: " + errText(r.err, "disa"), 6000);
    save1(() => { (E.icons = E.icons || {})[k] = { name: r.name, size: r.size, orig: r.orig }; E.icOpen = true; }); logAct("ekran", `Simge görseli: ${k} → ${r.orig}`); });
  bind("[data-eix]", "onclick", async e => { const k = e.dataset.eix, m = (E.icons || {})[k]; if (m) await window.db.mediaRemove(m.name); save1(() => { delete E.icons[k]; E.icOpen = true; }); });
  if ($("#ek_vzp")) $("#ek_vzp").onchange = e => save1(() => { E.vzProg = e.target.value; }); if ($("#ek_vzd")) $("#ek_vzd").onchange = e => save1(() => { E.vzD = e.target.value; });
  if ($("#ek_vzo")) $("#ek_vzo").onclick = () => { VZT = "program"; if (E.vzProg) VZP = E.vzProg; go("vizyon"); };
  pick("#ek_lp", v => { const p = EM.PRESETS[kind].find(x => x[0] === v); if (p) { E.lay[kind] = clone(p[2]); E.layP[kind] = v; } });
  const num = (sel, fn) => { const el = $(sel); if (el) el.onchange = () => save1(() => fn(el.value)); };
  num("#ek_cw", v => { E.cw = Math.max(320, Math.min(3840, Math.round(+v / 2) * 2 || 1200)); }); num("#ek_ch", v => { E.ch = Math.max(320, Math.min(3840, Math.round(+v / 2) * 2 || 1920)); });
  num("#ek_font", v => { E.font = v; }); num("#ek_bsub", v => { B.sub = v.trim(); });
  if ($("#ek_tk")) $("#ek_tk").oninput = e => { $("#ek_tkv").textContent = "%" + e.target.value; }; $("#ek_tk").onchange = e => save1(() => { E.titleK = +e.target.value; });
  if ($("#ek_au")) $("#ek_au").onchange = e => save1(() => { E.audio = e.target.checked; });
  if ($("#ek_acc")) $("#ek_acc").onchange = e => save1(() => { E.accent = e.target.value; });
  $("#ek_bon").onchange = e => save1(() => { B.on = e.target.checked; }); $("#ek_bw").onchange = e => save1(() => { B.white = e.target.checked; });
  $("#ek_blg").onclick = async () => { const r = await window.db.mediaChoose("logo", "ekran"); if (!r) return; if (!r.ok) return toast("Logo alınamadı: " + r.err, 5000); save1(() => { B.logo = { name: r.name, size: r.size, orig: r.orig }; }); };
  if ($("#ek_blx")) $("#ek_blx").onclick = async () => { if (B.logo) await window.db.mediaRemove(B.logo.name); save1(() => { B.logo = null; }); };
  // kart düzeni (gelişmiş)
  if ($("#ek_adv")) $("#ek_adv").onchange = e => save1(() => { E.adv = e.target.checked; });
  const L = E.lay[kind], own = fn => save1(() => { fn(); E.layP[kind] = ""; });
  if ($("#ek_las")) $("#ek_las").onchange = e => own(() => { const old = L.aside, v = e.target.value; L.aside = v; L.order = L.order.filter(k => k !== v); if (old && !L.order.includes(old)) { L.order.push(old); L.pct[old] = L.pct[old] || 25; } if (!v && !L.order.includes("afis")) { L.order.push("afis"); L.pct.afis = 30; } });
  pick("#ek_lsd", v => { L.side = v; E.layP[kind] = ""; }); num("#ek_law", v => { L.aw = Math.max(10, Math.min(70, +v || 33)); E.layP[kind] = ""; });
  bind("[data-elv]", "onchange", e => own(() => { const k = e.dataset.elv; L.pct[k] = e.checked ? (+L.pct[k] || 15) : 0; if (e.checked && !L.order.includes(k)) L.order.push(k); }));
  bind("[data-elp]", "onchange", e => own(() => { L.pct[e.dataset.elp] = Math.max(0, Math.min(90, Math.round(+e.value) || 0)); }));
  const mv = (k, d) => { const ks = L.order.filter(x => x !== L.aside), i = ks.indexOf(k), j = i + d; if (i < 0 || j < 0 || j >= ks.length) return; [ks[i], ks[j]] = [ks[j], ks[i]]; L.order = ks; };
  bind("[data-elu]", "onclick", e => own(() => mv(e.dataset.elu, -1))); bind("[data-eld]", "onclick", e => own(() => mv(e.dataset.eld, 1)));
  // filmler
  bind("[data-es]", "onchange", e => save1(() => { const k = e.dataset.es, Ls = E.films || []; E.films = e.checked ? [...Ls.filter(x => x !== k), k] : Ls.filter(x => x !== k); }));
  bind("[data-eo]", "onchange", e => save1(() => { E.one = e.dataset.eo; }));
  // v5.8: saat kaynağı ve eski filmler
  if ($("#ek_fsrc")) $("#ek_fsrc").onchange = e => save1(() => { E.fsrc = e.target.value; E.fday = ""; if (E.fsrc) E.vzProg = E.fsrc; });
  if ($("#ek_fday")) $("#ek_fday").onchange = e => save1(() => { E.fday = e.target.value; });
  if ($("#ek_oldd")) $("#ek_oldd").ontoggle = e => { EOLD = e.target.open; };
  bind("[data-eox]", "onclick", e => eOldRemove([e.dataset.eox]));
  if ($("#ek_oxa")) $("#ek_oxa").onclick = () => eOldRemove(eOldFilms(F).filter(f => f.m.poster || f.m.trailer).map(f => f.key));
  const M = E_MEDIA();
  bind("[data-ep]", "onclick", e => eChoose(e.dataset.ep, "poster")); bind("[data-etr]", "onclick", e => eChoose(e.dataset.etr, "trailer"));
  bind("[data-ec]", "onchange", async e => { const m = M[e.dataset.ec]; if (!m) return; if (!e.checked) { m.crop = null; saveST(); return drawEkran(); }
    toast("Siyah bantlar aranıyor…"); const r = await EM.detectBars(medyaURL(m.trailer)); m.crop = r && (r.t || r.b) ? { t: r.t, b: r.b } : null; saveST(); toast(m.crop ? `Kırpılacak: üst %${Math.round(m.crop.t * 100)}, alt %${Math.round(m.crop.b * 100)}` : "Siyah bant bulunamadı"); drawEkran(); });
  bind("[data-efo]", "onchange", e => save1(() => { (M[e.dataset.efo] = M[e.dataset.efo] || {}).focus = +e.value; }));
  bind("[data-efx]", "onchange", e => save1(() => { (M[e.dataset.efx] = M[e.dataset.efx] || {}).fx = +e.value; }));
  bind("[data-ezm]", "onchange", e => save1(() => { (M[e.dataset.ezm] = M[e.dataset.ezm] || {}).zoom = +e.value; }));
  bind("[data-erz]", "onclick", e => save1(() => { const m = M[e.dataset.erz]; if (m) { m.zoom = 100; m.fx = 50; m.focus = 30; } }));
  bind("[data-emx]", "onclick", e => { const k = e.dataset.emx, m = M[k]; confirmBox("Bu filmin afiş ve fragmanı Medya klasöründen silinsin mi?", async () => { if (m.poster) await window.db.mediaRemove(m.poster.name); if (m.trailer) await window.db.mediaRemove(m.trailer.name); delete M[k]; saveST(); drawEkran(); }, { yes: "Sil" }); });
  bind("[data-ero]", "onclick", e => { const k = e.dataset.ero; if (EOPEN.has(k)) EOPEN.delete(k); else { EOPEN.add(k); const R = E.rows; if (!(R[k] || []).length) { const f = F.find(x => x.key === k); R[k] = f && f.prog.length ? f.prog.map(g => ({ hall: g.hall, lang: g.lang, times: [...g.times] })) : [{ hall: "", lang: "", times: [] }]; } } drawEkran(); });
  // seans satırları
  const rowOf = e => { const k = e.closest("[data-erk]").dataset.erk; return { k, R: E.rows[k] || (E.rows[k] = []) }; };
  const addTimes = (row, s) => { const ts = String(s).split(/[\s,;/]+/).map(normT).filter(Boolean); if (!ts.length && String(s).trim()) toast("Saat biçimi: 14:30"); row.times = eSortT([...(row.times || []), ...ts]); };
  bind("[data-erh]", "onchange", e => save1(() => { const { R } = rowOf(e); R[+e.dataset.erh].hall = e.value.trim(); }));
  bind("[data-erl]", "onchange", e => save1(() => { const { R } = rowOf(e); R[+e.dataset.erl].lang = e.value.trim(); }));
  bind("[data-ert]", "onchange", e => save1(() => { const { R } = rowOf(e), [i, j] = e.dataset.ert.split(".").map(Number), t = normT(e.value); if (!t) toast("Saat biçimi: 14:30"); else { R[i].times[j] = t; R[i].times = eSortT(R[i].times); } }));
  bind("[data-erd]", "onclick", e => save1(() => { const { R } = rowOf(e), [i, j] = e.dataset.erd.split(".").map(Number); R[i].times.splice(j, 1); }));
  bind("[data-era]", "onchange", e => save1(() => { const { R } = rowOf(e); addTimes(R[+e.dataset.era], e.value); }));
  bind("[data-erx]", "onclick", e => save1(() => { const { R } = rowOf(e); R.splice(+e.dataset.erx, 1); }));
  bind("[data-ern]", "onclick", e => save1(() => { rowOf(e).R.push({ hall: "", lang: "", times: [] }); }));
  bind("[data-erp]", "onclick", e => save1(() => { const { k } = rowOf(e), f = F.find(x => x.key === k); E.rows[k] = f && f.prog.length ? f.prog.map(g => ({ hall: g.hall, lang: g.lang, times: [...g.times] })) : []; if (!E.rows[k].length) toast("Programda bu filmin seansı yok"); }));
  bind("[data-erc]", "onclick", e => save1(() => { const { k } = rowOf(e); delete E.rows[k]; EOPEN.delete(k); }));
  // afiş bilgisi (eski kayıtlarda yoksa küçük resimden ölçülür)
  $$("[data-epi]").forEach(im => { const k = im.dataset.epi; im.onload = () => { const m = M[k]; if (m && !m.pinfo && im.naturalWidth) { m.pinfo = { w: im.naturalWidth, h: im.naturalHeight }; saveST(); const s = $(`[data-epn="${CSS.escape(k)}"]`); if (s) s.textContent = pInfo(m); } }; });
  $("#ek_med").onclick = () => window.db.mediaOpen();
  $("#ek_pex").onclick = async () => { const r = await window.db.progExport(eProgExport()); if (r && r.ok) toast("Program kaydedildi"); };
  $("#ek_pim").onclick = async () => { const r = await window.db.progImport(); if (!r) return; if (!r.ok) return toast(r.err, 5000);
    E.ext = { films: r.data.films || [], halls: r.data.halls || [], schedule: r.data.schedule || {}, vizyon: r.data.vizyon || null, at: r.data.at, from: r.data.from || "", file: r.file }; E.src = "ext"; saveST(); logAct("ekran", `Program dosyası alındı: ${r.file}`); toast(`${E.ext.films.length} film, ${E.ext.halls.length} salon alındı`); drawEkran(); };
  $("#ek_kex").onclick = ePackExport; $("#ek_kim").onclick = ePackImport;
  $("#ek_odc").onclick = async () => { const d = await window.db.outDir(); if (d) save1(() => { E.outDir = d; }); };
  if ($("#ek_odr")) $("#ek_odr").onclick = () => save1(() => { E.outDir = ""; });
  if ($("#ek_play")) $("#ek_play").onclick = () => ePreview(!EPV || !EPV.live);
  $("#ek_go").onclick = () => eProduce(eStoryPages(eCfg()));
  if ($("#ek_s4")) $("#ek_s4").onclick = () => eProduce(Object.keys(MANTIK.sosyal.SIZES).map(z => { const c = eCfg(); c.soc = { ...c.soc, size: z }; return c; }));
  if ($("#ek_cpy")) $("#ek_cpy").onclick = async () => { const t = $("#ek_cap").value; try { await navigator.clipboard.writeText(t); toast("Paylaşım metni kopyalandı"); } catch (e) { $("#ek_cap").select(); document.execCommand("copy"); toast("Paylaşım metni kopyalandı"); } };
  if ($("#ek_all")) $("#ek_all").onclick = () => { const Lf = eFilms().filter(f => f.m.trailer || f.m.poster); if (!Lf.length) return toast("Afiş ya da fragmanı olan film yok");
    eProduce(Lf.map(f => ({ ...eCfg(), films: [eCfgFilm(f)] }))); };
  if ($("#ek_live")) $("#ek_live").onclick = eLive;
  eSeqBind(E, save1);
  $("#ek_test").onclick = eSysTest;
  ePreview(false);
}
/* ---------- v5.9: tasarım sistemi arayüzü ---------- */
const eTboxSel = (E, id = "ek_tb") => `<select id="${id}" style="max-width:180px" aria-label="Saat kutusu">${Object.entries(TSN().TBOX).map(([k, n]) => `<option value="${k}" ${(E.tbox || "duz") === k ? "selected" : ""}>${n}</option>`).join("")}</select>`;
/** hazır tasarım kartları (TS1): tema rengi + adı + kısa açıklama */
function ePacksHTML(E) {
  const TH = MANTIK.sosyal.THEMES;
  return `<div class="small" style="margin-bottom:4px">Hazır tasarım <span class="small">· tek tıkla tema, yazı, süs, salon etiketi, saat kutusu ve başlık; sonra tek tek değiştirebilirsiniz</span></div>
    <div class="ekpacks">${Object.entries(TSN().PACKS).map(([k, P]) => { const t = TH[P.v.theme] || null, bg = t ? `linear-gradient(135deg,${t.bg.c[0]},${t.bg.c[t.bg.c.length - 1]})` : (E.look === "acik" ? "#f2f1ee" : "#0b0b0d"), acc = (t && t.acc) || E.accent;
      return `<button class="ekpack ${E.pack === k ? "on" : ""}" data-epk="${k}" title="${esc(P.s)}"><i style="background:${bg}"><em style="background:${acc}"></em></i><b>${esc(P.n)}</b><small>${esc(P.s)}</small></button>`; }).join("")}</div>`;
}
/** süs, salon etiketi, saat kutusu, başlık biçimi, bilgi satırı, gece işareti, büyük harf */
function eStyle9HTML(E, seg, soc, sk) {
  const TS = TSN(), I = { ...TS.INFO_DEF, ...(E.info || {}) }, prog = E.tpl === "program" || (soc && (sk === "haftalik" || sk === "bugun")), sel = (id, obj, cur, lab) => `<select id="${id}" style="max-width:190px" aria-label="${lab}">${Object.entries(obj).map(([k, n]) => `<option value="${k}" ${cur === k ? "selected" : ""}>${n}</option>`).join("")}</select>`;
  return `<span>Süs</span>${sel("ek_deco", TS.DECOS, E.deco || "", "Süs")}
    <span>Salon etiketi</span>${seg("ek_tg", Object.entries(TS.TAGS), E.tagS || "ok")}
    ${prog ? "" : `<span>Saat kutusu</span>${eTboxSel(E, "ek_tbx")}`}
    <span>Başlık</span>${sel("ek_ttl", TS.TITLES, E.titleS || "duz", "Başlık biçimi")}
    ${soc ? "" : `<span title="Film kartında adın altında küçük bilgi satırı (dil, salon etiketinde yazdığı için burada yok)">Bilgi satırı</span><span class="inl" style="flex-wrap:wrap">${Object.entries(TS.INFO).map(([k, n]) => `<label class="small"><input type="checkbox" data-einf="${k}" ${I[k] ? "checked" : ""}> ${n}</label>`).join("")}</span>`}
    <span title="Yalnızca bazı günlerde olan gece seansının işareti">Gece seansı</span>${seg("ek_lm", [["✱", "✱ yıldız"], ["☾", "☾ ay"], ["*", "* (eski)"]], E.lateMark || "✱")}
    <span title="Yabancı film adlarında i harfi İ olmasın (JOHN WICK); film başına da seçilir">Büyük harf</span>${seg("ek_caps", Object.entries(TS.CAPS), E.caps || "")}`;
}
/** ölçü özeti (D12): panelin yönü ve dosyanın yönü ayrı yazılır */
function eSummary(E) {
  const c = { tpl: E.tpl, ratio: E.ratio, vdir: E.vdir, rot: eKind(E) === "dikey" ? (E.rot === true ? "cw" : E.rot || "") : "", res: E.res, cw: E.cw, ch: E.ch }, d = EM.dims(c), port = d.bh > d.bw;
  const R = { "169": "16:9", "1610": "16:10", "43": "4:3", a4: "A4", ozel: "özel" }[E.ratio || "169"];
  const parts = [`Ekran: <b>${port ? "dikey" : "yatay"} ${R}</b>`, `dosya: <b>${d.W}×${d.H}</b>${c.rot ? " (yatay kaydedilir, monitör dik durduğu için görüntü dik görünür)" : ""}`, E.safe ? `%${E.safe} kenar payı` : "kenar payı yok", `${+E.tvIn || 55}" ekran, ${String(+E.dist || 4).replace(".", ",")} m`];
  return `<div class="small eksum" style="grid-column:1/-1;margin-bottom:4px">${parts.join(" · ")}</div>`;
}
/** program panosu seçenekleri */
function ePanoOpts(E, seg, P) {
  const B = TSN().BOARDS, b = E.board || "siradaki", K = E.kamp || {};
  let h = `<span>Pano</span><select id="ek_bd" style="max-width:260px" aria-label="Pano türü">${Object.entries(B).map(([k, n]) => `<option value="${k}" ${b === k ? "selected" : ""}>${n}</option>`).join("")}</select>`;
  if (b === "siradaki") h += `<span>Seans sayısı</span>${seg("ek_pn", [[5, "5"], [6, "6"], [8, "8"], [10, "10"], [12, "12"]], +E.panoN || 8)}`;
  if (b === "kapi") h += `<span>Salon</span><select id="ek_kh" style="max-width:200px">${(P.halls || []).map(x => `<option value="${x.id}" ${E.kapiHall === x.id ? "selected" : ""}>${esc(x.name)}</option>`).join("")}</select>`;
  if (b === "kampanya") h += `<span>Başlık</span><input id="ek_kt" value="${esc(K.title || "")}" placeholder="ör. HALK GÜNÜ (boşsa tarifeden)" maxlength="40" style="max-width:280px">
    <span>Alt satır</span><input id="ek_ks" value="${esc(K.sub || "")}" placeholder="ör. Her Çarşamba bütün seanslar" maxlength="60" style="max-width:320px">
    <span>Fiyat</span><input id="ek_kp" value="${esc(K.price || "")}" placeholder="ör. 100 ₺" maxlength="16" style="max-width:120px">
    <span>Not</span><input id="ek_kx" value="${esc(K.txt || "")}" placeholder="ör. Öğrenci kimliği ile" maxlength="80" style="max-width:320px">`;
  if (b === "etkinlik") h += `<span class="small" style="grid-column:1/-1">Etkinlik bilgileri Sosyal medya → Etkinlik'te yazılanlardan gelir.</span>`;
  if (b === "yakinda") h += `<span class="small" style="grid-column:1/-1">Filmler Sosyal medya → Yakında listesinden gelir; vizyon tarihi girilmişse kalan gün yazılır.</span>`;
  if (["siradaki", "kapi", "salon", "bugun"].includes(b)) h += `<label title="Canlı ekranda seansın doluluğu sayı olmadan gösterilir (%80 üstü AZ YER, %98 üstü DOLU)"><input type="checkbox" id="ek_occ" ${E.occ ? "checked" : ""}> Az yer / Dolu etiketi (canlı ekranda)</label>`;
  h += `<span title="Ekranın altında akan duyuru (boş bırakılırsa yok)">Kayan yazı</span><input id="ek_tic" value="${esc(E.ticker || "")}" placeholder="ör. 3D gözlüklerinizi gişeden alabilirsiniz · Büfede menü kampanyası" maxlength="160" style="max-width:420px">
    <label><input type="checkbox" id="ek_clk" ${E.clock !== false ? "checked" : ""}> Canlı ekranda saat</label>`;
  return h;
}
/** film satırı: ekranda görünen ad, büyük harf, fragman başlangıç / bitiş / kapak karesi */
function eFilm9HTML(E, f) {
  const m = f.m, k = esc(f.key), inf = m.info || {};
  return `<div class="ekm ekf9"><span class="small">Ekranda ad</span><input data-edn="${k}" value="${esc(m.disp || "")}" placeholder="${esc(f.name)}" maxlength="40" style="width:170px" aria-label="Ekranda görünen kısa ad">
    <select data-ecp="${k}" aria-label="Büyük harf" style="max-width:150px">${[["", "Genel ayar"], ["tr", "Türkçe (İ)"], ["en", "Yabancı (I)"], ["asis", "Yazıldığı gibi"]].map(([v, n]) => `<option value="${v}" ${(m.caps || "") === v ? "selected" : ""}>${n}</option>`).join("")}</select><b class="small">${esc(eNu(f.name, f.key))}</b>
    <select data-enw="${k}" aria-label="YENİ rozeti" title="Filmin yanındaki YENİ rozeti. Otomatik: vizyon programındaki hafta 1 ise gösterilir (Vizyon → film → hafta)" style="max-width:190px">${[["", "YENİ: otomatik" + (f.week ? (+f.week === 1 ? " (1. hafta)" : " (" + f.week + ". hafta, yok)") : "")], ["yeni", "YENİ göster (7 gün)"], ["yok", "YENİ gösterme"]].map(([v, n]) => `<option value="${v}" ${(m.nw === "yeni" && m.nwTo && m.nwTo < today() ? "" : m.nw || "") === v ? "selected" : ""}>${n}</option>`).join("")}</select>
    <input data-egn="${k}" value="${esc(m.genre || "")}" placeholder="${esc(f.genre || "Tür")}" maxlength="30" style="width:120px" aria-label="Tür (ör. Bilim kurgu)"><input data-eog="${k}" value="${esc(m.orig || "")}" placeholder="Orijinal ad" maxlength="50" style="width:150px" aria-label="Orijinal ad">
    ${m.trailer ? `<span class="small" style="margin-left:8px">Fragman</span><label class="small">başla <input type="number" data-eti="${k}" value="${m.tIn ?? ""}" placeholder="${inf.tAuto ?? (E.skip ?? 6)}" min="0" max="900" step=".5" style="width:62px"> sn</label>
      <label class="small">bitir <input type="number" data-eto="${k}" value="${m.tOut ?? ""}" placeholder="son" min="0" max="900" step=".5" style="width:62px"></label>
      <label class="small">kapak <input type="number" data-ecv="${k}" value="${m.cover ?? ""}" placeholder="${inf.cover ?? "oto"}" min="0" max="900" step=".5" style="width:62px"></label><button class="btn sm" data-efr="${k}">Kareler…</button>` : ""}</div>`;
}
/** fragmandan 8 kare: tıklanan kare kapak ya da başlangıç olur */
async function eFramesDlg(k) {
  const m = E_MEDIA()[k]; if (!m || !m.trailer) return; const b = modal(`<div class="mh"><b>Fragman kareleri</b><button class="btn sm" onclick="closeModal()">Kapat</button></div><div class="small">Kareler hazırlanıyor…</div>`, 860);
  const L = await EM.frames(medyaURL(m.trailer), 8, 0); if (!$("#mg").classList.contains("on")) return;
  b.innerHTML = `<div class="mh"><b>Fragman kareleri</b><button class="btn sm" onclick="closeModal()">Kapat</button></div><div class="hint">Durağan afişte görünecek kareyi (kapak) ya da fragmanın başlayacağı yeri seçin.</div>
    <div class="ekfr">${L.map(x => `<div class="ekfrc"><img src="${x.url}" alt=""><div class="small">${x.s} sn</div><div class="inl"><button class="btn sm" data-efc="${x.s}">Kapak</button><button class="btn sm" data-efs="${x.s}">Başlangıç</button></div></div>`).join("")}</div>`;
  b.querySelectorAll("[data-efc]").forEach(e => e.onclick = () => { m.cover = +e.dataset.efc; saveST(); closeModal(); toast("Kapak karesi: " + m.cover + " sn"); drawEkran(); });
  b.querySelectorAll("[data-efs]").forEach(e => e.onclick = () => { m.tIn = +e.dataset.efs; saveST(); closeModal(); toast("Fragman başlangıcı: " + m.tIn + " sn"); drawEkran(); });
}
/** fragmanları tarar: siyah / logo bölümünün bitişi ve en canlı kare (eski kayıtlarda yoksa) */
async function eScanTrailers(keys) {
  const M = E_MEDIA(), L = (keys || Object.keys(M)).filter(k => M[k] && M[k].trailer && (!M[k].info || M[k].info.tAuto == null)); if (!L.length) return toast("Taranacak fragman yok");
  let n = 0; for (const k of L) { toast(`Fragman taranıyor (${++n} / ${L.length})…`, 3000); const d = await EM.detectBars(medyaURL(M[k].trailer)); if (d) M[k].info = { ...(M[k].info || {}), w: d.w, h: d.h, dur: d.dur, tAuto: d.tAuto, cover: d.cover }; }
  saveST(); toast("Fragmanlar tarandı: başlangıç ve kapak kareleri seçildi"); drawEkran();
}
function eBind9(E, save1, pick, F) {
  const M = E_MEDIA(), TS = TSN();
  bind("[data-eam]", "onclick", e => save1(() => { const a = TS.AMAC[e.dataset.eam]; if (!a) return; E.amac = e.dataset.eam; Object.assign(E, clone(a.set)); if (eKind(E) !== "dikey") E.rot = ""; }));
  bind("[data-epk]", "onclick", e => save1(() => { TS.applyPack(E, e.dataset.epk); toast("Hazır tasarım: " + TS.PACKS[e.dataset.epk].n); }));
  const sel = (id, fn) => { const el = $(id); if (el) el.onchange = () => save1(() => fn(el.value)); };
  sel("#ek_deco", v => { E.deco = v; E.pack = ""; }); sel("#ek_ttl", v => { E.titleS = v; E.pack = ""; }); sel("#ek_tb", v => { E.tbox = v; E.pack = ""; }); sel("#ek_tbx", v => { E.tbox = v; E.pack = ""; });
  sel("#ek_bd", v => { E.board = v; if (v === "brosur" && !E.ratio) E.ratio = "a4"; }); sel("#ek_kh", v => { E.kapiHall = v; }); sel("#ek_tvin", v => { E.tvIn = +v; }); sel("#ek_dist", v => { E.dist = +v; });
  pick("#ek_tg", v => { E.tagS = v; E.pack = ""; }); pick("#ek_lm", v => { E.lateMark = v; }); pick("#ek_caps", v => { E.caps = v; }); pick("#ek_wc", v => { E.wcol = +v; }); pick("#ek_pn", v => { E.panoN = +v; }); pick("#ek_dfit", v => { E.dynFit = v; });
  bind("[data-einf]", "onchange", e => save1(() => { E.info = { ...TS.INFO_DEF, ...(E.info || {}), [e.dataset.einf]: e.checked }; }));
  const txt = (id, fn) => { const el = $(id); if (el) el.onchange = () => save1(() => fn(el.value.trim())); };
  txt("#ek_tic", v => { E.ticker = v; }); txt("#ek_kt", v => { (E.kamp = E.kamp || {}).title = v; }); txt("#ek_ks", v => { (E.kamp = E.kamp || {}).sub = v; }); txt("#ek_kp", v => { (E.kamp = E.kamp || {}).price = v; }); txt("#ek_kx", v => { (E.kamp = E.kamp || {}).txt = v; });
  txt("#ek_skip", v => { E.skip = Math.max(0, Math.min(60, +v || 0)); }); txt("#ek_tic2", v => { E.ticker = v; });
  if ($("#ek_clk2")) $("#ek_clk2").onchange = e => save1(() => { E.clock = e.target.checked; });
  if ($("#ek_occ")) $("#ek_occ").onchange = e => save1(() => { E.occ = e.target.checked; });
  if ($("#ek_clk")) $("#ek_clk").onchange = e => save1(() => { E.clock = e.target.checked; });
  if ($("#ek_bld")) $("#ek_bld").onchange = e => save1(() => { E.bleed = e.target.checked; });
  const num = v => v === "" ? null : Math.max(0, Math.round(+v * 2) / 2);
  bind("[data-edn]", "onchange", e => save1(() => { (M[e.dataset.edn] = M[e.dataset.edn] || {}).disp = e.value.trim().slice(0, 40); }));
  bind("[data-enw]", "onchange", e => save1(() => { const x = M[e.dataset.enw] = M[e.dataset.enw] || {}; x.nw = e.value; if (e.value === "yeni") x.nwTo = addDays(today(), 7); else delete x.nwTo; }));   // v5.9.2
  bind("[data-egn]", "onchange", e => save1(() => { (M[e.dataset.egn] = M[e.dataset.egn] || {}).genre = e.value.trim().slice(0, 30); }));   // v5.9 TS9
  bind("[data-eog]", "onchange", e => save1(() => { (M[e.dataset.eog] = M[e.dataset.eog] || {}).orig = e.value.trim().slice(0, 50); }));
  bind("[data-ecp]", "onchange", e => save1(() => { (M[e.dataset.ecp] = M[e.dataset.ecp] || {}).caps = e.value; }));
  bind("[data-eti]", "onchange", e => save1(() => { M[e.dataset.eti].tIn = num(e.value); }));
  bind("[data-eto]", "onchange", e => save1(() => { M[e.dataset.eto].tOut = num(e.value); }));
  bind("[data-ecv]", "onchange", e => save1(() => { M[e.dataset.ecv].cover = num(e.value); }));
  bind("[data-efr]", "onclick", e => eFramesDlg(e.dataset.efr));
}
/** Medya klasöründe dosyası bulunmayan afiş / fragmanlar ve eksik medya özeti */
/* ---------- v5.8: saat kaynağı seçimi, eski filmler ---------- */
let EOLD = false;
function eFsrcHTML(E, P) {
  if (E.src === "ext" && E.ext) return `<div class="small" style="margin-bottom:6px">Salon ve saatler alınan program dosyasından gelir.</div>`;
  const t = today(), L = vzProgs().filter(x => x.b >= addDays(t, -14)).slice(0, 12), p = P.prog, days = [];
  if (p) for (let d = p.a; d <= p.b && days.length < 31; d = addDays(d, 1)) days.push(d);
  return `<div class="ekopts ekfsrc"><span>Saatler</span><span class="inl" style="flex-wrap:wrap"><select id="ek_fsrc" style="max-width:300px" aria-label="Saatlerin kaynağı"><option value="">Bugünün satış programı</option>${L.map(x => `<option value="${x.id}" ${p && x.id === p.id ? "selected" : ""}>Vizyon ${esc(vzShort(x))}${x.active ? " · satışta" : " · taslak"}</option>`).join("")}</select>
    ${p ? `<select id="ek_fday" style="max-width:230px" aria-label="Gün"><option value="">Bütün program (gece seansı *)</option>${days.map(d => `<option value="${d}" ${P.day === d ? "selected" : ""}>${esc(longDate(d))}</option>`).join("")}</select>` : ""}</span>
    <span class="small" style="grid-column:1/-1">${p ? `Film kartlarındaki salon ve saatler <b>${esc(vzRangeText(p))}</b> ${p.active ? "programından" : "taslağından (satışı etkilemez)"} gelir; listede yalnızca bu programın filmleri var.` : "Film kartlarındaki salon ve saatler bugün satışta olan programdan gelir. Gelecek haftanın afişi için buradan vizyon programını seçin (taslak da olur)."}</span></div>`;
}
const eOldFilms = F => EST().src === "ext" || eFsrcProg() ? [] : eFilms(true).filter(f => !F.some(x => x.key === f.key));
const eMSize = m => ((m.poster && m.poster.size) || 0) + ((m.trailer && m.trailer.size) || 0);
function eOldHTML(E, F) {
  const L = eOldFilms(F); if (!L.length) return "";
  const wm = L.filter(f => f.m.poster || f.m.trailer), mb = wm.reduce((a, f) => a + eMSize(f.m), 0) / 1048576;
  return `<details class="ekold" id="ek_oldd" ${EOLD ? "open" : ""}><summary>Eski filmler (${L.length}) · son 2 haftada ve gelecek programlarda olmayanlar${wm.length ? ` · medyası ${mb.toFixed(0)} MB` : ""}</summary>
    <div class="small" style="margin:6px 0">Bu filmler listeyi kalabalıklaştırmasın diye gizlenir; yeniden vizyona girince kendiliğinden geri gelir (afiş ve fragmanı silinmediyse onlarla).</div>
    ${L.map(f => `<div class="inl ekoldr"><span style="flex:1"><b>${esc(f.name)}</b> <span class="small">${[f.m.poster ? "afiş" : "", f.m.trailer ? "fragman" : ""].filter(Boolean).join(" + ") || "medya yok"}${eMSize(f.m) ? " · " + (eMSize(f.m) / 1048576).toFixed(1) + " MB" : ""}</span></span>${f.m.poster || f.m.trailer ? `<a class="lnk danger" data-eox="${esc(f.key)}">Medyayı sil</a>` : ""}</div>`).join("")}
    ${wm.length > 1 ? `<button class="btn sm danger" id="ek_oxa" style="margin-top:6px">${ic("trash")}Eski filmlerin medyasını sil (${wm.length} film, ${mb.toFixed(0)} MB)</button>` : ""}</details>`;
}
function eOldRemove(keys) {
  const M = E_MEDIA(), L = keys.filter(k => M[k] && (M[k].poster || M[k].trailer)); if (!L.length) return;
  confirmBox(`${L.length === 1 ? "Bu filmin" : L.length + " eski filmin"} afiş ve fragmanı Medya klasöründen silinsin mi? Film kataloğu ve programlar değişmez.`, async () => {
    for (const k of L) { const m = M[k]; if (m.poster) await window.db.mediaRemove(m.poster.name); if (m.trailer) await window.db.mediaRemove(m.trailer.name); delete M[k]; }
    saveST(); logAct("ekran", `Eski filmlerin medyası silindi: ${L.length} film`); toast("Silindi"); drawEkran(); }, { yes: "Sil" });
}
async function eMediaCheck(F) {
  const r = await window.db.mediaInfo(); EMF = new Set((r.files || []).map(x => x.name));
  const el = $("#ek_msz"); if (el) el.textContent = r.total ? `Medya: ${(r.total / 1048576).toFixed(0)} MB (yedeğe girmez)` : "";
  const lost = [], noP = [], noT = [];
  for (const f of F) { const m = f.m, miss = [m.poster && !EMF.has(m.poster.name) ? "afiş" : "", m.trailer && !EMF.has(m.trailer.name) ? "fragman" : ""].filter(Boolean);
    if (miss.length) { lost.push(f.name); const s = $(`[data-emiss="${CSS.escape(f.key)}"]`); if (s) { s.hidden = false; s.textContent = miss.join(" ve ") + " dosyası bulunamadı"; } }
    if (!m.poster) noP.push(f.name); if (!m.trailer) noT.push(f.name); }
  const box = $("#ek_miss"); if (!box || !F.length) return;
  const parts = [lost.length ? `<b>Dosyası bulunamayan:</b> ${esc(lost.join(", "))} (Medya klasörü silinmiş ya da başka bilgisayardan gelmiş olabilir; paketle taşıyın ya da yeniden seçin)` : "",
    noP.length ? `Afişi olmayan ${noP.length} film` : "", noT.length ? `fragmanı olmayan ${noT.length} film` : ""].filter(Boolean);
  box.innerHTML = parts.length ? `<div class="banner ${lost.length ? "warn" : ""}" style="margin-bottom:8px">${parts.join(" · ")}</div>` : "";
}
const eProgExport = () => ({ kind: "sinema-program", v: 1, at: new Date().toISOString(), from: [ST().brand.cinema, ST().brand.branch].filter(Boolean).join(" "),
  films: ST().films.map(f => ({ id: f.id, name: f.name, age: f.age || "", cw: f.cw || [], dur: f.dur || 0, format: f.format || "", lang: f.lang || "" })), halls: ST().halls.map(h => ({ id: h.id, name: h.name })), schedule: schedOf(today()),
  vizyon: VZD().progs.filter(p => p.b >= addDays(today(), -14)).map(p => ({ id: p.id, a: p.a, b: p.b, active: !!p.active, lateDays: p.lateDays, films: p.films, rows: p.rows })) });
/** paket: program + afiş/fragman dosyaları + seans satırları + odak/kırpma ayarları → bir klasör */
async function ePackExport() {
  const E = EST(), M = E_MEDIA(), media = {}, names = [];
  for (const [k, m] of Object.entries(M)) { media[k] = m; for (const x of [m.poster, m.trailer]) if (x && (!EMF || EMF.has(x.name))) names.push(x.name); }
  if (E.brand && E.brand.logo) names.push(E.brand.logo.name);
  for (const m of Object.values(E.icons || {})) if (m && m.name) names.push(m.name);
  const P = E.src === "ext" && E.ext ? { ...E.ext, kind: "sinema-program" } : eProgExport();
  toast("Paket hazırlanıyor… (fragmanlar büyükse biraz sürebilir)", 4000);
  const r = await window.db.pkgExport({ kind: "sinema-paket", v: 1, at: new Date().toISOString(), program: P, media, rows: E.rows || {}, brand: E.brand || null, icons: E.icons || null }, names);
  if (!r) return; if (!r.ok) return toast("Paket yazılamadı: " + r.err + ". USB bellekte yer olup olmadığını kontrol edin.", 7000);
  logAct("ekran", `Paket dışa aktarıldı: ${r.n} dosya, ${(r.bytes / 1048576).toFixed(0)} MB`); toast(`Paket kaydedildi: ${r.n} medya dosyası, ${(r.bytes / 1048576).toFixed(0)} MB`, 5000);
}
async function ePackImport() {
  const r = await window.db.pkgImport(); if (!r) return; if (!r.ok) return toast(r.err, 6000);
  const E = EST(), d = r.data, P = d.program || {}, M = E_MEDIA(), got = new Set(r.have || []);
  E.ext = { films: P.films || [], halls: P.halls || [], schedule: P.schedule || {}, vizyon: P.vizyon || null, at: P.at || d.at, from: P.from || "", file: r.dir }; E.src = "ext";
  let n = 0; for (const [k, m] of Object.entries(d.media || {})) { const x = { ...(M[k] || {}), ...m }; if (m.poster && !got.has(m.poster.name)) delete x.poster; if (m.trailer && !got.has(m.trailer.name)) delete x.trailer; if (x.poster || x.trailer) { M[k] = x; n++; } }
  E.rows = { ...(E.rows || {}), ...(d.rows || {}) }; if (d.brand && d.brand.logo && got.has(d.brand.logo.name)) E.brand = { ...E.brand, logo: d.brand.logo };
  if (d.icons) for (const [k, m] of Object.entries(d.icons)) if (m && got.has(m.name)) (E.icons = E.icons || {})[k] = m;
  saveST(); logAct("ekran", `Paket alındı: ${r.dir} · ${n} filmin medyası`);
  toast(`${(P.films || []).length} film, ${n} filmin afiş / fragmanı alındı${r.missing.length ? ` · ${r.missing.length} dosya pakette yok` : ""}`, 6000); drawEkran();
}
async function eChoose(k, kind, after) {
  const r = await window.db.mediaChoose(kind, k.replace(/[^a-z0-9ğüşıöç]+/gi, "_").slice(0, 40) || "film"); if (!r) return; if (!r.ok) return toast("Dosya alınamadı: " + errText(r.err, "disa"), 6000);
  const M = E_MEDIA(), m = M[k] = M[k] || {}; m[kind] = { name: r.name, size: r.size, orig: r.orig };
  if (kind === "poster") { delete m.pinfo; const im = await new Promise(res => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => res(null); i.src = medyaURL(m.poster); }); if (im) m.pinfo = { w: im.naturalWidth, h: im.naturalHeight }; else toast("Bu görsel açılamadı; PNG, JPG ya da WEBP olmalı.", 6000); }
  if (kind === "trailer") { toast("Fragman inceleniyor (çözünürlük, siyah bant)…", 4000); const d = await EM.detectBars(medyaURL(m.trailer));
    if (!d) toast("Bu video açılamadı. MP4 (H.264) olmalı; HEVC / H.265 eski bilgisayarlarda açılmayabilir.", 7000);
    else { m.info = { w: d.w, h: d.h, dur: d.dur, tAuto: d.tAuto, cover: d.cover }; m.crop = d.t || d.b ? { t: d.t, b: d.b } : null; delete m.tIn; delete m.cover; } }
  saveST(); logAct("ekran", `${kind === "poster" ? "Afiş" : "Fragman"} eklendi: ${r.orig}`); if (after) after(); else drawEkran();
}
const eHas = c => c.tpl === "sosyal" || c.films.length || (c.vz && c.vz.films.length);
/** önizleme uyarıları: dar fragman alanı, yatay afiş, boş hücre, okuma mesafesi */
function eWarn(cfg, S) {
  const box = $("#ek_warn"); if (!box) return; const W = [], d = S.dims, E = EST(), all = eFilms();
  if (cfg.tpl === "sosyal") { const k = cfg.soc.kind, nf = cfg.films.filter(f => !f.poster);
    if ((k === "film" || k === "konu") && !cfg.films.length) W.push(["warn", "Programda film yok."]); else if ((k === "film" || k === "konu" || k === "hatirlatma") && nf.length) W.push(["info", `Afişi yok: ${nf.map(f => f.name).join(", ")} (Filmler kartından afiş seçin)`]);
    if (k === "yakinda" && !cfg.films.length) W.push(["info", "Beklenen filmleri ekleyin."]); if (k === "yakinda" && cfg.films.length && nf.length && nf.length < cfg.films.length) W.push(["info", `Afişi yok: ${nf.map(f => f.name).join(", ")}`]);
    if (k === "konu" && !cfg.soc.konu) W.push(["info", "Konu metni boş."]); if (k === "etkinlik" && !cfg.soc.ev.title) W.push(["info", "Etkinliğin adını yazın."]); if (k === "etkinlik" && !cfg.soc.ev.dates.length) W.push(["info", "Tarih ve saat ekleyin."]);
    const tv = cfg.soc.use === "tv", od = EM.dims({ ...cfg, res: eOutRes(E) }), port = MANTIK.sosyal.isPortrait(cfg.soc.size);
    if (!tv && S.minFont && S.minFont < 22) W.push(["info", `Bazı yazılar küçük kaldı (${Math.round(S.minFont)} px); telefonda zor okunabilir. Daha az film ya da "Dikey 4:5" deneyin.`]);
    // v5.9.1: televizyon uyumu (video oynatıcıları en çok 1920 × 1080 açar)
    if (String(E.soc.fmt).startsWith("mp4") && !MANTIK.sosyal.tvFits(od.W, od.H)) W.push(tv ? ["warn", `Video ${od.W} × ${od.H}: televizyonlar en çok 1920 × 1080 açar; "File is invalid" hatası verebilir. ${port ? "Döndür: 90° sağa / sola seçin." : "Yatay 16:9 seçin."}`]
      : ["info", `Video ${od.W} × ${od.H}: telefonda sorun yok; televizyonda açılmaz. Televizyonda göstermek için Kullanım: Televizyon seçin.`]);
    if (tv && port && od.H > od.W) W.push(["info", "Dosya dikey kaydediliyor: yalnızca dikey videoyu açabilen ekranlar için. Dik duran televizyonda 90° döndürün."]);
    if (tv && !cfg.safe) W.push(["info", "Kenar payı yok: eski televizyon görüntünün kenarını kesebilir. Kenarlar kesiliyorsa TV kenar payı %5 seçin."]);
    box.innerHTML = W.length ? `<ul class="ekw">${W.map(([kk, t]) => `<li class="${kk}">${ic(kk === "warn" ? "warn" : "info")}<span>${esc(t)}</span></li>`).join("")}</ul>` : ""; return; }
  const R = S.rects;
  if (R && cfg.tpl !== "izgara") {
    const r = R.fragman; if (r && r.h < r.w * 9 / 16 * .93) W.push(["warn", `Fragman alanı kısa: 16:9 fragman ${Math.round(r.h * 16 / 9)} px genişliğe iner (alan ${Math.round(r.w)} px); ${cfg.trailerFit === "doldur" ? "üstü ve altı kesilir" : "yanları bulanık dolar"}. Tam genişlik için bu alan en az %${Math.ceil(r.w * 9 / 16 / d.bh * 100)} olmalı.`]);
    else if (r && r.w < r.h * 16 / 9 * .93) W.push(["info", `Fragman alanı dar: fragman ${Math.round(r.w)} × ${Math.round(r.w * 9 / 16)} px görünür; ${cfg.trailerFit === "doldur" ? "yanları kesilir" : "üstte ve altta bulanık dolgu olur"}.`]);
    const a = R.afis; if (a) for (const f of cfg.films) { const m = (all.find(x => x.key === f.key) || {}).m || {}, p = m.pinfo; if (!p) continue;
      const ir = p.w / p.h, br = a.w / a.h; if (ir > br * 1.6) W.push(["warn", `${f.name}: afiş yatay (${EM.ratioName(p.w, p.h)}), afiş alanı dikey; ${cfg.posterFit === "doldur" ? "görselin kenarları kesilir" : "üstte ve altta boşluk kalır"}. Yatay görsel için afiş alanını küçültün ya da "Doldur" + odak kullanın.`]);
      else if (ir < br / 1.6) W.push(["info", `${f.name}: afiş dikey, alan yatay; ${cfg.posterFit === "doldur" ? "üstü ve altı kesilir (odakla seçin)" : "yanları bulanık dolar"}.`]);
      if (p.h < (cfg.res === "720" ? 500 : 800)) W.push(["warn", `${f.name}: afiş küçük (${p.w}×${p.h}); büyütülünce yumuşak görünür. Afişi küçük gösteren "Yüzen kart" yerleşimi daha net sonuç verir.`, (cfg.comp || "blok") !== "kart" ? "kart" : ""]); }
  }
  if (cfg.tpl === "dikey" && (cfg.comp || "blok") !== "sahne") for (const f of cfg.films) { const p = ((all.find(x => x.key === f.key) || {}).m || {}).pinfo; if (p && p.w > p.h * 1.15) W.push(["info", `${f.name}: afiş yatay. "Afiş + sahne" yerleşimi yatay görseli üstte geniş kullanır.`, "sahne"]); }
  if (cfg.tpl === "izgara" && S.empty > 0) W.push(["info", `${S.empty} hücre boş: ${cfg.empty === "ortala" ? "filmler ortalandı" : cfg.empty === "logo" ? "logo ile dolduruldu" : "boş kutu görünür"}.`]);
  const noP = cfg.films.filter(f => !f.poster), noT = cfg.films.filter(f => !f.trailer && (cfg.tpl !== "izgara" || cfg.cell === "fragman"));
  if (noP.length) W.push(["warn", `Afişi yok: ${noP.map(f => f.name).join(", ")}`]); if (noT.length && cfg.tpl !== "vitrin") W.push(["info", `Fragmanı yok (yerine afiş gösterilir): ${noT.map(f => f.name).join(", ")}`]);
  // v5.9.1: sosyal medya boyutunda televizyon uyarıları (okuma mesafesi, kenar payı) yerine telefon / TV uyumu
  if (eSocUse(E)) { const od = EM.dims({ ...cfg, res: eOutRes(E) });
    if (S.minFont && S.minFont < 22) W.push(["info", `Bazı yazılar küçük kaldı (${Math.round(S.minFont)} px); telefonda zor okunabilir. Daha az film ya da daha büyük boyut deneyin.`]);
    if (E.fmt.startsWith("mp4") && !MANTIK.sosyal.tvFits(od.W, od.H)) W.push(["info", `Video ${od.W} × ${od.H}: telefonda sorun yok; televizyonda açılmaz (Kullanım: Televizyon).`]);
    box.innerHTML = W.length ? `<ul class="ekw">${W.map(([k, t]) => `<li class="${k}">${ic(k === "warn" ? "warn" : "info")}<span>${esc(t)}</span></li>`).join("")}</ul>` : ""; return; }
  // v5.9 D14: ekran boyu ve izleme mesafesi ayardan; saatler ayrıca ölçülür. D13: öneriler tek tıkla uygulanır
  const tvIn = +E.tvIn || 55, dist = +E.dist || 4, pxmm = tvIn * 22.14 / Math.max(d.bw, d.bh), mmOf = px => px * .72 * pxmm;
  if (S.minTime) { const mm = mmOf(S.minTime), m = mm / 8, low = m < dist, fix = !low ? "" : !cfg.noHall && cfg.films.some(f => (f.groups || []).some(g => g.hall)) ? "nohall" : cfg.tpl === "izgara" && cfg.grid > 4 ? "grid4" : cfg.tpl === "yatay" && (cfg.comp || "blok") !== "blok" ? "saatyan" : cfg.tpl === "izgara" ? "duvar" : "";
    W.push([low ? "warn" : "info", `Saatler yaklaşık ${Math.round(mm)} mm (${tvIn}" ekranda): ≈ ${m.toFixed(1).replace(".", ",")} m'den okunur${low ? `; izleyici ${String(dist).replace(".", ",")} m'de. ${{ nohall: "Salon bilgisini gizlemek saatleri büyütür", grid4: "4'lü ızgara daha büyük yazar", saatyan: "Saatler yanda düzeni saatleri büyütür", duvar: "Afiş duvarı saatleri büyük yazar" }[fix] || "Daha az film ya da daha büyük saat bandı deneyin"}.` : "."}`, fix]); }
  if (S.minFont && (!S.minTime || S.minFont < S.minTime * .6)) { const mm = mmOf(S.minFont), m = mm / 8; if (m < dist * .6) W.push(["info", `En küçük yazı (etiket, not) ≈ ${Math.round(mm)} mm: ${m.toFixed(1).replace(".", ",")} m'den okunur.`]); }
  if (cfg.safe) W.push(["info", `Kenar payı %${cfg.safe}: yazılar ekran kenarından içeri alındı${cfg.bleed !== false && (cfg.comp || "blok") !== "blok" ? ", görseller tam ekran" : ""}.`]);
  else if (cfg.tpl !== "sosyal") W.push(["info", "Kenar payı yok: eski televizyon görüntünün kenarını kesebilir.", "safe5"]);
  const noScan = cfg.films.filter(f => f.trailer && f.tAuto == null && f.tIn == null); if (noScan.length && cfg.tpl !== "duvar" && cfg.tpl !== "pano") W.push(["info", `${noScan.length} fragman taranmamış: başındaki logo / siyah ekran yalnızca ${E.skip ?? 6} sn atlanır, durağan afişte kare tahmini seçilir.`, "trim"]);
  const FIXN = { nohall: "Salonu gizle", grid4: "4'lü yap", saatyan: "Saatler yanda", duvar: "Afiş duvarına geç", kart: "Yüzen kart", sahne: "Afiş + sahne", safe5: "%5 kenar payı", trim: "Fragmanları tara" };
  box.innerHTML = W.length ? `<ul class="ekw">${W.map(([k, t, fix]) => `<li class="${k}">${ic(k === "warn" ? "warn" : "info")}<span>${esc(t)}${fix ? ` <a class="lnk" data-ewa="${fix}">${FIXN[fix] || "Uygula"}</a>` : ""}</span></li>`).join("")}</ul>` : "";
  bind("[data-ewa]", "onclick", e => { const v = e.dataset.ewa, E2 = EST();
    if (v === "trim") return eScanTrailers(cfg.films.map(f => f.key));
    if (v === "nohall") E2.noHall = true; else if (v === "grid4") E2.grid = 4; else if (v === "duvar") E2.tpl = "duvar"; else if (v === "safe5") E2.safe = 5;
    else if (v === "saatyan") { const pr = EM.PRESETS.yatay.find(x => x[0] === "saatyan"); E2.comp = "blok"; if (pr) { E2.lay.yatay = clone(pr[2]); E2.layP.yatay = "saatyan"; } } else E2.comp = v;
    saveST(); drawEkran(); });
}
/** sürüklerken afiş alanında 3×3 kılavuz */
function eGrid3(cv, h) { const g = cv.getContext("2d"); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = Math.max(1, cv.width / 900); g.setLineDash([6, 5]);
  for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(h.x + h.w * i / 3, h.y); g.lineTo(h.x + h.w * i / 3, h.y + h.h); g.moveTo(h.x, h.y + h.h * i / 3); g.lineTo(h.x + h.w, h.y + h.h * i / 3); g.stroke(); }
  g.setLineDash([]); g.strokeRect(h.x, h.y, h.w, h.h); g.restore(); }
/** yerleşim kartlarının küçük önizlemeleri (video yüklenmez) */
let ETHT = 0;
async function eLayThumbs(E, soc, sk) {
  const els = $$("[data-elth]"); if (!els.length) return; const my = ++ETHT, base = eCfg({ novid: true, res: "720" }); if (!eHas(base)) return;
  for (const el of els) { if (my !== ETHT) return; const v = el.dataset.elth, c = clone(base);
    if (soc) c.soc = { ...c.soc, lay: { ...(c.soc.lay || {}), [sk]: v } }; else c.comp = v;
    try { const S = await EM.scene(c, eHost()); S.draw(3); const d = S.dims, t = document.createElement("canvas"), sc = Math.min(1, 150 / Math.max(d.W, d.H));
      t.width = Math.round(d.W * sc); t.height = Math.round(d.H * sc); t.getContext("2d").drawImage(S.canvas, 0, 0, t.width, t.height); S.stop(); if (my !== ETHT || !document.body.contains(el)) return; el.innerHTML = ""; el.appendChild(t); } catch (e) {} }
}
/** v5.9 D18: hikâyede (9:16) program sayfası en fazla 4 film; fazlası sonraki sayfalara bölünür */
function eStoryPages(c) {
  const k = c.soc && c.soc.kind; if (c.tpl !== "sosyal" || c.soc.size !== "hikaye" || !(k === "haftalik" || k === "bugun") || !c.vz || c.vz.films.length <= 4) return [c];
  const F = c.vz.films, n = Math.ceil(F.length / 4), per = Math.ceil(F.length / n);
  return Array.from({ length: n }, (_, i) => ({ ...c, vz: { ...c.vz, films: F.slice(i * per, i * per + per), page: `${i + 1}/${n}` }, seq: i }));
}
/** v5.6: kaydırmalı set (Instagram): kapak + her film için ayrı görsel. v5.8.2: kapak isteğe bağlı, ardından program görselinin kendisi, sonra afişler */
function eCarousel() {
  const c0 = eCfg(), vz = c0.vz; if (!vz || !vz.films.length) { toast("Programda film yok"); return []; }
  const all = eFilms(), cov = EST().soc.cover !== false, out = [{ ...c0, vz: null, films: vz.films.map(x => all.find(y => y.key === fkey(x.name))).filter(f => f && f.m.poster).slice(0, 6).map(eCfgFilm), soc: { ...c0.soc, kind: "kapak", cover: { title: vz.title || "VİZYON PROGRAMI", sub: vz.sub || "", n: vz.films.length } }, seq: 0 }];
  if (!cov) out.length = 0;
  out.push({ ...c0, seq: out.length });
  vz.films.forEach(x => { const f = all.find(y => y.key === fkey(x.name)); if (!f || !f.m.poster) return;
    out.push({ ...c0, vz: null, films: [{ ...eCfgFilm(f), meta: [f.format, f.dur ? f.dur + " dk" : "", f.lang].filter(Boolean).join(" · "), groups: x.groups }], soc: { ...c0.soc, kind: "film", title: "VİZYONDA" }, seq: out.length }); });
  if (EST().soc.endCard) out.push({ ...c0, vz: null, films: [], soc: { ...c0.soc, kind: "bitis" }, seq: out.length });   // v5.9 SM7
  return out;
}
/** önizleme: oynatmadan durağan kare ya da canlı oynatma; afiş üstünde sürükleyerek odak */
async function ePreview(live) {
  if (EPV) { EPV.stopped = true; if (EPV.S) EPV.S.stop(); EPV = null; }
  // v5.9 PF4: önizleme yarı çözünürlükte çizilir (yazı ölçüleri ve uyarılar aynı); dosya tam çözünürlükte üretilir
  const box = $("#ek_pv"); if (!box) return; const cfg = eCfg({ guides: true, res: "pv" }); if ($("#ek_cap")) $("#ek_cap").value = eCaption(cfg);
  if (!eHas(cfg)) { box.innerHTML = `<div class="small c" style="padding:30px">${cfg.tpl === "program" ? "Vizyon sekmesinde program oluşturun ve seans girin." : "Film seçin ve afiş / fragman ekleyin."}</div>`; $("#ek_warn").innerHTML = ""; return; }
  const me = EPV = { live, stopped: false }; box.innerHTML = `<div class="small c" style="padding:30px">Hazırlanıyor…</div>`;
  const S = me.S = await EM.scene(cfg, eHost()); if (me.stopped) return S.stop();
  const d = S.dims, cv = S.canvas; box.innerHTML = ""; box.appendChild(cv); cv.style.cssText = `width:100%;max-height:min(68vh,640px);object-fit:contain;background:#000;display:block;aspect-ratio:${d.W}/${d.H}`;
  const fd = EM.dims({ ...cfg, res: eOutRes(EST()) }); $("#ek_dim").textContent = `${fd.W} × ${fd.H}${cfg.rot ? " (döndürülmüş)" : ""}`;
  const b = $("#ek_play"); if (b) b.innerHTML = live ? `${ic("x")}Durdur` : `${ic("play")}Önizlemeyi oynat`;
  eDrag(cv, S, cfg, me);
  if (!live) { await S.seek(.25); if (!me.stopped) { S.draw(3); eWarn(cfg, S); } return; }
  await S.start(); const t0 = performance.now(); let warned = false;
  const loop = () => { if (me.stopped || !document.body.contains(cv)) return S.stop(); S.draw((performance.now() - t0) / 1000); if (!warned) { warned = true; eWarn(cfg, S); } requestAnimationFrame(loop); }; loop();
}
/** önizlemede afişin üstüne basılı tutup sürükleyince odak noktası değişir (Doldur modunda görünen kısım) */
function eDrag(cv, S, cfg, me) {
  const toWork = ev => { const b = cv.getBoundingClientRect(), sc = Math.min(b.width / cv.width, b.height / cv.height), ox = b.left + (b.width - cv.width * sc) / 2, oy = b.top + (b.height - cv.height * sc) / 2;
    const X = (ev.clientX - ox) / sc, Y = (ev.clientY - oy) / sc; return cfg.rot === "cw" ? { x: Y, y: cv.width - X } : cfg.rot === "ccw" ? { x: cv.height - Y, y: X } : { x: X, y: Y }; };
  const find = p => S.hits.find(h => p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h);
  let drag = null; const M = E_MEDIA();
  const apply = ev => { const p = toWork(ev), h = drag; const fx = Math.round(Math.max(0, Math.min(100, (p.x - h.x) / h.w * 100))), fy = Math.round(Math.max(0, Math.min(100, (p.y - h.y) / h.h * 100)));
    for (const f of S.films) if (f.key === h.key) { f.fx = fx; f.focus = fy; } const m = M[h.key] = M[h.key] || {}; m.fx = fx; m.focus = fy; if (!me.live) { S.draw(3); if (!cfg.rot) eGrid3(cv, h); } };
  cv.onmousemove = ev => { if (drag) return apply(ev); cv.style.cursor = find(toWork(ev)) ? "crosshair" : ""; };
  cv.onmousedown = ev => { const h = find(toWork(ev)); if (!h) return; if (cfg.posterFit !== "doldur" && cfg.tpl !== "izgara") toast("Odak, afiş \"Doldur\" modundayken görünen kısmı belirler", 3500); drag = h; apply(ev); ev.preventDefault(); };
  const end = () => { if (!drag) return; const k = drag.key; drag = null; saveST(); if (!me.live) S.draw(3); const s = $(`[data-efo="${CSS.escape(k)}"]`); if (s) s.value = M[k].focus; const x = $(`[data-efx="${CSS.escape(k)}"]`); if (x) x.value = M[k].fx; };
  cv.onmouseup = end; cv.onmouseleave = end;
}
/** fragman videoları DOM'da gizli bir kapta durur (tarayıcı oynatmayı durdurmasın) */
function eHost() { let h = $("#emhost"); if (!h) { h = document.createElement("div"); h.id = "emhost"; h.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none"; document.body.appendChild(h); } return h; }
