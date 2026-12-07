/* ===== AYARLAR → Salonlar (v5.7'de ayarlar.js'ten ayrıldı): salon düzenleyici, koltuk araçları ===== */
/* ---------- Salonlar ---------- */
const EH = { tool: "seat", zoom: 1 };
AT.salon = () => {
  if (!AHALL || !hallById(AHALL)) AHALL = ST().halls[0] && ST().halls[0].id;
  const h = hallById(AHALL);
  $("#abody").innerHTML = `<div class="hedit"><div><div class="hlist">${ST().halls.map(x => `<button data-h="${x.id}" class="${x.id === AHALL ? "on" : ""}">${esc(x.name)}<small>${hallSeatCount(x)} koltuk</small></button>`).join("")}</div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px"><button class="btn dark" id="h_new">＋ Yeni salon (sihirbaz)</button><button class="btn" id="h_tpl">Örnek 5 salonu ekle</button></div>
    <div class="hint">Örnek salonlar: programla gelen 5 salonluk şablon. Kendi salonlarınızı sihirbazla oluşturun.</div></div><div id="hed">${h ? "" : `<div class="sbox">Salon yok. "Yeni salon" ile başlayın.</div>`}</div></div>`;
  bind(".hlist button", "onclick", e => { AHALL = e.dataset.h; AT.salon(); });
  $("#h_new").onclick = hallWizard;
  $("#h_tpl").onclick = () => confirmBox("Örnek 5 salon (Salon 1–5, şablon düzen ve seanslar) listeye eklensin mi?", () => {
    for (const t of DEF.halls) { const n = clone(t); const exists = hallById(n.id); if (exists) { n.id = uid("h"); n.name += " (örnek)"; } ST().schedule[n.id] = (n.times || []).map(x => ({ t: x, film: "", lang: "" })); delete n.times; ST().halls.push(n); }
    saveST(); logAct("salon", "Örnek salonlar eklendi"); AT.salon(); }, { yes: "Ekle", cls: "dark" });
  if (h) drawHallEditor(h);
};
/* salon yardımcıları: src/mantik/koltuk.js (kapalı koltuk çift olamaz; tek sayılı sırada çift kur / çöz tutarlı) */
const hallClean = h => MK.cleanHall(h);
const togglePair = (h, rows, ri, ci) => MK.togglePair(h, ri, ci);
const pairRow = (h, rows, ri) => MK.pairRow(h, ri);
function rowNames(n, scheme) { const out = []; for (let i = 0; i < n; i++) out.push(scheme === "num" ? String(i + 1) : i < 26 ? String.fromCharCode(65 + i) : String.fromCharCode(65 + Math.floor(i / 26) - 1) + String.fromCharCode(65 + i % 26)); return out; }
const schemeOf = h => h.rows.length && /^\d+$/.test(h.rows[h.rows.length - 1].r) ? "num" : "abc";
function drawHallEditor(h) {
  const rows = hallRows(h), blk = new Set(h.blocked || []), vip = new Set(h.vip || []), dis = new Set(h.dis || []), bed = new Set(h.bed || []), meta = seatMeta(h);
  const cs = Math.round(Math.max(16, Math.min(34, 760 / (h.width + 2))) * EH.zoom);
  let g = `<div class="egrid" style="grid-template-columns:repeat(${h.width + 2},${cs}px);grid-auto-rows:${cs}px">`;
  rows.forEach((r, ri) => {
    const ciOf = {}; r.cells.forEach((c, ci) => { if (c) ciOf[c.id] = ci; });
    g += `<div class="rl" data-r="${ri}" title="${EH.tool === "pair" || EH.tool === "bed" ? "Bütün sırayı değiştir" : "Sıra adını değiştir"}">${esc(r.r)}</div>`;
    r.cells.forEach((c, ci) => { const p = c && meta.pair[c.id];
      const cls = !c ? "empty" : [blk.has(c.id) ? "blk" : vip.has(c.id) ? "vip" : dis.has(c.id) ? "dis" : bed.has(c.id) ? "bed" : "", p ? (ciOf[c.id] < ciOf[p] ? "pl" : "pr") : ""].join(" ");
      g += `<div class="ec ${cls}" data-p="${ri}|${ci}">${c ? (blk.has(c.id) ? "×" : dis.has(c.id) ? "♿" : c.n) : ""}</div>`; });
    g += `<div class="rl" data-r="${ri}">${esc(r.r)}</div>`;
    if (r.gapAfter) g += `<div class="gp"></div>`;
  });
  g += `</div><div class="perde" style="width:${(h.width + 2) * (cs + 3)}px;margin:10px auto 0">PERDE</div><div class="mside" style="width:${(h.width + 2) * (cs + 3)}px;margin:4px auto 0;text-align:${h.stairs === "R" ? "right" : h.stairs === "B" ? "center" : "left"}">${stairsText(h)}</div>`;
  const T = seatTypes(), tools = [["seat", "Koltuk / boşluk"], ["blk", "✕ Kapalı"], ["dis", `♿ ${T.dis.name}`], ["vip", `★ ${T.vip.name}`], ["bed", `${ic("bed")} ${T.bed.name}`], ["pair", `${ic("pair")} ${T.pair.name}`], ["gap", "Sıra arası boşluk"]];
  const np = (h.pairs || []).length, nb = (h.bed || []).length;
  $("#hed").innerHTML = `<div class="sbox" style="max-width:none">
   <div class="sgrid fl" style="grid-template-columns:2fr 1fr 1.3fr 1.3fr"><div><label>Salon adı</label><input id="he_n" value="${esc(h.name)}"></div><div><label>Salon no</label><input id="he_no" type="number" min="1" value="${h.no || ""}"></div>
    <div><label>1 numaralı koltuk</label><select id="he_dir"><option value="LTR" ${h.dir === "LTR" ? "selected" : ""}>Solda (perdeye bakarken)</option><option value="RTL" ${h.dir === "RTL" ? "selected" : ""}>Sağda (perdeye bakarken)</option></select></div>
    <div><label>Merdiven</label><select id="he_st"><option value="L" ${h.stairs === "L" ? "selected" : ""}>Sol taraf</option><option value="R" ${h.stairs === "R" ? "selected" : ""}>Sağ taraf</option><option value="B" ${h.stairs === "B" ? "selected" : ""}>Her iki taraf</option></select></div></div>
   <div class="inl" style="margin:12px 0 8px"><b>${hallSeatCount(h)} satışa açık koltuk</b><span class="small">· ${h.rows.length} sıra · genişlik ${h.width}${nb ? ` · ${nb} ${esc(T.bed.name.toLocaleLowerCase("tr-TR"))}` : ""}${np ? ` · ${np} ${esc(T.pair.name.toLocaleLowerCase("tr-TR"))}` : ""}</span><span style="flex:1"></span>
    <button class="btn sm" id="ez_o">－</button><button class="btn sm" id="ez_i">＋</button></div>
   <div class="tools">${tools.map(([k, l]) => `<button data-t="${k}" class="${EH.tool === k ? "on" : ""}">${l}</button>`).join("")}</div>
   <div class="tools"><button data-sz="rowTop">＋ Arka sıra</button><button data-sz="rowBot">＋ Ön sıra</button><button data-sz="delTop">− Arka sıra</button><button data-sz="delBot">− Ön sıra</button>
    <button data-sz="colL">＋ Sol sütun</button><button data-sz="colR">＋ Sağ sütun</button><button data-sz="delL">− Sol sütun</button><button data-sz="delR">− Sağ sütun</button>
    <button data-sz="ren">Sıraları yeniden adlandır</button></div>
   <div class="escroll">${g}</div>
   <div class="hint">Araç seçip hücrelere dokunun. "Koltuk / boşluk" hücreyi koltuk ya da koridor yapar (numaralar kendiliğinden yeniden dizilir). Sıra adına dokunarak adını değiştirebilirsiniz. "Sıra arası boşluk" aracında bir sıraya dokunmak, o sıranın önüne geniş boşluk koyar/kaldırır.<br>
     <b>${esc(T.bed.name)}</b>: koltuğa dokunun (sıra adına dokunursanız bütün sıra). <b>${esc(T.pair.name)}</b>: koltuğa dokunun, sağındaki koltukla birleşir; çiftteki koltuğa tekrar dokunmak ayırır; sıra adına dokunmak bütün sırayı ikişer ikişer çift yapar. Ek ücretler: Ayarlar → Fiyat & Tarife → Koltuk tipleri.</div>
   <div class="row2" style="margin-top:12px;max-width:760px"><button class="btn" id="he_dup">Kopyasını oluştur</button><button class="btn" id="he_cpf">Yerleşimi başka salondan al…</button><button class="btn danger" id="he_del">Salonu sil</button></div></div>`;
  const ch = () => { hallClean(h); saveST(); drawHallEditor(h); };
  $("#he_n").onchange = e => { h.name = e.target.value.trim() || h.name; saveST(); AT.salon(); };
  $("#he_no").onchange = e => { h.no = +e.target.value || h.no; saveST(); };
  $("#he_dir").onchange = e => { h.dir = e.target.value; ch(); };
  $("#he_st").onchange = e => { h.stairs = e.target.value; ch(); };
  $("#ez_o").onclick = () => { EH.zoom = Math.max(0.5, EH.zoom - 0.15); drawHallEditor(h); }; $("#ez_i").onclick = () => { EH.zoom = Math.min(2, EH.zoom + 0.15); drawHallEditor(h); };
  bind("#hed .tools [data-t]", "onclick", e => { EH.tool = e.dataset.t; drawHallEditor(h); });
  bind("#hed .egrid .ec", "onclick", e => {
    const [ri, ci] = e.dataset.p.split("|").map(Number), row = h.rows[ri], c = rows[ri].cells[ci];
    if (EH.tool === "gap") { togGap(h, row.r); return ch(); }
    if (EH.tool === "seat") { const a = row.cells.split(""); a[ci] = a[ci] === "1" ? "0" : "1"; row.cells = a.join(""); return ch(); }
    if (EH.tool === "pair") { const r = togglePair(h, rows, ri, ci); if (r !== true) return toast(r); return ch(); }
    if (!c) return toast("Önce burayı koltuk yapın");
    const k = EH.tool === "blk" ? "blocked" : EH.tool, arr = h[k] = h[k] || []; const i = arr.indexOf(c.id); if (i >= 0) arr.splice(i, 1); else { arr.push(c.id); for (const o of ["blocked", "vip", "dis", "bed"]) if (o !== k) h[o] = (h[o] || []).filter(x => x !== c.id); }
    ch();
  });
  bind("#hed .egrid .rl", "onclick", e => { const ri = +e.dataset.r, row = h.rows[ri]; if (EH.tool === "gap") { togGap(h, row.r); return ch(); }
    if (EH.tool === "pair") { pairRow(h, rows, ri); return ch(); }
    if (EH.tool === "bed") { const ids = rows[ri].cells.filter(Boolean).map(c => c.id), all = ids.every(id => (h.bed || []).includes(id));
      h.bed = (h.bed || []).filter(x => !ids.includes(x)); if (!all) { h.bed.push(...ids); for (const o of ["vip", "dis"]) h[o] = (h[o] || []).filter(x => !ids.includes(x)); } return ch(); }
    askText("Sıra adı:", row.r, v => { if (!v) return; if (h.rows.some(r => r !== row && r.r === v)) return toast("Bu adla başka sıra var"); const old = row.r; row.r = v; renameRowIds(h, { [old]: v }); ch(); }); });
  bind("#hed [data-sz]", "onclick", e => {
    const k = e.dataset.sz, sc = schemeOf(h), names = new Set(h.rows.map(r => r.r));
    const nextName = () => { let i = h.rows.length; for (;;) { const n = rowNames(i + 1, sc)[i]; if (!names.has(n)) return n; i++; } };
    if (k === "rowTop") h.rows.unshift({ r: nextName(), cells: "1".repeat(h.width) });
    if (k === "rowBot") { h.rows.push({ r: "_", cells: "1".repeat(h.width) }); renameRows(h, sc); }
    if (k === "delTop" && h.rows.length > 1) h.rows.shift();
    if (k === "delBot" && h.rows.length > 1) { h.rows.pop(); }
    if (k === "colL") { h.width++; h.rows.forEach(r => r.cells = "0" + r.cells); }
    if (k === "colR") { h.width++; h.rows.forEach(r => r.cells += "0"); }
    if (k === "delL" && h.width > 1) { h.width--; h.rows.forEach(r => r.cells = r.cells.slice(1)); }
    if (k === "delR" && h.width > 1) { h.width--; h.rows.forEach(r => r.cells = r.cells.slice(0, -1)); }
    if (k === "ren") return confirmBox("Sıralar perdeye en yakından başlayarak yeniden adlandırılsın mı?", null, { html: `<div class="row2" style="margin-top:12px"><button class="btn" id="rn_a">A, B, C…</button><button class="btn" id="rn_n">1, 2, 3…</button></div>`, yes: "Kapat", cls: "" }) || setTimeout(() => {
      $("#rn_a").onclick = () => { renameRows(h, "abc"); $("#mc").classList.remove("on"); ch(); }; $("#rn_n").onclick = () => { renameRows(h, "num"); $("#mc").classList.remove("on"); ch(); }; }, 0);
    ch();
  });
  $("#he_cpf").onclick = () => { const others = ST().halls.filter(x => x.id !== h.id); if (!others.length) return toast("Başka salon yok");
    confirmBox(`${h.name} yerleşimi hangi salondan alınsın? Sıralar, koridorlar, kapalı / VIP / engelli / yataklı / çift koltuklar ve numaralama yönü kopyalanır; adı, numarası ve seansları değişmez.`, null, { yes: "Kapat", cls: "", html: `<div class="row2 wrap" style="margin-top:10px">${others.map(x => `<button class="btn" data-lf="${x.id}">${esc(x.name)} <small>(${hallSeatCount(x)})</small></button>`).join("")}</div>` });
    setTimeout(() => bind("[data-lf]", "onclick", e => { const src = hallById(e.dataset.lf); for (const k of ["width", "dir", "stairs", "rows", "gaps", "blocked", "vip", "dis", "bed", "pairs"]) h[k] = clone(src[k] !== undefined ? src[k] : (k === "width" ? h.width : []));
      hallClean(h); saveST(); logAct("salon", `${h.name} yerleşimi ${src.name} salonundan alındı`); $("#mc").classList.remove("on"); AT.salon(); }), 0); };
  $("#he_dup").onclick = () => { const n = clone(h); n.id = uid("h"); n.name += " (kopya)"; ST().halls.push(n); ST().schedule[n.id] = clone(seansList(h.id)); AHALL = n.id; saveST(); AT.salon(); };
  $("#he_del").onclick = () => confirmBox(`${h.name} silinsin mi? Seans programı da silinir. Eski satış kayıtları kalır.`, () => { ST().halls = ST().halls.filter(x => x !== h); delete ST().schedule[h.id]; AHALL = null; saveST(); logAct("salon", `${h.name} silindi`); AT.salon(); }, { yes: "Sil" });
}
function togGap(h, r) { h.gaps = h.gaps || []; const i = h.gaps.indexOf(r); if (i >= 0) h.gaps.splice(i, 1); else h.gaps.push(r); }
/** sıraları perdeden başlayarak yeniden adlandırır; kapalı / VIP / engelli işaretleri sırasıyla birlikte taşınır */
function renameRows(h, sc) { const n = rowNames(h.rows.length, sc).reverse(), map = {}; h.rows.forEach((r, i) => { map[r.r] = n[i]; r.r = n[i]; }); renameRowIds(h, map); }
function hallWizard() {
  const W = { name: `Salon ${ST().halls.length + 1}`, no: ST().halls.length + 1, rows: 10, seats: 14, scheme: "abc", dir: "LTR", stairs: "L", aisle: 0, gaps: [] };
  const draw = () => {
    const names = rowNames(W.rows, W.scheme), total = W.rows * W.seats;
    modal(`<div class="mh"><b>Yeni salon sihirbazı</b><button class="btn sm" onclick="closeModal()">Kapat</button></div><div class="wz">
     <div class="grid3"><div><label>Salon adı</label><input id="w_n" value="${esc(W.name)}"></div><div><label>Salon no</label><input id="w_no" type="number" min="1" value="${W.no}"></div><div></div>
      <div><label>Sıra sayısı</label><input id="w_r" type="number" min="1" max="40" value="${W.rows}"></div><div><label>Her sırada koltuk</label><input id="w_s" type="number" min="1" max="45" value="${W.seats}"></div>
      <div><label>Orta koridor (koltuktan sonra)</label><input id="w_a" type="number" min="0" max="44" value="${W.aisle}" placeholder="0 = yok"></div>
      <div><label>Sıra adları</label><select id="w_sc"><option value="abc" ${W.scheme === "abc" ? "selected" : ""}>A, B, C… (A perdeye en yakın)</option><option value="num" ${W.scheme === "num" ? "selected" : ""}>1, 2, 3… (1 perdeye en yakın)</option></select></div>
      <div><label>1 numaralı koltuk</label><select id="w_d"><option value="LTR" ${W.dir === "LTR" ? "selected" : ""}>Solda (perdeye bakarken)</option><option value="RTL" ${W.dir === "RTL" ? "selected" : ""}>Sağda</option></select></div>
      <div><label>Merdiven</label><select id="w_st"><option value="L" ${W.stairs === "L" ? "selected" : ""}>Sol</option><option value="R" ${W.stairs === "R" ? "selected" : ""}>Sağ</option><option value="B" ${W.stairs === "B" ? "selected" : ""}>Her iki taraf</option></select></div></div>
     <label>Sıra arası büyük boşluk (hangi sıranın önünde?)</label><div class="chips tog" id="w_g">${names.slice(1).map(n => `<button data-g="${n}" class="${W.gaps.includes(n) ? "on" : ""}">${n}</button>`).join("")}</div>
     <div class="banner" style="margin-top:14px;${total > 400 ? "" : "background:#eef7f0;border-color:#1b8a3d;color:#0f5a27"}">Toplam <b>${total}</b> koltuk${total < 50 || total > 300 ? " — 50–300 arası önerilir" : ""}. Perde otomatik olarak ${names[0]} sırasının önüne yerleşir. Oluşturduktan sonra koridor, kapalı/engelli/VIP koltukları düzenleyicide dokunarak ayarlayabilirsiniz.</div>
     <div class="row2" style="margin-top:14px"><button class="btn dark big1" id="w_ok">Salonu oluştur</button></div></div>`, 820);
    const rd = () => { W.name = $("#w_n").value; W.no = +$("#w_no").value || W.no; W.rows = Math.max(1, Math.min(40, +$("#w_r").value || 1)); W.seats = Math.max(1, Math.min(45, +$("#w_s").value || 1)); W.aisle = Math.max(0, Math.min(W.seats - 1, +$("#w_a").value || 0));
      W.scheme = $("#w_sc").value; W.dir = $("#w_d").value; W.stairs = $("#w_st").value; };
    ["#w_r", "#w_s", "#w_sc", "#w_a"].forEach(s => $(s).onchange = () => { rd(); W.gaps = W.gaps.filter(g => rowNames(W.rows, W.scheme).includes(g)); draw(); });
    bind("#w_g button", "onclick", e => { rd(); const g = e.dataset.g; W.gaps = W.gaps.includes(g) ? W.gaps.filter(x => x !== g) : [...W.gaps, g]; draw(); });
    $("#w_ok").onclick = () => { rd(); const names = rowNames(W.rows, W.scheme);
      let cells = "1".repeat(W.seats); if (W.aisle) { const pos = W.dir === "LTR" ? W.aisle : W.seats - W.aisle; cells = cells.slice(0, pos) + "0" + cells.slice(pos); }
      const h = { id: uid("h"), no: W.no, name: W.name.trim() || `Salon ${W.no}`, width: cells.length, dir: W.dir, stairs: W.stairs, rows: [...names].reverse().map(r => ({ r, cells })), gaps: [...W.gaps], blocked: [], vip: [], dis: [] };
      ST().halls.push(h); ST().schedule[h.id] = []; AHALL = h.id; saveST(); logAct("salon", `${h.name} oluşturuldu (${hallSeatCount(h)} koltuk)`); closeModal(); ATAB = "salon"; drawSet(); toast(`${h.name} oluşturuldu`); };
  };
  draw();
}
