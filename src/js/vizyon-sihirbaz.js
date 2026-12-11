/* ===== v5.8: VİZYON — yeni hafta sihirbazı, Excel'den yapıştırma, sonraki haftaya kopyalama, aynı film kayıtlarını birleştirme =====
   Sihirbaz: 1 Tarih · 2 Devam eden filmler · 3 Excel'den yapıştır · 4 Salon & saatler · 5 Film bilgileri · 6 Kaydet.
   Yeni filmler kaydedilene kadar katalogda oluşmaz (sihirbaz kapatılırsa iz kalmaz). */
const vzT = v => [...new Set(String(v || "").split(/[\s,;/]+/).map(normT).filter(Boolean))].sort((a, b) => seansOrder(a) - seansOrder(b));
/** yapıştırılan metin → satırlar ve film eşleşmeleri (aynı ad bir kez sorulur) */
function vzParse(txt) {
  const rows = MV.parseVizyon(txt, ST().halls).filter(x => x.name), names = [];
  for (const x of rows) if (!names.some(n => n.name === x.name)) {
    const k = MV.filmKey(x.name), ex = ST().films.find(f => MV.filmKey(f.name) === k);
    const cands = ex ? [{ f: ex, score: 1 }] : ST().films.map(f => ({ f, score: MV.filmSim(x.name, f.name) })).filter(c => c.score >= .7).sort((a, b) => b.score - a.score).slice(0, 3);
    names.push({ name: x.name, exact: !!ex, cands, pick: ex ? ex.id : cands[0] && cands[0].score >= .86 ? cands[0].f.id : "" }); }
  return { rows, names };
}
/** çözümleme önizlemesi; eşleşme seçimleri data-vim ile okunur */
function vzParseHTML(P) {
  if (!P) return "";
  if (!P.rows.length) return alertBox("warn", "Satırlardan seans bulunamadı. Tabloyu başlık satırıyla (SALON, FİLM, SEANSLAR…) kopyalayın ya da satırlara salon ve saat (14:30) yazın.");
  const seen = new Set(), bad = P.rows.filter(x => !x.hall || x.hall.missing).length;
  const cell = x => { if (seen.has(x.name)) return `<span class="small">↑</span>`; seen.add(x.name); const i = P.names.findIndex(n => n.name === x.name), n = P.names[i];
    if (n.exact) return `<span class="pill ok">katalogda</span>`;
    return `<select data-vim="${i}" aria-label="${esc(x.name)} eşleşmesi" style="max-width:220px"><option value="">Yeni film</option>${n.cands.map(c => `<option value="${c.f.id}" ${n.pick === c.f.id ? "selected" : ""}>Aynı film: ${esc(c.f.name)} (%${Math.round(c.score * 100)})</option>`).join("")}</select>`; };
  return `<div class="tscroll" style="max-height:320px;margin-top:10px"><table class="ed vnr"><thead><tr><th>Salon</th><th>Film</th><th>Katalog</th><th>Hafta</th><th>Süre</th><th>Dil</th><th>Saatler</th><th>Gece</th></tr></thead><tbody>
    ${P.rows.map(x => `<tr class="${!x.hall || x.hall.missing ? "bad" : ""}"><td>${x.hall && !x.hall.missing ? esc(x.hall.name) : `<b class="red">${x.hall ? "Salon " + esc(x.hall.missing) + " yok" : "salon yok"}</b>`}</td><td><b>${esc(x.name)}</b></td><td>${cell(x)}</td>
      <td>${x.week || "—"}</td><td>${x.dur || "—"}</td><td>${esc(x.lang || "")}</td><td>${x.times.join(" ")}</td><td>${(x.late || []).join(" ")}</td></tr>`).join("")}</tbody></table></div>
    <div class="small" style="margin-top:6px">${P.rows.length - bad} satır, ${P.names.length} film${bad ? ` · <b class="red">${bad} satırın salonu bulunamadı, alınmaz</b> (Ayarlar → Salonlar'daki numaralara bakın)` : ""}. Yazılışı farklı aynı filmler (ör. "Aile Arasında 2" / "2 AİLE ARASINDA") katalogdaki kayıtla eşleşir; yaşı, süresi, afişi ve fragmanı korunur.</div>`;
}
const vzReadPicks = P => { if (P) document.querySelectorAll("[data-vim]").forEach(s => { P.names[+s.dataset.vim].pick = s.value; }); };

/** yeni program sihirbazı (v5.8) */
function vzNewDlg(opt = {}) {
  const L = vzProgs(), t = today(), last = L[0], defA = opt.a || (last && last.b >= MV.fridayOf(t) ? MV.fridayOf(addDays(last.b, 1)) : MV.fridayOf(t));
  const src0 = L.find(x => x.a < defA) || last;
  const W = { step: 1, kind: "hafta", a: defA, b: addDays(defA, 6), late: src0 ? [...vzLateDays(src0)] : [...MV.LATE_DEF], src: src0 ? src0.id : "", cont: null, contSrc: null,
    paste: "", P: null, repl: true, rows: [], films: [], pend: [], ed: {}, sig: "" };
  const STEPS = ["Tarih", "Devam eden filmler", "Excel'den yapıştır", "Salon & saatler", "Film bilgileri", "Kaydet"];
  const srcP = () => VZD().progs.find(x => x.id === W.src) || null;
  const fb = id => filmById(id) || W.pend.find(x => x.tid === id) || null;
  const fname = id => (fb(id) || {}).name || "?";
  const mediaOf = n => typeof eMediaFor === "function" ? eMediaFor(n) : {};
  const draft = () => ({ id: "_yeni", a: W.a, b: W.b, active: false, lateDays: [...W.late], notes: "", films: W.films, rows: W.rows.map((r, i) => ({ ...r, id: "r" + i })), at: new Date().toISOString() });
  const contFrom = () => { const s = srcP(); W.contSrc = W.src;
    W.cont = !s ? [] : (s.films || []).filter(x => filmById(x.f)).map(x => ({ f: x.f, week: (+x.week || 0) + 1, files: [...(x.files || [])], on: false,
      rows: (s.rows || []).filter(r => r.f === x.f).map(r => ({ hall: r.hall, lang: r.lang || "", times: [...(r.times || [])], late: [...(r.late || [])] })) })); };
  const pendFor = x => { const k = MV.filmKey(x.name); let p = W.pend.find(y => MV.filmKey(y.name) === k);
    if (!p) { p = { tid: "_n" + (W.pend.length + 1), name: x.name, dur: x.dur || 0, format: x.format || "2D", company: x.company || "", lang: (x.lang || "").toLocaleUpperCase("tr-TR"), age: "" }; W.pend.push(p); } return p; };
  /** 2. ve 3. adımdan program satırları (girdiler değişmediyse 4. adımdaki düzeltmeler korunur) */
  const build = () => {
    const sig = JSON.stringify([W.cont, W.P && W.P.rows.length, W.P && W.P.names.map(n => n.pick), W.repl, W.paste]); if (sig === W.sig) return; W.sig = sig;
    const rows = [], films = new Map(), imp = W.P ? W.P.rows.filter(x => x.hall && !x.hall.missing) : [];
    const fidOf = x => { const n = W.P.names.find(y => y.name === x.name); return n && n.pick ? n.pick : pendFor(x).tid; };
    const impF = new Set(imp.map(fidOf));
    for (const c of W.cont.filter(c => c.on)) { films.set(c.f, { f: c.f, week: c.week, files: c.files });
      if (!(W.repl && impF.has(c.f))) for (const r of c.rows) if (r.hall || r.times.length || r.late.length) rows.push({ f: c.f, hall: r.hall, lang: r.lang, times: [...r.times], late: [...r.late] }); }
    for (const x of imp) { const fid = fidOf(x), c = W.cont.find(y => y.f === fid);
      if (!films.has(fid)) films.set(fid, { f: fid, week: x.week || (c ? c.week : fid.startsWith("_n") ? 1 : vzPrevWeek({ id: "_yeni", a: W.a }, fid)), files: c ? c.files : [] });
      else if (x.week) films.get(fid).week = x.week;
      const ex = fb(fid); if (ex && !fid.startsWith("_n")) { const e = W.ed[fid] = W.ed[fid] || {}; if (x.dur && !ex.dur) e.dur = x.dur; if (x.format && !ex.format) e.format = x.format; if (x.company && !ex.company) e.company = x.company; }
      rows.push({ f: fid, hall: x.hall.id, lang: (x.lang || "").toLocaleUpperCase("tr-TR"), times: [...x.times], late: [...(x.late || [])] }); }
    W.films = [...films.values()]; W.rows = rows;
  };
  const hallOpt = cur => `<option value="">— salon</option>${ST().halls.map(h => `<option value="${h.id}" ${h.id === cur ? "selected" : ""}>${esc(h.name)}</option>`).join("")}`;
  const val = (id, k) => { const e = W.ed[id] || {}, f = fb(id) || {}; return e[k] !== undefined ? e[k] : f[k]; };
  const draw = () => {
    const head = `<div class="mh"><b>Yeni vizyon programı</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
      <div class="wzsteps">${STEPS.map((s, i) => `<span class="${i + 1 === W.step ? "on" : i + 1 < W.step ? "ok" : ""}">${i + 1 < W.step ? icInner("tick") : i + 1} ${s}</span>`).join("")}</div>`;
    let inner = "";
    if (W.step === 1) inner = `<div class="seg" id="vn_k" style="grid-template-columns:repeat(3,1fr)"><button data-v="hafta" class="${W.kind === "hafta" ? "on" : ""}">7 gün<small>Cuma – Perşembe</small></button><button data-v="gun" class="${W.kind === "gun" ? "on" : ""}">Tek gün<small>ör. Perşembe özel gösterim</small></button><button data-v="ozel" class="${W.kind === "ozel" ? "on" : ""}">Özel aralık<small>bayram, festival</small></button></div>
      <div class="inl" style="margin-top:12px"><span>Başlangıç</span><input type="date" id="vn_a" value="${W.a}" style="max-width:170px;flex:none"><span>Bitiş</span><input type="date" id="vn_b" value="${W.b}" style="max-width:170px;flex:none"><span class="small" id="vn_i">${DAYS[dow(W.a)]} – ${DAYS[dow(W.b)]}</span></div>
      <div class="vzlate" style="margin-top:12px"><b>Gece seansı günleri</b><div class="seg mini" id="vn_ld">${[1, 2, 3, 4, 5, 6, 0].map(d => `<button data-v="${d}" class="${W.late.includes(d) ? "on" : ""}" aria-pressed="${W.late.includes(d)}">${DSH[d]}</button>`).join("")}</div>
        <span class="small">Excel'deki CUM/CTESİ sütunu ya da Gece saatleri yalnızca bu günlerde satılır.</span></div>
      ${L.length ? `<div class="inl" style="margin-top:12px"><span>Geçen hafta</span><select id="vn_src" style="max-width:300px"><option value="">— yok (boş başla)</option>${L.map(x => `<option value="${x.id}" ${x.id === W.src ? "selected" : ""}>${esc(vzShort(x))} ${x.a.slice(0, 4)}${x.active ? " · satışta" : " · taslak"}</option>`).join("")}</select></div>
        <div class="small" style="margin-top:6px">Sonraki adımda bu programdan devam eden filmleri tıklayıp seçersiniz; salon ve saatleri hazır gelir.</div>` : ""}
      <div class="hint">Program kaydedilince <b>taslak</b> olur: satışı hiç etkilemez, afiş ve ekran çıktısı yapılabilir. Satışa aktarmayı son adımda ya da daha sonra seçersiniz.</div>`;
    if (W.step === 2) { const on = W.cont.filter(c => c.on).length;
      inner = `<div class="inl"><span class="small" style="flex:1">${W.cont.length ? `Geçen haftadan devam eden filmleri tıklayın; salon ve saatleri geçen haftadaki gibi gelir, değiştirebilirsiniz. Hafta numarası bir artar; yaş, süre, afiş ve fragman korunur.` : "Geçen hafta programı seçilmedi."}</span>
        ${W.cont.length ? `<button class="btn sm" id="vw_all">Hepsini seç</button><button class="btn sm" id="vw_none">Hiçbiri</button>` : ""}</div>
      <div class="vwl">${W.cont.map((c, i) => { const f = filmById(c.f) || {}, m = mediaOf(f.name);
        return `<div class="vwc ${c.on ? "on" : ""}"><label class="vwh"><input type="checkbox" data-vwk="${i}" ${c.on ? "checked" : ""}><b>${esc(f.name)}</b><span class="small">${c.week}. hafta olacak${f.age ? " · " + esc(ageInfo(f.age).txt) : ""}${f.dur ? " · " + f.dur + " dk" : ""}${m.poster ? " · afiş var" : ""}</span></label>
        ${c.on ? `<div class="vwr">${c.rows.map((r, j) => `<div class="inl"><select data-vwh="${i}.${j}" aria-label="Salon" style="width:120px;flex:none">${hallOpt(r.hall)}</select><input data-vwl="${i}.${j}" list="vz_langs" value="${esc(r.lang)}" placeholder="Dil" style="width:110px;flex:none" aria-label="Dil">
            <input data-vwt="${i}.${j}" value="${r.times.join(" ")}" placeholder="11:00 13:45" aria-label="Saatler"><input data-vwn="${i}.${j}" value="${r.late.join(" ")}" placeholder="Gece" style="width:90px;flex:none" aria-label="Gece saatleri"><button class="btn sm danger" data-vwx="${i}.${j}" aria-label="Satırı sil">×</button></div>`).join("")}
            <button class="btn sm" data-vwa="${i}">${ic("plus")}Salon</button></div>` : ""}</div>`; }).join("")}</div>
      <datalist id="vz_langs">${VZ_LANG.map(x => `<option value="${x}">`).join("")}</datalist>
      <div class="small" style="margin-top:8px">${on} film seçildi. Excel'de bütün hafta varsa bu adımı boş da geçebilirsiniz: yapıştırılan filmler katalogla kendiliğinden eşleşir.</div>`; }
    if (W.step === 3) inner = `<div class="small">Dağıtımdan gelen Excel tablosunu başlık satırıyla birlikte kopyalayıp yapıştırın; sütun silmenize gerek yok. Kapasite atlanır, HAFTA ve DİL ayrı okunur, CUM/CTESİ sütunu gece seansı olur. Bu adımı boş geçebilirsiniz.</div>
      <textarea id="vw_in" style="min-height:150px;font-family:Consolas,monospace;font-size:12.5px;margin-top:8px" placeholder="SALON  FİLM  SÜRE  HAFTA  DİL  SEANSLAR …  CUM/CTESİ&#10;S1/3D  112  ÖRNEK FİLM  2D  120 DK  1.HAFTA  ALTYAZILI  11:15  13:45 …  23:15">${esc(W.paste)}</textarea>
      <div class="inl" style="margin-top:8px"><button class="btn dark" id="vw_go">Çözümle</button>${W.cont.some(c => c.on) ? `<label class="small"><input type="checkbox" id="vw_rep" ${W.repl ? "checked" : ""}> Devam eden filmler Excel'de de varsa saatleri Excel'den alınsın</label>` : ""}</div>
      <div id="vw_out">${vzParseHTML(W.P)}</div>`;
    if (W.step === 4) inner = `<div class="small">Salon ve saatleri kontrol edin (boşlukla: 11:00 13:45 16:30). Gece saatleri yalnızca ${esc(vzLateName({ lateDays: W.late }))} günleri satılır.</div>
      <div class="tscroll" style="max-height:360px"><table class="ed vnr" style="margin-top:8px"><thead><tr><th>Film</th><th>Salon</th><th>Dil</th><th>Saatler (her gün)</th><th>Gece</th><th></th></tr></thead><tbody>
      ${W.rows.map((r, i) => `<tr><td><select data-vnf="${i}">${W.films.map(x => `<option value="${x.f}" ${x.f === r.f ? "selected" : ""}>${esc(fname(x.f))}</option>`).join("")}</select></td>
        <td><select data-vnh="${i}">${hallOpt(r.hall)}</select></td><td><input data-vnd="${i}" list="vz_langs" value="${esc(r.lang || "")}" style="width:110px"></td>
        <td><input data-vnt="${i}" value="${(r.times || []).join(" ")}" placeholder="11:00 13:45"></td><td><input data-vnl="${i}" value="${(r.late || []).join(" ")}" placeholder="23:15" style="width:90px"></td>
        <td><button class="btn sm danger" data-vnx="${i}" aria-label="Satırı sil">×</button></td></tr>`).join("") || `<tr><td colspan="6" class="small">Satır yok. Geri dönüp film seçin ya da Excel yapıştırın; saatleri sonra salon kartlarından da girebilirsiniz.</td></tr>`}</tbody></table></div>
      <datalist id="vz_langs">${VZ_LANG.map(x => `<option value="${x}">`).join("")}</datalist>
      ${W.films.length ? `<div class="inl" style="margin-top:8px"><button class="btn" id="vn_radd">${ic("plus")}Satır ekle</button></div>` : ""}`;
    if (W.step === 5) { const need = W.films.filter(x => { const f = fb(x.f) || {}, m = mediaOf(val(x.f, "name")); return x.f.startsWith("_n") || !val(x.f, "dur") || !val(x.f, "age") || !m.poster; }), ok = W.films.length - need.length;
      inner = `<div class="small">Yeni filmlerin ve bilgisi eksik filmlerin süresini, yaş sınıfını, dilini girin; afiş ve fragmanı şimdi ya da sonra Ekran'dan ekleyin. Bilgiler filmin kendisine yazılır, sonraki haftalarda yeniden sorulmaz.</div>
      ${need.length ? `<div class="tscroll" style="max-height:380px"><table class="ed vnr" style="margin-top:8px"><thead><tr><th>Film</th><th>Süre</th><th>Yaş</th><th>Dil</th><th>Format</th><th>Afiş / fragman</th></tr></thead><tbody>
        ${need.map(x => { const id = x.f, nw = id.startsWith("_n"), m = mediaOf(val(id, "name"));
          return `<tr><td>${nw ? `<input data-vfi="${id}.name" value="${esc(val(id, "name"))}" aria-label="Film adı"><span class="pill">yeni</span>` : `<b>${esc(val(id, "name"))}</b>`}</td>
          <td><input data-vfi="${id}.dur" type="number" min="0" max="400" value="${val(id, "dur") || ""}" style="width:70px" aria-label="Süre"></td>
          <td><select data-vfi="${id}.age" aria-label="Yaş">${AGES.map(a => `<option value="${a}" ${a === (val(id, "age") || "") ? "selected" : ""}>${a || "—"}</option>`).join("")}</select></td>
          <td><input data-vfi="${id}.lang" list="vz_langs" value="${esc(val(id, "lang") || "")}" style="width:110px" aria-label="Dil"></td><td><input data-vfi="${id}.format" list="vz_fmts" value="${esc(val(id, "format") || "")}" style="width:60px" aria-label="Format"></td>
          <td class="inl"><button class="btn sm ${m.poster ? "ok" : ""}" data-vfm="${id}|poster">${m.poster ? "Afiş" + okMark() : "Afiş seç"}</button><button class="btn sm ${m.trailer ? "ok" : ""}" data-vfm="${id}|trailer">${m.trailer ? "Fragman" + okMark() : "Fragman"}</button></td></tr>`; }).join("")}</tbody></table></div>`
        : alertBox("ok", "Bütün filmlerin süresi, yaşı ve afişi tamam.")}
      ${ok && need.length ? `<div class="small" style="margin-top:6px">${ok} filmin bilgileri tamam.</div>` : ""}
      <datalist id="vz_langs">${VZ_LANG.map(x => `<option value="${x}">`).join("")}</datalist><datalist id="vz_fmts">${VZ_FMT.map(x => `<option value="${x}">`).join("")}</datalist>`; }
    if (W.step === 6) { const p = draft(), all = MV.checks(p, vzInfo, vzBH()), files = all.filter(x => x.k === "dosya"), iss = all.filter(x => x.k !== "dosya"), cl = iss.filter(x => x.k === "cakisma").length, sh = iss.filter(x => x.k === "temizlik").length;
      const nS = p.rows.reduce((a, r) => a + (r.times || []).length, 0), nw = W.films.filter(x => x.f.startsWith("_n")).length;
      inner = `<table class="ed cmp"><tbody><tr><td class="small">Tarih</td><td><b>${esc(vzRangeText(p))}</b></td></tr><tr><td class="small">Filmler</td><td><b>${p.films.length}</b>${nw ? ` (${nw} yeni)` : ""} ${esc(p.films.map(x => fname(x.f)).join(", "))}</td></tr>
        <tr><td class="small">Seans satırı</td><td><b>${p.rows.length}</b> satır · günde ${nS} seans</td></tr><tr><td class="small">Gece seansı günleri</td><td>${esc(vzLateName(p))}</td></tr></tbody></table>
        ${iss.length ? `<ul class="ekw vziss" style="margin-top:10px">${iss.slice(0, 8).map(x => `<li class="${x.k === "cakisma" ? "warn" : x.k === "temizlik" ? "short" : "info"}">${ic(x.k === "cakisma" ? "warn" : "info")}<span>${esc(((hallById(x.hall || (p.rows.find(r => r.id === x.row) || {}).hall) || {}).name || "Salon ?") + ": " + x.msg)}</span></li>`).join("")}${iss.length > 8 ? `<li class="info"><span>… ${iss.length - 8} uyarı daha</span></li>` : ""}</ul>`
          : p.rows.length ? alertBox("ok", "Kontrol tamam: çakışma yok.") : alertBox("info", "Seans girilmedi. Taslak kaydedip saatleri salon kartlarından seçebilirsiniz.")}
        ${files.length ? `<div class="small muted" style="margin-top:6px">Hatırlatma: film dosyası (DCP) işaretleri bu programda boş; satışı ve afişi etkilemez, isterseniz Filmler → Ayrıntılar'dan işaretlersiniz.</div>` : ""}
        <div class="small" style="margin-top:8px">${cl ? `${cl} çakışma · ` : ""}${sh ? `${sh} seans arası temizliğe yetmiyor · ` : ""}<b>Taslak</b> satışı etkilemez; afiş, ekran ve A4 çıktısı taslaktan da yapılır.</div>`; }
    modal(head + `<div class="wzb">${inner}</div>
      <div class="row2 wrap" style="margin-top:14px">${W.step > 1 ? `<button class="btn" id="vn_back">Geri</button>` : ""}${W.step < 6 ? `<button class="btn dark" id="vn_next">İleri</button>`
        : `<button class="btn" id="vn_save">Taslak kaydet</button><button class="btn" id="vn_afis">${ic("monitor")}Taslak kaydet ve afiş yap</button><button class="btn green" id="vn_live" ${W.rows.length ? "" : "disabled"}>${ic("check")}Kaydet ve satışa aktar</button>`}</div>`, 900);
    bindStep();
  };
  const collect = () => {
    if (W.step === 1) { W.a = $("#vn_a").value; W.b = $("#vn_b").value; const s = $("#vn_src") ? $("#vn_src").value : ""; W.src = s; if (W.contSrc !== s || !W.cont) contFrom(); }
    if (W.step === 2) W.cont.forEach((c, i) => c.rows.forEach((r, j) => { const q = k => $(`[data-${k}="${i}.${j}"]`); if (!q("vwh")) return;
      r.hall = q("vwh").value; r.lang = q("vwl").value.trim().toLocaleUpperCase("tr-TR"); r.times = vzT(q("vwt").value); r.late = vzT(q("vwn").value); }));
    if (W.step === 3) { W.paste = $("#vw_in").value; vzReadPicks(W.P); if ($("#vw_rep")) W.repl = $("#vw_rep").checked; }
    if (W.step === 4) W.rows.forEach((r, i) => { r.f = $(`[data-vnf="${i}"]`).value; r.hall = $(`[data-vnh="${i}"]`).value; r.lang = $(`[data-vnd="${i}"]`).value.trim().toLocaleUpperCase("tr-TR"); r.times = vzT($(`[data-vnt="${i}"]`).value); r.late = vzT($(`[data-vnl="${i}"]`).value); });
    if (W.step === 5) document.querySelectorAll("[data-vfi]").forEach(e => { const [id, k] = e.dataset.vfi.split("."), v = k === "dur" ? Math.max(0, Math.min(400, +e.value || 0)) : k === "age" ? e.value : e.value.trim();
      const tgt = id.startsWith("_n") ? fb(id) : (W.ed[id] = W.ed[id] || {}); if (!tgt) return; tgt[k] = k === "lang" || k === "format" ? String(v).toLocaleUpperCase("tr-TR") : v; });
  };
  const finish = mode => {
    collect(); const map = {};
    for (const x of W.pend) { if (!W.films.some(y => y.f === x.tid)) continue; const m = MV.matchFilm(x.name, ST().films, 2);
      if (m) { map[x.tid] = m.f.id; continue; }
      const f = { id: uid("f"), name: x.name.trim() || "Film", dur: +x.dur || 0, age: x.age || "", format: x.format || "2D", lang: x.lang || "TÜRKÇE", company: x.company || "" }; ST().films.push(f); map[x.tid] = f.id; }
    for (const [id, e] of Object.entries(W.ed)) { const f = filmById(id); if (f) for (const [k, v] of Object.entries(e)) if (v !== "" && v != null) f[k] = v; }
    const fid = id => map[id] || id, p = draft(); p.id = uid("v");
    p.films = W.films.map(x => ({ f: fid(x.f), week: +x.week || 0, files: [...(x.files || [])] })).filter((x, i, a) => a.findIndex(y => y.f === x.f) === i);
    p.rows = W.rows.filter(r => r.f && (r.hall || r.times.length || r.late.length)).map(r => ({ id: uid("r"), hall: r.hall, f: fid(r.f), lang: r.lang || "", times: r.times || [], late: r.late || [] }));
    p.active = mode === "live"; VZD().progs.push(p); VZP = p.id; VZT = "program"; saveST();
    vzSave(p, `Vizyon programı oluşturuldu: ${vzRangeText(p)} · ${p.films.length} film, ${p.rows.length} satır${p.active ? " · satışa aktarıldı" : " · taslak"}`); closeModal();
    if (mode === "afis") return vzToPoster(p);
    drawVz(); toast(p.active ? (MV.covers(p, today()) ? "Satışta: bugünün seansları vizyondan geliyor" : `Satışa aktarıldı; ${dd(p.a)}'den itibaren geçerli`) : "Taslak kaydedildi; satış etkilenmedi", 4500);
  };
  const bindStep = () => {
    if ($("#vn_back")) $("#vn_back").onclick = () => { collect(); W.step--; draw(); };
    if ($("#vn_next")) $("#vn_next").onclick = () => { collect();
      if (W.step === 1) { if (!W.a || !W.b) return toast("Tarihleri seçin"); if (W.b < W.a) return toast("Bitiş başlangıçtan önce olamaz"); }
      if (W.step === 3) { if (W.paste.trim() && !W.P) { W.P = vzParse(W.paste); } build(); if (!W.rows.length && !W.films.length) toast("Henüz film yok: devam eden film seçin ya da Excel yapıştırın", 4000); }
      W.step++; draw(); };
    if ($("#vn_save")) $("#vn_save").onclick = () => finish("draft");
    if ($("#vn_afis")) $("#vn_afis").onclick = () => finish("afis");
    if ($("#vn_live")) $("#vn_live").onclick = () => finish("live");
    if (W.step === 1) {
      const info = () => { const a = $("#vn_a").value, b = $("#vn_b").value; $("#vn_i").textContent = a && b ? `${DAYS[dow(a)]} – ${DAYS[dow(b)]}` : ""; };
      const fix = () => { const a = $("#vn_a").value; if (!a) return; if (W.kind === "hafta") $("#vn_b").value = addDays(a, 6); if (W.kind === "gun") $("#vn_b").value = a; info(); };
      document.querySelectorAll("#vn_k button").forEach(b => b.onclick = () => { W.kind = b.dataset.v; document.querySelectorAll("#vn_k button").forEach(x => x.classList.toggle("on", x === b)); fix(); });
      document.querySelectorAll("#vn_ld button").forEach(b => b.onclick = () => { const d = +b.dataset.v; W.late = W.late.includes(d) ? W.late.filter(x => x !== d) : [...W.late, d]; b.classList.toggle("on"); b.setAttribute("aria-pressed", W.late.includes(d)); });
      $("#vn_a").onchange = fix; $("#vn_b").onchange = info;
    }
    if (W.step === 2) {
      bind("[data-vwk]", "onchange", e => { collect(); W.cont[+e.dataset.vwk].on = e.checked; draw(); });
      if ($("#vw_all")) $("#vw_all").onclick = () => { collect(); W.cont.forEach(c => { c.on = true; }); draw(); };
      if ($("#vw_none")) $("#vw_none").onclick = () => { collect(); W.cont.forEach(c => { c.on = false; }); draw(); };
      bind("[data-vwx]", "onclick", e => { collect(); const [i, j] = e.dataset.vwx.split(".").map(Number); W.cont[i].rows.splice(j, 1); draw(); });
      bind("[data-vwa]", "onclick", e => { collect(); W.cont[+e.dataset.vwa].rows.push({ hall: "", lang: "", times: [], late: [] }); draw(); });
    }
    if (W.step === 3) $("#vw_go").onclick = () => { collect(); const old = W.P; W.P = W.paste.trim() ? vzParse(W.paste) : null;
      if (old && W.P) for (const n of W.P.names) { const o = old.names.find(y => y.name === n.name); if (o) n.pick = o.pick; }
      $("#vw_out").innerHTML = vzParseHTML(W.P); };
    if (W.step === 4) {
      if ($("#vn_radd")) $("#vn_radd").onclick = () => { collect(); const used = new Set(W.rows.map(r => r.f)), f = W.films.find(x => !used.has(x.f)) || W.films[0]; W.rows.push({ f: f.f, hall: "", lang: "", times: [], late: [] }); draw(); };
      bind("[data-vnx]", "onclick", e => { collect(); W.rows.splice(+e.dataset.vnx, 1); draw(); });
    }
    if (W.step === 5) bind("[data-vfm]", "onclick", e => { collect(); const [id, kind] = e.dataset.vfm.split("|"), n = val(id, "name"); if (!n) return;
      eChoose(fkey(n), kind, () => draw()); });
  };
  contFrom(); draw();
}
/** taslak ya da satıştaki program için afiş: Ekran'daki film şablonları saatleri bu programdan alır */
function vzToPoster(p) {
  if (!mod("ekran")) { drawVz(); return toast("Ekran içerikleri modülü kapalı (Ayarlar → Görünüm ve modüller)", 5000); }
  const E = EST(); E.fsrc = p.id; E.fday = ""; E.vzProg = p.id; if (!["dikey", "yatay", "izgara", "vitrin", "program"].includes(E.tpl)) E.tpl = "dikey";
  if (E.src === "ext") E.src = "local"; saveST(); go("ekran"); toast(`Afiş saatleri: ${vzShort(p)} programı${p.active ? "" : " (taslak)"}`, 4000);
}
/** var olan programa metinden / Excel'den satır ekler */
function vzTextDlg(p) {
  let P = null;
  modal(`<div class="mh"><b>Excel'den / metinden doldur</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <div class="small">Dağıtımdan gelen Excel tablosunu başlık satırıyla yapıştırın ya da "SALON 1 / Film (135 dk) 11:00 13:45" gibi yazın.</div>
    <textarea id="vt_in" style="min-height:150px;font-family:Consolas,monospace;font-size:12.5px;margin-top:8px"></textarea>
    <div class="inl" style="margin-top:8px"><button class="btn dark" id="vt_go">Çözümle</button><label class="small"><input type="checkbox" id="vt_rep" checked> Programda aynı film ve salon varsa saatleri yapıştırılanla değiştir</label></div><div id="vt_out"></div>`, 900);
  $("#vt_go").onclick = () => {
    P = vzParse($("#vt_in").value); const ok = P.rows.filter(x => x.hall && !x.hall.missing);
    $("#vt_out").innerHTML = vzParseHTML(P) + (ok.length ? `<div class="row2" style="margin-top:10px;max-width:360px"><button class="btn green" id="vt_ok">${ok.length} satırı programa ekle</button></div>` : "");
    if ($("#vt_ok")) $("#vt_ok").onclick = () => { vzReadPicks(P); const rep = $("#vt_rep").checked; let nf = 0, nr = 0;
      const fidOf = x => { const n = P.names.find(y => y.name === x.name); return n && n.pick ? n.pick : vzCatalog(x.name, x.dur, x).id; };
      const add = ok.map(x => ({ x, f: fidOf(x) }));
      if (rep) { const keys = new Set(add.map(o => o.f + "|" + o.x.hall.id)); const before = (p.rows || []).length; p.rows = (p.rows || []).filter(r => !keys.has(r.f + "|" + r.hall)); nr = before - p.rows.length; }
      for (const { x, f } of add) { const fl = (p.films = p.films || []).find(y => y.f === f);
        if (!fl) { p.films.push({ f, week: x.week || vzPrevWeek(p, f), files: [] }); nf++; } else if (x.week) fl.week = x.week;
        const ff = filmById(f); if (ff) { if (x.dur && !ff.dur) ff.dur = x.dur; if (x.format && !ff.format) ff.format = x.format; if (x.company && !ff.company) ff.company = x.company; }
        (p.rows = p.rows || []).push({ id: uid("r"), hall: x.hall.id, f, lang: (x.lang || "").toLocaleUpperCase("tr-TR"), times: x.times, late: x.late || [] }); }
      saveST(); vzSave(p, `Vizyon Excel'den dolduruldu: ${add.length} satır, ${nf} yeni film${nr ? `, ${nr} eski satır değişti` : ""}`); closeModal(); drawVz(); toast(`${add.length} satır eklendi${nr ? `, ${nr} eski satırın yerine` : ""}`); };
  };
}
/** programı bir sonraki döneme (haftalıkta sonraki Cuma–Perşembe) taslak olarak kopyalar */
function vzNextWeek(p) {
  const n = Math.round((new Date(p.b + "T12:00") - new Date(p.a + "T12:00")) / 864e5), a = addDays(p.b, 1), b = addDays(a, n);
  const go1 = () => { const c = MV.copyFrom(p, true, () => uid("r")), q = { id: uid("v"), a, b, active: false, lateDays: [...vzLateDays(p)], notes: "", films: c.films, rows: c.rows, at: new Date().toISOString() };
    VZD().progs.push(q); VZP = q.id; vzSave(q, `Vizyon sonraki döneme kopyalandı: ${vzRangeText(p)} → ${vzRangeText(q)} (taslak)`); drawVz();
    toast(`${vzShort(q)} taslağı hazır: devam etmeyen filmleri çıkarın, saatleri düzeltin`, 5000); };
  const ex = VZD().progs.find(x => x.a === a && x.b === b);
  if (ex) return confirmBox(`${vzRangeText(ex)} için zaten program var. Yine de yeni bir taslak oluşturulsun mu?`, go1, { yes: "Oluştur", cls: "dark" });
  go1();
}
/* ---------- v5.8: aynı filmin çift kayıtları ---------- */
/** others → keep: programlar, sabit program, ekran medyası ve seçimleri keep'e taşınır; boş bilgiler tamamlanır */
function vzMerge(keep, others) {
  const ids = new Set(others.map(f => f.id)), M = E_MEDIA(), kk = fkey(keep.name), E = EST();
  for (const o of others) { for (const k of ["dur", "age", "format", "lang", "company", "molaAt", "credits"]) if ((keep[k] === undefined || keep[k] === "" || keep[k] === 0) && o[k] !== undefined && o[k] !== "") keep[k] = o[k];
    if ((!keep.cw || !keep.cw.length) && o.cw && o.cw.length) keep.cw = [...o.cw];
    const om = M[fkey(o.name)]; if (om) { const km = M[kk] = M[kk] || {}; for (const [k, v] of Object.entries(om)) if (km[k] === undefined) km[k] = v; delete M[fkey(o.name)]; }
    if (E.one === fkey(o.name)) E.one = kk; E.films = [...new Set((E.films || []).map(x => x === fkey(o.name) ? kk : x))]; }
  for (const p of VZD().progs) { const fl = []; for (const x of p.films || []) { const f = ids.has(x.f) ? keep.id : x.f, y = fl.find(z => z.f === f);
      if (y) { y.week = Math.max(+y.week || 0, +x.week || 0); y.files = [...new Set([...(y.files || []), ...(x.files || [])])]; } else fl.push({ ...x, f }); }
    p.films = fl; for (const r of p.rows || []) if (ids.has(r.f)) r.f = keep.id; }
  for (const L of Object.values(ST().schedule || {})) for (const x of L || []) if (ids.has(x.film)) x.film = keep.id;
  ST().films = ST().films.filter(f => !ids.has(f.id)); saveST(); vzSave(null, `Filmler birleştirildi: ${others.map(f => f.name).join(", ")} → ${keep.name}`);
}
function vzDupDlg() {
  const G = MV.dupGroups(ST().films), dirty = ST().films.filter(f => { const c = MV.cleanName(f.name).name; return c && c !== f.name.trim() && !G.some(g => g.includes(f)); });
  const draw = () => {
    const G2 = MV.dupGroups(ST().films), D2 = ST().films.filter(f => { const c = MV.cleanName(f.name).name; return c && c !== f.name.trim() && !G2.some(g => g.includes(f)); });
    modal(`<div class="mh"><b>Aynı film olabilecek kayıtlar</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
      <div class="small">Yazılışı farklı olduğu için ayrı kaydedilmiş filmler. Birleştirilince programlardaki satırlar, yaş, süre, afiş ve fragman tek filmde toplanır. Geçmiş satış kayıtları değişmez.</div>
      ${G2.map((g, i) => `<div class="sbox" style="margin-top:10px"><div class="small">Hangi ad kalsın?</div>${g.map((f, j) => { const m = eMediaFor(f.name);
        return `<label class="modc"><input type="radio" name="vdg_${i}" value="${f.id}" ${j === 0 ? "checked" : ""}><b>${esc(f.name)}</b><span class="small">${[f.dur ? f.dur + " dk" : "", f.age ? ageInfo(f.age).txt : "", m.poster ? "afiş var" : "", m.trailer ? "fragman var" : ""].filter(Boolean).join(" · ") || "bilgi yok"}</span></label>`; }).join("")}
        <button class="btn sm dark" data-vdm="${i}" style="margin-top:6px">Birleştir (${g.length} kayıt → 1)</button></div>`).join("")}
      ${D2.length ? `<div class="sbox" style="margin-top:10px"><div class="small">Adında hafta ya da dil yazan filmler:</div>${D2.map(f => `<div class="inl" style="margin-top:4px"><span style="flex:1"><b>${esc(f.name)}</b> → ${esc(MV.cleanName(f.name).name)}</span><button class="btn sm" data-vdr="${f.id}">Adı düzelt</button></div>`).join("")}</div>` : ""}
      ${!G2.length && !D2.length ? alertBox("ok", "Çift kayıt kalmadı.") : ""}`, 680);
    bind("[data-vdm]", "onclick", e => { const g = G2[+e.dataset.vdm], id = (document.querySelector(`[name="vdg_${e.dataset.vdm}"]:checked`) || {}).value, keep = g.find(f => f.id === id) || g[0];
      vzMerge(keep, g.filter(f => f !== keep)); toast(`Birleştirildi: ${keep.name}`); draw(); });
    bind("[data-vdr]", "onclick", e => { const f = filmById(e.dataset.vdr); if (!f) return; const n = MV.cleanName(f.name).name, M = E_MEDIA(), ok = fkey(f.name);
      if (M[ok] && !M[fkey(n)]) { M[fkey(n)] = M[ok]; delete M[ok]; } logAct("vizyon", `Film adı: ${f.name} → ${n}`); f.name = n; vzFilmSave(); draw(); });
  };
  if (!G.length && !dirty.length) return toast("Katalogda çift kayıt görünmüyor");
  draw();
}
