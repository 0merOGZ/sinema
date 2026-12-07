/* ===== v5.1: Ekran içerikleri — televizyon ve monitörler için video (MP4) / afiş (PNG, JPG) üretimi ===== */
const EST = () => ST().studio;
const ETPL = { dikey: ["Dikey film kartı", "Dikey monitör: ad, fragman, afiş, salon ve saatler; düzeni seçilebilir"], yatay: ["Yatay film", "Televizyon: afiş, fragman ve saatler yan yana"],
  izgara: ["Fragman ızgarası", "Televizyon: 3 / 4 / 6 / 9 film; fragman, film kartı ya da afiş"], vitrin: ["Kaydırmalı vitrin", "Seçilen filmler sırayla yana kayarak gelir"],
  program: ["Vizyon programı", "Metin odaklı: bütün filmler, salonlar ve saatler (Vizyon sekmesinden)"],
  sosyal: ["Sosyal medya", "Instagram ve diğerleri: kare, dikey, hikâye, yatay; paylaşım metni ve etiketler"] };
const EFMT = { mp4: ["MP4 · uyumlu", "H.264, 30 kare/sn — çoğu TV ve USB oynatıcı"], mp4eski: ["MP4 · eski TV", "720p, en basit profil"], png: ["PNG", "durağan afiş"], jpg: ["JPG", "durağan afiş (TV fotoğraf gösterici)"], pdf: ["PDF", "yazdırmak / paylaşmak için"] };
const ELANGS = ["Dublaj", "Altyazılı", "Orijinal", "TR Dublaj", "3D Dublaj", "3D Altyazılı"];
let EBUSY = false, EPV = null, ELIVE = null, EMF = null;
const EOPEN = new Set();
const fkey = n => trLow(String(n || "").trim());
const medyaURL = m => m ? `medya://f/${encodeURIComponent(m.name)}?v=${m.size || 0}` : "";
const hallShort = n => { const m = /(\d+)/.exec(n || ""); return m ? "S" + m[1] : String(n || "").slice(0, 3).toLocaleUpperCase("tr-TR"); };
const eSortT = ts => [...new Set((ts || []).map(normT).filter(Boolean))].sort((a, b) => seansOrder(a) - seansOrder(b));
/** program kaynağı: bu bilgisayarın programı ya da gişeden alınan dosya */
function eProgram() {
  const E = EST(); if (E.src === "ext" && E.ext) return E.ext;
  return { films: ST().films, halls: ST().halls.map(h => ({ id: h.id, name: h.name })), schedule: schedOf(today()) };
}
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
function eFilms() {
  const P = eProgram(), M = E_MEDIA(), R = EST().rows || {}, out = [];
  for (const f of P.films || []) {
    const groups = []; for (const h of P.halls || []) { const by = {};
      for (const x of (P.schedule[h.id] || [])) if (x.film === f.id) (by[x.lang || ""] = by[x.lang || ""] || []).push(x.t);
      for (const [lang, ts] of Object.entries(by)) groups.push({ hall: h.name, short: hallShort(h.name), lang, times: eSortT(ts) }); }
    const k = fkey(f.name), man = (R[k] || []).filter(r => r.hall || (r.times || []).length);
    out.push({ key: k, name: f.name, age: f.age || "", cw: MANTIK.sosyal.cwList(f.cw), format: f.format || "", lang: f.lang || "", dur: f.dur || 0, prog: groups, manual: man.length > 0, m: M[k] || {},
      groups: man.length ? man.map(r => ({ hall: r.hall || "", short: hallShort(r.hall), lang: r.lang || "", times: eSortT(r.times) })) : groups });
  }
  return out;
}
const E_MEDIA = () => EST().media || (EST().media = {});
const eKind = E => E.tpl === "dikey" || ((E.tpl === "vitrin" || E.tpl === "program") && E.vdir === "dikey") ? "dikey" : "yatay";
function eBrand() {
  const E = EST(), B = E.brand || {}, b = ST().brand;
  return { on: !!B.on, pos: B.pos || "alt", name: [b.cinema, b.branch].filter(Boolean).join(" · "), sub: B.sub || "", logo: B.logo ? medyaURL(B.logo) : (typeof LOGO !== "undefined" && LOGO) || D.meta.logo || "", white: B.white !== false };
}
const eCfgFilm = f => ({ key: f.key, name: f.name, age: f.age, cw: f.cw || [], dur: f.dur, groups: f.groups, poster: medyaURL(f.m.poster), trailer: medyaURL(f.m.trailer), crop: f.m.crop, focus: f.m.focus ?? 30, fx: f.m.fx ?? 50, zoom: f.m.zoom ?? 100, format: f.format || "", lang: f.lang || "" });
function eCfg(over = {}) {
  eMigrate(); const E = EST(), all = eFilms(), sel = (E.films || []).map(k => all.find(f => f.key === k)).filter(Boolean);
  const pool = E.tpl === "program" ? [] : E.tpl === "izgara" || E.tpl === "vitrin" ? (sel.length ? sel : all.filter(f => f.m.trailer || f.m.poster)) : [all.find(f => f.key === E.one) || all.find(f => f.m.trailer || f.m.poster) || all[0]].filter(Boolean);
  const fmt = over.fmt || E.fmt, rotOK = eKind(E) === "dikey";
  return { tpl: E.tpl, res: fmt === "mp4eski" ? "720" : E.res, rot: rotOK ? (E.rot === true ? "cw" : E.rot || "") : "", look: E.look, accent: E.accent, font: E.font || "Segoe UI", titleK: +E.titleK || 100,
    ratio: E.ratio || "169", cw: +E.cw || 0, ch: +E.ch || 0, safe: +E.safe || 0, vdir: E.vdir || "yatay", grid: +E.grid || 6, cell: E.cell || "fragman", empty: E.empty || "ortala", slide: +E.slide || 8,
    posterFit: E.posterFit, trailerFit: E.trailerFit, lay: E.lay, brand: eBrand(), films: pool.map(eCfgFilm), vz: E.tpl === "program" ? eFootVz(E, vzPoster(E)) : null,
    theme: E.theme || "", pLay: E.pLay, tbox: E.tbox, icons: eIcons(), comp: E.tpl === "dikey" || E.tpl === "yatay" || E.tpl === "vitrin" ? E.comp || "blok" : "blok", type: E.type || "", dur: +E.dur || 30, ...(E.tpl === "sosyal" ? eSocCfg(E, all) : {}), ...over };
}
/* ---------- v5.5: alt not ve sosyal medya ---------- */
/** yaş ve içerik simgesi görselleri (ör. Bakanlık simgeleri) → { siddet: url, "yas:13A": url } */
const eIcons = () => Object.fromEntries(Object.entries(EST().icons || {}).filter(([, m]) => m && m.name).map(([k, m]) => [k, medyaURL(m)]));
/** simge görselleri kartı */
function eIconsHTML(E) {
  const I = E.icons || {}, row = (k, label, vec) => `<div class="ekicr"><span class="ekicp">${I[k] ? `<img src="${medyaURL(I[k])}" alt="">` : vec}</span><span class="small" style="flex:1;min-width:0">${esc(label)}</span>
    <button class="btn sm ${I[k] ? "ok" : ""}" data-eic="${esc(k)}">${I[k] ? "Görsel ✓" : "Görsel seç…"}</button>${I[k] ? `<a class="lnk danger" data-eix="${esc(k)}">Çizime dön</a>` : ""}</div>`;
  const ageVec = a => `<b class="ekage">${esc(a)}</b>`;
  return `<details class="ekicons" ${E.icOpen ? "open" : ""} id="ek_icd"><summary>Yaş ve içerik simgeleri <span class="small">(${Object.keys(I).length ? Object.keys(I).length + " görsel seçili" : "uygulamanın çizimi"})</span></summary>
    <div class="hint" style="margin:6px 0">İşaretler Bakanlığın Değerlendirme ve Sınıflandırma İşaretleri biçiminde çizilir. İsterseniz resmî dosyaları (PNG / SVG, saydam zeminli) burada seçin; afişlerde ve sosyal medya görsellerinde çizimin yerine kullanılır. Dosyalar bu bilgisayarın Medya klasöründe durur.</div>
    ${MANTIK.sosyal.CW_KEYS.map(k => row(k, MANTIK.sosyal.CW[k].n, cwSVG(k, 30))).join("")}
    ${AGE_LIST.filter(Boolean).map(a => row("yas:" + a, "Yaş: " + a, ageVec(a))).join("")}</details>`;
}
/** alt not: gece seansı notu + telefon / adres / serbest metin (Ayarlar → Genel'deki işletme bilgileri) */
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
  const weekOf = f => { const v = week && week.films.find(x => fkey(x.name) === f.key); return v ? v.groups : f.groups.map(g => ({ ...g, late: [] })); };
  const full = f => f && { ...eCfgFilm(f), meta: [f.format, f.dur ? f.dur + " dk" : "", f.lang].filter(Boolean).join(" · "), groups: weekOf(f) };
  let films = [], vz = null; const k = so.kind;
  if (k === "haftalik") vz = week && week.films.length ? { ...week, title: so.title || week.title } : eTodayPoster(all, so.title || "VİZYON PROGRAMI");
  else if (k === "bugun") vz = eTodayPoster(all, so.title || "BUGÜN");
  else if (k === "film" || k === "konu") { const f = byKey(so.film) || all.find(x => x.m.poster) || all[0]; if (f) films = [full(f)]; }
  else if (k === "hatirlatma" && so.rem.film) { const f = byKey(so.rem.film); if (f) films = [{ ...full(f), groups: f.groups.map(g => ({ ...g, late: [] })) }]; }
  else if (k === "yakinda") films = so.soon.filter(x => x.name).slice(0, 6).map(x => { const kk = fkey(x.name), m = M[kk] || {}; return { key: kk, name: x.name, date: x.date || "", poster: medyaURL(m.poster), focus: m.focus ?? 30, fx: m.fx ?? 50 }; });
  const ev = so.ev, f0 = films[0];
  if (vz && (k === "haftalik" || k === "bugun") && MANTIK.sosyal.layOf(so, k) === "afisli") films = vz.films.map(x => { const kk = fkey(x.name), m = M[kk] || {}; return m.poster ? { key: kk, name: x.name, poster: medyaURL(m.poster), focus: m.focus ?? 30, fx: m.fx ?? 50, zoom: m.zoom ?? 100 } : null; }).filter(Boolean);
  return { res: "1080", rot: "", safe: 0, films, vz: vz ? eFootVz(E, vz) : null, brand: { ...eBrand(), on: !!so.brand, pos: "alt" }, anim: so.fmt === "mp4",
    soc: { kind: k, size: so.size, lay: so.lay || {}, badges: so.badges || [], safe: so.safe !== false, title: so.title || "", konu: f0 && k === "konu" ? (M[f0.key] || {}).konu || "" : "", rem: so.rem, bay: { msg: eBayText(so.bay), sub: so.bay.sub || "" },
      ev: { ...ev, img: undefined, dates: ev.dates.filter(d => d.d || d.t).map(d => ({ text: d.d ? new Date(d.d + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" }) : "", times: eSortT(String(d.t || "").split(/[\s,;/]+/)) })) },
      img: k === "etkinlik" && ev.img ? medyaURL(ev.img) : "" } };
}
/** paylaşım metni (otomatik paylaşım yok: kullanıcı kopyalar) */
function eCaption(cfg) {
  const B = ST().brand, so = EST().soc, vz = cfg.vz, c = cfg.soc || {};
  return MANTIK.sosyal.caption({ kind: so.kind, brand: B.cinema || "", sub: vz ? vz.sub : "", films: vz ? vz.films : [], lateNote: vz ? vz.note : "",
    film: cfg.films[0], konu: c.konu, soon: cfg.films, ev: c.ev, bay: { ...c.bay, tag: so.bay.preset === "yilbasi" ? "#yeniyıl" : "" }, rem: c.rem, info: vz ? vz.info : eFootVz(EST(), { note: "" }).info, tags: so.tags });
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
      <button class="btn sm ${m.poster ? "ok" : ""}" data-syp="${i}" ${x.name ? "" : "disabled"}>${ic("image")}${m.poster ? "Afiş ✓" : "Afiş seç"}</button><button class="btn sm" data-syx="${i}" aria-label="Sil" title="Sil">×</button></div>`; }).join("")}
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
      <span>Görsel</span><span class="inl"><button class="btn sm ${e.img ? "ok" : ""}" id="ek_evi">${ic("image")}${e.img ? "Görsel ✓" : "Afiş / görsel seç…"}</button>${e.img ? `<a class="lnk danger" id="ek_evr">Kaldır</a>` : ""}</span>
      <span class="small" style="grid-column:1/-1">Yalnızca afiş: bilet satışı ve salon planı açılmaz.</span>`; }
  if (k === "bayram") h += `<span>Gün</span><select id="ek_bp" style="max-width:280px">${S.BAYRAM.map(([v, n]) => `<option value="${v}" ${v === so.bay.preset ? "selected" : ""}>${esc(v === "ozel" ? n : n.replace(/ kutlu olsun$/, ""))}</option>`).join("")}</select>
    <span>Mesaj</span><textarea id="ek_bm" rows="2" maxlength="160" placeholder="${esc(eBayText({ ...so.bay, msg: "" }) || "Mesajınız")}" style="max-width:420px">${esc(so.bay.msg || "")}</textarea>
    <span>Alt satır</span><input id="ek_bs" value="${esc(so.bay.sub || "")}" placeholder="ör. Sağlıkla, sevdiklerinizle…" maxlength="80" style="max-width:300px">`;
  if (k === "hatirlatma") h += `<span>Başlık</span><input id="ek_rt" value="${esc(so.rem.title || "")}" placeholder="ör. SON SEANSLAR BU AKŞAM" maxlength="50" style="max-width:300px">
    <span>Metin</span><textarea id="ek_rx" rows="2" maxlength="200" placeholder="ör. Biletinizi gişeden alabilirsiniz." style="max-width:420px">${esc(so.rem.text || "")}</textarea>
    <span>Film</span><select id="ek_rf" style="max-width:260px">${fopt(so.rem.film, "— film yok")}</select>`;
  return `<div class="eksoc">${h}</div>`;
}
/** v5.5: vizyon programı görünümü (liste / satır kartı, saat kutusu, alt not) */
function eStyleOpts(E, seg) {
  const F = E.foot, B = ST().brand;
  return `<div class="eksoc"><span>Düzen</span>${seg("ek_pl", [["liste", "Liste"], ["kart", "Satır kartı"]], E.pLay)}<span>Saat kutusu</span>${seg("ek_tb", [["duz", "Yalın"], ["kutu", "Çerçeveli"], ["dolu", "Dolu"]], E.tbox)}
    <span>Alt not</span><span class="inl" style="flex-wrap:wrap"><label class="small"><input type="checkbox" id="ek_ftp" ${F.phone ? "checked" : ""}> Telefon</label><label class="small"><input type="checkbox" id="ek_fta" ${F.addr ? "checked" : ""}> Adres</label><input id="ek_ftt" value="${esc(F.txt || "")}" placeholder="ör. Seans saatleri değişebilir" maxlength="80" style="max-width:240px"></span>
    ${(F.phone && !B.phone) || (F.addr && !B.address) ? `<span class="small" style="grid-column:1/-1">Telefon ve adres Ayarlar → Genel → İşletme bilgilerinden gelir.</span>` : ""}</div>`;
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
  eMigrate(); const E = EST(), F = eFilms(), P = eProgram(), sel = new Set(E.films || []), multi = E.tpl === "izgara" || E.tpl === "vitrin", B = E.brand, kind = eKind(E), soc = E.tpl === "sosyal", TH = MANTIK.sosyal.THEMES, th = E.theme === "oto" ? null : TH[E.theme];
  const seg = (id, opts, cur) => `<div class="seg mini" id="${id}">${opts.map(([k, l]) => `<button data-v="${k}" class="${String(cur) === String(k) ? "on" : ""}">${l}</button>`).join("")}</div>`;
  const fonts = EM.FONTS.filter(n => n === "Segoe UI" || EM.fontOK(n)), card1 = E.tpl === "dikey" || E.tpl === "yatay" || E.tpl === "vitrin", sk = E.soc.kind, video = !soc && E.fmt.startsWith("mp4");
  const step = (n, t, body, extra = "") => `<div class="card ekstep"><div class="lbl"><span><b class="ekno">${n}</b>${t}</span>${extra}</div>${body}</div>`;
  // 3 · yerleşim seçenekleri (küçük önizlemeli kartlar)
  const layOpts = soc ? (MANTIK.sosyal.LAYS[sk] || []) : card1 ? [["blok", "Bloklar"], ...Object.entries(EM.COMPS).filter(([k]) => k !== "bolunmus" || kind !== "dikey")] : [];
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
   ${step(1, "İçerik", `<div class="seg" id="ek_tpl" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">${Object.entries(ETPL).map(([k, [a, b]]) => `<button data-v="${k}" class="${E.tpl === k ? "on" : ""}">${a}<small>${b}</small></button>`).join("")}</div>
     <div class="ekopts">
       ${E.tpl === "izgara" ? `<span>Film sayısı</span>${seg("ek_grid", [[3, "3"], [4, "4"], [6, "6"], [9, "9"]], E.grid)}<span>Hücrede</span>${seg("ek_cell", [["fragman", "Fragman"], ["kart", "Film kartı"], ["afis", "Afiş"]], E.cell || "fragman")}
         <span>Boş hücre</span>${seg("ek_emp", [["ortala", "Filmleri ortala"], ["logo", "Logo koy"], ["bos", "Boş bırak"]], E.empty || "ortala")}` : ""}
       ${E.tpl === "vitrin" ? `<span>Film başına</span>${seg("ek_sl", [[6, "6 sn"], [8, "8 sn"], [12, "12 sn"], [15, "15 sn"]], E.slide)}` : ""}
       ${E.tpl === "program" ? eVzOpts(E, seg) : ""}
       ${soc ? eSocOpts(E, seg, F) : ""}
       ${multi || E.tpl === "program" || soc ? "" : `<span class="small" style="grid-column:1/-1">Film, aşağıdaki Filmler · afiş ve fragman kartından seçilir.</span>`}</div>`)}
   ${step(2, "Ölçü", `<div class="ekopts">${soc ? `<span>Boyut</span>${seg("ek_ssz", Object.entries(MANTIK.sosyal.SIZES).map(([v, [w, hh, n, u]]) => [v, `${n} · ${u}`]), E.soc.size)}
       ${E.soc.size === "hikaye" ? `<label><input type="checkbox" id="ek_ssf" ${E.soc.safe !== false ? "checked" : ""}> Hikâye güvenli alanı: üst ve alt şeride yazı koyma (önizlemede kesik çizgi)</label>` : ""}`
     : `${E.tpl === "vitrin" || E.tpl === "program" ? `<span>Yön</span>${seg("ek_vd", [["yatay", "Yatay (TV)"], ["dikey", "Dikey (monitör)"]], E.vdir || "yatay")}` : ""}
       <span title="Ekranın kendi oranı: kenarlarda boşluk kalmasın">Ekran oranı</span>${seg("ek_rat", [["169", "16:9"], ["1610", "16:10"], ["43", "4:3"], ["ozel", "Özel"]], E.ratio || "169")}
       ${E.ratio === "ozel" ? `<span>Boyut</span><span class="inl"><input type="number" id="ek_cw" value="${+E.cw || 1200}" min="320" max="3840" style="width:80px" aria-label="Genişlik"> × <input type="number" id="ek_ch" value="${+E.ch || 1920}" min="320" max="3840" style="width:80px" aria-label="Yükseklik"> px</span>` : ""}
       ${E.fmt !== "mp4eski" ? `<span>Çözünürlük</span>${seg("ek_res", [["1080", "1080p"], ["720", "720p"]], E.res)}` : ""}
       ${kind === "dikey" ? `<span title="Dikey video açmayan oynatıcılar için: dosya yatay kaydedilir, monitör dik durduğu için görüntü dik görünür">Döndür</span>${seg("ek_rot", [["", "Yok (dikey dosya)"], ["cw", "90° sağa"], ["ccw", "90° sola"]], E.rot === true ? "cw" : E.rot || "")}` : ""}`}</div>`)}
   ${layCards || E.tpl === "program" || (soc && (sk === "haftalik" || sk === "bugun")) || card1 ? step(3, "Yerleşim", `${layCards}
     ${E.tpl === "program" || (soc && (sk === "haftalik" || sk === "bugun")) ? eStyleOpts(E, seg) : ""}
     ${card1 && (E.comp || "blok") === "blok" ? `<div class="small" style="margin:8px 0 4px">Blokların düzeni (${kind === "dikey" ? "dikey" : "yatay"})</div>${eLayHTML(E)}` : ""}
     ${card1 && E.comp === "dinamik" ? `<div class="hint">Video ve canlı ekranda: önce afiş ve saatler, sonra fragman büyür (altta ince bantta ad ve saatler), sonda seans kartı. Durağan afişte yüzen kart görünür.</div>` : ""}`) : ""}
   ${step(4, "Ton ve yazı", `<div class="thsws">${sw}</div>
     <div class="ekopts" style="margin-top:10px">${E.theme ? "" : `<span>Görünüm</span>${seg("ek_look", [["koyu", "Koyu"], ["acik", "Açık"]], E.look)}`}${th && th.acc ? "" : `<span>Marka rengi</span><span class="inl"><input type="color" id="ek_acc" value="${E.accent}" title="Marka / vurgu rengi" style="flex:none;width:44px">${E.theme === "oto" ? `<span class="small">Afişten seçilen ton kullanılır; afiş yoksa bu renk.</span>` : ""}</span>`}
       <span>Yazı karakteri</span>${seg("ek_type", types, E.type || "")}
       ${soc && ["film", "konu", "hatirlatma"].includes(sk) ? `<span>Rozetler</span><span class="inl" style="flex-wrap:wrap">${["sonhafta", "onsatis", "halkgunu", "yeni"].map(k => `<label class="small"><input type="checkbox" data-ebg="${k}" ${(E.soc.badges || []).includes(k) ? "checked" : ""}> ${MANTIK.sosyal.BADGES[k]}</label>`).join("")}<span class="small">· 3D / IMAX / altyazılı / dublaj filmin bilgisinden gelir</span></span>` : ""}
       <span>Kayıtlı tasarım</span><span class="inl" style="flex-wrap:wrap">${designs.length ? `<select id="ek_dsel" style="max-width:200px"><option value="">Seçin…</option>${designs.map(d => `<option value="${d.id}">${esc(d.name)}</option>`).join("")}</select><a class="lnk danger" id="ek_dx" hidden>Sil</a>` : ""}<button class="btn sm" id="ek_dsv">Bu tasarımı kaydet…</button></span></div>
     <div class="small" style="margin-top:6px">${esc((MANTIK.sosyal.TYPES[E.type || ""] || {}).s || "")}${E.type ? "" : " · yazı tipi Gelişmiş'ten"}. Kayıtlı tasarım tema, yazı karakteri, yerleşim, saat kutusu ve alt notu saklar.</div>`)}
   ${step(5, "Çıktı", `<div class="ekopts">${soc ? `<span>Biçim</span>${seg("ek_sfm", [["png", "PNG"], ["jpg", "JPG"], ["pdf", "PDF"], ["mp4", "MP4 · hareketli"]], E.soc.fmt)}
       ${E.soc.fmt === "mp4" ? `<span class="small" style="grid-column:1/-1">12 saniyelik hikâye / Reels: afiş yavaşça yakınlaşır, başlık belirir, saatler sırayla gelir.</span>` : ""}
       <label><input type="checkbox" id="ek_sbr" ${E.soc.brand ? "checked" : ""}> Altta sinema kimliği bandı (logo ve sinema adı)</label>
       <span>Ek etiketler</span><input id="ek_stg" value="${esc(E.soc.tags || "")}" placeholder="ör. #istanbul #hafta sonu" maxlength="120" style="max-width:300px">`
     : `<span>Biçim</span>${seg("ek_fmt", Object.entries(EFMT).map(([k, [a]]) => [k, a]), E.fmt)}
       ${E.tpl === "vitrin" ? "" : `<span>Süre</span>${seg("ek_dur", [[15, "15 sn"], [30, "30 sn"], [60, "60 sn"], [120, "2 dk"]], E.dur)}`}
       ${(E.tpl === "dikey" || E.tpl === "yatay") && video ? `<label><input type="checkbox" id="ek_au" ${E.audio ? "checked" : ""}> Fragman sesi</label>` : ""}`}
       <span>Kayıt yeri</span><span class="inl" style="flex-wrap:wrap"><b class="small" id="ek_od">${esc(E.outDir || "Masaüstü")}</b><button class="btn sm" id="ek_odc">Klasör seç (USB)…</button>${E.outDir ? `<button class="btn sm" id="ek_odr">Masaüstü</button>` : ""}</span></div>
     <details class="ekadv" ${E.advOpen ? "open" : ""} id="ek_advd"><summary>Gelişmiş</summary><div class="ekopts">
       ${E.type ? "" : `<span>Yazı tipi</span><select id="ek_font" style="max-width:200px">${fonts.map(n => `<option value="${esc(n)}" ${(E.font || "Segoe UI") === n ? "selected" : ""} style="font-family:'${esc(n)}'">${esc(n)}</option>`).join("")}</select>`}
       <span>Film adı boyutu</span><span class="inl"><input type="range" id="ek_tk" min="60" max="140" step="5" value="${+E.titleK || 100}" style="max-width:140px" aria-label="Film adı boyutu"><b class="small" id="ek_tkv">%${+E.titleK || 100}</b></span>
       ${soc ? "" : `<span title="Televizyon kenarları kesiyorsa içerik içeri alınır">Kenar payı</span>${seg("ek_safe", [[0, "Yok"], [3, "%3"], [5, "%5"]], +E.safe || 0)}
       <span>Afiş</span>${seg("ek_pf", [["sigdir", "Sığdır"], ["doldur", "Doldur"]], E.posterFit)}<span>Fragman</span>${seg("ek_tf", [["doldur", "Doldur"], ["sigdir", "Sığdır"]], E.trailerFit)}
       <span class="small" style="grid-column:1/-1">Sığdır: görüntünün tamamı görünür, boş kenarlar bulanık dolar ve afiş gölgeli kart olur. Doldur: kutuyu doldurur, taşan kenar kesilir (afişte odak ve yakınlaştırmayla).</span>`}
       <span>Sistem</span><span class="inl"><button class="btn sm" id="ek_test">Sistem testi</button></span></div></details>`)}
   <div class="card"><div class="lbl"><span>Filmler · afiş ve fragman</span><span class="small" id="ek_msz"></span></div><div id="ek_miss"></div>
     ${F.length ? F.map(f => { const m = f.m, inf = m.info || {}, low = inf.h && inf.h < (E.res === "720" ? 700 : 1000), open = EOPEN.has(f.key);
       const sched = f.groups.length ? f.groups.map(g => `${esc(g.hall)}${g.lang ? " · " + esc(g.lang) : ""}: ${g.times.join(" ")}`).join(" — ") : "Seans yok";
       return `<div class="ekfilm ${sel.has(f.key) || (!multi && (E.one === f.key || (!E.one && f === F[0]))) ? "on" : ""}">
       <div class="ekh">${multi ? `<input type="checkbox" data-es="${esc(f.key)}" ${sel.has(f.key) ? "checked" : ""} aria-label="${esc(f.name)} seç">` : `<input type="radio" name="ek_one" data-eo="${esc(f.key)}" ${E.one === f.key || (!E.one && f === F[0]) ? "checked" : ""} aria-label="${esc(f.name)} seç">`}<b>${esc(f.name)}</b>${f.age ? `<span class="pill">${esc(f.age)}</span>` : ""}
         ${!m.poster ? `<span class="pill warn">afiş yok</span>` : ""}${!m.trailer ? `<span class="pill">fragman yok</span>` : ""}<span class="pill warn" data-emiss="${esc(f.key)}" hidden></span></div>
       <div class="ekrow"><div class="ekth">${m.poster ? `<img data-epi="${esc(f.key)}" src="${medyaURL(m.poster)}" alt="">` : `<span>Afiş<br>yok</span>`}</div><div style="flex:1;min-width:0">
       <div class="ekm"><button class="btn sm ${m.poster ? "ok" : ""}" data-ep="${esc(f.key)}">${ic("image")}${m.poster ? "Afiş ✓" : "Afiş seç"}</button><span class="small" data-epn="${esc(f.key)}">${pInfo(m)}</span>
         <button class="btn sm ${m.trailer ? "ok" : ""}" data-etr="${esc(f.key)}">${ic("video")}${m.trailer ? "Fragman ✓" : "Fragman seç"}</button>
         ${m.trailer ? `<span class="small ${low ? "warn" : ""}">${tInfo(m)}${low ? " · düşük çözünürlük: çıktıda yumuşak görünür" : ""}</span>
           <label class="small"><input type="checkbox" data-ec="${esc(f.key)}" ${m.crop && (m.crop.t || m.crop.b) ? "checked" : ""}> Siyah bantları kırp</label>` : ""}
         ${m.poster || m.trailer ? `<a class="lnk danger" data-emx="${esc(f.key)}">Kaldır</a>` : ""}</div>
       ${m.poster ? `<div class="ekm ekkad"><span class="small">Kadraj</span><label class="small">Yakınlaştır <input type="range" min="100" max="160" step="5" value="${m.zoom ?? 100}" data-ezm="${esc(f.key)}" aria-label="Yakınlaştır"></label>
         <label class="small">Yatay <input type="range" min="0" max="100" value="${m.fx ?? 50}" data-efx="${esc(f.key)}" aria-label="Yatay odak"></label><label class="small">Dikey <input type="range" min="0" max="100" value="${m.focus ?? 30}" data-efo="${esc(f.key)}" aria-label="Dikey odak"></label>
         ${(m.zoom ?? 100) !== 100 || (m.fx ?? 50) !== 50 || (m.focus ?? 30) !== 30 ? `<a class="lnk" data-erz="${esc(f.key)}">Sıfırla</a>` : ""}</div>
         <div class="small" style="margin-top:2px">Afişin altındaki dağıtımcı logoları ya da "YAKINDA" şeridi yakınlaştırıp kaydırarak dışarıda bırakılır; önizlemede afişi sürükleyerek de ayarlanır.</div>` : ""}
       <div class="small"><b>${f.manual ? "Elle:" : "Programdan:"}</b> ${sched} · <a class="lnk" data-ero="${esc(f.key)}">${open ? "Kapat" : f.manual ? "Düzenle" : "Elle düzenle"}</a></div>
       ${open ? eRowsHTML(f) : ""}</div></div></div>`; }).join("")
       : `<div class="small">Programda film yok. Vizyon sekmesinden ekleyin ya da gişeden program dosyası alın.</div>`}</div>
   <div class="card"><div class="lbl"><span>Sinema kimliği</span></div>
     <div class="ekopts"><label><input type="checkbox" id="ek_bon" ${B.on ? "checked" : ""}> Kimlik bandı (logo, sinema adı, alt başlık)</label>${B.on ? `<span>Yeri</span>${seg("ek_bpos", [["ust", "Üstte"], ["alt", "Altta"]], B.pos || "alt")}` : ""}
       <span>Alt başlık</span><input id="ek_bsub" value="${esc(B.sub || "")}" placeholder="ör. İyi seyirler · www…" maxlength="60" style="max-width:260px">
       <span>Logo</span><span class="inl"><button class="btn sm" id="ek_blg">${B.logo ? "Ekran logosu ✓" : "Ekran logosu seç…"}</button>${B.logo ? `<a class="lnk danger" id="ek_blx">Fiş logosuna dön</a>` : `<span class="small">(seçilmezse fiş logosu)</span>`}</span>
       <label><input type="checkbox" id="ek_bw" ${B.white !== false ? "checked" : ""}> Logoyu beyaza çevir (koyu zemin için; siyah fiş logosu koyu ekranda görünmez)</label></div>
     ${eIconsHTML(E)}
     <div class="hint">Sinema adı ve şube Ayarlar → Genel'den gelir: <b>${esc([ST().brand.cinema, ST().brand.branch].filter(Boolean).join(" · ") || "—")}</b>. Logo, ızgarada boş hücreye "Logo koy" seçilince de kullanılır.</div></div>
   <div class="card"><div class="lbl"><span>Program kaynağı</span><a id="ek_med">Medya klasörü</a></div>
     ${seg("ek_src", [["local", "Bu bilgisayar"], ["ext", E.ext ? `Alınan program (${dd(String(E.ext.at || "").slice(0, 10))})` : "Alınan program"]], E.src === "ext" && E.ext ? "ext" : "local")}
     <div class="row2 wrap" style="margin-top:8px"><button class="btn sm" id="ek_pex">${ic("download")}Programı dışa aktar</button><button class="btn sm" id="ek_pim">Program dosyası al…</button></div>
     <div class="row2 wrap" style="margin-top:6px"><button class="btn sm" id="ek_kex">${ic("archive")}Paket aktar (program + medya)…</button><button class="btn sm" id="ek_kim">Paket al…</button></div>
     <div class="hint">Program dosyası filmleri, salonları, saatleri ve vizyon programlarını taşır (satış kayıtları gelmez). Paket, afiş ve fragman dosyalarıyla seans satırlarını da bir klasöre koyar: başka bilgisayara taşırken medya yeniden seçilmez.</div></div>
  </div>
  <div class="ekp">
   <div class="card"><div class="lbl"><span>Önizleme</span><span class="small" id="ek_dim"></span></div><div class="ekpv" id="ek_pv"></div><div id="ek_warn"></div>
     <div class="row2 wrap" style="margin-top:10px">${soc ? `<button class="btn dark" id="ek_go">${ic("download")}${E.soc.fmt === "mp4" ? "Video üret" : "Görsel üret"}</button><button class="btn" id="ek_s4">Dört boyutta üret</button>${sk === "haftalik" ? `<button class="btn" id="ek_car" title="Kapak + her film için ayrı görsel (Instagram kaydırmalı gönderi)">Kaydırmalı set</button>` : ""}`
       : `<button class="btn" id="ek_play">${ic("play")}Önizlemeyi oynat</button><button class="btn dark" id="ek_go">${ic("download")}${E.fmt.startsWith("mp4") ? "Video üret" : "Afiş üret"}</button>
       ${E.tpl === "dikey" || E.tpl === "yatay" ? `<button class="btn" id="ek_all">Tüm filmler için üret</button>` : ""}<button class="btn" id="ek_live">${ic("monitor")}Canlı ekranda oynat</button>`}</div>
     <div id="ek_prog"></div></div>
   ${soc ? `<div class="card"><div class="lbl"><span>Paylaşım metni</span><button class="btn sm" id="ek_cpy">Kopyala</button></div><textarea id="ek_cap" rows="8" aria-label="Paylaşım metni" style="width:100%;font-size:13px"></textarea>
     <div class="hint">Metin ve etiketler seçimlere göre hazırlanır; değiştirebilirsiniz. Otomatik paylaşım yapılmaz: görseli ve metni kendiniz yüklersiniz. "Görsel üret" metni de aynı klasöre .txt olarak kaydeder.</div></div>` : ""}
  </div></div>`;
  eMediaCheck(F);
  const save1 = (fn, redraw = true) => { fn(); saveST(); if (redraw) drawEkran(); };
  const pick = (sel, fn) => $$(sel + " button").forEach(b => b.onclick = () => { if (b.disabled) return; save1(() => fn(b.dataset.v)); });
  pick("#ek_src", v => { if (v === "ext" && !E.ext) return toast("Önce program dosyası alın"); E.src = v; });
  pick("#ek_tpl", v => { E.tpl = v; if (eKind(E) !== "dikey") E.rot = ""; }); pick("#ek_grid", v => { E.grid = +v; }); pick("#ek_sl", v => { E.slide = +v; }); pick("#ek_dur", v => { E.dur = +v; });
  pick("#ek_cell", v => { E.cell = v; }); pick("#ek_emp", v => { E.empty = v; }); pick("#ek_vd", v => { E.vdir = v; if (v !== "dikey") E.rot = ""; });
  pick("#ek_fmt", v => { E.fmt = v; }); pick("#ek_res", v => { E.res = v; }); pick("#ek_look", v => { E.look = v; }); pick("#ek_pf", v => { E.posterFit = v; }); pick("#ek_tf", v => { E.trailerFit = v; });
  pick("#ek_rot", v => { E.rot = v; }); pick("#ek_rat", v => { E.ratio = v; if (v === "ozel" && !E.cw) { E.cw = kind === "dikey" ? 1200 : 1920; E.ch = kind === "dikey" ? 1920 : 1200; } }); pick("#ek_safe", v => { E.safe = +v; });
  pick("#ek_bpos", v => { B.pos = v; }); pick("#ek_vzm", v => { E.vzDay = v; });
  // v5.5: tema, program görünümü, alt not
  bind("[data-eth]", "onclick", e => save1(() => { E.theme = e.dataset.eth; }));
  pick("#ek_type", v => { E.type = v; });
  bind("[data-elay]", "onclick", e => save1(() => { const v = e.dataset.elay; if (soc) { E.soc.lay = { ...(E.soc.lay || {}), [sk]: v }; } else E.comp = v; }));
  bind("[data-ebg]", "onchange", e => save1(() => { const k = e.dataset.ebg, L = E.soc.badges || []; E.soc.badges = e.checked ? [...L.filter(x => x !== k), k] : L.filter(x => x !== k); }));
  if ($("#ek_ssf")) $("#ek_ssf").onchange = e => save1(() => { E.soc.safe = e.target.checked; });
  $("#ek_advd").ontoggle = e => { E.advOpen = e.target.open; };
  // v5.6: kayıtlı tasarımlar
  const DKEYS = ["theme", "look", "accent", "type", "font", "titleK", "comp", "pLay", "tbox", "foot", "cell"];
  $("#ek_dsv").onclick = () => askText("Tasarımın adı (ör. Hafta sonu koyu)", "", nm => { nm = String(nm || "").trim().slice(0, 40); if (!nm) return;
    const d = { id: uid(), name: nm, v: Object.fromEntries(DKEYS.map(k => [k, clone(E[k] ?? null)])), soc: { lay: clone(E.soc.lay || {}), badges: [...(E.soc.badges || [])] } };
    E.designs = [...(E.designs || []).filter(x => x.name !== nm), d].slice(-20); saveST(); logAct("ekran", "Tasarım kaydedildi: " + nm); toast("Tasarım kaydedildi"); drawEkran(); });
  if ($("#ek_dsel")) $("#ek_dsel").onchange = e => { const d = (E.designs || []).find(x => x.id === e.target.value); $("#ek_dx").hidden = !d; if (!d) return;
    save1(() => { for (const k of DKEYS) if (d.v[k] != null) E[k] = clone(d.v[k]); if (d.soc) { E.soc.lay = { ...(E.soc.lay || {}), ...d.soc.lay }; E.soc.badges = [...(d.soc.badges || [])]; } }); toast("Tasarım uygulandı: " + d.name); };
  if ($("#ek_dx")) $("#ek_dx").onclick = () => { const id = $("#ek_dsel").value, d = (E.designs || []).find(x => x.id === id); if (d) confirmBox(`"${d.name}" tasarımı silinsin mi?`, () => save1(() => { E.designs = E.designs.filter(x => x.id !== id); }), { yes: "Sil" }); };
  if ($("#ek_car")) $("#ek_car").onclick = () => eProduce(eCarousel());
  eLayThumbs(E, soc, sk);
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
  $("#ek_go").onclick = () => eProduce([eCfg()]);
  if ($("#ek_s4")) $("#ek_s4").onclick = () => eProduce(Object.keys(MANTIK.sosyal.SIZES).map(z => { const c = eCfg(); c.soc = { ...c.soc, size: z }; return c; }));
  if ($("#ek_cpy")) $("#ek_cpy").onclick = async () => { const t = $("#ek_cap").value; try { await navigator.clipboard.writeText(t); toast("Paylaşım metni kopyalandı"); } catch (e) { $("#ek_cap").select(); document.execCommand("copy"); toast("Paylaşım metni kopyalandı"); } };
  if ($("#ek_all")) $("#ek_all").onclick = () => { const Lf = eFilms().filter(f => f.m.trailer || f.m.poster); if (!Lf.length) return toast("Afiş ya da fragmanı olan film yok");
    eProduce(Lf.map(f => ({ ...eCfg(), films: [eCfgFilm(f)] }))); };
  if ($("#ek_live")) $("#ek_live").onclick = eLive;
  $("#ek_test").onclick = eSysTest;
  ePreview(false);
}
/** Medya klasöründe dosyası bulunmayan afiş / fragmanlar ve eksik medya özeti */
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
async function eChoose(k, kind) {
  const r = await window.db.mediaChoose(kind, k.replace(/[^a-z0-9ğüşıöç]+/gi, "_").slice(0, 40) || "film"); if (!r) return; if (!r.ok) return toast("Dosya alınamadı: " + errText(r.err, "disa"), 6000);
  const M = E_MEDIA(), m = M[k] = M[k] || {}; m[kind] = { name: r.name, size: r.size, orig: r.orig };
  if (kind === "poster") { delete m.pinfo; const im = await new Promise(res => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => res(null); i.src = medyaURL(m.poster); }); if (im) m.pinfo = { w: im.naturalWidth, h: im.naturalHeight }; else toast("Bu görsel açılamadı; PNG, JPG ya da WEBP olmalı.", 6000); }
  if (kind === "trailer") { toast("Fragman inceleniyor (çözünürlük, siyah bant)…", 4000); const d = await EM.detectBars(medyaURL(m.trailer));
    if (!d) toast("Bu video açılamadı. MP4 (H.264) olmalı; HEVC / H.265 eski bilgisayarlarda açılmayabilir.", 7000);
    else { m.info = { w: d.w, h: d.h, dur: d.dur }; m.crop = d.t || d.b ? { t: d.t, b: d.b } : null; } }
  saveST(); logAct("ekran", `${kind === "poster" ? "Afiş" : "Fragman"} eklendi: ${r.orig}`); drawEkran();
}
const eHas = c => c.tpl === "sosyal" || c.films.length || (c.vz && c.vz.films.length);
/** önizleme uyarıları: dar fragman alanı, yatay afiş, boş hücre, okuma mesafesi */
function eWarn(cfg, S) {
  const box = $("#ek_warn"); if (!box) return; const W = [], d = S.dims, E = EST(), all = eFilms();
  if (cfg.tpl === "sosyal") { const k = cfg.soc.kind, nf = cfg.films.filter(f => !f.poster);
    if ((k === "film" || k === "konu") && !cfg.films.length) W.push(["warn", "Programda film yok."]); else if ((k === "film" || k === "konu" || k === "hatirlatma") && nf.length) W.push(["info", `Afişi yok: ${nf.map(f => f.name).join(", ")} (Filmler kartından afiş seçin)`]);
    if (k === "yakinda" && !cfg.films.length) W.push(["info", "Beklenen filmleri ekleyin."]); if (k === "yakinda" && cfg.films.length && nf.length && nf.length < cfg.films.length) W.push(["info", `Afişi yok: ${nf.map(f => f.name).join(", ")}`]);
    if (k === "konu" && !cfg.soc.konu) W.push(["info", "Konu metni boş."]); if (k === "etkinlik" && !cfg.soc.ev.title) W.push(["info", "Etkinliğin adını yazın."]); if (k === "etkinlik" && !cfg.soc.ev.dates.length) W.push(["info", "Tarih ve saat ekleyin."]);
    if (S.minFont && S.minFont < 22) W.push(["info", `Bazı yazılar küçük kaldı (${Math.round(S.minFont)} px); telefonda zor okunabilir. Daha az film ya da "Dikey 4:5" deneyin.`]);
    box.innerHTML = W.length ? `<ul class="ekw">${W.map(([kk, t]) => `<li class="${kk}">${ic(kk === "warn" ? "warn" : "info")}<span>${esc(t)}</span></li>`).join("")}</ul>` : ""; return; }
  const R = S.rects;
  if (R && cfg.tpl !== "izgara") {
    const r = R.fragman; if (r && r.h < r.w * 9 / 16 * .93) W.push(["warn", `Fragman alanı kısa: 16:9 fragman ${Math.round(r.h * 16 / 9)} px genişliğe iner (alan ${Math.round(r.w)} px); ${cfg.trailerFit === "doldur" ? "üstü ve altı kesilir" : "yanları bulanık dolar"}. Tam genişlik için bu alan en az %${Math.ceil(r.w * 9 / 16 / d.bh * 100)} olmalı.`]);
    else if (r && r.w < r.h * 16 / 9 * .93) W.push(["info", `Fragman alanı dar: fragman ${Math.round(r.w)} × ${Math.round(r.w * 9 / 16)} px görünür; ${cfg.trailerFit === "doldur" ? "yanları kesilir" : "üstte ve altta bulanık dolgu olur"}.`]);
    const a = R.afis; if (a) for (const f of cfg.films) { const m = (all.find(x => x.key === f.key) || {}).m || {}, p = m.pinfo; if (!p) continue;
      const ir = p.w / p.h, br = a.w / a.h; if (ir > br * 1.6) W.push(["warn", `${f.name}: afiş yatay (${EM.ratioName(p.w, p.h)}), afiş alanı dikey; ${cfg.posterFit === "doldur" ? "görselin kenarları kesilir" : "üstte ve altta boşluk kalır"}. Yatay görsel için afiş alanını küçültün ya da "Doldur" + odak kullanın.`]);
      else if (ir < br / 1.6) W.push(["info", `${f.name}: afiş dikey, alan yatay; ${cfg.posterFit === "doldur" ? "üstü ve altı kesilir (odakla seçin)" : "yanları bulanık dolar"}.`]);
      if (p.h < (cfg.res === "720" ? 500 : 800)) W.push(["warn", `${f.name}: afiş küçük (${p.w}×${p.h}); çıktıda yumuşak görünür.`]); }
  }
  if (cfg.tpl === "dikey" && (cfg.comp || "blok") !== "sahne") for (const f of cfg.films) { const p = ((all.find(x => x.key === f.key) || {}).m || {}).pinfo; if (p && p.w > p.h * 1.15) W.push(["info", `${f.name}: afiş yatay. "Afiş + sahne" yerleşimi yatay görseli üstte geniş kullanır.`, "sahne"]); }
  if (cfg.tpl === "izgara" && S.empty > 0) W.push(["info", `${S.empty} hücre boş: ${cfg.empty === "ortala" ? "filmler ortalandı" : cfg.empty === "logo" ? "logo ile dolduruldu" : "boş kutu görünür"}.`]);
  const noP = cfg.films.filter(f => !f.poster), noT = cfg.films.filter(f => !f.trailer && (cfg.tpl !== "izgara" || cfg.cell === "fragman"));
  if (noP.length) W.push(["warn", `Afişi yok: ${noP.map(f => f.name).join(", ")}`]); if (noT.length && cfg.tpl !== "vitrin") W.push(["info", `Fragmanı yok (yerine afiş gösterilir): ${noT.map(f => f.name).join(", ")}`]);
  if (S.minFont) { const mm = S.minFont * .72 * 1218 / Math.max(d.bw, d.bh), m = mm / 8;
    W.push([m < 2 ? "warn" : "info", `En küçük yazı yaklaşık ${Math.round(mm)} mm (55 inç ekranda): rahat okuma mesafesi ≈ ${m.toFixed(1)} m${m < 2 ? ". Uzaktan okunmaz; daha az film, daha büyük saat bandı ya da 6'lı ızgara deneyin" : ""}.`]); }
  if (cfg.safe) W.push(["info", `Kenar payı %${cfg.safe}: içerik ekran kenarından içeri alındı.`]);
  box.innerHTML = W.length ? `<ul class="ekw">${W.map(([k, t, fix]) => `<li class="${k}">${ic(k === "warn" ? "warn" : "info")}<span>${esc(t)}${fix ? ` <a class="lnk" data-ewa="${fix}">Uygula</a>` : ""}</span></li>`).join("")}</ul>` : "";
  bind("[data-ewa]", "onclick", e => { EST().comp = e.dataset.ewa; saveST(); drawEkran(); });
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
/** v5.6: kaydırmalı set (Instagram): kapak + her film için ayrı görsel */
function eCarousel() {
  const c0 = eCfg(), vz = c0.vz; if (!vz || !vz.films.length) { toast("Programda film yok"); return []; }
  const all = eFilms(), out = [{ ...c0, vz: null, films: vz.films.map(x => all.find(y => y.key === fkey(x.name))).filter(f => f && f.m.poster).slice(0, 6).map(eCfgFilm), soc: { ...c0.soc, kind: "kapak", cover: { title: vz.title || "VİZYON PROGRAMI", sub: vz.sub || "", n: vz.films.length } }, seq: 0 }];
  vz.films.forEach((x, i) => { const f = all.find(y => y.key === fkey(x.name)); if (!f) return;
    out.push({ ...c0, vz: null, films: [{ ...eCfgFilm(f), meta: [f.format, f.dur ? f.dur + " dk" : "", f.lang].filter(Boolean).join(" · "), groups: x.groups }], soc: { ...c0.soc, kind: "film", title: "VİZYONDA" }, seq: i + 1 }); });
  return out;
}
/** önizleme: oynatmadan durağan kare ya da canlı oynatma; afiş üstünde sürükleyerek odak */
async function ePreview(live) {
  if (EPV) { EPV.stopped = true; if (EPV.S) EPV.S.stop(); EPV = null; }
  const box = $("#ek_pv"); if (!box) return; const cfg = eCfg({ guides: true }); if (cfg.tpl === "sosyal" && $("#ek_cap")) $("#ek_cap").value = eCaption(cfg);
  if (!eHas(cfg)) { box.innerHTML = `<div class="small c" style="padding:30px">${cfg.tpl === "program" ? "Vizyon sekmesinde program oluşturun ve seans girin." : "Film seçin ve afiş / fragman ekleyin."}</div>`; $("#ek_warn").innerHTML = ""; return; }
  const me = EPV = { live, stopped: false }; box.innerHTML = `<div class="small c" style="padding:30px">Hazırlanıyor…</div>`;
  const S = me.S = await EM.scene(cfg, eHost()); if (me.stopped) return S.stop();
  const d = S.dims, cv = S.canvas; box.innerHTML = ""; box.appendChild(cv); cv.style.cssText = `width:100%;max-height:min(68vh,640px);object-fit:contain;background:#000;display:block;aspect-ratio:${d.W}/${d.H}`;
  $("#ek_dim").textContent = `${d.W} × ${d.H}${cfg.rot ? " (döndürülmüş)" : ""}`;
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

/* ---------- üretim ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pickCodec(W, H, old) {
  const mbs = Math.ceil(W / 16) * Math.ceil(H / 16), lv = mbs <= 3600 ? "1F" : mbs <= 8192 ? "28" : "32";   // 720p: 3.1 · 1080p: 4.0 · 1200p ve üstü: 5.0
  const list = old ? ["avc1.42E01F", "avc1.42E028"] : [`avc1.4D40${lv}`, `avc1.6400${lv}`, `avc1.42E0${lv}`];
  for (const codec of list) for (const hw of ["no-preference", "prefer-software"]) {
    const c = { codec, width: W, height: H, bitrate: (W * H > 1e6 ? 8e6 : 4.5e6), framerate: 30, hardwareAcceleration: hw, avc: { format: "avc" } };
    try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) {} }
  return null;
}
/** fragman sesini 48 kHz stereo AAC'ye çevirir (süreye göre döngü) */
async function eAudio(url, dur) {
  const buf = await (await fetch(url)).arrayBuffer(), ab = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(buf);
  const cfg = { codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 }; if (!(await AudioEncoder.isConfigSupported(cfg)).supported) return null;
  const out = []; let asc = null, err = null;
  const enc = new AudioEncoder({ output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) asc = new Uint8Array(meta.decoderConfig.description); const b = new Uint8Array(ch.byteLength); ch.copyTo(b); out.push({ data: b, ts: ch.timestamp }); }, error: e => err = e });
  enc.configure(cfg);
  const total = Math.round(dur * 48000), L = ab.getChannelData(0), R = ab.numberOfChannels > 1 ? ab.getChannelData(1) : L, n = ab.length, blk = 4800;
  for (let p = 0; p < total; p += blk) { const len = Math.min(blk, total - p), d = new Float32Array(len * 2);
    for (let i = 0; i < len; i++) { const s = (p + i) % n, fade = Math.min(1, (total - p - i) / 24000); d[i] = L[s] * fade; d[len + i] = R[s] * fade; }
    const a = new AudioData({ format: "f32-planar", sampleRate: 48000, numberOfFrames: len, numberOfChannels: 2, timestamp: Math.round(p / 48 * 1000), data: d }); enc.encode(a); a.close(); }
  await enc.flush(); enc.close(); if (err || !asc) return null;
  return { sampleRate: 48000, channels: 2, asc, bitrate: 128000, samples: out };
}
async function eVideo(cfg, dur, prog, cancel) {
  const S = await EM.scene(cfg, eHost()), d = S.dims, old = cfg.res === "720" && EST().fmt === "mp4eski";
  try {
    const vc = await pickCodec(d.W, d.H, old); if (!vc) throw new Error("Bu bilgisayarda H.264 kodlayıcı bulunamadı");
    const frames = []; let avcC = null, err = null;
    const enc = new VideoEncoder({ output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) avcC = new Uint8Array(meta.decoderConfig.description); const b = new Uint8Array(ch.byteLength); ch.copyTo(b); frames.push({ data: b, ts: ch.timestamp, dur: ch.duration, key: ch.type === "key" }); }, error: e => err = e });
    enc.configure(vc);
    const fps = 30, N = Math.round(dur * fps); await S.start(); const t0 = performance.now(); let i = 0, behind = 0;
    while (i < N) {
      if (cancel.on) throw new Error("İptal edildi"); if (err) throw err;
      const target = Math.min(N, Math.floor((performance.now() - t0) / 1000 * fps) + 1);
      if (i >= target) { await sleep(4); continue; }
      if (target - i > 2) behind++;
      S.draw(i / fps); const f = new VideoFrame(S.canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: i % 60 === 0 }); f.close(); i++;
      while (enc.encodeQueueSize > 12) await sleep(2);
      if (i % 15 === 0) prog(i / N * .9, `${Math.round(i / fps)} / ${dur} sn`);
    }
    await enc.flush(); enc.close(); S.stop();
    let audio = null; if (EST().audio && (cfg.tpl === "dikey" || cfg.tpl === "yatay") && cfg.films[0] && cfg.films[0].trailer) { prog(.93, "ses hazırlanıyor"); try { audio = await eAudio(cfg.films[0].trailer, dur); } catch (e) { audio = null; } }
    prog(.97, "dosya yazılıyor");
    return { data: MANTIK.mp4.mux({ width: d.W, height: d.H, video: frames, avcC, audio }), slow: behind > N * .1, codec: vc.codec, hw: vc.hardwareAcceleration, d };
  } finally { S.stop(); }
}
async function eImage(cfg, fmt) {
  const S = await EM.scene(cfg, eHost()); try { await S.seek(.25); S.draw(3);
    const b = await new Promise(r => S.canvas.toBlob(r, fmt === "jpg" ? "image/jpeg" : "image/png", .92)); return { data: new Uint8Array(await b.arrayBuffer()), d: S.dims }; } finally { S.stop(); }
}
const eDur = cfg => cfg.tpl === "sosyal" ? 12 : cfg.tpl === "vitrin" ? Math.max(1, cfg.films.length) * (+cfg.slide || 8) : +EST().dur || 30;
const eSocName = cfg => { const c = cfg.soc, k = c.kind, x = k === "film" || k === "konu" ? (cfg.films[0] || {}).name : k === "etkinlik" ? c.ev.title : k === "haftalik" || k === "bugun" ? (cfg.vz || {}).label : "", kn = k === "kapak" ? "Kapak" : (MANTIK.sosyal.KINDS[k] || [k])[0];
  return [cfg.seq != null ? "Set_" + String(cfg.seq).padStart(2, "0") : "Sosyal", kn, x].map(MANTIK.sosyal.slug).filter(Boolean).join("_"); };
const eName = (cfg, ext) => cfg.tpl === "sosyal" ? `${eSocName(cfg)}_${EM.dims(cfg).W}x${EM.dims(cfg).H}.${ext}` : cfg.tpl === "program" ? `Vizyon_programi_${((cfg.vz || {}).label || "").replace(/[^\wğüşıöçĞÜŞİÖÇ]+/g, "_")}_${EM.dims(cfg).W}x${EM.dims(cfg).H}.${ext}` : `${ETPL[cfg.tpl][0].replace(/\s+/g, "_")}_${cfg.tpl === "izgara" || cfg.tpl === "vitrin" ? cfg.films.length + "_film" : (cfg.films[0] || {}).name || "film"}_${EM.dims(cfg).W}x${EM.dims(cfg).H}.${ext}`;
async function eProduce(cfgs) {
  if (EBUSY) return; cfgs = cfgs.filter(eHas); if (!cfgs.length) return toast(EST().tpl === "program" ? "Vizyon programında seans yok (Vizyon sekmesi)" : "Film seçin ve afiş / fragman ekleyin");
  const socl = cfgs[0].tpl === "sosyal", fmt = socl ? EST().soc.fmt : EST().fmt, video = fmt.startsWith("mp4");
  if (video && typeof VideoEncoder === "undefined") return toast("Bu bilgisayarda video kodlayıcı yok; PNG / JPG seçin", 5000);
  if (EPV) { EPV.stopped = true; if (EPV.S) EPV.S.stop(); EPV = null; }
  EBUSY = true; const cancel = { on: false }, box = $("#ek_prog"), files = [];
  const prog = (k, msg, n) => { if (!box) return; box.innerHTML = `<div class="ekbar" role="progressbar" aria-valuenow="${Math.round(k * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(k * 100)}%"></i></div><div class="inl small" style="margin-top:6px"><span>${n || ""} ${esc(msg || "")}</span><span style="flex:1"></span><button class="btn sm" id="ek_cx">İptal</button></div>`; const c = $("#ek_cx"); if (c) c.onclick = () => { cancel.on = true; }; };
  try {
    if (socl && cfgs[0].seq == null || socl && cfgs[0].seq === 0) { const cap = ($("#ek_cap") || {}).value || eCaption(cfgs[0]), w = await window.db.outWrite(EST().outDir || "", eSocName(cfgs[0]) + "_metin.txt", new TextEncoder().encode("\ufeff" + cap.replace(/\n/g, "\r\n")), false);
      if (!w.ok) throw new Error(`Dosya yazılamadı (${w.err}). Seçilen klasör / USB bellek takılı ve yazılabilir mi, yer var mı kontrol edin.`); files.push(w.file); }
    for (let i = 0; i < cfgs.length; i++) { const cfg = cfgs[i], tag = cfgs.length > 1 ? `(${i + 1}/${cfgs.length}) ${(cfg.films[0] || {}).name || ""}:` : "";
      prog(0, "hazırlanıyor", tag);
      const r = video ? await eVideo(cfg, eDur(cfg), (k, m) => prog(k, m, tag), cancel) : await eImage(cfg, fmt === "pdf" ? "jpg" : fmt);
      const w = fmt === "pdf" ? await ePdf(r, eName(cfg, "pdf").replace(/\.pdf$/, "")) : await window.db.outWrite(EST().outDir || "", eName(cfg, video ? "mp4" : fmt), r.data, i === cfgs.length - 1);
      if (!w.ok) throw new Error(`Dosya yazılamadı (${w.err}). Seçilen klasör / USB bellek takılı ve yazılabilir mi, yer var mı kontrol edin.`); files.push(w.file);
      if (r.slow) toast("Bilgisayar gerçek zamana yetişemedi; bazı kareler tekrarlandı. 720p deneyin.", 6000); }
    if (typeof pyProduced === "function") pyProduced();
    logAct("ekran", `${files.length} dosya üretildi: ${files.map(f => f.split(/[\\/]/).pop()).join(", ")}`);
    if (box) box.innerHTML = `<div class="small ok" style="margin-top:6px" role="status">${files.length} dosya kaydedildi: ${esc(files.map(f => f.split(/[\\/]/).pop()).join(", "))}</div>`;
    toast("Hazır: " + files[files.length - 1].split(/[\\/]/).pop(), 5000);
  } catch (e) { if (box) box.innerHTML = `<div class="small warn" style="margin-top:6px" role="alert">${esc(errText(e, "video"))}</div>`; if (!cancel.on) { toast("Üretilemedi: " + errText(e, "video"), 8000); try { window.db.logError("ekran", e.stack || String(e)); } catch (x) {} } }
  finally { EBUSY = false; }
}
/** canlı ekran: PC'ye bağlı ikinci monitörde video üretmeden oynatır; saatler dakikada bir yenilenir */
async function eLive() {
  const cfg = eCfg(); if (!(cfg.films.length || (cfg.vz && cfg.vz.films.length))) return toast(cfg.tpl === "program" ? "Vizyon programında seans yok" : "Film seçin");
  cfg.live = true; const r = await window.db.liveOpen(cfg); toast(r.ext ? "Canlı ekran ikinci monitörde açıldı (Esc: tam ekrandan çık)" : "İkinci monitör yok; pencere bu ekranda açıldı (F11: tam ekran)", 5000);
  clearInterval(ELIVE); ELIVE = setInterval(async () => { if (!(await window.db.liveIsOpen())) return clearInterval(ELIVE); window.db.liveUpdate(eCfg({ live: true })); }, 60000);
}
/** sistem testi: bu bilgisayarda 1080p / 720p kodlama hızı */
async function eSysTest() {
  if (EBUSY) return; EBUSY = true; const box = $("#ek_prog"), info = await window.db.appInfo(); box.innerHTML = `<div class="small">Test ediliyor (yaklaşık 10 sn)…</div>`;
  const run = async (W, H) => { const vc = await pickCodec(W, H, false); if (!vc) return null; const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    let n = 0; const enc = new VideoEncoder({ output: () => n++, error: () => {} }); enc.configure(vc); const t0 = performance.now();
    for (let i = 0; i < 90; i++) { g.fillStyle = `hsl(${i * 4},60%,35%)`; g.fillRect(0, 0, W, H); for (let k = 0; k < 40; k++) { g.fillStyle = `hsl(${(i + k) * 9},70%,60%)`; g.fillRect((k * 97 + i * 11) % W, (k * 53) % H, W / 8, H / 8); }
      g.fillStyle = "#fff"; g.font = `900 ${H / 8}px Segoe UI`; g.fillText("SİNEMA " + i, W * .1 + i * 3, H / 2);
      const f = new VideoFrame(cv, { timestamp: i * 33333 }); enc.encode(f, { keyFrame: i % 60 === 0 }); f.close(); while (enc.encodeQueueSize > 8) await sleep(1); }
    await enc.flush(); enc.close(); return { fps: Math.round(90000 / (performance.now() - t0)), codec: vc.codec, hw: vc.hardwareAcceleration }; };
  try {
    const a = typeof VideoEncoder === "undefined" ? null : await run(1920, 1080), b = typeof VideoEncoder === "undefined" ? null : await run(1280, 720);
    const rec = !a ? "Bu bilgisayarda video üretilemez; PNG / JPG afiş üretebilirsiniz." : a.fps >= 75 ? "1080p rahat: fragman ızgarası dahil tüm şablonlar." : a.fps >= 40 ? "1080p olur; 9'lu ızgarada 720p önerilir." : b && b.fps >= 40 ? "720p önerilir; video gerçek süresinde hazırlanır." : "Bu bilgisayar video için yavaş; afiş (PNG / JPG) ya da başka bilgisayar önerilir.";
    box.innerHTML = `<div class="sbox" style="margin-top:8px"><b>Sistem testi</b><div class="small">${esc(info.cpu || "")} · ${info.cores || "?"} çekirdek · ${info.mem || "?"} GB bellek</div>
      <div class="small">1080p kodlama: <b>${a ? a.fps + " kare/sn" : "yok"}</b> · 720p: <b>${b ? b.fps + " kare/sn" : "yok"}</b> (gerçek zaman için 30 kare/sn + fragman çözme payı gerekir)</div><div style="margin-top:6px"><b>Öneri:</b> ${rec}</div></div>`;
    logAct("ekran", `Sistem testi: 1080p ${a ? a.fps : 0} kare/sn, 720p ${b ? b.fps : 0} kare/sn`);
  } catch (e) { box.innerHTML = `<div class="small warn">Test yapılamadı: ${esc(e.message || e)}</div>`; } finally { EBUSY = false; }
}
/* ---------- v5.3: vizyon programı şablonu ve PDF ---------- */
function eVzOpts(E, seg) {
  const ext = E.src === "ext" && E.ext && E.ext.vizyon, L = ext ? [...E.ext.vizyon].sort((a, b) => b.a.localeCompare(a.a)) : vzProgs(), v = vzPoster(E), cur = v ? v.id : "";
  if (!L.length) return `<span>Program</span><span class="small">Vizyon programı yok. <a class="lnk" id="ek_vzo">Vizyon sekmesini aç</a></span>`;
  const p = L.find(x => x.id === cur) || L[0], days = []; for (let d = p.a; d <= p.b && days.length < 31; d = addDays(d, 1)) days.push(d);
  return `<span>Program</span><span class="inl"><select id="ek_vzp" style="max-width:240px">${L.slice(0, 30).map(x => `<option value="${x.id}" ${x.id === cur ? "selected" : ""}>${esc(vzShort(x))} ${x.a.slice(0, 4)}${x.active ? " · satışta" : ""}</option>`).join("")}</select>${ext ? "" : `<a class="lnk" id="ek_vzo">Düzenle</a>`}</span>
    <span>Gösterim</span>${seg("ek_vzm", [["hafta", "Bütün program"], ["gun", "Tek gün"]], E.vzDay === "gun" ? "gun" : "hafta")}
    ${E.vzDay === "gun" ? `<span>Gün</span><select id="ek_vzd" style="max-width:240px">${days.map(d => `<option value="${d}" ${(E.vzD && MV.covers(p, E.vzD) ? E.vzD : MV.covers(p, today()) ? today() : p.a) === d ? "selected" : ""}>${esc(longDate(d))}</option>`).join("")}</select>` : ""}
    <span class="small" style="grid-column:1/-1">Filmler, salonlar ve saatler Vizyon sekmesindeki programdan gelir; afiş / fragman gerekmez. Bütün programda gece seansları * ile işaretlenir.</span>`;
}
/** durağan görüntüyü tam sayfa PDF yapar (sayfa en boy oranı görüntüyle aynı) */
async function ePdf(r, label) {
  const W = r.d.W, H = r.d.H, wmm = W >= H ? 297 : 210, hmm = Math.round(wmm * H / W * 10) / 10;
  let bin = ""; const u = r.data; for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${wmm}mm ${hmm}mm;margin:0}html,body{margin:0}img{width:${wmm}mm;height:${hmm}mm;display:block}</style></head><body><img src="data:image/jpeg;base64,${btoa(bin)}"></body></html>`;
  return window.db.signPdf(html, label, EST().outDir || "");
}

/** v5.5: sosyal medya seçeneklerinin olayları */
function eSocBind(E, save1, pick) {
  const so = E.soc, M = E_MEDIA(), on = (sel, ev, fn) => { const el = $(sel); if (el) el[ev] = e => save1(() => fn(e.target)); };
  pick("#ek_sk", v => { so.kind = v; }); pick("#ek_ssz", v => { so.size = v; }); pick("#ek_sfm", v => { so.fmt = v; });
  on("#ek_stt", "onchange", t => { so.title = t.value.trim().toLocaleUpperCase("tr-TR"); }); on("#ek_sbr", "onchange", t => { so.brand = t.checked; }); on("#ek_stg", "onchange", t => { so.tags = t.value.trim(); });
  on("#ek_vzp", "onchange", t => { E.vzProg = t.value; }); on("#ek_sfi", "onchange", t => { so.film = t.value; });
  on("#ek_sko", "onchange", t => { const k = $("#ek_sfi").value; if (k) (M[k] = M[k] || {}).konu = t.value.trim(); });
  // yakında
  bind("[data-syn]", "onchange", e => save1(() => { so.soon[+e.dataset.syn].name = e.value.trim(); }));
  bind("[data-syd]", "onchange", e => save1(() => { so.soon[+e.dataset.syd].date = e.value.trim(); }));
  bind("[data-syx]", "onclick", e => save1(() => { so.soon.splice(+e.dataset.syx, 1); }));
  bind("[data-syp]", "onclick", e => { const x = so.soon[+e.dataset.syp]; if (x && x.name) eChoose(fkey(x.name), "poster"); });
  if ($("#ek_sya")) $("#ek_sya").onclick = () => save1(() => { so.soon.push({ name: "", date: "" }); });
  // etkinlik
  const ev = so.ev; on("#ek_evk", "onchange", t => { ev.kind = t.value; }); on("#ek_evt", "onchange", t => { ev.title = t.value.trim(); }); on("#ek_evs", "onchange", t => { ev.sub = t.value.trim(); });
  on("#ek_evp", "onchange", t => { ev.place = t.value.trim(); }); on("#ek_evn", "onchange", t => { ev.note = t.value.trim(); });
  bind("[data-evd]", "onchange", e => save1(() => { ev.dates[+e.dataset.evd].d = e.value; }));
  bind("[data-evh]", "onchange", e => save1(() => { const ts = String(e.value).split(/[\s,;/]+/).filter(Boolean), ok = ts.map(normT).filter(Boolean); if (ts.length > ok.length) toast("Saat biçimi: 15:00"); ev.dates[+e.dataset.evh].t = eSortT(ok).join(" "); }));
  bind("[data-evx]", "onclick", e => save1(() => { ev.dates.splice(+e.dataset.evx, 1); }));
  if ($("#ek_eva")) $("#ek_eva").onclick = () => save1(() => { const L = ev.dates[ev.dates.length - 1]; ev.dates.push({ d: L && L.d ? addDays(L.d, 1) : today(), t: L ? L.t : "" }); });
  if ($("#ek_evi")) $("#ek_evi").onclick = async () => { const r = await window.db.mediaChoose("poster", "etkinlik"); if (!r) return; if (!r.ok) return toast("Görsel alınamadı: " + errText(r.err, "disa"), 6000); save1(() => { ev.img = { name: r.name, size: r.size, orig: r.orig }; }); };
  if ($("#ek_evr")) $("#ek_evr").onclick = async () => { if (ev.img) await window.db.mediaRemove(ev.img.name); save1(() => { ev.img = null; }); };
  // v5.6: etkinlik arşivi, Yakında önerisi
  on("#ek_evl", "onchange", t => { const x = (so.evs || []).find(y => y.id === t.value); if (x) so.ev = clone(x); });
  if ($("#ek_evsv")) $("#ek_evsv").onclick = () => save1(() => { if (!so.ev.id) so.ev.id = uid("ev"); const c = clone(so.ev); so.evs = [...(so.evs || []).filter(x => x.id !== c.id), c].slice(-40); logAct("ekran", "Etkinlik arşive kaydedildi: " + c.title); toast("Etkinlik arşive kaydedildi"); });
  if ($("#ek_evnw")) $("#ek_evnw").onclick = () => save1(() => { so.ev = { ...MANTIK.sosyal.SOC_DEF().ev }; });
  if ($("#ek_evdl")) $("#ek_evdl").onclick = () => confirmBox(`"${so.ev.title}" arşivden silinsin mi?`, () => save1(() => { so.evs = (so.evs || []).filter(x => x.id !== so.ev.id); so.ev = { ...MANTIK.sosyal.SOC_DEF().ev }; }), { yes: "Sil" });
  if ($("#ek_syv")) $("#ek_syv").onclick = () => { const L = typeof pySoon === "function" ? pySoon() : []; if (!L.length) return toast("Vizyonda gelecek haftalara girilmiş yeni film yok", 4000);
    save1(() => { const have = new Set(so.soon.map(x => fkey(x.name))); so.soon = [...so.soon.filter(x => x.name), ...L.filter(x => !have.has(fkey(x.name)))].slice(0, 6); }); };
  // bayram, hatırlatma
  on("#ek_bp", "onchange", t => { so.bay.preset = t.value; so.bay.msg = ""; }); on("#ek_bm", "onchange", t => { so.bay.msg = t.value.trim(); }); on("#ek_bs", "onchange", t => { so.bay.sub = t.value.trim(); });
  on("#ek_rt", "onchange", t => { so.rem.title = t.value.trim(); }); on("#ek_rx", "onchange", t => { so.rem.text = t.value.trim(); }); on("#ek_rf", "onchange", t => { so.rem.film = t.value; });
}
