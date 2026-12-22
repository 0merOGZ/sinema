/* ===== VİZYON → çıktılar (v5.7'de vizyon.js'ten ayrıldı): A4 yatay program, Ekran stüdyosu için vizyon afişi verisi ===== */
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
    return { name: f.name || "", age: f.age || "", cw: MANTIK.sosyal.cwList(f.cw), isNew: typeof eNewOf === "function" ? eNewOf(f.name, x.week) : +x.week === 1, meta: [f.format, f.dur ? f.dur + " dk" : "", langs.join(" / ")].filter(Boolean).join(" · "),
      groups: x.groups.sort((a, b) => hi(a.hall) - hi(b.hall)).map(g => { const h = hb(g.hall); return { hall: h ? h.name : "", short: h ? hallShort(h.name) : "", lang: langs.length > 1 ? g.lang : "", times: g.times, late: g.late }; }) }; });
  const late = vzLateDays(p);
  return { id: p.id, title: "VİZYON PROGRAMI", sub: (day ? longDate(day) : vzRangeText(p)).toLocaleUpperCase("tr-TR"), films: L,
    note: L.some(f => f.groups.some(g => g.late.length)) ? `* Yalnızca ${[1, 2, 3, 4, 5, 6, 0].filter(d => late.includes(d)).map(d => DAYS[d]).join(" ve ")}` : "", label: vzShort(p) };
}
$$("#vnav button").forEach(b => b.onclick = () => { VZT = b.dataset.v; drawVz(); });
