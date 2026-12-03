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
const vzInfo = (fid, t) => { const f = filmById(fid); return f && f.dur ? { pre: +ST().preShow || 0, dur: +f.dur, mola: hasMola(t) ? +ST().mola.min : 0, clean: +ST().cleanMin || 0 } : null; };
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
  const fopt = cur => `<option value="">— film</option>` + FS.map(x => { const f = filmById(x.f); return `<option value="${x.f}" ${x.f === cur ? "selected" : ""}>${esc(f ? f.name : "(silinmiş film)")}</option>`; }).join("");
  const hopt = cur => `<option value="">— salon</option>` + H.map(h => `<option value="${h.id}" ${h.id === cur ? "selected" : ""}>${esc(h.name)}</option>`).join("");
  const chipsOf = (r, k) => `<div class="ekts">${(r[k] || []).map((tt, j) => `<span class="ektc"><input data-vrt="${r.id}.${k}.${j}" value="${tt}" maxlength="5" aria-label="Saat"><button data-vrd="${r.id}.${k}.${j}" aria-label="${tt} saatini sil" title="Saati sil">×</button></span>`).join("")}<input class="ektn" data-vra="${r.id}.${k}" placeholder="+ saat" maxlength="60" aria-label="${k === "late" ? "Gece seansı ekle" : "Seans saati ekle"} (11:00 14:30 gibi)"></div>`;
  const cos = [...new Set(ST().films.map(f => f.company).filter(Boolean))];
  const status = p.active ? (cov ? `<span class="pill ok">SATIŞTA · bugün bu program</span>` : p.b < t ? `<span class="pill">SATIŞTA · süresi geçti</span>` : `<span class="pill ok">SATIŞTA · ${dd(p.a)}'den itibaren</span>`) : `<span class="pill warn">TASLAK · satışı etkilemez</span>`;
  body.innerHTML = top
  + `<datalist id="vz_fmts">${VZ_FMT.map(x => `<option value="${x}">`).join("")}</datalist><datalist id="vz_langs">${VZ_LANG.map(x => `<option value="${x}">`).join("")}</datalist><datalist id="vz_cos">${cos.map(x => `<option value="${esc(x)}">`).join("")}</datalist>
     <datalist id="vz_cat">${ST().films.filter(f => !FS.some(x => x.f === f.id)).map(f => `<option value="${esc(f.name)}">`).join("")}</datalist>`
  + box(`Vizyon programı · ${esc(vzRangeText(p))}`, `<div class="inl wrap" style="gap:10px">${status}
       <span>Başlangıç</span><input type="date" id="vz_a" value="${p.a}" style="max-width:170px;flex:none" aria-label="Başlangıç">
       <span>Bitiş</span><input type="date" id="vz_b" value="${p.b}" style="max-width:170px;flex:none" aria-label="Bitiş"><span class="small">${days} gün${days === 7 && dow(p.a) === 5 ? " (Cuma–Perşembe)" : ""}</span>
       <span title="Gece seansı sütunundaki saatler yalnızca bu günlerde oynar">Gece seansı günleri</span><div class="seg mini" id="vz_ld">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button data-v="${d}" class="${vzLateDays(p).includes(d) ? "on" : ""}">${DSH[d]}</button>`).join("")}</div></div>
     ${overlap.length ? alertBox("warn", `Bu tarihlerde satışta başka program da var (${overlap.map(x => esc(vzShort(x))).join(", ")}). Aynı günde kısa süreli program önce gelir; eşitse son kaydedilen.`) : ""}
     ${!p.active && cov && !act ? alertBox("info", "Bugün satışta vizyon programı yok; satış sabit programdan yapılıyor. Bu programı satışa aktarırsanız bugünden itibaren geçerli olur.") : ""}
     <div class="row2 wrap vzbtns" style="margin-top:10px"><button class="btn ${p.active ? "" : "green"}" id="vz_act">${p.active ? "Satıştan çıkar" : `${ic("check")}Satışa aktar`}</button>
       <button class="btn" id="vz_cp">Önceki programdan al…</button><button class="btn" id="vz_txt">Metinden doldur…</button>
       <button class="btn" id="vz_pdf">${ic("download")}A4 PDF</button><button class="btn" id="vz_png">${ic("image")}A4 görsel</button><button class="btn" id="vz_prn">${ic("printer")}Yazdır</button>
       <button class="btn" id="vz_afis">${ic("monitor")}Afiş / video…</button><button class="btn danger" id="vz_del">${ic("trash")}Sil</button></div>
     <div class="hint">Satışa aktarılan program, tarih aralığındaki her gün satış ekranının salon, saat ve filmlerini belirler; gece seansları yalnızca seçili günlerde satılır. Tek günlük program o günün haftalık programının yerine geçer. Program kapsamayan günlerde sabit program kullanılır.</div>`)
  + box(`Filmler <span class="small">(${FS.length})</span>`, `<div class="tscroll"><table class="ed vzf"><thead><tr><th>Film</th><th>Format</th><th>Süre dk</th><th>Hafta</th><th>Dil</th><th>Yaş</th><th>Film şirketi</th><th title="Filmin kaçıncı dakikasında mola verilir">Mola (dk)</th><th title="Jenerik, filmin bitiminden kaç dakika önce başlar">Jenerik (sondan dk)</th><th title="Filmin dosyası (DCP) bu salonun sunucusunda var mı?">Dosyası olan salonlar</th><th></th></tr></thead><tbody>
     ${FS.map(x => { const f = filmById(x.f) || { name: "(silinmiş film)" }, fl = x.files || [], miss = (p.rows || []).filter(r => r.f === x.f && r.hall && !fl.includes(r.hall)).map(r => r.hall);
       return `<tr><td><input data-vfn="${x.f}" value="${esc(f.name)}" aria-label="Film adı" style="min-width:190px"></td><td><input list="vz_fmts" data-vfo="${x.f}" value="${esc(f.format || "")}" style="width:64px" aria-label="Format"></td>
       <td><input class="num" type="number" min="0" max="400" data-vfd="${x.f}" value="${f.dur || ""}" style="width:66px" aria-label="Süre"></td><td><input class="num" type="number" min="0" max="99" data-vfw="${x.f}" value="${+x.week || ""}" style="width:56px" aria-label="Kaçıncı hafta"></td>
       <td><input list="vz_langs" data-vfl="${x.f}" value="${esc(f.lang || "")}" style="width:118px" aria-label="Dil"></td><td><select data-vfa="${x.f}" aria-label="Yaş sınırı">${AGES.map(a => `<option ${a === (f.age || "") ? "selected" : ""} value="${a}">${a || "—"}</option>`).join("")}</select></td>
       <td><input list="vz_cos" data-vfc="${x.f}" value="${esc(f.company || "")}" style="width:130px" aria-label="Film şirketi"></td><td><input class="num" type="number" min="0" max="300" data-vfm="${x.f}" value="${f.molaAt || ""}" style="width:58px" aria-label="Mola dakikası"></td>
       <td><input class="num" type="number" min="0" max="60" data-vfj="${x.f}" value="${f.credits || ""}" style="width:58px" aria-label="Jenerik sondan dakika"></td>
       <td><div class="vzfiles">${H.map(h => `<label class="${miss.includes(h.id) ? "miss" : ""}" title="${esc(h.name)}${miss.includes(h.id) ? " — bu salonda oynuyor ama dosya işaretli değil" : ""}"><input type="checkbox" data-vfh="${x.f}|${h.id}" ${fl.includes(h.id) ? "checked" : ""}><span>${esc(hallShort(h.name))}</span></label>`).join("")}</div></td>
       <td><button class="btn sm danger" data-vfx="${x.f}" aria-label="${esc(f.name)} programdan çıkar" title="Programdan çıkar">×</button></td></tr>`; }).join("") || `<tr><td colspan="11" class="small">Programda film yok. Aşağıdan ekleyin ya da "Önceki programdan al".</td></tr>`}</tbody></table></div>
     <div class="inl" style="margin-top:8px"><input id="vf_new" list="vz_cat" placeholder="Film adı: katalogdan seçin ya da yeni yazın" aria-label="Eklenecek film"><input id="vf_newd" type="number" min="0" placeholder="Süre dk" style="max-width:110px;flex:none" aria-label="Süre"><button class="btn" id="vf_add">${ic("plus")}Film ekle</button></div>
     <div class="hint">Format, süre, dil, yaş, şirket, mola ve jenerik filmin kendisine yazılır (bütün programlarda ve satışta aynı). Hafta ve dosya işaretleri bu programa özeldir. Kırmızı salon: film orada oynuyor ama dosyası işaretli değil.</div>`)
  + box(`Seanslar <span class="small">(${(p.rows || []).length} satır)</span>`, `${iss.length ? `<ul class="ekw vziss">${iss.slice(0, 12).map(x => { const h = hallById(x.hall || ((p.rows || []).find(r => r.id === x.row) || {}).hall), r = (p.rows || []).find(y => y.id === x.row), f = r && filmById(r.f);
         return `<li class="${x.k === "cakisma" ? "warn" : "info"}">${ic(x.k === "cakisma" ? "warn" : "info")}<span><b>${esc(h ? h.name : "Salon ?")}${f ? " · " + esc(f.name) : ""}</b>: ${esc(x.msg)}</span></li>`; }).join("")}${iss.length > 12 ? `<li class="info"><span>… ${iss.length - 12} uyarı daha</span></li>` : ""}</ul>` : (p.rows || []).length ? alertBox("ok", "Çakışma yok; oynayan filmlerin dosyaları salonlarda işaretli.") : ""}
     <div class="tscroll"><table class="ed vzr"><thead><tr><th>Salon</th><th>Kap.</th><th>Film</th><th>Dil</th><th>Seanslar (her gün)</th><th title="Yalnızca seçili gece seansı günlerinde">Gece (${esc(vzLateName(p))})</th><th>Bitiş</th><th></th></tr></thead><tbody>
     ${vzRows(p).map(r => { const h = hallById(r.hall), f = filmById(r.f), bad = (byRow[r.id] || []).some(x => x.k === "cakisma"), ts = MV.rowTimes(p, r, null, vzBH()), last = ts[ts.length - 1], inf = last && vzInfo(r.f, last);
       return `<tr class="${bad ? "clash" : ""}"><td><select data-vrh="${r.id}" aria-label="Salon">${hopt(r.hall)}</select></td><td class="small">${h ? hallSeatCount(h) : ""}</td><td><select data-vrf="${r.id}" aria-label="Film" style="max-width:230px">${fopt(r.f)}</select></td>
       <td><input list="vz_langs" data-vrl="${r.id}" value="${esc(r.lang || "")}" placeholder="${esc((f && f.lang) || "Dil")}" style="width:112px" aria-label="Dil"></td><td>${chipsOf(r, "times")}</td><td>${chipsOf(r, "late")}</td>
       <td class="small" title="Son seansın bitişi (reklam + film + mola)">${inf ? fromMin(seansOrder(last) + inf.pre + inf.dur + inf.mola) : "—"}</td>
       <td style="white-space:nowrap"><button class="btn sm" data-vrc="${r.id}" title="Satırı çoğalt" aria-label="Satırı çoğalt">⧉</button><button class="btn sm danger" data-vrx="${r.id}" title="Satırı sil" aria-label="Satırı sil">×</button></td></tr>`; }).join("") || `<tr><td colspan="8" class="small">Seans yok. "Seans satırı ekle" ile salon ve film seçip saatleri yazın.</td></tr>`}</tbody></table></div>
     <div class="inl" style="margin-top:8px"><button class="btn" id="vr_add">${ic("plus")}Seans satırı ekle</button><span class="small">Bir salonda iki film oynuyorsa her film ayrı satır. Saatleri boşlukla birden yazabilirsiniz: 11:00 13:45 16:30.</span></div>
     <div class="hint">Çakışma: önceki seans + reklam (${+ST().preShow || 0} dk) + film + mola + temizlik (${+ST().cleanMin || 0} dk) bitmeden başlayan seans. Reklam ve temizlik süreleri "Filmler ve sabit program" sekmesinden.</div>`)
  + box("Notlar <span class=\"small\">(sonraki vardiya için)</span>", `<textarea id="vz_note" style="min-height:110px" placeholder="Müşteri ya da teknik notlar (ör. 5 Aralık S1 19:15 H13-14-15 koltuklar 4 Aralık'tan 3 bilet değişimi için kapandı)">${esc(p.notes || "")}</textarea>
     <div class="hint">Notlar A4 çıktının sağ altına basılır; boşsa elle yazmak için çizgili alan basılır.</div>`);
  vzBind(p);
}

/* ---------- olaylar ---------- */
function vzBind(p) {
  const re = () => drawVz(), sv = (log, x) => { vzSave(p, log, x); re(); };
  $("#vz_new").onclick = vzNewDlg;
  bind("[data-vzp]", "onclick", e => { VZP = e.dataset.vzp; re(); });
  if ($("#vz_old")) $("#vz_old").onchange = e => { if (e.target.value) { VZP = e.target.value; re(); } };
  $("#vz_a").onchange = e => { const v = e.target.value; if (!v) return re(); const n = Math.round((new Date(p.b + "T12:00") - new Date(p.a + "T12:00")) / 864e5); p.a = v; p.b = addDays(p.a, Math.max(0, n)); sv(`Vizyon tarihleri: ${dd(p.a)} – ${dd(p.b)}`); };
  $("#vz_b").onchange = e => { const v = e.target.value; if (!v) return re(); if (v < p.a) { toast("Bitiş başlangıçtan önce olamaz"); return re(); } p.b = v; sv(`Vizyon tarihleri: ${dd(p.a)} – ${dd(p.b)}`); };
  $$("#vz_ld button").forEach(b => b.onclick = () => { const d = +b.dataset.v, L = [...vzLateDays(p)]; p.lateDays = L.includes(d) ? L.filter(x => x !== d) : [...L, d]; sv(); });
  $("#vz_act").onclick = () => vzActivate(p);
  $("#vz_cp").onclick = () => vzCopyDlg(p);
  $("#vz_txt").onclick = () => vzTextDlg(p);
  $("#vz_pdf").onclick = async () => { const r = await window.db.signPdf(vzA4(p), vzLabel(p)); toast(r.ok ? "PDF masaüstüne kaydedildi" : "PDF oluşturulamadı: " + errText(r.err || "", "disa"), 4500); if (r.ok) logAct("vizyon", `A4 PDF: ${vzShort(p)}`); };
  $("#vz_png").onclick = async () => { toast("Görsel hazırlanıyor…"); const r = await window.db.signImage(vzA4(p, true), 1754, 1240, "png", vzLabel(p)); toast(r.ok ? "PNG masaüstüne kaydedildi (A4 yatay, 1754 × 1240)" : "Görsel oluşturulamadı: " + errText(r.err || "", "disa"), 4500); if (r.ok) logAct("vizyon", `A4 görsel: ${vzShort(p)}`); };
  $("#vz_prn").onclick = async () => { const r = await window.db.printHtml(vzA4(p), { a4: true, landscape: true, silent: false }); if (r && !r.ok && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + errText(r.err, "yazdir"), 5000); };
  $("#vz_afis").onclick = () => { if (!mod("ekran")) return toast("Ekran içerikleri modülü kapalı (Ayarlar → Genel → Modüller)", 5000); const E = EST(); E.tpl = "program"; E.vzProg = p.id; if (E.src === "ext" && !(E.ext && E.ext.vizyon)) E.src = "local"; saveST(); go("ekran"); };
  $("#vz_del").onclick = () => confirmBox(`${vzRangeText(p)} programı silinsin mi?${p.active && MV.covers(p, today()) ? " Program şu an satışta: silinince satış sabit programa döner." : ""} Satış kayıtları etkilenmez.`, () => {
    VZD().progs = VZD().progs.filter(x => x !== p); VZP = null; vzSave(null, `Vizyon programı silindi: ${vzRangeText(p)}`); re(); }, { yes: "Sil" });
  // filmler (katalog alanları)
  const F = id => filmById(id), catSet = (k, fn) => bind(`[data-${k}]`, "onchange", e => { const f = F(e.dataset[k]); if (!f) return; fn(f, e); vzFilmSave(); re(); });
  catSet("vfn", (f, e) => { const n = e.value.trim(); if (!n) return; if (ST().films.some(x => x !== f && trLow(x.name) === trLow(n))) return toast("Bu adla başka film var"); logAct("vizyon", `Film adı: ${f.name} → ${n}`); f.name = n; });
  catSet("vfo", (f, e) => { f.format = e.value.trim().toLocaleUpperCase("tr-TR"); });
  catSet("vfd", (f, e) => { f.dur = Math.max(0, Math.min(400, +e.value || 0)); });
  catSet("vfl", (f, e) => { f.lang = e.value.trim().toLocaleUpperCase("tr-TR"); });
  catSet("vfa", (f, e) => { f.age = e.value; });
  catSet("vfc", (f, e) => { f.company = e.value.trim().toLocaleUpperCase("tr-TR"); });
  catSet("vfm", (f, e) => { f.molaAt = Math.max(0, +e.value || 0); });
  catSet("vfj", (f, e) => { f.credits = Math.max(0, +e.value || 0); });
  const PF = id => (p.films || []).find(x => x.f === id);
  bind("[data-vfw]", "onchange", e => { const x = PF(e.dataset.vfw); if (x) { x.week = Math.max(0, Math.round(+e.value) || 0); sv(); } });
  bind("[data-vfh]", "onchange", e => { const [fid, hid] = e.dataset.vfh.split("|"), x = PF(fid); if (!x) return; const L = x.files || (x.files = []); x.files = e.checked ? [...new Set([...L, hid])] : L.filter(h => h !== hid); sv(); });
  bind("[data-vfx]", "onclick", e => { const fid = e.dataset.vfx, f = F(fid), n = (p.rows || []).filter(r => r.f === fid).length;
    confirmBox(`"${f ? f.name : "Film"}" bu programdan çıkarılsın mı?${n ? ` Bu filmin ${n} seans satırı da silinir.` : ""} Film kataloğunda kalır.`, () => { p.films = p.films.filter(x => x.f !== fid); p.rows = (p.rows || []).filter(r => r.f !== fid); sv(`Vizyondan çıkarıldı: ${f ? f.name : fid}`); }, { yes: "Çıkar" }); });
  const addF = () => { const n = $("#vf_new").value.trim(); if (!n) return toast("Film adı yazın"); const f = vzCatalog(n, $("#vf_newd").value); if ((p.films || []).some(x => x.f === f.id)) return toast("Bu film programda zaten var");
    (p.films = p.films || []).push({ f: f.id, week: vzPrevWeek(p, f.id), files: [] }); saveST(); sv(`Vizyona eklendi: ${f.name}`); setTimeout(() => $("#vf_new") && $("#vf_new").focus(), 30); };
  $("#vf_add").onclick = addF; $("#vf_new").onkeydown = e => { if (e.key === "Enter") addF(); };
  // seans satırları
  const R = id => (p.rows || []).find(r => r.id === id);
  bind("[data-vrh]", "onchange", e => { const r = R(e.dataset.vrh); if (r) { r.hall = e.value; sv(); } });
  bind("[data-vrf]", "onchange", e => { const r = R(e.dataset.vrf); if (r) { r.f = e.value; sv(); } });
  bind("[data-vrl]", "onchange", e => { const r = R(e.dataset.vrl); if (r) { r.lang = e.value.trim().toLocaleUpperCase("tr-TR"); sv(); } });
  const sortT = L => [...new Set(L)].sort((a, b) => seansOrder(a) - seansOrder(b));
  bind("[data-vra]", "onchange", e => { const [id, k] = e.dataset.vra.split("."), r = R(id); if (!r) return; const ts = String(e.value).split(/[\s,;/]+/).map(normT).filter(Boolean);
    if (!ts.length) { if (e.value.trim()) toast("Saat biçimi: 14:30"); return; } r[k] = sortT([...(r[k] || []), ...ts]); sv();
    setTimeout(() => { const n = $(`[data-vra="${id}.${k}"]`); if (n) n.focus(); }, 30); });
  bind("[data-vrt]", "onchange", e => { const [id, k, j] = e.dataset.vrt.split("."), r = R(id), t = normT(e.value); if (!r) return; if (!t) { toast("Saat biçimi: 14:30"); return re(); } r[k][+j] = t; r[k] = sortT(r[k]); sv(); });
  bind("[data-vrd]", "onclick", e => { const [id, k, j] = e.dataset.vrd.split("."), r = R(id); if (!r) return; r[k].splice(+j, 1); sv(); });
  bind("[data-vrc]", "onclick", e => { const r = R(e.dataset.vrc); if (!r) return; p.rows.push({ ...clone(r), id: uid("r"), hall: "" }); sv(); });
  bind("[data-vrx]", "onclick", e => { const r = R(e.dataset.vrx); if (!r) return; const go1 = () => { p.rows = p.rows.filter(x => x !== r); sv(); };
    if ((r.times || []).length + (r.late || []).length > 1) confirmBox("Bu seans satırı silinsin mi?", go1, { yes: "Sil" }); else go1(); });
  $("#vr_add").onclick = () => { const used = new Set((p.rows || []).map(r => r.hall)), h = ST().halls.find(x => !used.has(x.id)) || ST().halls[0], f = (p.films || [])[0];
    (p.rows = p.rows || []).push({ id: uid("r"), hall: h ? h.id : "", f: f ? f.f : "", lang: "", times: [], late: [] }); sv();
    setTimeout(() => { const L = $$("[data-vra]"); const n = [...L].find(x => x.dataset.vra.startsWith(p.rows[p.rows.length - 1].id + ".times")); if (n) n.focus(); }, 40); };
  const nt = $("#vz_note"); let ntT = null; nt.oninput = () => { clearTimeout(ntT); ntT = setTimeout(() => { p.notes = nt.value; vzSave(p); }, 600); }; nt.onchange = () => { clearTimeout(ntT); p.notes = nt.value; vzSave(p, "Vizyon notu güncellendi"); };
}
/** satışa aktar / satıştan çıkar */
function vzActivate(p) {
  if (p.active) return confirmBox(`${vzRangeText(p)} programı satıştan çıkarılsın mı? Bu tarihlerde satış sabit programdan yapılır (ya da satışta olan başka vizyon programından).`, () => { p.active = false; vzSave(p, `Vizyon satıştan çıkarıldı: ${vzRangeText(p)}`); drawVz(); }, { yes: "Satıştan çıkar", cls: "dark" });
  const iss = MV.checks(p, vzInfo, vzBH()), hard = iss.filter(x => ["salon", "film", "saat"].includes(x.k)).length, cl = iss.filter(x => x.k === "cakisma").length, nf = iss.filter(x => x.k === "dosya").length;
  if (!(p.rows || []).length) return toast("Programda seans yok; önce seans satırı ekleyin", 4500);
  const warn = [hard ? `${hard} eksik bilgi` : "", cl ? `${cl} çakışma` : "", nf ? `${nf} salonda dosya işaretsiz` : ""].filter(Boolean).join(", ");
  confirmBox(`${vzRangeText(p)} programı satışa aktarılsın mı? Bu tarihlerde satış ekranının salon, saat ve filmleri bu programdan gelir.${warn ? ` Uyarı: ${warn}.` : ""}`, () => {
    p.active = true; vzSave(p, `Vizyon satışa aktarıldı: ${vzRangeText(p)} · ${(p.films || []).length} film, ${(p.rows || []).length} satır`); drawVz();
    toast(MV.covers(p, today()) ? "Satışta: bugünün seansları vizyondan geliyor" : `Satışa aktarıldı; ${dd(p.a)}'den itibaren geçerli`, 4500); }, { yes: "Satışa aktar", cls: "dark" });
}
/** yeni program: haftalık (Cuma–Perşembe), tek gün ya da özel aralık; önceki programdan filmler */
function vzNewDlg() {
  const L = vzProgs(), t = today(), last = L[0], defA = last && last.b >= MV.fridayOf(t) ? MV.fridayOf(addDays(last.b, 1)) : MV.fridayOf(t);
  const src0 = L.find(x => x.a < defA) || last;
  modal(`<div class="mh"><b>Yeni vizyon programı</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <div class="seg" id="vn_k" style="grid-template-columns:repeat(3,1fr)"><button data-v="hafta" class="on">7 gün<small>Cuma – Perşembe</small></button><button data-v="gun">Tek gün<small>ör. Perşembe özel gösterim</small></button><button data-v="ozel">Özel aralık<small>bayram, festival</small></button></div>
    <div class="inl" style="margin-top:12px"><span>Başlangıç</span><input type="date" id="vn_a" value="${defA}" style="max-width:170px;flex:none"><span>Bitiş</span><input type="date" id="vn_b" value="${addDays(defA, 6)}" style="max-width:170px;flex:none"><span class="small" id="vn_i"></span></div>
    ${L.length ? `<div class="sbox" style="margin-top:12px"><label><input type="checkbox" id="vn_cp" checked> Filmleri şu programdan al:</label> <select id="vn_src" style="max-width:260px">${L.map(x => `<option value="${x.id}" ${x === src0 ? "selected" : ""}>${esc(vzShort(x))} ${x.a.slice(0, 4)}${x.active ? " · satışta" : ""}</option>`).join("")}</select>
      <div class="small" style="margin-top:6px">Filmler gelir, hafta numarası bir artar, dosya işaretleri kalır.</div>
      <label style="display:block;margin-top:8px"><input type="checkbox" id="vn_rows"> Salon ve seans saatlerini de al (çoğu hafta değiştiği için kapalı)</label></div>` : ""}
    <div class="row2" style="margin-top:14px;max-width:360px"><button class="btn dark" id="vn_go">Oluştur</button></div>`, 640);
  let kind = "hafta";
  const info = () => { const a = $("#vn_a").value, b = $("#vn_b").value; $("#vn_i").textContent = a && b ? `${DAYS[dow(a)]} – ${DAYS[dow(b)]}` : ""; };
  const fix = () => { const a = $("#vn_a").value; if (!a) return; if (kind === "hafta") $("#vn_b").value = addDays(a, 6); if (kind === "gun") $("#vn_b").value = a; info(); };
  $$("#vn_k button").forEach(b => b.onclick = () => { kind = b.dataset.v; $$("#vn_k button").forEach(x => x.classList.toggle("on", x === b)); fix(); });
  $("#vn_a").onchange = fix; $("#vn_b").onchange = info; info();
  $("#vn_go").onclick = () => {
    const a = $("#vn_a").value, b = $("#vn_b").value; if (!a || !b) return toast("Tarihleri seçin"); if (b < a) return toast("Bitiş başlangıçtan önce olamaz");
    const p = { id: uid("v"), a, b, active: false, lateDays: [...MV.LATE_DEF], notes: "", films: [], rows: [], at: new Date().toISOString() };
    const src = $("#vn_cp") && $("#vn_cp").checked ? VZD().progs.find(x => x.id === $("#vn_src").value) : null;
    if (src) { Object.assign(p, MV.copyFrom(src, $("#vn_rows").checked, () => uid("r"))); p.lateDays = [...vzLateDays(src)]; }
    VZD().progs.push(p); VZP = p.id; VZT = "program"; vzSave(p, `Vizyon programı oluşturuldu: ${vzRangeText(p)}${src ? ` (${vzShort(src)} programından)` : ""}`); closeModal(); drawVz();
  };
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
    return { name: f.name || "", age: f.age || "", isNew: +x.week === 1, meta: [f.format, f.dur ? f.dur + " dk" : "", langs.join(" / ")].filter(Boolean).join(" · "),
      groups: x.groups.sort((a, b) => hi(a.hall) - hi(b.hall)).map(g => { const h = hb(g.hall); return { hall: h ? h.name : "", short: h ? hallShort(h.name) : "", lang: langs.length > 1 ? g.lang : "", times: g.times, late: g.late }; }) }; });
  const late = vzLateDays(p);
  return { id: p.id, title: "VİZYON PROGRAMI", sub: (day ? longDate(day) : vzRangeText(p)).toLocaleUpperCase("tr-TR"), films: L,
    note: L.some(f => f.groups.some(g => g.late.length)) ? `* Yalnızca ${[1, 2, 3, 4, 5, 6, 0].filter(d => late.includes(d)).map(d => DAYS[d]).join(" ve ")}` : "", label: vzShort(p) };
}
$$("#vnav button").forEach(b => b.onclick = () => { VZT = b.dataset.v; drawVz(); });
