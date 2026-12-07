/* ===== v5.3: VİZYON — haftalık (Cuma–Perşembe) ya da tek günlük program, satışa aktarma, A4 yatay çıktı, ekran afişi =====
   Veri: Data\vizyon.json → { progs: [prog] } (biçim: src/mantik/vizyon.js). Film bilgileri (format, süre, dil, yaş, şirket, mola, jenerik) film kataloğunda (ST().films);
   hafta numarası ve dosya işaretleri programa özeldir. */
let VZP = null, VZT = "program";
const VZ_FMT = ["2D", "3D", "IMAX", "4DX"], VZ_LANG = ["TÜRKÇE", "TÜRKÇE DUBLAJ", "ALTYAZILI", "ORİJİNAL"];
const vzProgs = () => [...VZD().progs].sort((a, b) => b.a.localeCompare(a.a) || String(b.at || "").localeCompare(String(a.at || "")));
const vzBH = () => ST().businessDayHour ?? 4;
const vzMon = d => new Date(d + "T12:00").toLocaleDateString("tr-TR", { month: "long" });
/** "4 – 10 Aralık 2026" · "4 Aralık – 2 Ocak 2027" · tek gün: "10 Aralık 2026 Perşembe" */
function vzRangeText(p) {
  const A = new Date(p.a + "T12:00"), B = new Date(p.b + "T12:00");
  if (p.a === p.b) return A.toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
  return A.getMonth() === B.getMonth() && A.getFullYear() === B.getFullYear() ? `${A.getDate()} – ${B.getDate()} ${vzMon(p.b)} ${B.getFullYear()}` : `${A.getDate()} ${vzMon(p.a)}${A.getFullYear() !== B.getFullYear() ? " " + A.getFullYear() : ""} – ${B.getDate()} ${vzMon(p.b)} ${B.getFullYear()}`;
}
/** kısa: "4–10 Ara" · "10 Ara Per" */
function vzShort(p) {
  const m = d => new Date(d + "T12:00").toLocaleDateString("tr-TR", { month: "short" });
  return p.a === p.b ? `${+p.a.slice(8)} ${m(p.a)} ${DSH[dow(p.a)]}` : p.a.slice(5, 7) === p.b.slice(5, 7) ? `${+p.a.slice(8)}–${+p.b.slice(8)} ${m(p.b)}` : `${+p.a.slice(8)} ${m(p.a)} – ${+p.b.slice(8)} ${m(p.b)}`;
}
function vzCur() {
  const L = VZD().progs; let p = L.find(x => x.id === VZP);
  if (!p) { const t = today(); p = vizActive(t) || L.find(x => MV.covers(x, t)) || [...L].filter(x => x.a > t).sort((a, b) => a.a.localeCompare(b.a))[0] || vzProgs()[0] || null; }
  VZP = p ? p.id : null; return p;
}
function vzSave(p, log, x) { if (p) p.upd = new Date().toISOString(); vizChanged(); save("vizyon"); if (log) logAct("vizyon", log, x); vzFixSel(); }
/** satış ekranında seçili saat değişen programda artık yoksa sıradaki seansa geç */
function vzFixSel() {
  if (typeof S === "undefined" || !S.hall || S.exch || !S.time) return;
  if (seansOf(S.hall, S.time) || (S.extraTimes[S.hall] || []).includes(S.time)) return;
  S.sel.clear(); S.time = nextTime(); if (typeof resetCounts === "function") resetCounts(true);
}
const vzFilmSave = () => { saveST(); vizChanged(); };
/** çakışma kontrolü için seans bilgisi: reklam + film + mola + temizlik */
const vzInfo = (fid, t) => timingOf(fid, t);
const vzHallIdx = id => { const i = ST().halls.findIndex(h => h.id === id); return i < 0 ? 999 : i; };
/** satırlar: salon sırası, sonra ilk seans */
const vzRows = p => [...(p.rows || [])].sort((a, b) => vzHallIdx(a.hall) - vzHallIdx(b.hall) || (seansOrder((a.times || [])[0] || "23:59") - seansOrder((b.times || [])[0] || "23:59")));
const vzLateDays = p => p.lateDays || MV.LATE_DEF;
const vzLateName = p => { const L = vzLateDays(p); return L.length ? [1, 2, 3, 4, 5, 6, 0].filter(d => L.includes(d)).map(d => DSH[d]).join("/") : "—"; };
/** filmi katalogda bul ya da ekle */
function vzCatalog(name, dur) {
  const n = String(name || "").trim(); if (!n) return null;
  let f = ST().films.find(x => trLow(x.name) === trLow(n));
  if (!f) { f = { id: uid("f"), name: n, dur: Math.max(0, +dur || 0), age: "", format: "2D", lang: "TÜRKÇE", company: "" }; ST().films.push(f); }
  else if (dur && !f.dur) f.dur = +dur;
  return f;
}
/** önceki programdaki haftası (yeni eklenen film için +1) */
function vzPrevWeek(p, fid) { const prev = vzProgs().find(x => x.id !== p.id && x.a < p.a && (x.films || []).some(y => y.f === fid)); const y = prev && prev.films.find(z => z.f === fid); return y ? (+y.week || 0) + 1 : 1; }

/* ---------- çizim ---------- */
function drawVz() {
  $$("#vnav button").forEach(b => b.classList.toggle("on", b.dataset.v === VZT));
  if (VZT === "sabit") { $("#abody").innerHTML = ""; ABODY = "#vbody"; AT.film(); return; }
  if (VZT === "paylasim") return drawShare();
  const p = vzCur(), body = $("#vbody"), L = vzProgs(), t = today();
  const chips = L.slice(0, 10).map(x => `<button data-vzp="${x.id}" class="${p && x.id === p.id ? "on" : ""}">${esc(vzShort(x))}<small>${x.active ? "satışta" : "taslak"}${MV.covers(x, t) ? " · bugün" : ""}</small></button>`).join("");
  const older = L.slice(10);
  const top = `<div class="vzbar">${L.length ? `<div class="seg vzps">${chips}</div>` : ""}${older.length ? `<select id="vz_old" aria-label="Eski programlar"><option value="">Eski programlar (${older.length})…</option>${older.map(x => `<option value="${x.id}">${esc(vzShort(x))} ${x.a.slice(0, 4)}</option>`).join("")}</select>` : ""}<button class="btn dark" id="vz_new">${ic("plus")}Yeni program</button></div>`;
  if (!p) {
    body.innerHTML = top + box("Vizyon programı", `<p>Henüz program yok. Cuma–Perşembe haftalık programı ya da tek günlük özel programı buradan hazırlayın: filmler (format, süre, hafta, dil, şirket, mola, jenerik), hangi salonda dosyası olduğu, salonlar ve seans saatleri, vardiya notları.</p>
      <p class="small">Program <b>satışa aktarılınca</b> o tarihlerde satış ekranının salon, saat ve filmleri buradan gelir. Program kapsamayan günlerde "Filmler ve sabit program" sekmesindeki eski program kullanılır.</p>
      <div class="row2" style="max-width:420px"><button class="btn dark" id="vz_new2">${ic("plus")}İlk programı oluştur</button></div>`);
    $("#vz_new").onclick = $("#vz_new2").onclick = vzNewDlg; return;
  }
  const H = ST().halls, iss = MV.checks(p, vzInfo, vzBH()), byRow = {}; for (const x of iss) (byRow[x.row] = byRow[x.row] || []).push(x);
  const FS = p.films || [], days = Math.round((new Date(p.b + "T12:00") - new Date(p.a + "T12:00")) / 864e5) + 1, cov = MV.covers(p, t), act = vizActive(t);
  const overlap = p.active ? VZD().progs.filter(x => x !== p && x.active && x.a <= p.b && p.a <= x.b) : [];
  const cos = [...new Set(ST().films.map(f => f.company).filter(Boolean))], T = timing();
  const lateTxt = [1, 2, 3, 4, 5, 6, 0].filter(d => vzLateDays(p).includes(d)).map(d => DAYS[d]).join(", ");
  const status = p.active ? (cov ? `<span class="pill ok">SATIŞTA · bugün bu program</span>` : p.b < t ? `<span class="pill">SATIŞTA · süresi geçti</span>` : `<span class="pill ok">SATIŞTA · ${dd(p.a)}'den itibaren</span>`) : `<span class="pill warn">TASLAK · satışı etkilemez</span>`;
  const known = new Set(H.map(h => h.id)), orphan = vzRows(p).filter(r => !known.has(r.hall));
  const issLi = x => { const h = hallById(x.hall || ((p.rows || []).find(r => r.id === x.row) || {}).hall), r = (p.rows || []).find(y => y.id === x.row), f = r && filmById(r.f);
    return `<li class="${x.k === "cakisma" ? "warn" : x.k === "temizlik" ? "short" : "info"}">${ic(x.k === "cakisma" ? "warn" : "info")}<span><b>${esc(h ? h.name : "Salon ?")}${f ? " · " + esc(f.name) : ""}</b>: ${esc(x.msg)}</span></li>`; };
  body.innerHTML = top
  + `<datalist id="vz_fmts">${VZ_FMT.map(x => `<option value="${x}">`).join("")}</datalist><datalist id="vz_langs">${VZ_LANG.map(x => `<option value="${x}">`).join("")}</datalist><datalist id="vz_cos">${cos.map(x => `<option value="${esc(x)}">`).join("")}</datalist>
     <datalist id="vz_cat">${ST().films.filter(f => !FS.some(x => x.f === f.id)).map(f => `<option value="${esc(f.name)}">`).join("")}</datalist>`
  + box(`Vizyon programı · ${esc(vzRangeText(p))}`, `<div class="inl wrap" style="gap:10px">${status}
       <span>Başlangıç</span><input type="date" id="vz_a" value="${p.a}" style="max-width:170px;flex:none" aria-label="Başlangıç">
       <span>Bitiş</span><input type="date" id="vz_b" value="${p.b}" style="max-width:170px;flex:none" aria-label="Bitiş"><span class="small">${days} gün${days === 7 && dow(p.a) === 5 ? " (Cuma–Perşembe)" : ""}</span></div>
     <div class="vzlate"><b>Gece seansı günleri</b><div class="seg mini" id="vz_ld">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button data-v="${d}" class="${vzLateDays(p).includes(d) ? "on" : ""}" aria-pressed="${vzLateDays(p).includes(d)}">${DSH[d]}</button>`).join("")}</div>
       <span class="small">${lateTxt ? `Salon kartlarındaki <b>Gece</b> saatleri yalnızca <b>${esc(lateTxt)}</b> günleri satılır. Diğer günlerde yalnızca <b>Her gün</b> saatleri oynar.` : "Hiç gün seçilmedi: Gece saatleri hiçbir gün satılmaz."}</span></div>
     ${overlap.length ? alertBox("warn", `Bu tarihlerde satışta başka program da var (${overlap.map(x => esc(vzShort(x))).join(", ")}). Aynı günde kısa süreli program önce gelir; eşitse son kaydedilen.`) : ""}
     ${!p.active && cov && !act ? alertBox("info", "Bugün satışta vizyon programı yok; satış sabit programdan yapılıyor. Bu programı satışa aktarırsanız bugünden itibaren geçerli olur.") : ""}
     <div class="row2 wrap vzbtns" style="margin-top:10px"><button class="btn ${p.active ? "" : "green"}" id="vz_act">${p.active ? "Satıştan çıkar" : `${ic("check")}Satışa aktar`}</button>
       <button class="btn" id="vz_cp">Önceki programdan al…</button><button class="btn" id="vz_txt">Metinden doldur…</button>
       <button class="btn" id="vz_pdf">${ic("download")}A4 PDF</button><button class="btn" id="vz_png">${ic("image")}A4 görsel</button><button class="btn" id="vz_prn">${ic("printer")}Yazdır</button>
       <button class="btn" id="vz_afis">${ic("monitor")}Afiş / video…</button><button class="btn danger" id="vz_del">${ic("trash")}Sil</button></div>
     <div class="hint">Satışa aktarılan program, tarih aralığındaki her gün satış ekranının salon, saat ve filmlerini belirler. Tek günlük program o günün haftalık programının yerine geçer. Program kapsamayan günlerde sabit program kullanılır.</div>`)
  + box(`Filmler <span class="small">(${FS.length})</span>`, `<div class="vzfs">${FS.map(x => { const f = filmById(x.f) || { name: "(silinmiş film)" }, fl = x.files || [], miss = [...new Set((p.rows || []).filter(r => r.f === x.f && r.hall && !fl.includes(r.hall)).map(r => r.hall))];
       const meta = [f.format, f.dur ? f.dur + " dk" : "süre yok", +x.week ? x.week + ". hafta" : "", f.lang, f.company].filter(Boolean);
       return `<div class="vzfc ${miss.length ? "miss" : ""}"><div class="vzfc-h"><b>${esc(f.name)}</b>${f.age ? `<span class="agebd">${esc(ageInfo(f.age).txt)}</span>` : ""}</div>
         <div class="small">${esc(meta.join(" · "))}</div>
         <div class="small">Dosya: ${fl.length ? fl.map(h => esc(hallShort((hallById(h) || {}).name || "?"))).join(" ") : "işaretli değil"}${miss.length ? ` · <b class="red">eksik: ${miss.map(h => esc(hallShort((hallById(h) || {}).name || "?"))).join(" ")}</b>` : ""}</div>
         <div class="inl"><button class="btn sm" data-vfe="${x.f}">Ayrıntılar…</button><button class="btn sm danger" data-vfx="${x.f}" aria-label="${esc(f.name)} programdan çıkar" title="Programdan çıkar">×</button></div></div>`; }).join("") || `<div class="small">Programda film yok. Aşağıdan ekleyin ya da "Önceki programdan al".</div>`}</div>
     <div class="inl" style="margin-top:8px"><input id="vf_new" list="vz_cat" placeholder="Film adı: katalogdan seçin ya da yeni yazın" aria-label="Eklenecek film"><input id="vf_newd" type="number" min="0" placeholder="Süre dk" style="max-width:110px;flex:none" aria-label="Süre"><button class="btn" id="vf_add">${ic("plus")}Film ekle</button></div>
     <div class="hint">Format, süre, dil, yaş, şirket, mola ve jenerik filmin kendisine yazılır (bütün programlarda ve satışta aynı); hafta ve dosya işaretleri bu programa özeldir. "Ayrıntılar"dan değiştirin.</div>`)
  + box(`Salonlar ve seanslar`, `<div class="inl wrap vztop"><div class="seg mini" id="vz_gm"><button data-v="0" class="${VZG ? "" : "on"}">Normal gün</button><button data-v="1" class="${VZG ? "on" : ""}">Gece seanslı gün${lateTxt ? ` (${esc(vzLateName(p))})` : ""}</button></div>
       <span class="small">Reklam ${T.pre} dk · mola ${ST().mola.on ? T.mola + " dk" : "yok"} · ortalama jenerik ${T.credits} dk · temizlik en az ${T.clean} dk</span>
       <details class="vztm" ${VZTM ? "open" : ""}><summary>Süreleri değiştir</summary>${timingBox()}</details></div>
     ${iss.length ? `<ul class="ekw vziss">${iss.slice(0, 10).map(issLi).join("")}${iss.length > 10 ? `<li class="info"><span>… ${iss.length - 10} uyarı daha</span></li>` : ""}</ul>` : (p.rows || []).length ? alertBox("ok", "Çakışma yok; seans araları temizliğe yetiyor, oynayan filmlerin dosyaları işaretli.") : ""}
     <div class="vzcs">${H.map(h => vzCard(p, h, vzRows(p).filter(r => r.hall === h.id), byRow)).join("")}${orphan.length ? vzCard(p, null, orphan, byRow) : ""}</div>
     <div class="hint">Zaman çizelgesi 15 dakikalık karelerden oluşur. Boş bir kareye tıklayın: o saat, kartta seçili (●) filme eklenir${VZG ? " (gece saati olarak)" : ""}. Koyu gri: salon dolu (reklam + film + mola − jenerik), açık gri: temizlik. Saatleri kutuya boşlukla birden de yazabilirsiniz: 11:00 13:45 16:30.</div>`)
  + box("Notlar <span class=\"small\">(sonraki vardiya için)</span>", `<textarea id="vz_note" style="min-height:110px" placeholder="Müşteri ya da teknik notlar (ör. 5 Aralık S1 19:15 H13-14-15 koltuklar 4 Aralık'tan 3 bilet değişimi için kapandı)">${esc(p.notes || "")}</textarea>
     <div class="hint">Notlar A4 çıktının sağ altına basılır; boşsa elle yazmak için çizgili alan basılır.</div>`);
  vzBind(p);
}
/* ---------- salon kartı: filmler, saatler, sıradaki seansa kalan süre ve 15 dakikalık zaman çizelgesi ---------- */
let VZG = false, VZTM = false; const VZSEL = {};
const vzSegs = S => S.map(s => { const st = seansOrder(s.t), x = timingOf(s.f, s.t), free = x ? st + x.pre + x.dur + x.mola - (+x.credits || 0) : st + 15;
  return { ...s, st, x, free, ready: free + (x ? +x.clean || 0 : 0) }; });
function vzCard(p, h, rows, byRow) {
  const hid = h ? h.id : "", sel = rows.find(r => r.id === VZSEL[hid]) || rows[0];
  const fopt = cur => `<option value="">— film</option>` + (p.films || []).map(x => { const f = filmById(x.f); return `<option value="${x.f}" ${x.f === cur ? "selected" : ""}>${esc(f ? f.name : "(silinmiş film)")}</option>`; }).join("");
  const hopt = cur => `<option value="">— salon</option>` + ST().halls.map(y => `<option value="${y.id}" ${y.id === cur ? "selected" : ""}>${esc(y.name)}</option>`).join("");
  const chipsOf = (r, k) => `<div class="ekts">${(r[k] || []).map((tt, j) => `<span class="ektc"><input data-vrt="${r.id}.${k}.${j}" value="${tt}" maxlength="5" aria-label="Saat"><button data-vrd="${r.id}.${k}.${j}" aria-label="${tt} saatini sil" title="Saati sil">×</button></span>`).join("")}<input class="ektn" data-vra="${r.id}.${k}" placeholder="+ saat" maxlength="60" aria-label="${k === "late" ? "Gece seansı ekle" : "Seans saati ekle"} (11:00 14:30 gibi)"></div>`;
  const S = []; for (const r of rows) for (const t of [...(r.times || []), ...(VZG ? r.late || [] : [])]) if (!S.some(s => s.t === t)) S.push({ t, f: r.f, row: r.id });
  const G = vzSegs(S.sort((a, b) => seansOrder(a.t) - seansOrder(b.t)));
  const gaps = G.slice(1).map((nx, i) => { const s = G[i]; if (!s.x) return `<span class="gp">${nx.t} · önceki filmin süresi yok</span>`; const gap = nx.st - s.free;
    return `<span class="gp ${gap < 0 ? "clash" : s.x.warn && gap < (+s.x.clean || 0) ? "short" : "ok"}" title="${s.t} seansı ${fromMin(s.free)}'de boşalıyor">${gap < 0 ? `${nx.t} · ÇAKIŞMA (${-gap} dk)` : `${nx.t} · ${gap} dk`}</span>`; }).join("");
  const bad = rows.some(r => (byRow[r.id] || []).some(x => x.k === "cakisma"));
  return `<div class="vzc ${bad ? "bad" : ""}"><div class="vzc-h"><b>${h ? esc(h.name) : "Salonu seçilmemiş satırlar"}</b>${h ? `<span class="small">${hallSeatCount(h)} koltuk · ${rows.length} film · ${G.length} seans${VZG ? " (gece seanslı gün)" : ""}</span>` : ""}<span style="flex:1"></span>${h ? `<button class="btn sm" data-vca="${hid}">${ic("plus")}Film</button>` : ""}</div>
    ${rows.map(r => `<div class="vzc-r ${sel === r ? "on" : ""}"><div class="inl"><input type="radio" name="vzs_${hid || "x"}" data-vrs="${hid}|${r.id}" ${sel === r ? "checked" : ""} aria-label="Zaman çizelgesinden seçilen saat bu filme eklensin" title="Zaman çizelgesinden seçilen saat bu filme eklenir">
        <select data-vrf="${r.id}" aria-label="Film" style="flex:1;min-width:150px">${fopt(r.f)}</select><input list="vz_langs" data-vrl="${r.id}" value="${esc(r.lang || "")}" placeholder="${esc((filmById(r.f) || {}).lang || "Dil")}" style="width:120px;flex:none" aria-label="Dil">
        <select data-vrh="${r.id}" aria-label="Salon" style="width:120px;flex:none">${hopt(r.hall)}</select><button class="btn sm" data-vrc="${r.id}" title="Satırı başka salona çoğalt" aria-label="Satırı çoğalt">⧉</button><button class="btn sm danger" data-vrx="${r.id}" title="Satırı sil" aria-label="Satırı sil">×</button></div>
      <div class="vzc-t"><span>Her gün</span>${chipsOf(r, "times")}</div><div class="vzc-t late"><span>Gece</span>${chipsOf(r, "late")}</div></div>`).join("") || `<div class="small" style="padding:4px 0">Bu programda seans yok. "+ Film" ile film ekleyip zaman çizelgesinden saat seçin.</div>`}
    ${gaps ? `<div class="vzgaps"><span class="small">Sıradaki seansa kalan süre:</span>${gaps}</div>` : ""}
    ${h ? vzTimeline(hid, G) : ""}</div>`;
}
function vzTimeline(hid, G) {
  let lo = G.length ? Math.min(...G.map(g => g.st)) : 10 * 60, hi = G.length ? Math.max(...G.map(g => g.ready)) : 23 * 60;
  lo = Math.floor(Math.min(lo, 10 * 60) / 60) * 60; hi = Math.ceil(Math.max(hi + 30, VZG ? 26 * 60 : 24 * 60) / 60) * 60;   // ilk seanstan (en geç 10:00) gece yarısına (gece modunda 02:00) kadar
  const n = (hi - lo) / 15, cells = [], heads = [];
  for (let i = 0; i < n; i++) { const o = lo + i * 15, busy = G.find(g => o < g.free && o + 15 > g.st), cl = !busy && G.find(g => o < g.ready && o + 15 > g.free), st = G.find(g => g.st >= o && g.st < o + 15), f = busy && filmById(busy.f);
    const tl = `${fromMin(o)} · ${busy ? `dolu: ${f ? f.name : "film"} (${busy.t} seansı)` : cl ? "temizlik süresi" : "boş — tıklayınca seçili filme eklenir"}`;
    cells.push(`<button data-vtl="${hid}|${o}" class="${busy ? "b" : cl ? "c" : ""}${st ? " st" : ""}${o % 60 === 0 ? " hr" : ""}" title="${esc(tl)}" aria-label="${esc(tl)}"></button>`);
    if (o % 60 === 0) heads.push(`<span style="grid-column:${i + 1}/span 4">${fromMin(o).slice(0, 2)}</span>`); }
  return `<div class="vtl" style="--n:${n}"><div class="vtl-h">${heads.join("")}</div><div class="vtl-g">${cells.join("")}</div></div>`;
}
/** film ayrıntıları: katalog alanları + bu programa özel hafta ve dosya işaretleri */
function vzFilmDlg(p, fid) {
  const f = filmById(fid), x = (p.films || []).find(y => y.f === fid); if (!f || !x) return;
  const credSet = f.credits !== undefined && f.credits !== "" && f.credits !== null;
  modal(`<div class="mh"><b>Film ayrıntıları</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <div class="sgrid fl" style="grid-template-columns:2fr 1fr 1fr">
      <div><label>Film adı</label><input id="vd_n" value="${esc(f.name)}"></div><div><label>Format</label><input id="vd_fo" list="vz_fmts" value="${esc(f.format || "")}"></div><div><label>Süre (dk)</label><input id="vd_d" type="number" min="0" max="400" value="${f.dur || ""}"></div>
      <div><label>Dil</label><input id="vd_l" list="vz_langs" value="${esc(f.lang || "")}"></div><div><label>Yaş sınıfı</label><select id="vd_a">${AGES.map(a => `<option value="${a}" ${a === (f.age || "") ? "selected" : ""}>${a || "—"}</option>`).join("")}</select></div><div><label>Kaçıncı hafta (bu programda)</label><input id="vd_w" type="number" min="0" max="99" value="${+x.week || ""}"></div>
      <div><label>Film şirketi</label><input id="vd_c" list="vz_cos" value="${esc(f.company || "")}"></div><div><label>Mola (filmin kaçıncı dakikası)</label><input id="vd_m" type="number" min="0" max="300" value="${f.molaAt || ""}"></div><div><label>Jenerik (sondan dk)</label><input id="vd_j" type="number" min="0" max="60" value="${credSet ? +f.credits : ""}" placeholder="ortalama: ${timing().credits}"></div></div>
    <label style="display:block;margin-top:10px;font-weight:700">İçerik simgeleri <span class="small" style="font-weight:400">(afişte yaş rozetinin yanında)</span></label>
    <div style="margin-top:6px">${cwChecks(f, "vdcw", true)}</div>
    <label style="display:block;margin-top:10px;font-weight:700">Filmin dosyası (DCP) olan salonlar</label>
    <div class="vzfiles" style="margin-top:6px">${ST().halls.map(h => `<label><input type="checkbox" data-vdh="${h.id}" ${(x.files || []).includes(h.id) ? "checked" : ""}><span>${esc(h.name)}</span></label>`).join("")}</div>
    <div class="hint">Süre, dil, yaş, şirket, mola ve jenerik filmin kendisine yazılır (bütün programlarda ve satışta aynı). Hafta ve dosya işaretleri yalnızca bu programa özeldir. Jenerik boş bırakılırsa ortalama jenerik süresi kullanılır.</div>
    <div class="row2" style="margin-top:12px;max-width:360px"><button class="btn dark" id="vd_ok">Kaydet</button></div>`, 760);
  $("#vd_ok").onclick = () => {
    const n = $("#vd_n").value.trim(); if (!n) return toast("Film adı boş olamaz"); if (ST().films.some(y => y !== f && trLow(y.name) === trLow(n))) return toast("Bu adla başka film var");
    const up = s => s.trim().toLocaleUpperCase("tr-TR"); if (n !== f.name) logAct("vizyon", `Film adı: ${f.name} → ${n}`);
    Object.assign(f, { name: n, format: up($("#vd_fo").value), dur: Math.max(0, Math.min(400, +$("#vd_d").value || 0)), lang: up($("#vd_l").value), age: $("#vd_a").value, company: up($("#vd_c").value), molaAt: Math.max(0, +$("#vd_m").value || 0) });
    document.querySelectorAll("[data-vdcw]").forEach(c => cwToggle(f, c.dataset.vdcw.split("|")[1], c.checked));
    const j = $("#vd_j").value.trim(); if (j === "") delete f.credits; else f.credits = Math.max(0, Math.min(60, +j || 0));
    x.week = Math.max(0, Math.round(+$("#vd_w").value) || 0); x.files = [...document.querySelectorAll("[data-vdh]")].filter(c => c.checked).map(c => c.dataset.vdh);
    vzFilmSave(); vzSave(p, `Film bilgisi güncellendi: ${f.name}`); closeModal(); drawVz();
  };
}

/* ---------- olaylar ---------- */
function vzBind(p) {
  const re = () => drawVz(), sv = (log, x) => { vzSave(p, log, x); re(); };
  $("#vz_new").onclick = vzNewDlg;
  bind("[data-vzp]", "onclick", e => { VZP = e.dataset.vzp; re(); });
  if ($("#vz_old")) $("#vz_old").onchange = e => { if (e.target.value) { VZP = e.target.value; re(); } };
  $("#vz_a").onchange = e => { const v = e.target.value; if (!v) return re(); const n = Math.round((new Date(p.b + "T12:00") - new Date(p.a + "T12:00")) / 864e5); p.a = v; p.b = addDays(p.a, Math.max(0, n)); sv(`Vizyon tarihleri: ${dd(p.a)} – ${dd(p.b)}`); };
  $("#vz_b").onchange = e => { const v = e.target.value; if (!v) return re(); if (v < p.a) { toast("Bitiş başlangıçtan önce olamaz"); return re(); } p.b = v; sv(`Vizyon tarihleri: ${dd(p.a)} – ${dd(p.b)}`); };
  document.querySelectorAll("#vz_ld button").forEach(b => b.onclick = () => { const d = +b.dataset.v, L = [...vzLateDays(p)]; p.lateDays = L.includes(d) ? L.filter(x => x !== d) : [...L, d]; sv(`Gece seansı günleri: ${vzLateName(p)}`); });
  document.querySelectorAll("#vz_gm button").forEach(b => b.onclick = () => { VZG = b.dataset.v === "1"; re(); });
  const tm = $(".vztm"); if (tm) tm.ontoggle = () => { VZTM = tm.open; };
  bindTiming(re);
  $("#vz_act").onclick = () => vzActivate(p);
  $("#vz_cp").onclick = () => vzCopyDlg(p);
  $("#vz_txt").onclick = () => vzTextDlg(p);
  $("#vz_pdf").onclick = async () => { const r = await window.db.signPdf(vzA4(p), vzLabel(p)); toast(r.ok ? "PDF masaüstüne kaydedildi" : "PDF oluşturulamadı: " + errText(r.err || "", "disa"), 4500); if (r.ok) logAct("vizyon", `A4 PDF: ${vzShort(p)}`); };
  $("#vz_png").onclick = async () => { toast("Görsel hazırlanıyor…"); const r = await window.db.signImage(vzA4(p, true), 1754, 1240, "png", vzLabel(p)); toast(r.ok ? "PNG masaüstüne kaydedildi (A4 yatay, 1754 × 1240)" : "Görsel oluşturulamadı: " + errText(r.err || "", "disa"), 4500); if (r.ok) logAct("vizyon", `A4 görsel: ${vzShort(p)}`); };
  $("#vz_prn").onclick = async () => { const r = await window.db.printHtml(vzA4(p), { a4: true, landscape: true, silent: false }); if (r && !r.ok && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + errText(r.err, "yazdir"), 5000); };
  $("#vz_afis").onclick = () => { if (!mod("ekran")) return toast("Ekran içerikleri modülü kapalı (Ayarlar → Genel → Modüller)", 5000); const E = EST(); E.tpl = "program"; E.vzProg = p.id; if (E.src === "ext" && !(E.ext && E.ext.vizyon)) E.src = "local"; saveST(); go("ekran"); };
  $("#vz_del").onclick = () => confirmBox(`${vzRangeText(p)} programı silinsin mi?${p.active && MV.covers(p, today()) ? " Program şu an satışta: silinince satış sabit programa döner." : ""} Satış kayıtları etkilenmez.`, () => {
    VZD().progs = VZD().progs.filter(x => x !== p); VZP = null; vzSave(null, `Vizyon programı silindi: ${vzRangeText(p)}`); re(); }, { yes: "Sil" });
  // filmler
  bind("[data-vfe]", "onclick", e => vzFilmDlg(p, e.dataset.vfe));
  bind("[data-vfx]", "onclick", e => { const fid = e.dataset.vfx, f = filmById(fid), n = (p.rows || []).filter(r => r.f === fid).length;
    confirmBox(`"${f ? f.name : "Film"}" bu programdan çıkarılsın mı?${n ? ` Bu filmin ${n} seans satırı da silinir.` : ""} Film kataloğunda kalır.`, () => { p.films = p.films.filter(x => x.f !== fid); p.rows = (p.rows || []).filter(r => r.f !== fid); sv(`Vizyondan çıkarıldı: ${f ? f.name : fid}`); }, { yes: "Çıkar" }); });
  const addF = () => { const n = $("#vf_new").value.trim(); if (!n) return toast("Film adı yazın"); const f = vzCatalog(n, $("#vf_newd").value); if ((p.films || []).some(x => x.f === f.id)) return toast("Bu film programda zaten var");
    (p.films = p.films || []).push({ f: f.id, week: vzPrevWeek(p, f.id), files: [] }); saveST(); sv(`Vizyona eklendi: ${f.name}`); setTimeout(() => $("#vf_new") && $("#vf_new").focus(), 30); };
  $("#vf_add").onclick = addF; $("#vf_new").onkeydown = e => { if (e.key === "Enter") addF(); };
  // salon kartları
  const R = id => (p.rows || []).find(r => r.id === id);
  bind("[data-vrh]", "onchange", e => { const r = R(e.dataset.vrh); if (r) { r.hall = e.value; sv(); } });
  bind("[data-vrf]", "onchange", e => { const r = R(e.dataset.vrf); if (r) { r.f = e.value; sv(); } });
  bind("[data-vrl]", "onchange", e => { const r = R(e.dataset.vrl); if (r) { r.lang = e.value.trim().toLocaleUpperCase("tr-TR"); sv(); } });
  bind("[data-vrs]", "onchange", e => { const [hid, rid] = e.dataset.vrs.split("|"); VZSEL[hid] = rid; const c = e.closest(".vzc"); c.querySelectorAll(".vzc-r").forEach(x => x.classList.toggle("on", x.contains(e))); });
  const sortT = L => [...new Set(L)].sort((a, b) => seansOrder(a) - seansOrder(b));
  bind("[data-vra]", "onchange", e => { const [id, k] = e.dataset.vra.split("."), r = R(id); if (!r) return; const ts = String(e.value).split(/[\s,;/]+/).map(normT).filter(Boolean);
    if (!ts.length) { if (e.value.trim()) toast("Saat biçimi: 14:30"); return; } r[k] = sortT([...(r[k] || []), ...ts]); sv();
    setTimeout(() => { const n = $(`[data-vra="${id}.${k}"]`); if (n) n.focus(); }, 30); });
  bind("[data-vrt]", "onchange", e => { const [id, k, j] = e.dataset.vrt.split("."), r = R(id), t = normT(e.value); if (!r) return; if (!t) { toast("Saat biçimi: 14:30"); return re(); } r[k][+j] = t; r[k] = sortT(r[k]); sv(); });
  bind("[data-vrd]", "onclick", e => { const [id, k, j] = e.dataset.vrd.split("."), r = R(id); if (!r) return; r[k].splice(+j, 1); sv(); });
  bind("[data-vrc]", "onclick", e => { const r = R(e.dataset.vrc); if (!r) return; p.rows.push({ ...clone(r), id: uid("r"), hall: "" }); sv(); toast("Satır çoğaltıldı: aşağıdaki kartta salonunu seçin", 4000); });
  bind("[data-vrx]", "onclick", e => { const r = R(e.dataset.vrx); if (!r) return; const go1 = () => { p.rows = p.rows.filter(x => x !== r); sv(); };
    if ((r.times || []).length + (r.late || []).length > 1) confirmBox("Bu seans satırı silinsin mi?", go1, { yes: "Sil" }); else go1(); });
  bind("[data-vca]", "onclick", e => { const hid = e.dataset.vca, used = new Set((p.rows || []).filter(r => r.hall === hid).map(r => r.f)), f = (p.films || []).find(x => !used.has(x.f)) || (p.films || [])[0];
    if (!f) return toast("Önce programa film ekleyin (Filmler bölümü)", 4000);
    const r = { id: uid("r"), hall: hid, f: f.f, lang: "", times: [], late: [] }; (p.rows = p.rows || []).push(r); VZSEL[hid] = r.id; sv(); });
  // zaman çizelgesi: boş kareye tıklayınca seçili filme saat eklenir
  bind("[data-vtl]", "onclick", e => { const [hid, o] = e.dataset.vtl.split("|"), rows = (p.rows || []).filter(r => r.hall === hid), r = rows.find(x => x.id === VZSEL[hid]) || rows[0];
    if (!r) return toast("Önce bu salona film ekleyin (+ Film)", 4000);
    if (e.classList.contains("b")) return toast("Bu saatte salon dolu", 3000);
    const t = fromMin(+o), k = VZG ? "late" : "times"; if ((r[k] || []).includes(t)) return toast(`${t} zaten var`);
    r[k] = sortT([...(r[k] || []), t]); const f = filmById(r.f); sv(`Seans eklendi: ${(hallById(hid) || {}).name || ""} ${t}${VZG ? " (gece)" : ""}${f ? " · " + f.name : ""}`);
    if (e.classList.contains("c")) toast(`${t} eklendi; önceki seansın temizlik süresiyle çakışıyor`, 4000); });
  const nt = $("#vz_note"); let ntT = null; nt.oninput = () => { clearTimeout(ntT); ntT = setTimeout(() => { p.notes = nt.value; vzSave(p); }, 600); }; nt.onchange = () => { clearTimeout(ntT); p.notes = nt.value; vzSave(p, "Vizyon notu güncellendi"); };
}
/** satışa aktar / satıştan çıkar */
function vzActivate(p) {
  if (p.active) return confirmBox(`${vzRangeText(p)} programı satıştan çıkarılsın mı? Bu tarihlerde satış sabit programdan yapılır (ya da satışta olan başka vizyon programından).`, () => { p.active = false; vzSave(p, `Vizyon satıştan çıkarıldı: ${vzRangeText(p)}`); drawVz(); }, { yes: "Satıştan çıkar", cls: "dark" });
  const iss = MV.checks(p, vzInfo, vzBH()), hard = iss.filter(x => ["salon", "film", "saat"].includes(x.k)).length, cl = iss.filter(x => x.k === "cakisma").length, sh = iss.filter(x => x.k === "temizlik").length, nf = iss.filter(x => x.k === "dosya").length;
  if (!(p.rows || []).length) return toast("Programda seans yok; önce seans satırı ekleyin", 4500);
  const warn = [hard ? `${hard} eksik bilgi` : "", cl ? `${cl} çakışma` : "", sh ? `${sh} seans arası temizliğe yetmiyor` : "", nf ? `${nf} salonda dosya işaretsiz` : ""].filter(Boolean).join(", ");
  confirmBox(`${vzRangeText(p)} programı satışa aktarılsın mı? Bu tarihlerde satış ekranının salon, saat ve filmleri bu programdan gelir.${warn ? ` Uyarı: ${warn}.` : ""}`, () => {
    p.active = true; vzSave(p, `Vizyon satışa aktarıldı: ${vzRangeText(p)} · ${(p.films || []).length} film, ${(p.rows || []).length} satır`); drawVz();
    toast(MV.covers(p, today()) ? "Satışta: bugünün seansları vizyondan geliyor" : `Satışa aktarıldı; ${dd(p.a)}'den itibaren geçerli`, 4500); }, { yes: "Satışa aktar", cls: "dark" });
}
/** yeni program sihirbazı (v5.4): 1 Tarih · 2 Filmler · 3 Salon & saatler · 4 Kontrol & satışa aktar */
function vzNewDlg() {
  const L = vzProgs(), t = today(), last = L[0], defA = last && last.b >= MV.fridayOf(t) ? MV.fridayOf(addDays(last.b, 1)) : MV.fridayOf(t);
  const src0 = L.find(x => x.a < defA) || last;
  const W = { step: 1, kind: "hafta", a: defA, b: addDays(defA, 6), src: src0 ? src0.id : "", films: null, rows: [] };
  const STEPS = ["Tarih", "Filmler", "Salon & saatler", "Kontrol & satışa aktar"];
  const srcP = () => VZD().progs.find(x => x.id === W.src) || null;
  const draft = () => ({ id: "_yeni", a: W.a, b: W.b, active: false, lateDays: srcP() ? [...vzLateDays(srcP())] : [...MV.LATE_DEF], notes: "", films: W.films || [], rows: W.rows, at: new Date().toISOString() });
  const filmsFromSrc = () => { const s = srcP(); W.films = s ? MV.copyFrom(s, false, () => uid("r")).films.filter(x => filmById(x.f)) : []; };
  const draw = () => {
    const head = `<div class="mh"><b>Yeni vizyon programı</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
      <div class="wzsteps">${STEPS.map((s, i) => `<span class="${i + 1 === W.step ? "on" : i + 1 < W.step ? "ok" : ""}">${i + 1 < W.step ? "✓" : i + 1} ${s}</span>`).join("")}</div>`;
    let inner = "";
    if (W.step === 1) inner = `<div class="seg" id="vn_k" style="grid-template-columns:repeat(3,1fr)"><button data-v="hafta" class="${W.kind === "hafta" ? "on" : ""}">7 gün<small>Cuma – Perşembe</small></button><button data-v="gun" class="${W.kind === "gun" ? "on" : ""}">Tek gün<small>ör. Perşembe özel gösterim</small></button><button data-v="ozel" class="${W.kind === "ozel" ? "on" : ""}">Özel aralık<small>bayram, festival</small></button></div>
      <div class="inl" style="margin-top:12px"><span>Başlangıç</span><input type="date" id="vn_a" value="${W.a}" style="max-width:170px;flex:none"><span>Bitiş</span><input type="date" id="vn_b" value="${W.b}" style="max-width:170px;flex:none"><span class="small" id="vn_i">${DAYS[dow(W.a)]} – ${DAYS[dow(W.b)]}</span></div>
      ${L.length ? `<div class="inl" style="margin-top:12px"><span>Filmleri şu programdan al</span><select id="vn_src" style="max-width:300px"><option value="">— boş başla</option>${L.map(x => `<option value="${x.id}" ${x.id === W.src ? "selected" : ""}>${esc(vzShort(x))} ${x.a.slice(0, 4)}${x.active ? " · satışta" : ""}</option>`).join("")}</select></div>
        <div class="small" style="margin-top:6px">Filmler gelir, hafta numarası bir artar, dosya işaretleri kalır. Sonraki adımda istemediğiniz filmleri çıkarırsınız.</div>` : ""}`;
    if (W.step === 2) inner = `<div class="small">Bu programda oynayacak filmler. İşareti kaldırılan film programa alınmaz (katalogda kalır).</div>
      <div class="vnf">${W.films.map((x, i) => { const f = filmById(x.f) || {}; return `<label class="modc"><input type="checkbox" data-vnk="${i}" ${x.off ? "" : "checked"}><b>${esc(f.name || "?")}</b><span class="small">${[f.dur ? f.dur + " dk" : "süre yok", +x.week ? x.week + ". hafta" : "yeni", f.age ? ageInfo(f.age).txt : ""].filter(Boolean).join(" · ")}</span></label>`; }).join("") || `<div class="small">Henüz film yok.</div>`}</div>
      <datalist id="vn_cat">${ST().films.filter(f => !W.films.some(x => x.f === f.id)).map(f => `<option value="${esc(f.name)}">`).join("")}</datalist>
      <div class="inl" style="margin-top:10px"><input id="vn_fn" list="vn_cat" placeholder="Yeni film: katalogdan seçin ya da yazın"><input id="vn_fd" type="number" min="0" placeholder="Süre dk" style="max-width:110px;flex:none"><button class="btn" id="vn_fadd">${ic("plus")}Ekle</button></div>`;
    if (W.step === 3) { const on = W.films.filter(x => !x.off), s = srcP();
      inner = `<div class="small">Her film için salonu ve saatleri yazın (boşlukla: 11:00 13:45 16:30). Gece saatleri yalnızca gece seansı günlerinde (${esc(vzLateName(draft()))}) satılır. İsterseniz bu adımı boş geçip saatleri sonra salon kartlarındaki zaman çizelgesinden seçebilirsiniz.</div>
      ${s && (s.rows || []).length ? `<div class="inl" style="margin-top:8px"><button class="btn sm" id="vn_prev">Önceki programın salon ve saatlerini getir</button><span class="small">Çoğu hafta değiştiği için kendiliğinden gelmez.</span></div>` : ""}
      <div class="tscroll"><table class="ed vnr" style="margin-top:8px"><thead><tr><th>Film</th><th>Salon</th><th>Saatler (her gün)</th><th>Gece</th><th></th></tr></thead><tbody>
      ${W.rows.map((r, i) => `<tr><td><select data-vnf="${i}">${on.map(x => `<option value="${x.f}" ${x.f === r.f ? "selected" : ""}>${esc((filmById(x.f) || {}).name || "?")}</option>`).join("")}</select></td>
        <td><select data-vnh="${i}"><option value="">— salon</option>${ST().halls.map(h => `<option value="${h.id}" ${h.id === r.hall ? "selected" : ""}>${esc(h.name)}</option>`).join("")}</select></td>
        <td><input data-vnt="${i}" value="${(r.times || []).join(" ")}" placeholder="11:00 13:45"></td><td><input data-vnl="${i}" value="${(r.late || []).join(" ")}" placeholder="00:15" style="width:110px"></td>
        <td><button class="btn sm danger" data-vnx="${i}" aria-label="Satırı sil">×</button></td></tr>`).join("") || `<tr><td colspan="5" class="small">Satır yok.</td></tr>`}</tbody></table></div>
      ${on.length ? `<div class="inl" style="margin-top:8px"><button class="btn" id="vn_radd">${ic("plus")}Satır ekle</button></div>` : `<div class="small">Önce film seçin.</div>`}`; }
    if (W.step === 4) { const p = draft(), iss = MV.checks(p, vzInfo, vzBH()), cl = iss.filter(x => x.k === "cakisma").length, sh = iss.filter(x => x.k === "temizlik").length, nf = iss.filter(x => x.k === "dosya").length, ms = iss.length - cl - sh - nf;
      const nS = (p.rows || []).reduce((a, r) => a + (r.times || []).length, 0);
      inner = `<table class="ed cmp"><tbody><tr><td class="small">Tarih</td><td><b>${esc(vzRangeText(p))}</b></td></tr><tr><td class="small">Filmler</td><td><b>${p.films.length}</b> ${esc(p.films.map(x => (filmById(x.f) || {}).name).filter(Boolean).join(", "))}</td></tr>
        <tr><td class="small">Seans satırı</td><td><b>${p.rows.length}</b> satır · günde ${nS} seans</td></tr><tr><td class="small">Gece seansı günleri</td><td>${esc(vzLateName(p))}</td></tr></tbody></table>
        ${iss.length ? `<ul class="ekw vziss" style="margin-top:10px">${iss.slice(0, 8).map(x => `<li class="${x.k === "cakisma" ? "warn" : x.k === "temizlik" ? "short" : "info"}">${ic(x.k === "cakisma" ? "warn" : "info")}<span>${esc(((hallById(x.hall || (p.rows.find(r => r.id === x.row) || {}).hall) || {}).name || "Salon ?") + ": " + x.msg)}</span></li>`).join("")}${iss.length > 8 ? `<li class="info"><span>… ${iss.length - 8} uyarı daha</span></li>` : ""}</ul>`
          : p.rows.length ? alertBox("ok", "Kontrol tamam: çakışma yok.") : alertBox("info", "Seans girilmedi. Taslak olarak kaydedip saatleri salon kartlarından seçebilirsiniz.")}
        <div class="small" style="margin-top:8px">${cl ? `${cl} çakışma · ` : ""}${sh ? `${sh} seans arası temizliğe yetmiyor · ` : ""}${nf ? `${nf} salonda film dosyası işaretsiz (Filmler → Ayrıntılar) · ` : ""}${ms ? `${ms} eksik bilgi · ` : ""}Satışa aktarılan program, tarihleri geldiğinde satış ekranının salon, saat ve filmlerini belirler.</div>`; }
    modal(head + `<div class="wzb">${inner}</div>
      <div class="row2" style="margin-top:14px">${W.step > 1 ? `<button class="btn" id="vn_back">Geri</button>` : ""}${W.step < 4 ? `<button class="btn dark" id="vn_next">İleri</button>` : `<button class="btn" id="vn_save">Taslak olarak kaydet</button><button class="btn green" id="vn_live" ${W.rows.length ? "" : "disabled"}>${ic("check")}Kaydet ve satışa aktar</button>`}</div>`, 820);
    bindStep();
  };
  const readTimes = v => [...new Set(String(v || "").split(/[\s,;/]+/).map(normT).filter(Boolean))].sort((a, b) => seansOrder(a) - seansOrder(b));
  const collect = () => {
    if (W.step === 1) { W.a = $("#vn_a").value; W.b = $("#vn_b").value; const s = $("#vn_src") ? $("#vn_src").value : ""; if (s !== W.src || !W.films) { W.src = s; filmsFromSrc(); W.rows = []; } }
    if (W.step === 2) document.querySelectorAll("[data-vnk]").forEach(c => { W.films[+c.dataset.vnk].off = !c.checked; });
    if (W.step === 3) W.rows.forEach((r, i) => { r.f = $(`[data-vnf="${i}"]`).value; r.hall = $(`[data-vnh="${i}"]`).value; r.times = readTimes($(`[data-vnt="${i}"]`).value); r.late = readTimes($(`[data-vnl="${i}"]`).value); });
  };
  const finish = live => {
    collect(); const p = draft(); p.id = uid("v"); p.films = W.films.filter(x => !x.off).map(x => ({ f: x.f, week: x.week, files: x.files || [] }));
    const keep = new Set(p.films.map(x => x.f)); p.rows = W.rows.filter(r => keep.has(r.f) && (r.hall || (r.times || []).length || (r.late || []).length)).map(r => ({ id: uid("r"), hall: r.hall, f: r.f, lang: r.lang || "", times: r.times || [], late: r.late || [] }));
    p.active = !!live; VZD().progs.push(p); VZP = p.id; VZT = "program";
    vzSave(p, `Vizyon programı oluşturuldu: ${vzRangeText(p)}${srcP() ? ` (${vzShort(srcP())} programından)` : ""}${live ? " · satışa aktarıldı" : ""}`); closeModal(); drawVz();
    if (live) toast(MV.covers(p, today()) ? "Satışta: bugünün seansları vizyondan geliyor" : `Satışa aktarıldı; ${dd(p.a)}'den itibaren geçerli`, 4500);
  };
  const bindStep = () => {
    if ($("#vn_back")) $("#vn_back").onclick = () => { collect(); W.step--; draw(); };
    if ($("#vn_next")) $("#vn_next").onclick = () => { collect();
      if (W.step === 1) { if (!W.a || !W.b) return toast("Tarihleri seçin"); if (W.b < W.a) return toast("Bitiş başlangıçtan önce olamaz"); }
      if (W.step === 2) { const on = new Set(W.films.filter(x => !x.off).map(x => x.f)); W.rows = W.rows.filter(r => on.has(r.f)); }
      W.step++; draw(); };
    if ($("#vn_save")) $("#vn_save").onclick = () => finish(false);
    if ($("#vn_live")) $("#vn_live").onclick = () => finish(true);
    if (W.step === 1) {
      const info = () => { const a = $("#vn_a").value, b = $("#vn_b").value; $("#vn_i").textContent = a && b ? `${DAYS[dow(a)]} – ${DAYS[dow(b)]}` : ""; };
      const fix = () => { const a = $("#vn_a").value; if (!a) return; if (W.kind === "hafta") $("#vn_b").value = addDays(a, 6); if (W.kind === "gun") $("#vn_b").value = a; info(); };
      document.querySelectorAll("#vn_k button").forEach(b => b.onclick = () => { W.kind = b.dataset.v; document.querySelectorAll("#vn_k button").forEach(x => x.classList.toggle("on", x === b)); fix(); });
      $("#vn_a").onchange = fix; $("#vn_b").onchange = info;
    }
    if (W.step === 2) {
      const add = () => { collect(); const n = $("#vn_fn").value.trim(); if (!n) return toast("Film adı yazın"); const f = vzCatalog(n, $("#vn_fd").value); saveST();
        if (W.films.some(x => x.f === f.id)) { W.films.find(x => x.f === f.id).off = false; return draw(); }
        W.films.push({ f: f.id, week: vzPrevWeek({ id: "_yeni", a: W.a }, f.id), files: [] }); draw(); setTimeout(() => $("#vn_fn") && $("#vn_fn").focus(), 30); };
      $("#vn_fadd").onclick = add; $("#vn_fn").onkeydown = e => { if (e.key === "Enter") { e.preventDefault(); add(); } };
    }
    if (W.step === 3) {
      if ($("#vn_radd")) $("#vn_radd").onclick = () => { collect(); const on = W.films.filter(x => !x.off), used = new Set(W.rows.map(r => r.f)), f = on.find(x => !used.has(x.f)) || on[0];
        const usedH = new Set(W.rows.map(r => r.hall)), h = ST().halls.find(x => !usedH.has(x.id) && (f.files || []).includes(x.id)) || ST().halls.find(x => !usedH.has(x.id));
        W.rows.push({ f: f.f, hall: h ? h.id : "", times: [], late: [] }); draw(); };
      if ($("#vn_prev")) $("#vn_prev").onclick = () => { collect(); const on = new Set(W.films.filter(x => !x.off).map(x => x.f)), s = srcP();
        const add = (s.rows || []).filter(r => on.has(r.f)).map(r => ({ f: r.f, hall: r.hall, lang: r.lang || "", times: [...(r.times || [])], late: [...(r.late || [])] }));
        W.rows = [...W.rows, ...add]; draw(); toast(`${add.length} satır getirildi`); };
      bind("[data-vnx]", "onclick", e => { collect(); W.rows.splice(+e.dataset.vnx, 1); draw(); });
    }
  };
  filmsFromSrc(); draw();
}
/** var olan programa başka programdan film (ve isteğe bağlı seans) ekler */
function vzCopyDlg(p) {
  const L = vzProgs().filter(x => x !== p); if (!L.length) return toast("Başka program yok");
  const src0 = L.find(x => x.a < p.a) || L[0];
  modal(`<div class="mh"><b>Önceki programdan al</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <div class="inl"><span>Program</span><select id="vc_src">${L.map(x => `<option value="${x.id}" ${x === src0 ? "selected" : ""}>${esc(vzShort(x))} ${x.a.slice(0, 4)}${x.active ? " · satışta" : ""}</option>`).join("")}</select></div>
    <label style="display:block;margin-top:10px"><input type="checkbox" id="vc_rows"> Salon ve seans saatlerini de al</label>
    <div class="small" style="margin-top:6px">Programda olmayan filmler eklenir (hafta +1, dosya işaretleri ile). Var olan filmler ve seanslar değişmez.</div>
    <div class="row2" style="margin-top:14px;max-width:360px"><button class="btn dark" id="vc_go">Ekle</button></div>`, 560);
  $("#vc_go").onclick = () => { const src = VZD().progs.find(x => x.id === $("#vc_src").value); if (!src) return; const c = MV.copyFrom(src, $("#vc_rows").checked, () => uid("r"));
    const have = new Set((p.films || []).map(x => x.f)), nf = c.films.filter(x => !have.has(x.f)); p.films = [...(p.films || []), ...nf]; p.rows = [...(p.rows || []), ...c.rows];
    vzSave(p, `Vizyona ${vzShort(src)} programından ${nf.length} film${c.rows.length ? `, ${c.rows.length} seans satırı` : ""} alındı`); closeModal(); drawVz(); toast(`${nf.length} film${c.rows.length ? `, ${c.rows.length} seans satırı` : ""} eklendi`); };
}
/** metinden doldur: "SALON 1 / Film (135 dk) 11:00 13:45" gibi listeyi çözümler (sabit programdaki çözümleyiciyle aynı) */
function vzTextDlg(p) {
  modal(`<div class="mh"><b>Metinden doldur</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <textarea id="vt_in" style="min-height:170px;font-family:Consolas,monospace;font-size:13px" placeholder="SALON 1\n2 Aile Arasında (135 dk) Türkçe 11:00 13:45 16:30 19:15\nSALON 4\nNils ve Uçan Kaz 85 dk 11:15 13:00\n\nya da: 3 | Film Adı | 120 | 12:00 14:30"></textarea>
    <div class="row2" style="margin-top:8px;max-width:360px"><button class="btn dark" id="vt_go">Çözümle</button></div><div id="vt_out"></div>`, 860);
  $("#vt_go").onclick = () => {
    const out = MV.parseVizyon($("#vt_in").value, ST().halls).filter(x => x.hall && !x.hall.missing && x.name);
    $("#vt_out").innerHTML = out.length ? `<table class="ed" style="margin-top:10px"><thead><tr><th>Salon</th><th>Film</th><th>Süre</th><th>Dil</th><th>Saatler</th></tr></thead><tbody>${out.map(x => `<tr><td>${esc(x.hall.name)}</td><td><b>${esc(x.name)}</b></td><td>${x.dur || "—"}</td><td>${esc(x.lang)}</td><td>${x.times.join(" ")}</td></tr>`).join("")}</tbody></table>
      <div class="row2" style="margin-top:10px;max-width:360px"><button class="btn green" id="vt_ok">${out.length} satırı programa ekle</button></div>` : alertBox("warn", "Satırlardan seans bulunamadı. Salon başlığı (SALON 1) ve saatleri (14:30) yazdığınızdan emin olun.");
    if ($("#vt_ok")) $("#vt_ok").onclick = () => { let nf = 0;
      for (const x of out) { const f = vzCatalog(x.name, x.dur); if (!(p.films || []).some(y => y.f === f.id)) { (p.films = p.films || []).push({ f: f.id, week: vzPrevWeek(p, f.id), files: [] }); nf++; }
        (p.rows = p.rows || []).push({ id: uid("r"), hall: x.hall.id, f: f.id, lang: (x.lang || "").toLocaleUpperCase("tr-TR"), times: x.times, late: [] }); }
      saveST(); vzSave(p, `Vizyon metinden dolduruldu: ${out.length} satır, ${nf} film`); closeModal(); drawVz(); };
  };
}

/* ---------- A4 yatay çıktı (PDF / PNG / yazıcı) ---------- */
const vzLabel = p => `Vizyon_Programi_${p.a}${p.b !== p.a ? "_" + p.b : ""}`;
function vzA4(p, img) {
  const H = ST().halls, B = ST().brand, rows = vzRows(p).filter(r => r.hall || r.f), FS = p.films || [];
  const nT = Math.max(4, ...rows.map(r => (r.times || []).length)), nL = Math.max(1, ...rows.map(r => (r.late || []).length));
  const cell = (L, n, cls = "") => Array.from({ length: n }, (_, i) => `<td class="t ${cls}">${L[i] || ""}</td>`).join("");
  const now = new Date(), hs = H.filter(h => FS.some(x => (x.files || []).includes(h.id)) || rows.some(r => r.hall === h.id));
  const body = rows.map(r => { const h = hallById(r.hall), f = filmById(r.f) || {};
    return `<tr><td class="b">${esc(h ? h.name : "")}</td><td>${h ? hallSeatCount(h) : ""}</td><td class="fm">${esc(String(f.name || "").toLocaleUpperCase("tr-TR"))}</td><td>${esc(f.format || "")}</td><td>${f.dur ? f.dur + " DK" : ""}</td>
      <td>${esc(MV.weekText((FS.find(x => x.f === r.f) || {}).week))}</td><td>${esc(r.lang || f.lang || "")}</td>${cell(r.times || [], nT)}${cell(r.late || [], nL, "late")}<td>${f.molaAt ? f.molaAt + ". DK" : ""}</td><td>${f.credits ? "SON " + f.credits + " DK" : ""}</td><td>${esc(f.company || "")}</td></tr>`; }).join("");
  const files = FS.map(x => { const f = filmById(x.f) || {}; return `<tr><td class="fm">${esc(String(f.name || "").toLocaleUpperCase("tr-TR"))}</td>${hs.map(h => (x.files || []).includes(h.id) ? `<td class="ok">✓</td>` : `<td class="no">✗</td>`).join("")}</tr>`; }).join("");
  const css = `@page{size:A4 landscape;margin:0}*{box-sizing:border-box}html,body{margin:0;background:#fff}${img ? "html{zoom:1.5625;overflow:hidden}" : ""}body{font-family:Arial,"Segoe UI",sans-serif;color:#000;font-size:8.2pt;-webkit-print-color-adjust:exact;print-color-adjust:exact}
    .pg{width:297mm;${img ? "height:210mm;overflow:hidden;" : "min-height:200mm;"}padding:7mm 8mm;display:flex;flex-direction:column}
    .hd{display:flex;align-items:flex-end;gap:6mm;border-bottom:2px solid #000;padding-bottom:1.6mm;margin-bottom:2.4mm}.hd h1{font-size:15pt;margin:0;letter-spacing:.6pt}.hd .r{font-size:11.5pt;font-weight:700}.hd .s{margin-left:auto;font-size:8pt;text-align:right}
    table{border-collapse:collapse;width:100%}th,td{border:1px solid #000;padding:.9mm 1.2mm;text-align:center;vertical-align:middle}th{background:#d9d9d9;font-size:7.2pt}
    td.fm{text-align:left;font-weight:700}td.b{font-weight:700;white-space:nowrap}td.t{font-weight:700;font-size:9pt;min-width:10mm}td.late{background:#efefef}
    .bot{display:flex;gap:5mm;margin-top:3.5mm;flex:1;min-height:42mm}.files{width:auto;flex:none;align-self:flex-start}.files td,.files th{padding:.8mm 2.2mm}.ok{font-weight:900;font-size:10pt}.no{color:#888}
    .nt{flex:1;border:1px solid #000;display:flex;flex-direction:column}.nt b{display:block;background:#d9d9d9;border-bottom:1px solid #000;padding:.9mm 2mm;font-size:7.2pt}
    .nt div{flex:1;padding:2mm 3mm;white-space:pre-wrap;font-size:9.5pt;line-height:1.45}.nt .ln{background:repeating-linear-gradient(transparent 0 7.6mm,#aaa 7.6mm 7.9mm)}
    .ft{display:flex;justify-content:space-between;font-size:6.8pt;color:#444;margin-top:1.6mm}`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>${css}</style></head><body><div class="pg">
  <div class="hd"><h1>VİZYON PROGRAMI</h1><span class="r">${esc(vzRangeText(p).toLocaleUpperCase("tr-TR"))}</span><span class="s"><b>${esc([B.cinema, B.branch].filter(Boolean).join(" · "))}</b><br>Gece seansları: ${esc(vzLateName(p))}${p.active ? "" : " · TASLAK"}</span></div>
  <table><thead><tr><th>SALON</th><th>KAPASİTE</th><th>FİLM</th><th>FORMAT</th><th>SÜRE</th><th>HAFTA</th><th>DİL</th><th colspan="${nT}">SEANSLAR</th><th colspan="${nL}">${esc(vzLateName(p).toLocaleUpperCase("tr-TR"))}</th><th>MOLA</th><th>JENERİK</th><th>FİLM ŞİRKETİ</th></tr></thead>
  <tbody>${body || `<tr><td colspan="${10 + nT + nL}">Seans yok</td></tr>`}</tbody></table>
  <div class="bot">${FS.length && hs.length ? `<table class="files"><thead><tr><th>FİLM DOSYASI</th>${hs.map(h => `<th>${esc(hallShort(h.name))}</th>`).join("")}</tr></thead><tbody>${files}</tbody></table>` : ""}
    <div class="nt"><b>NOTLAR</b>${p.notes && p.notes.trim() ? `<div>${esc(p.notes.trim())}</div>` : `<div class="ln"></div>`}</div></div>
  <div class="ft"><span>Hazırlanma: ${now.toLocaleDateString("tr-TR")} ${pad(now.getHours())}:${pad(now.getMinutes())}</span><span>${esc(B.appName || "Sinema Bilet")}</span></div>
  </div></body></html>`;
}

/* ---------- ekran stüdyosu: metin odaklı vizyon afişi verisi ---------- */
/** E.vzProg (program), E.vzDay ("hafta" | "gun"), E.vzD (gün). Alınan program dosyasında vizyon varsa o kullanılır */
function vzPoster(E) {
  const ext = E.src === "ext" && E.ext && E.ext.vizyon ? E.ext : null, progs = ext ? ext.vizyon : VZD().progs;
  const films = ext ? ext.films || [] : ST().films, halls = ext ? ext.halls || [] : ST().halls, t = today();
  const fb = id => films.find(f => f.id === id) || {}, hb = id => halls.find(h => h.id === id);
  const p = progs.find(x => x.id === E.vzProg) || MV.progFor(progs, t) || progs.find(x => MV.covers(x, t)) || [...progs].sort((a, b) => b.a.localeCompare(a.a))[0];
  if (!p) return null;
  const day = E.vzDay === "gun" ? (E.vzD && MV.covers(p, E.vzD) ? E.vzD : MV.covers(p, t) ? t : p.a) : null, hi = id => { const i = halls.findIndex(h => h.id === id); return i < 0 ? 999 : i; };
  const L = MV.posterRows(p, day, vzBH()).map(x => { const f = fb(x.f), langs = [...new Set(x.groups.map(g => g.lang || f.lang).filter(Boolean))];
    return { name: f.name || "", age: f.age || "", cw: MANTIK.sosyal.cwList(f.cw), isNew: +x.week === 1, meta: [f.format, f.dur ? f.dur + " dk" : "", langs.join(" / ")].filter(Boolean).join(" · "),
      groups: x.groups.sort((a, b) => hi(a.hall) - hi(b.hall)).map(g => { const h = hb(g.hall); return { hall: h ? h.name : "", short: h ? hallShort(h.name) : "", lang: langs.length > 1 ? g.lang : "", times: g.times, late: g.late }; }) }; });
  const late = vzLateDays(p);
  return { id: p.id, title: "VİZYON PROGRAMI", sub: (day ? longDate(day) : vzRangeText(p)).toLocaleUpperCase("tr-TR"), films: L,
    note: L.some(f => f.groups.some(g => g.late.length)) ? `* Yalnızca ${[1, 2, 3, 4, 5, 6, 0].filter(d => late.includes(d)).map(d => DAYS[d]).join(" ve ")}` : "", label: vzShort(p) };
}
$$("#vnav button").forEach(b => b.onclick = () => { VZT = b.dataset.v; drawVz(); });
