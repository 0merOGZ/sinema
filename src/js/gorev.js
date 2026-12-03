/* ===== GÖREV LİSTESİ (adil sıralı dağıtım) + SEANS GÖREV LİSTESİ ===== */
let GTAB = "liste", GLIST = null, GPERSON = "";
const TK = () => D.tasks;
function normTasks() { if (!D.tasks) D.tasks = {}; const t = D.tasks; t.staff = t.staff || []; t.groups = t.groups || ["Full-time", "Part-time"]; t.tasks = t.tasks || []; t.leaves = t.leaves || []; t.lists = t.lists || []; t.queues = t.queues || {}; }
const saveTK = () => save("tasks");
const staffById = id => TK().staff.find(s => s.id === id);
const sName = id => (staffById(id) || { name: "?" }).name;
const onLeave = (id, d) => TK().leaves.some(l => l.staff === id && l.from <= d && d <= l.to);
const poolOf = t => TK().staff.filter(s => s.active !== false && ((t.pool.staff || []).includes(s.id) || (t.pool.groups || []).includes(s.group))).map(s => s.id);
/* sıklık ve liste süresi hesapları: src/mantik/gorev.js */
const { weeklyDays, isDue, listEnd, pickFair } = MG;
const LOADS = [[1, "Hafif"], [2, "Orta"], [3, "Ağır"]];
const loadOf = t => Math.min(3, Math.max(1, +(t && t.load) || 1));
const loadName = n => (LOADS.find(x => x[0] === n) || LOADS[0])[1];
const freqText = t => { const f = t.freq || {};
  if (f.type === "daily") return "Her gün";
  if (f.type === "days") return WEEK.filter(d => (f.days || []).includes(d)).map(d => DSH[d]).join(", ") || "—";
  if (f.type === "biweekly") return `2 haftada 1 (${DAYS[f.day ?? 1]}${f.anchor ? `, ${dd(mondayOf(f.anchor)).slice(0, 5)} haftasından` : ""})`;
  if (f.type === "monthly") return `Ayda 1 (${f.dom === "L" ? "ayın son günü" : `ayın ${f.dom || 1}'i`})`;
  return `Haftada ${f.n || 1} kez (${weeklyDays(f.n || 1).map(d => DSH[d]).join(", ")})`; };
const poolText = t => [...(t.pool.groups || []).map(g => `[${g}]`), ...(t.pool.staff || []).map(sName)].join(", ") || "—";
function syncQueue(t) { const pool = poolOf(t), q = (TK().queues[t.id] || []).filter(id => pool.includes(id)); pool.forEach(id => { if (!q.includes(id)) q.push(id); }); TK().queues[t.id] = q; return q; }
function generate(from, len) {
  const to = listEnd(from, len), before = clone(TK().queues), assign = {}, load = {}, total = {};
  for (let d = from; d <= to; d = addDays(d, 1)) {
    assign[d] = {}; load[d] = {};
    // ağır işler önce dağıtılır; ağır iş alan kişi o dönemde hafif işlerde daha az seçilir
    const due = TK().tasks.filter(t => isDue(t, d)).sort((a, b) => loadOf(b) - loadOf(a) || poolOf(a).length - poolOf(b).length);
    for (const t of due) {
      const q = syncQueue(t), avail = q.filter(id => !onLeave(id, d)), need = Math.max(1, t.people || 1), pick = avail.length ? pickFair(avail, Math.min(need, avail.length), load[d], total) : [];
      pick.forEach(id => { load[d][id] = (load[d][id] || 0) + 1; total[id] = (total[id] || 0) + loadOf(t); });
      TK().queues[t.id] = [...q.filter(id => !pick.includes(id)), ...pick];
      assign[d][t.id] = pick;
    }
  }
  const L = { id: uid("l"), from, to, created: new Date().toISOString(), assign, queuesBefore: before, tasks: TK().tasks.map(t => ({ id: t.id, name: t.name, people: t.people, load: loadOf(t) })) };
  TK().lists.push(L); saveTK(); logAct("görev", `Görev listesi oluşturuldu: ${dd(from)} – ${dd(to)}`); return L;
}
function drawGorev() { normTasks(); $$("#gnav button").forEach(b => b.classList.toggle("on", b.dataset.g === GTAB)); ({ liste: gListe, tanim: gTanim, personel: gPersonel, seans: gSeans })[GTAB](); }
$$("#gnav button").forEach(b => b.onclick = () => { GTAB = b.dataset.g; drawGorev(); });

/* ---------- liste ---------- */
function gListe() {
  const lists = TK().lists, last = lists[lists.length - 1];
  if (!GLIST || !lists.find(l => l.id === GLIST)) GLIST = last && last.id;
  const L = lists.find(l => l.id === GLIST);
  const nextFrom = last ? addDays(last.to, 1) : addDays(today(), (8 - dow(today())) % 7 || 0);
  const can = TK().tasks.length && TK().staff.length;
  $("#gbody").innerHTML = `<div class="sbox" style="max-width:none"><div class="inl"><b>Yeni liste:</b><span>Başlangıç</span><input type="date" id="g_from" value="${nextFrom}" style="max-width:170px;flex:none">
     <div class="seg" id="g_len" style="grid-template-columns:repeat(6,78px)">${[["7", "1 hafta"], ["14", "2 hafta"], ["21", "3 hafta"], ["m", "1 ay"], ["m2", "2 ay"], ["m3", "3 ay"]].map(([k, l], i) => `<button data-l="${k}" class="${i ? "" : "on"}">${l}</button>`).join("")}</div>
     <button class="btn dark" id="g_gen" ${can ? "" : "disabled"}>Listeyi oluştur</button>${can ? "" : `<span class="small">Önce Personel ve Görevler ekleyin.</span>`}</div>
     <div class="hint">Dağıtım iş yüküne göre adildir: her görevin yükü (hafif 1 · orta 2 · ağır 3) kişinin dönem puanına eklenir; ağır iş alan kişiye hafif işler daha az düşer, puanı az olan öne geçer. Eşitlikte sıra korunur, izinli kişi atlanır. Yeni liste, önceki listenin kaldığı yerden devam eder. Aynı gün bir kişiye mümkünse tek görev verilir.</div></div>
   ${lists.length ? `<div class="gtop"><span>Liste:</span><select id="g_sel">${[...lists].reverse().map(l => `<option value="${l.id}" ${l.id === GLIST ? "selected" : ""}>${dd(l.from)} – ${dd(l.to)}</option>`).join("")}</select>
     <span>Kişi:</span><select id="g_per"><option value="">Herkes (tablo)</option>${TK().staff.map(s => `<option value="${s.id}" ${GPERSON === s.id ? "selected" : ""}>${esc(s.name)}</option>`).join("")}</select>
     <span style="flex:1"></span><button class="btn" id="g_pr">${ic("printer")}A4 yazdır</button><button class="btn" id="g_xl">${ic("download")}Masaüstüne Excel</button><button class="btn danger" id="g_del">${ic("trash")}Listeyi sil</button></div><div id="g_view" class="gl"></div>` : `<div class="small">Henüz liste yok.</div>`}`;
  let LEN = "7"; bind("#g_len button", "onclick", e => { LEN = e.dataset.l; $$("#g_len button").forEach(x => x.classList.toggle("on", x === e)); });
  $("#g_gen").onclick = () => { const f = $("#g_from").value; if (!f) return; const ov = lists.find(l => !(listEnd(f, LEN) < l.from || f > l.to));
    const go2 = () => { const n = generate(f, LEN); GLIST = n.id; gListe(); toast("Liste oluşturuldu"); };
    ov ? confirmBox(`Bu tarihler mevcut bir listeyle (${dd(ov.from)} – ${dd(ov.to)}) çakışıyor. Yine de oluşturulsun mu?`, go2, { yes: "Oluştur", cls: "dark" }) : go2(); };
  if (!L) return;
  $("#g_sel").onchange = e => { GLIST = e.target.value; gListe(); };
  $("#g_per").onchange = e => { GPERSON = e.target.value; gListe(); };
  const nd = Object.keys(L.assign).length;
  $("#g_pr").onclick = () => printA4(a4Doc(listHTML(L, true), nd > 40 ? "table{font-size:7pt}th,td{padding:.3mm 1mm}.bx{width:2.8mm;height:2.8mm}" : nd > 16 ? "table{font-size:8pt}th,td{padding:.5mm 1.2mm}.bx{width:3.2mm;height:3.2mm}" : ""));
  $("#g_xl").onclick = async () => { const r = await window.db.exportXlsx(listSheets(L), `Gorev_Listesi_${L.from}`); if (r.ok) toast("Masaüstüne kaydedildi: " + r.file.split(/[\\/]/).pop(), 4500); };
  $("#g_del").onclick = () => confirmBox(`${dd(L.from)} – ${dd(L.to)} listesi silinsin mi?${L === last ? "\nSıralama bu listeden önceki hâline döner." : ""}`, () => {
    if (L === last && L.queuesBefore) TK().queues = L.queuesBefore; TK().lists = lists.filter(x => x !== L); GLIST = null; saveTK(); logAct("görev", `Liste silindi ${dd(L.from)}`); gListe(); }, { yes: "Sil" });
  $("#g_view").innerHTML = GPERSON ? personHTML(L, GPERSON) : listHTML(L, false) + fairHTML(L);
  bind("#g_view td.cell", "onclick", e => swapModal(L, e.dataset.d, e.dataset.t));
}
const listTasks = L => L.tasks.map(x => TK().tasks.find(t => t.id === x.id) || x);
function listHTML(L, print) {
  const ts = listTasks(L), B = ST().brand, dates = Object.keys(L.assign).sort();
  const nm = (ids, need) => { const a = ids.map(id => print ? `<span style="white-space:nowrap;margin-right:2mm"><span class="bx"></span>${esc(sName(id))}</span>` : `<span class="nm">${esc(sName(id))}</span>`); for (let i = ids.length; i < need; i++) a.push(print ? `<span>____</span>` : `<span class="nm miss">eksik</span>`); return a.join(" "); };
  return `${print ? `<h1>Görev Listesi · ${dd(L.from)} – ${dd(L.to)}</h1><div class="sub">${esc(B.cinema)} ${esc(B.branch)} · Yapılan görevin kutusunu işaretleyin.</div>` : ""}
  <table${print ? "" : ""}><thead><tr><th>Tarih</th>${ts.map(t => `<th>${esc(t.name)}${t.people > 1 ? ` (${t.people})` : ""}</th>`).join("")}</tr></thead><tbody>${dates.map(d => `<tr class="${[0, 6].includes(dow(d)) ? "we" : ""}"><td><b>${DSH[dow(d)]}</b> ${dd(d).slice(0, 5)}</td>${ts.map(t => { const a = L.assign[d][t.id];
    const ok = !print && ((L.done || {})[d] || {})[t.id];
    return a ? `<td class="cell${ok ? " done" : ""}" data-d="${d}" data-t="${t.id}">${nm(a, t.people || 1)}${ok ? `<span class="okt" title="Yapıldı">${ic("tick")}<span class="sr">yapıldı</span></span>` : ""}</td>` : `<td class="cell" data-d="${d}" data-t="${t.id}" style="color:#bbb">${print ? "" : "—"}</td>`; }).join("")}</tr>`).join("")}</tbody></table>`;
}
function fairCounts(L) { const c = {}, lw = {}; for (const t of listTasks(L)) lw[t.id] = loadOf(t); for (const d of Object.keys(L.assign)) for (const [tid, ids] of Object.entries(L.assign[d])) for (const id of ids) { c[id] = c[id] || { all: 0, pts: 0 }; c[id].all++; c[id].pts += lw[tid] || 1; c[id][tid] = (c[id][tid] || 0) + 1; } return c; }
function fairHTML(L) { const c = fairCounts(L), ts = listTasks(L);
  return `<div class="sbox" style="margin-top:12px;max-width:none"><h3>Adalet özeti</h3><table class="ed"><thead><tr><th>Kişi</th><th>Grup</th>${ts.map(t => `<th>${esc(t.name)}<div class="small">${loadName(loadOf(t)).toLocaleLowerCase("tr-TR")} · ${loadOf(t)}</div></th>`).join("")}<th>Görev</th><th>Yük puanı</th></tr></thead><tbody>${TK().staff.filter(s => c[s.id] || s.active !== false).map(s => `<tr><td><b>${esc(s.name)}</b></td><td>${esc(s.group || "")}</td>${ts.map(t => `<td>${(c[s.id] || {})[t.id] || ""}</td>`).join("")}<td>${(c[s.id] || {}).all || 0}</td><td><b>${(c[s.id] || {}).pts || 0}</b>${loadBar(c, s.id)}</td></tr>`).join("")}</tbody></table>
  <div class="hint">Hücreye dokunarak kişiyi elle değiştirebilirsiniz.</div></div>`; }
function personHTML(L, id) { const ts = listTasks(L), rows = [];
  for (const d of Object.keys(L.assign).sort()) for (const t of ts) if ((L.assign[d][t.id] || []).includes(id)) rows.push(`<tr><td><b>${DSH[dow(d)]}</b> ${dd(d)}</td><td>${esc(t.name)}</td><td class="small">${esc(t.desc || "")}</td></tr>`);
  return `<div class="sbox" style="max-width:900px"><h3>${esc(sName(id))} · ${rows.length} görev</h3><table class="ed"><thead><tr><th>Tarih</th><th>Görev</th><th>Açıklama</th></tr></thead><tbody>${rows.join("") || `<tr><td colspan="3" class="small">Bu listede görevi yok.</td></tr>`}</tbody></table></div>`; }
function swapModal(L, d, tid) {
  const t = TK().tasks.find(x => x.id === tid) || listTasks(L).find(x => x.id === tid) || { name: "?", pool: { staff: [], groups: [] } };
  let cur = [...(L.assign[d][tid] || [])]; const pool = t.pool ? poolOf(t) : [], all = [...new Set([...pool, ...cur, ...TK().staff.map(s => s.id)])];
  const draw = () => { modal(`<div class="mh"><b>${esc(t.name)} · ${DAYS[dow(d)]} ${dd(d)}</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <div class="small">Kişilere dokunarak seçin. Sorumlu havuzunda olmayanlar soluk görünür. İzinliler işaretlidir.</div>
    <div class="chips tog" style="margin-top:10px">${all.map(id => `<button data-i="${id}" class="${cur.includes(id) ? "on" : ""}" style="${pool.includes(id) ? "" : "opacity:.55"}">${esc(sName(id))}${onLeave(id, d) ? " (izinli)" : ""}</button>`).join("")}</div>
    <label style="display:flex;gap:8px;align-items:center;margin-top:12px"><input type="checkbox" id="sw_dn" ${((L.done || {})[d] || {})[tid] ? "checked" : ""}> Yapıldı</label>
    <div class="row2" style="margin-top:14px"><button class="btn dark" id="sw_s">Kaydet</button><button class="btn" id="sw_x">Bu gün bu görev yok</button></div>`, 640);
    bind("#mg .chips button", "onclick", e => { const i = e.dataset.i; cur = cur.includes(i) ? cur.filter(x => x !== i) : [...cur, i]; draw(); });
    $("#sw_dn").onchange = e => { setTaskDone(L, d, tid, e.target.checked); };
    $("#sw_s").onclick = () => { L.assign[d][tid] = cur; saveTK(); logAct("görev", `${t.name} ${dd(d)} → ${cur.map(sName).join(", ") || "boş"}`); closeModal(); gListe(); };
    $("#sw_x").onclick = () => { delete L.assign[d][tid]; saveTK(); closeModal(); gListe(); }; };
  draw();
}
function listSheets(L) { const ts = listTasks(L), dates = Object.keys(L.assign).sort(), c = fairCounts(L);
  return [{ name: "Liste", title: `Görev listesi ${dd(L.from)} – ${dd(L.to)}`, head: ["Tarih", "Gün", ...ts.map(t => t.name)], widths: [12, 11, ...ts.map(() => 26)], rows: dates.map(d => [dd(d), DAYS[dow(d)], ...ts.map(t => (L.assign[d][t.id] || []).map(sName).join(", "))]) },
    { name: "Kişi bazlı", head: ["Kişi", "Tarih", "Gün", "Görev", "Yapıldı"], widths: [18, 12, 11, 26, 9], rows: TK().staff.flatMap(s => dates.flatMap(d => ts.filter(t => (L.assign[d][t.id] || []).includes(s.id)).map(t => [s.name, dd(d), DAYS[dow(d)], t.name, ((L.done || {})[d] || {})[t.id] ? "✓" : ""]))) },
    { name: "Özet", head: ["Kişi", "Grup", ...ts.map(t => `${t.name} (yük ${loadOf(t)})`), "Görev", "Yük puanı"], widths: [18, 12, ...ts.map(() => 14), 9, 10], rows: TK().staff.map(s => [s.name, s.group || "", ...ts.map(t => (c[s.id] || {})[t.id] || 0), (c[s.id] || {}).all || 0, (c[s.id] || {}).pts || 0]) }]; }
/** yük puanı çubuğu: en yüklü kişiye göre */
function loadBar(c, id) { const mx = Math.max(1, ...Object.values(c).map(x => x.pts || 0)), v = (c[id] || {}).pts || 0; return `<span class="ldbar"><i style="width:${Math.round(v / mx * 100)}%"></i></span>`; }

/* ---------- görev tanımları ---------- */
function gTanim() {
  $("#gbody").innerHTML = `<div class="sbox" style="max-width:none"><div class="inl" style="margin-bottom:10px"><h3 style="margin:0;flex:1">Görevler</h3><button class="btn dark" id="gt_new">＋ Yeni görev</button></div>
   <table class="ed"><thead><tr><th>Görev</th><th>Açıklama</th><th>Sıklık</th><th>Kişi</th><th>Yük</th><th>Sorumlular</th><th></th></tr></thead><tbody>${TK().tasks.map(t => `<tr><td><b>${esc(t.name)}</b></td><td class="small">${esc(t.desc || "")}</td><td>${freqText(t)}</td><td>${t.people || 1}</td><td>${loadName(loadOf(t))} (${loadOf(t)})</td><td class="small">${esc(poolText(t))} · ${poolOf(t).length} kişi</td><td style="white-space:nowrap"><button class="btn sm" data-ge="${t.id}">Düzenle</button> <button class="btn sm danger" data-gx="${t.id}">Sil</button></td></tr>`).join("") || `<tr><td colspan="6" class="small">Henüz görev yok. Örn. "Vizyon değişimi — haftada 1, 1 kişi, Full-time".</td></tr>`}</tbody></table></div>`;
  $("#gt_new").onclick = () => taskModal(null);
  bind("[data-ge]", "onclick", e => taskModal(TK().tasks.find(t => t.id === e.dataset.ge)));
  bind("[data-gx]", "onclick", e => { const t = TK().tasks.find(x => x.id === e.dataset.gx); confirmBox(`"${t.name}" görevi silinsin mi? Oluşturulmuş listeler değişmez.`, () => { TK().tasks = TK().tasks.filter(x => x !== t); delete TK().queues[t.id]; saveTK(); gTanim(); }, { yes: "Sil" }); });
}
function taskModal(t) {
  const T = t ? clone(t) : { id: uid("g"), name: "", desc: "", freq: { type: "daily", days: [], n: 1 }, people: 1, load: 1, pool: { staff: [], groups: [] } };
  T.load = loadOf(T);
  T.freq.days = T.freq.days || []; T.freq.n = T.freq.n || 1; T.freq.day = T.freq.day ?? 1; T.freq.anchor = T.freq.anchor || mondayOf(today()); T.freq.dom = T.freq.dom || 1;
  const draw = () => { modal(`<div class="mh"><b>${t ? "Görevi düzenle" : "Yeni görev"}</b><button class="btn sm" onclick="closeModal()">Kapat</button></div><div class="wz">
    <div class="grid3" style="grid-template-columns:2fr 1fr"><div><label>Görev adı</label><input id="tk_n" value="${esc(T.name)}" placeholder="Örn. Vizyon değişimi, Lobi temizliği, Kasa sayımı"></div><div><label>Kaç kişilik iş</label><div class="pers"><button id="tk_pm">−</button><b id="tk_p">${T.people}</b><button id="tk_pp">+</button></div></div></div>
    <label>Açıklama</label><input id="tk_d" value="${esc(T.desc)}" placeholder="İsteğe bağlı">
    <label>İş yükü</label><div class="seg" id="tk_l" style="grid-template-columns:repeat(3,1fr)">${LOADS.map(([n, l]) => `<button data-v="${n}" class="${T.load === n ? "on" : ""}">${l}<small>${n} puan${n === 3 ? " · ör. vizyon değişimi" : n === 1 ? " · ör. kapı kontrolü" : ""}</small></button>`).join("")}</div>
    <label>Yapılma sıklığı</label><div class="seg" id="tk_f" style="grid-template-columns:repeat(5,1fr)">${[["daily", "Her gün"], ["days", "Belirli günler"], ["weekly", "Haftada N kez"], ["biweekly", "2 haftada 1"], ["monthly", "Ayda 1"]].map(([k, l]) => `<button data-f="${k}" class="${T.freq.type === k ? "on" : ""}">${l}</button>`).join("")}</div>
    ${T.freq.type === "days" ? `<div class="chips tog" id="tk_days">${WEEK.map(d => `<button data-d="${d}" class="${T.freq.days.includes(d) ? "on" : ""}">${DAYS[d]}</button>`).join("")}</div>` : ""}
    ${T.freq.type === "weekly" ? `<div class="inl" style="margin-top:8px"><span>Haftada</span><select id="tk_wn">${[1, 2, 3, 4, 5, 6].map(n => `<option ${T.freq.n === n ? "selected" : ""}>${n}</option>`).join("")}</select><span>kez → ${weeklyDays(T.freq.n).map(d => DAYS[d]).join(", ")}</span></div>` : ""}
    ${T.freq.type === "biweekly" ? `<div class="chips tog" id="tk_bd">${WEEK.map(d => `<button data-d="${d}" class="${T.freq.day === d ? "on" : ""}">${DAYS[d]}</button>`).join("")}</div>
      <div class="inl" style="margin-top:8px"><span>İlk yapılacağı hafta</span><input type="date" id="tk_anc" value="${T.freq.anchor}" style="max-width:170px;flex:none"><span class="small">Sonra iki haftada bir tekrarlanır.</span></div>` : ""}
    ${T.freq.type === "monthly" ? `<div class="inl" style="margin-top:8px"><span>Her ayın</span><select id="tk_dom">${[...Array(28)].map((_, i) => `<option value="${i + 1}" ${String(T.freq.dom) === String(i + 1) ? "selected" : ""}>${i + 1}'i</option>`).join("")}<option value="L" ${T.freq.dom === "L" ? "selected" : ""}>son günü</option></select></div>` : ""}
    <label>Kimler sorumlu (grup ve/veya kişi)</label><div class="chips tog" id="tk_g">${TK().groups.map(g => `<button data-g="${esc(g)}" class="${T.pool.groups.includes(g) ? "on" : ""}">Grup: ${esc(g)}</button>`).join("")}</div>
    <div class="chips tog" id="tk_s" style="margin-top:6px">${TK().staff.map(s => `<button data-s="${s.id}" class="${T.pool.staff.includes(s.id) ? "on" : ""}">${esc(s.name)}</button>`).join("") || `<span class="small">Personel sekmesinden kişi ekleyin.</span>`}</div>
    <div class="small" style="margin-top:6px">Havuzda ${poolOf(T).length} kişi</div>
    <div class="row2" style="margin-top:14px"><button class="btn dark big1" id="tk_ok">Kaydet</button></div></div>`, 760);
    const rd = () => { T.name = $("#tk_n").value; T.desc = $("#tk_d").value; };
    $("#tk_pm").onclick = () => { rd(); T.people = Math.max(1, T.people - 1); draw(); }; $("#tk_pp").onclick = () => { rd(); T.people = Math.min(10, T.people + 1); draw(); };
    bind("#tk_f button", "onclick", e => { rd(); T.freq.type = e.dataset.f; draw(); });
    bind("#tk_l button", "onclick", e => { rd(); T.load = +e.dataset.v; draw(); });
    bind("#tk_days button", "onclick", e => { rd(); const d = +e.dataset.d; T.freq.days = T.freq.days.includes(d) ? T.freq.days.filter(x => x !== d) : [...T.freq.days, d]; draw(); });
    if ($("#tk_wn")) $("#tk_wn").onchange = e => { rd(); T.freq.n = +e.target.value; draw(); };
    bind("#tk_bd button", "onclick", e => { rd(); T.freq.day = +e.dataset.d; draw(); });
    if ($("#tk_anc")) $("#tk_anc").onchange = e => { rd(); if (e.target.value) T.freq.anchor = mondayOf(e.target.value); draw(); };
    if ($("#tk_dom")) $("#tk_dom").onchange = e => { rd(); T.freq.dom = e.target.value === "L" ? "L" : +e.target.value; draw(); };
    bind("#tk_g button", "onclick", e => { rd(); const g = e.dataset.g; T.pool.groups = T.pool.groups.includes(g) ? T.pool.groups.filter(x => x !== g) : [...T.pool.groups, g]; draw(); });
    bind("#tk_s button", "onclick", e => { rd(); const s = e.dataset.s; T.pool.staff = T.pool.staff.includes(s) ? T.pool.staff.filter(x => x !== s) : [...T.pool.staff, s]; draw(); });
    $("#tk_ok").onclick = () => { rd(); T.name = T.name.trim(); if (!T.name) return toast("Görev adı yazın"); if (T.freq.type === "days" && !T.freq.days.length) return toast("En az bir gün seçin");
      const i = TK().tasks.findIndex(x => x.id === T.id); if (i >= 0) TK().tasks[i] = T; else TK().tasks.push(T); saveTK(); closeModal(); gTanim(); toast("Görev kaydedildi"); };
  };
  draw();
}

/* ---------- personel ---------- */
function gPersonel() {
  const st = TK().staff;
  $("#gbody").innerHTML = `<div class="sbox"><h3>Gruplar</h3><div class="chips">${TK().groups.map(g => `<button data-gx="${esc(g)}">${esc(g)} <span style="color:#c8102e;margin-left:4px">✕</span></button>`).join("")}</div>
    <div class="inl" style="margin-top:8px;max-width:520px"><input id="gr_n" placeholder="Yeni grup (örn. Gece ekibi)"><button class="btn" id="gr_add">Ekle</button></div></div>
   <div class="sbox"><h3>Personel</h3><table class="ed"><thead><tr><th>Ad Soyad</th><th>Grup</th><th>Aktif</th><th></th></tr></thead><tbody>${st.map(s => `<tr><td><input data-sn="${s.id}" value="${esc(s.name)}"></td><td><select data-sg="${s.id}"><option value="">—</option>${TK().groups.map(g => `<option ${s.group === g ? "selected" : ""}>${esc(g)}</option>`).join("")}</select></td><td><input type="checkbox" data-sa="${s.id}" ${s.active !== false ? "checked" : ""}></td><td><button class="btn sm danger" data-sx="${s.id}">Sil</button></td></tr>`).join("") || `<tr><td colspan="4" class="small">Henüz personel yok.</td></tr>`}</tbody></table>
    <div class="inl" style="margin-top:8px"><input id="st_n" placeholder="Ad Soyad (birden fazla için virgülle ayırın)"><select id="st_g">${TK().groups.map(g => `<option>${esc(g)}</option>`).join("")}</select><button class="btn" id="st_add">＋ Ekle</button></div></div>
   <div class="sbox"><h3>İzin günleri <span class="small">(isteğe bağlı — izinli kişi o gün atlanır)</span></h3>
    <div class="inl"><select id="lv_s">${st.map(s => `<option value="${s.id}">${esc(s.name)}</option>`).join("")}</select><input type="date" id="lv_f" value="${today()}" style="max-width:170px;flex:none"><span>–</span><input type="date" id="lv_t" value="${today()}" style="max-width:170px;flex:none"><button class="btn" id="lv_add" ${st.length ? "" : "disabled"}>İzin ekle</button></div>
    <table class="ed" style="margin-top:10px"><tbody>${[...TK().leaves].sort((a, b) => b.from.localeCompare(a.from)).map(l => `<tr><td><b>${esc(sName(l.staff))}</b></td><td>${dd(l.from)}${l.to !== l.from ? " – " + dd(l.to) : ""}</td><td><button class="btn sm danger" data-lx="${l.id}">Sil</button></td></tr>`).join("") || `<tr><td class="small">İzin kaydı yok.</td></tr>`}</tbody></table></div>`;
  bind("[data-gx]", "onclick", e => confirmBox(`"${e.dataset.gx}" grubu silinsin mi?`, () => { TK().groups = TK().groups.filter(g => g !== e.dataset.gx); st.forEach(s => { if (s.group === e.dataset.gx) s.group = ""; }); TK().tasks.forEach(t => t.pool.groups = t.pool.groups.filter(g => g !== e.dataset.gx)); saveTK(); gPersonel(); }, { yes: "Sil" }));
  $("#gr_add").onclick = () => { const g = $("#gr_n").value.trim(); if (g && !TK().groups.includes(g)) { TK().groups.push(g); saveTK(); gPersonel(); } };
  bind("[data-sn]", "onchange", e => { staffById(e.dataset.sn).name = e.value.trim(); saveTK(); });
  bind("[data-sg]", "onchange", e => { staffById(e.dataset.sg).group = e.value; saveTK(); });
  bind("[data-sa]", "onchange", e => { staffById(e.dataset.sa).active = e.checked; saveTK(); });
  bind("[data-sx]", "onclick", e => { const s = staffById(e.dataset.sx); confirmBox(`${s.name} silinsin mi? Eski listelerde adı "?" görünür; ayrılan personel için "Aktif" kutusunu kaldırmanız önerilir.`, () => { TK().staff = st.filter(x => x !== s); TK().tasks.forEach(t => t.pool.staff = t.pool.staff.filter(x => x !== s.id)); saveTK(); gPersonel(); }, { yes: "Sil" }); });
  $("#st_add").onclick = () => { const ns = $("#st_n").value.split(",").map(x => x.trim()).filter(Boolean); ns.forEach(n => st.push({ id: uid("p"), name: n, group: $("#st_g").value, active: true })); if (ns.length) { saveTK(); gPersonel(); } };
  $("#lv_add").onclick = () => { const f = $("#lv_f").value, t = $("#lv_t").value || f; if (!f) return; TK().leaves.push({ id: uid("v"), staff: $("#lv_s").value, from: f < t ? f : t, to: f < t ? t : f }); saveTK(); gPersonel(); };
  bind("[data-lx]", "onclick", e => { TK().leaves = TK().leaves.filter(l => l.id !== e.dataset.lx); saveTK(); gPersonel(); });
}

/* ---------- seans görev listesi (A4 yatay, haftalık) ---------- */
let GSW = null;
function gSeans() {
  const t = today(); GSW = GSW || addDays(t, -((dow(t) + 6) % 7));
  $("#gbody").innerHTML = `<div class="sbox" style="max-width:none"><div class="inl"><span>Hafta başlangıcı (Pazartesi)</span><input type="date" id="gs_w" value="${GSW}" style="max-width:170px;flex:none">
    <button class="btn sm" id="gs_p" aria-label="Önceki hafta">◀</button><button class="btn sm" id="gs_n" aria-label="Sonraki hafta">▶</button><span style="flex:1"></span><button class="btn dark" id="gs_pr">${ic("printer")}A4 yazdır</button></div>
    <div class="hint">Seans programından üretilir: her seans için <b>B</b> = film başlat + anons, <b>T</b> = seans sonu temizlik. Her salonun sonunda "Son kontrol" satırı vardır. Bitiş saati film süresi${ST().mola.on ? " + mola" : ""} ile hesaplanır.</div></div><div class="gl" id="gs_v" style="background:#fff;padding:14px;border-radius:12px;border:1px solid var(--line)"></div>`;
  $("#gs_w").onchange = e => { const v = e.target.value; if (v) { GSW = addDays(v, -((dow(v) + 6) % 7)); gSeans(); } };
  $("#gs_p").onclick = () => { GSW = addDays(GSW, -7); gSeans(); }; $("#gs_n").onclick = () => { GSW = addDays(GSW, 7); gSeans(); };
  $("#gs_pr").onclick = () => printA4(a4Doc(seansHTML(GSW), `table{font-size:8pt}th,td{padding:.7mm 1.2mm}.bx{width:3.4mm;height:3.4mm}td.b{text-align:center;width:6.2mm;padding:.5mm}`));
  $("#gs_v").innerHTML = seansHTML(GSW);
}
function seansHTML(w) {
  const days = [0, 1, 2, 3, 4, 5, 6].map(i => addDays(w, i)), B = ST().brand, bx = `<span class="bx"></span>`;
  let rows = "";
  for (const h of ST().halls) {
    const sl = [...seansList(h.id)].sort((a, b) => seansOrder(a.t) - seansOrder(b.t)); if (!sl.length) continue;
    sl.forEach((s, i) => { const f = filmById(s.film), end = seansEnd(h.id, s.t);
      rows += `<tr>${i === 0 ? `<td rowspan="${sl.length + 1}" style="font-weight:900;font-size:11pt;text-align:center;vertical-align:middle">${esc(h.name)}</td>` : ""}<td><b>${s.t}</b></td><td>${end || ""}</td><td>${esc(f ? f.name : "")}${s.lang ? ` <span style="font-size:7pt">${esc(s.lang)}</span>` : ""}</td>${days.map(() => `<td class="b">${bx}</td><td class="b">${bx}</td>`).join("")}</tr>`; });
    rows += `<tr><td colspan="3"><b>Son kontrol</b> (ışık, klima, kapılar, salon boş)</td>${days.map(() => `<td class="b" colspan="2">${bx}</td>`).join("")}</tr>`;
  }
  return `<h1 style="font-size:16pt;margin:0 0 1mm">Haftalık Seans Görev Listesi · ${dd(days[0])} – ${dd(days[6])}</h1><div class="sub" style="font-size:9pt;margin-bottom:2mm">${esc(B.cinema)} ${esc(B.branch)} · B = Film başlat + anons · T = Seans sonu temizlik</div>
  <table style="width:100%;border-collapse:collapse"><thead><tr><th rowspan="2">Salon</th><th rowspan="2">Seans</th><th rowspan="2">Bitiş</th><th rowspan="2">Film</th>${days.map(d => `<th colspan="2" style="text-align:center">${DSH[dow(d)]} ${dd(d).slice(0, 5)}</th>`).join("")}</tr>
  <tr>${days.map(() => `<th style="text-align:center">B</th><th style="text-align:center">T</th>`).join("")}</tr></thead><tbody>${rows || `<tr><td colspan="18">Seans programı boş (Ayarlar → Film & Seans).</td></tr>`}</tbody></table>`;
}
