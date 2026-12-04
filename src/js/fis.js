/* ===== Fiş tasarımları: koltuk fişi, davetiye fişi, barkod ===== */
const RCSS = `.rc,.dv{--k:1;background:#fff;color:#000;font-family:Arial,Carlito,"Liberation Sans",sans-serif;line-height:1.2;box-sizing:border-box}
.rc *,.dv *{box-sizing:border-box}
.rc{padding:2mm 2.4mm 4mm}
.rc .lg,.dv .lg{display:block;margin:0 auto 1.2mm;max-height:calc(var(--k)*12mm);max-width:85%;object-fit:contain}
.rc .s{font-size:calc(var(--k)*21pt);font-weight:900;text-align:center;line-height:1.05}
.rc .fm{font-size:calc(var(--k)*10.5pt);font-weight:900;text-align:center;margin-top:.6mm;line-height:1.15;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;word-break:break-word}
.rc .w{font-size:calc(var(--k)*6.6pt);font-weight:700;text-align:center;margin-top:.8mm;line-height:1.25}
.rc .dt{font-size:calc(var(--k)*8.4pt);font-weight:700;text-align:center;margin-top:.8mm}
.rc .kv{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:.4mm 2mm;border-top:1.4px solid #000;border-bottom:1.4px solid #000;padding:.8mm 0;margin-top:1.2mm}
.rc .kv span{font-size:calc(var(--k)*9pt);font-weight:900;white-space:nowrap}.rc .kv b{font-size:calc(var(--k)*12.5pt);font-weight:900}
.rc .tk{font-size:calc(var(--k)*8.4pt);font-weight:900;text-align:center;margin-top:.8mm}
.rc .mp{margin:1.6mm auto 0;display:grid;justify-content:center}
.rc .mp div{display:flex;align-items:center;justify-content:center;font-weight:900;line-height:1}
.rc .mp .c{border:1.2px solid #000;border-radius:35% 35% 15% 15%}
.rc .mp .x{background:#000;color:#fff;border:1.2px solid #000;border-radius:35% 35% 15% 15%;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.rc .mp .b{border:1.1px dashed #000;border-radius:35% 35% 15% 15%}
.rc .mp .g{grid-column:1/-1}
.rc .mp .bd{border-style:double;border-width:2.4px;border-radius:45% 45% 12% 12%}
.rc .mp .pl{border-top-right-radius:0;border-bottom-right-radius:0;margin-right:-.35mm}
.rc .mp .pr{border-top-left-radius:0;border-bottom-left-radius:0;border-left-style:dotted}
.rc .tt{font-size:calc(var(--k)*7pt);font-weight:700;margin-top:.5mm;line-height:1.25}
.rc .pd{margin-top:1.2mm;text-align:center;font-weight:900;letter-spacing:5pt;font-size:calc(var(--k)*8.4pt);padding-top:.6mm;border-top:2.4px solid #000;border-radius:50% 50% 0 0/100% 100% 0 0}
.rc .sn{font-size:calc(var(--k)*7.2pt);font-weight:900;margin-top:.6mm}
.rc .ks{margin-top:1.6mm;border:2px solid #000;border-radius:1.6mm;padding:.9mm 1.5mm;text-align:center}
.rc .ks span{font-size:calc(var(--k)*6.6pt);font-weight:700;letter-spacing:.8pt;display:block}.rc .ks b{display:block;font-size:calc(var(--k)*12.5pt);font-weight:900;line-height:1.15;word-break:break-word}
.rc .nt{margin-top:1.6mm;font-size:calc(var(--k)*8pt);font-weight:900;line-height:1.3;border:1.3px dashed #000;border-radius:1.4mm;padding:1mm 1.4mm;text-align:center;white-space:pre-line}
.rc .qt{margin-top:1.4mm;font-size:calc(var(--k)*7.4pt);font-style:italic;font-weight:700;text-align:center;line-height:1.25}.rc .qt span{display:block;font-style:normal;font-weight:400;font-size:calc(var(--k)*6.2pt);margin-top:.2mm}
.rc .ft{margin-top:1.2mm;font-size:calc(var(--k)*7.6pt);font-weight:700;text-align:center}
.rc .ag{margin:1mm auto 0;width:max-content;border:2.4px solid #000;border-radius:1.6mm;padding:.2mm 2.4mm;font-size:calc(var(--k)*15pt);font-weight:900;line-height:1.1}
.rc .ps{font-size:calc(var(--k)*7.6pt);font-weight:900;text-align:center;margin-top:.6mm}
.rc .vn{margin-top:1mm;text-align:center;font-size:calc(var(--k)*8pt);font-weight:700;letter-spacing:.4pt}.rc .vn b{font-size:calc(var(--k)*10pt);letter-spacing:1.2pt}
.rc.rt{padding-left:2.6mm;padding-right:2.6mm}.rc .tx{font-weight:700;margin-top:1mm;line-height:1.2;word-break:break-word}.rc .tx-header,.rc .tx-name{font-weight:900;letter-spacing:.6pt}.rc .tx-not,.rc .tx-zaman,.rc .tx-replik{font-weight:400}
.rc .tl{display:flex;gap:1.4mm;margin-top:1.1mm;line-height:1.2;align-items:baseline}.rc .tl span{flex:none;min-width:15mm;text-align:right}.rc .tl i{font-style:normal;flex:none}.rc .tl b{font-weight:400;word-break:break-word}
.rc .tg{margin-top:1mm}.rc .tg img{max-width:85%;object-fit:contain}.rc .tb{display:flex;margin-top:2mm}
.rc .mt{margin-top:.8mm;font-size:calc(var(--k)*6.6pt);font-weight:700;text-align:center;letter-spacing:.3pt}
.rc .sec{margin-top:1.8mm;border-bottom:1.4px solid #000;font-size:calc(var(--k)*7.4pt);font-weight:900;letter-spacing:1pt;padding-bottom:.3mm}
.rc .kv2{display:flex;justify-content:space-between;gap:2mm;font-size:calc(var(--k)*8.6pt);font-weight:700;margin:.5mm 0;white-space:pre}.rc .kv2 b{font-weight:900;text-align:right;white-space:normal}
.rc .kv2.big{margin-top:2mm;border-top:2px solid #000;border-bottom:2px solid #000;padding:1mm 0;font-size:calc(var(--k)*11pt)}
.rc .sg{display:grid;grid-template-columns:1fr 1fr;gap:4mm;margin-top:9mm}.rc .sg div{border-top:1.2px solid #000;font-size:calc(var(--k)*7pt);font-weight:700;padding-top:.6mm;text-align:center}
.dv{padding:3mm 3mm 4mm}
.dv .c{text-align:center}
.dv .loc{font-size:calc(var(--k)*8pt);font-weight:700;letter-spacing:1.2pt;margin-top:.6mm}
.dv .br{font-size:calc(var(--k)*13pt);font-weight:900}
.dv .hr{border-top:1.4px dashed #000;margin:2.2mm 0}
.dv .ttl{font-size:calc(var(--k)*17pt);font-weight:900;letter-spacing:1pt}
.dv .no{font-size:calc(var(--k)*8.5pt);font-weight:700}
.dv .kv{display:flex;justify-content:space-between;gap:2mm;font-size:calc(var(--k)*10pt);font-weight:700;margin:.8mm 0}
.dv .kv b{text-align:right;font-weight:900}
.dv .pp{text-align:center;border:2.2px solid #000;border-radius:2mm;padding:1.2mm;margin-top:2mm}
.dv .pp .k{font-size:calc(var(--k)*7.5pt);font-weight:700;letter-spacing:1.5pt}
.dv .pp .v{font-size:calc(var(--k)*20pt);font-weight:900;line-height:1.05}
.dv .code{text-align:center;background:#000;color:#fff;border-radius:2mm;padding:2mm 1mm 2.3mm;margin-top:2.5mm;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.dv .code .k{font-size:calc(var(--k)*7.5pt);font-weight:700;letter-spacing:1.5pt}
.dv .code .v{font-family:"Courier New","DejaVu Sans Mono",monospace;font-size:calc(var(--k)*24pt);font-weight:900;letter-spacing:2.5pt;line-height:1.1}
.dv .bc{margin-top:2mm;text-align:center}.dv .bc svg{display:block;margin:0 auto}
.dv .lim{font-size:calc(var(--k)*8.5pt);font-weight:900;text-align:center;margin-top:1.6mm;border:1.3px solid #000;border-radius:1.4mm;padding:.8mm}
.dv .wr{font-size:calc(var(--k)*8pt);font-weight:700;text-align:center;margin-top:2mm;line-height:1.3}
.dv .stamp{text-align:center;border:3px double #000;padding:1.5mm;font-size:calc(var(--k)*16pt);font-weight:900;letter-spacing:2pt;margin:2mm 0}
.dv .ft{font-size:calc(var(--k)*7.5pt);font-weight:700;text-align:center}`;
(() => { const st = document.createElement("style"); st.textContent = RCSS; document.head.appendChild(st); })();
const printDocHTML = inner => `<!doctype html><html><head><meta charset="utf-8"><style>@page{margin:0}html,body{margin:0;padding:0;background:#fff}${RCSS}</style></head><body>${inner}</body></html>`;
const tW = () => (ST().ticket.width || 7) * 10;                       // mm
/* yazı ölçeği: 5 cm fişte yazılar okunaksız küçülmesin diye en az 0,85 (koltuk haritası ayrıca genişliğe sığdırılır) */
const tK = () => Math.max(0.85, tW() / 70) * ((ST().ticket.font || 100) / 100);

/* ---------- Code128-B barkod (SVG) ---------- */
const C128 = "212222 222122 222221 121223 121322 131222 122213 122312 132212 221213 221312 231212 112232 122132 122231 113222 123122 123221 223211 221132 221231 213212 223112 312131 311222 321122 321221 312212 322112 322211 212123 212321 232121 111323 131123 131321 112313 132113 132311 211313 231113 231311 112133 112331 132131 113123 113321 133121 313121 211331 231131 213113 213311 213131 311123 311321 331121 312113 312311 332111 314111 221411 431111 111224 111422 121124 121421 141122 141221 112214 112412 122114 122411 142112 142211 241211 221114 413111 241112 134111 111242 121142 121241 114212 124112 124211 411212 421112 421211 212141 214121 412121 111143 111341 131141 114113 114311 411113 411311 113141 114131 311141 411131 211412 211214 211232 2331112".split(" ");
/* Termal yazıcı 203 dpi'dir (1 nokta = 0,125 mm). Modül (en ince çubuk) genişliği nokta katına (0,375 veya 0,25 mm)
   sabitlenir; böylece çubuklar eşit basılır. Her iki yanda 10 modül sessiz bölge bırakılır (okuyucu için zorunlu). */
const BC_QUIET = 10;
function barcodeModules(text) { return (text.length + 3) * 11 + 2 + BC_QUIET * 2; }
function barcodeModuleMm(text, maxMm) { const n = barcodeModules(text); for (const m of [0.375, 0.25]) if (n * m <= maxMm) return m; return maxMm / n; }
function barcodeSVG(text, maxWMm, hMm) {
  const vals = [104, ...[...text].map(c => c.charCodeAt(0) - 32)];
  let sum = 104; vals.slice(1).forEach((v, i) => sum += v * (i + 1)); vals.push(sum % 103, 106);
  const widths = vals.map(v => C128[v]).join("").split("").map(Number);
  const total = widths.reduce((a, b) => a + b, 0) + BC_QUIET * 2; let x = BC_QUIET, bars = "";
  widths.forEach((w, i) => { if (i % 2 === 0) bars += `<rect x="${x}" y="0" width="${w}" height="10"/>`; x += w; });
  const wMm = (total * barcodeModuleMm(text, maxWMm)).toFixed(3);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${wMm}mm" height="${hMm}mm" viewBox="0 0 ${total} 10" preserveAspectRatio="none" shape-rendering="crispEdges" fill="#000">${bars}</svg>`;
}

/* ---------- koltuk fişi ----------
   o = { hall, time, film, seats:[ids], ticketsText, totalText, date(ymd) } */
/** fişin repliği: bir kez seçilir, aynı fişin ekran / Excel / yazıcı hâli aynı repliği gösterir */
const quoteOf = o => { if (!("quote" in o)) o.quote = randomReplik(); return o.quote; };
function seatReceipt(o) {
  const h = o.hall, rows = hallRows(h), W = tW(), k = tK(), T = ST().ticket, B = ST().brand;
  const sel = new Set(o.seats), blk = new Set(h.blocked || []);
  const lab = 2.6 * Math.min(1.25, k), avail = W - 4.8 - lab * 2 - 0.4;
  const cell = Math.max(1.6, Math.min(4.8 * k, (avail - h.width * 0.35) / h.width));
  const fsz = (cell * 1.55).toFixed(2), lfs = (Math.min(cell, 3.4) * 1.75).toFixed(1);
  let m = `<div class="mp" style="grid-template-columns:${lab}mm repeat(${h.width},${cell.toFixed(2)}mm) ${lab}mm;grid-auto-rows:${cell.toFixed(2)}mm;gap:.35mm;font-size:${fsz}pt">`;
  const meta = seatMeta(h), ciOf = {}; rows.forEach(r => r.cells.forEach((c, ci) => { if (c) ciOf[c.id] = ci; }));
  const shape = id => (meta.tag[id] === "bed" ? " bd" : "") + (meta.pair[id] ? (ciOf[id] < ciOf[meta.pair[id]] ? " pl" : " pr") : "");
  rows.forEach(r => {
    m += `<div style="font-size:${lfs}pt">${esc(r.r)}</div>`;
    r.cells.forEach(c => { if (!c) { m += "<div></div>"; return; } m += blk.has(c.id) ? `<div class="b"></div>` : sel.has(c.id) ? `<div class="x${shape(c.id)}">${c.n}</div>` : `<div class="c${shape(c.id)}">${c.n}</div>`; });
    m += `<div style="font-size:${lfs}pt">${esc(r.r)}</div>`;
    if (r.gapAfter) m += `<div class="g" style="height:${(cell * 0.7).toFixed(2)}mm"></div>`;
  });
  m += "</div>";
  const mw = (lab * 2 + h.width * (cell + 0.35)).toFixed(1), V = tShow(), mola = V.mola ? molaText(o.time) : "", en = V.en, pre = filmStart(o.time);
  const dateTxt = new Date((o.date || today()) + "T12:00").toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", weekday: "long" });
  const meta2 = [V.no && o.no ? `Fiş no ${o.no}` : "", payTxt(o)].filter(Boolean).join(" · ");
  return `<div class="rc" style="--k:${k.toFixed(3)};width:${W}mm;padding-top:${T.topPad}mm;padding-bottom:${T.botPad}mm">
${T.logo && LOGO ? `<img class="lg" src="${LOGO}">` : ""}<div class="s">${esc(h.name.toLocaleUpperCase("tr-TR"))}</div>
${V.film && o.film ? `<div class="fm">${esc(o.film)}</div>` : ""}${V.age && o.age ? `<div class="ag">${esc(o.age)}</div>` : ""}${V.welcome && B.welcome ? `<div class="w">${esc(B.welcome)}</div>` : ""}
${V.date ? `<div class="dt">${dateTxt}</div>` : ""}
<div class="kv"><span>${en ? "Seans / Show" : "Seans"}: <b>${o.time}</b></span>${V.total ? `<span>${en ? "Tutar / Total" : "Tutar"}: <b>${o.totalText}</b></span>` : ""}</div>
${V.pre && pre ? `<div class="ps">Film başlangıcı ${pre}${en ? ` · Film starts ${pre}` : ""} (reklam ve fragmanlar ${+ST().preShow} dk)</div>` : ""}
${V.tickets && o.ticketsText ? `<div class="tk">${esc(o.ticketsText)}</div>` : ""}
${V.map ? `${m}<div class="pd" style="width:${mw}mm;margin-left:auto;margin-right:auto">PERDE${en ? " / SCREEN" : ""}</div>` : ""}
${V.stairs ? `<div class="sn" style="width:${V.map ? mw + "mm" : "auto"};margin:0 auto;text-align:${h.stairs === "R" ? "right" : h.stairs === "B" ? "center" : "left"}">${stairsText(h)}</div>` : ""}
<div class="ks"><span>KOLTUKLARINIZ${en ? " / YOUR SEATS" : ""}</span><b>${seatSort(h, o.seats).join(" · ")}</b>${ST().seatTypeOnTicket !== false && seatTypeText(h, o.seats) ? `<div class="tt">${esc(seatTypeText(h, o.seats))}</div>` : ""}</div>
${mola ? `<div class="nt">${esc(mola)}</div>` : ""}${quoteOf(o) ? `<div class="qt">"${esc(o.quote.q)}"${o.quote.f ? `<span>${esc(o.quote.f)}</span>` : ""}</div>` : ""}${V.footer && B.footer ? `<div class="ft">${esc(B.footer)}${en ? " · Enjoy the show!" : ""}</div>` : ""}${V.vno && vnoOf(o) ? `<div class="vn">${esc(VER().label || "İşlem No")} <b>${vnoOf(o)}</b></div>` : ""}${meta2 ? `<div class="mt">${esc(meta2)}</div>` : ""}</div>`;
}
/** fişte görünecekler (Ayarlar → Fiş & Mola) */
const tShow = () => ({ ...TICKET_SHOW, ...((ST().ticket || {}).show || {}) });
/** fişteki ödeme şekli: yalnızca ödeme tipi seçimi açık ve "Fişte: Ödeme tipi" işaretliyse (metin ve görsel bilet aynı kural) */
const payTxt = o => o && o.pay && tShow().pay && (typeof payOn !== "function" || payOn()) ? MS.PAY[o.pay] || "" : "";
/** reklam + fragman süresi varsa filmin başlama saati */
const filmStart = t => { const p = +ST().preShow || 0; return p > 0 && t ? fromMin(toMin(t) + p) : ""; };
function seatExcel(o) {
  const h = o.hall, sel = new Set(o.seats), blk = new Set(h.blocked || []), B = ST().brand, grid = [];
  const meta = seatMeta(h), ciOf = {}; hallRows(h).forEach(r => r.cells.forEach((c, ci) => { if (c) ciOf[c.id] = ci; }));
  const kind = id => meta.pair[id] ? (ciOf[id] < ciOf[meta.pair[id]] ? "pl" : "pr") : meta.tag[id] === "bed" ? "bd" : "";   // Excel'de de şekil
  hallRows(h).forEach(r => {
    const row = [{ t: "lbl", v: r.r }];
    r.cells.forEach(c => row.push(!c ? { t: "" } : blk.has(c.id) ? { t: "blk", v: "" } : sel.has(c.id) ? { t: "sel", v: String(c.n), k: kind(c.id) } : { t: "seat", v: String(c.n), k: kind(c.id) }));
    row.push({ t: "lbl", v: r.r }); grid.push(row); if (r.gapAfter) grid.push({ gap: true });
  });
  const V = tShow(), pre = filmStart(o.time), meta2 = [V.no && o.no ? `Fiş no ${o.no}` : "", payTxt(o)].filter(Boolean).join(" · ");
  return { title: h.name.toLocaleUpperCase("tr-TR"), film: (V.film ? o.film || "" : "") + (V.age && o.age ? `  [${o.age}]` : ""), welcome: V.welcome ? B.welcome || "" : "",
    dateText: V.date ? new Date((o.date || today()) + "T12:00").toLocaleDateString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", weekday: "long" }) : "",
    time: o.time + (V.pre && pre ? ` (film ${pre})` : ""), totalText: V.total ? o.totalText : "", ticketsText: V.tickets ? o.ticketsText : "", seatsText: seatSort(h, o.seats).join(" · ") + (ST().seatTypeOnTicket !== false && seatTypeText(h, o.seats) ? ` (${seatTypeText(h, o.seats)})` : ""),
    stairsText: V.stairs ? stairsText(h) : "", stairsSide: h.stairs, molaText: V.mola ? molaText(o.time).replace(/\n/g, " ") : "", quote: quoteOf(o) ? `"${o.quote.q}"${o.quote.f ? " — " + o.quote.f : ""}` : "",
    footer: [V.footer ? B.footer || "" : "", meta2, V.vno && vnoOf(o) ? `${VER().label || "İşlem No"} ${vnoOf(o)}` : ""].filter(Boolean).join(" · "), noMap: !V.map, grid };
}

/* ---------- davetiye fişi ---------- */
function invLimitText(t) {
  const L = t.limit || {}, p = [];
  if (L.days && L.days.length) p.push("Geçerli günler: " + WEEK.filter(d => L.days.includes(d)).map(d => DSH[d]).join(", "));
  if (L.halls && L.halls.length) p.push("Salon: " + L.halls.map(id => (hallById(id) || { name: id }).name).join(", "));
  return p.join(" · ");
}
function invHTML(t) {
  const B = ST().brand, W = tW(), k = tK(), lim = invLimitText(t);
  return `<div class="dv" style="--k:${k.toFixed(3)};width:${W}mm">
${LOGO ? `<img class="lg" src="${LOGO}">` : `<div class="c br">${esc(B.cinema)}</div>`}<div class="c loc">${esc(B.branch)}</div><div class="hr"></div>
<div class="c ttl">DAVETİYE BİLET</div><div class="c no">${esc(t.no)}</div><div class="hr"></div>
<div class="kv"><span>Kim adına</span><b>${esc(t.name)}</b></div><div class="kv"><span>Veriliş</span><b>${dt(t.createdAt)}</b></div><div class="kv"><span>Son kullanım</span><b>${dd(t.expires)}</b></div>
<div class="pp"><div class="k">KİŞİ HAKKI</div><div class="v">${t.remaining < t.persons ? `${t.remaining} / ${t.persons}` : t.persons} KİŞİLİK</div></div>
<div class="code"><div class="k">BİLET KODU</div><div class="v">${esc(t.code)}</div></div>
<div class="bc">${barcodeSVG(t.code, Math.min(58, W - 10) , 10 * Math.min(1.2, k))}</div>
${lim ? `<div class="lim">${esc(lim)}</div>` : ""}
<div class="wr">Bu kod tek kullanımlıktır.<br>Lütfen kimseyle paylaşmayınız. Kod gişede sistemden kontrol edilir; kullanılmış kod, fotokopi veya ekran görüntüsü geçersizdir.</div>
<div class="hr"></div><div class="ft">Gişede bu fişi göstererek kullanabilirsiniz.<br>${esc(B.cinema)} · ${esc(B.footer || "")}</div></div>`;
}
function usedHTML(t, u) {
  const B = ST().brand, W = tW(), k = tK(); u = u || t.uses[t.uses.length - 1] || {};
  return `<div class="dv" style="--k:${k.toFixed(3)};width:${W}mm">
${LOGO ? `<img class="lg" src="${LOGO}">` : `<div class="c br">${esc(B.cinema)}</div>`}<div class="c loc">${esc(B.branch)}</div><div class="hr"></div>
<div class="c ttl" style="font-size:calc(var(--k)*13pt)">DAVETİYE KULLANIM FİŞİ</div><div class="c no">${esc(t.no)}</div><div class="stamp">KULLANILDI</div>
<div class="kv"><span>Kod</span><b>${esc(t.code)}</b></div><div class="kv"><span>Kim adına</span><b>${esc(t.name)}</b></div><div class="kv"><span>Kullanılan</span><b>${u.n || t.persons} kişi</b></div>
${t.remaining > 0 && !t.cancelledAt ? `<div class="kv"><span>Kalan hak</span><b>${t.remaining} kişi</b></div>` : ""}<div class="kv"><span>Kullanım</span><b>${dt(u.at)}</b></div>
${u.by ? `<div class="kv"><span>Personel</span><b>${esc(u.by)}</b></div>` : ""}<div class="hr"></div><div class="ft">${esc(B.cinema)} · ${esc(B.footer || "")}</div></div>`;
}
function invExcel(t, used) {
  const B = ST().brand, u = used ? (t.uses[t.uses.length - 1] || {}) : null;
  return { ...t, brandTitle: B.cinema, brandSub: B.branch, footer: B.footer, used: !!used, usedN: u && u.n, usedAt: u && u.at, usedBy: u && u.by, remaining: used ? t.remaining : 0,
    persons: used ? t.persons : t.remaining < t.persons ? t.remaining : t.persons };
}
const printInv = (t, used) => printDoc("inv", invExcel(t, used), printDocHTML(used ? usedHTML(t) : invHTML(t)));
/** önizleme; requote: satış fişinde "Başka replik" düğmesi (seçilen replik basılır) */
function showPreview(inner, opt = {}) { $("#pvbox").innerHTML = inner; $("#mp").classList.add("on"); const q = $("#mpq"); if (q) q.style.display = opt.requote && ST().quoteOnTicket !== false && quotePool().length > 1 && (theme() !== "metin" || txtCfg().el.replik.on) ? "" : "none"; }
if ($("#mpq")) $("#mpq").onclick = () => { S.quote = randomReplik(); showPreview(ticketHTML(curReceipt()), { requote: true }); };
$("#mpx").onclick = () => $("#mp").classList.remove("on");
