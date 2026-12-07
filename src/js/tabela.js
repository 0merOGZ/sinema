/* ===== v5: Tabela stüdyosu — uyarı / bilgilendirme / yön tabelaları (PDF · PNG · JPG · Word) ===== */
const PAPER = { A4: [297, 210], A3: [420, 297], A2: [594, 420] };     // yatay ölçüler (mm)
const SIGN_COLORS = [["#c8102e", "Kırmızı"], ["#1e8a3e", "Yeşil"], ["#1d4ed8", "Mavi"], ["#e07b00", "Turuncu"], ["#6b2bb5", "Mor"], ["#141414", "Siyah"]];
const SIGN_FONTS = ["Segoe UI", "Bahnschrift", "Arial", "Calibri", "Georgia", "Verdana"];
const SIGN_TPL = { bilgi: "Bilgilendirme", yon: "Yön", uyari: "Uyarı", yasak: "Yasak", duyuru: "Duyuru" };
const SIGN_BASE = () => ({ tpl: "duyuru", size: "A4", orient: "yatay", tile: "", frame: true, round: true, color: "#c8102e", font: "Segoe UI", icon: "", iconPos: "ust",
  greet: "", title: "", sub: "", body: "", thanks: "", en: "", arrow: "", arrowText: "", logo: true, loc: (ST().brand.branch || "").toLocaleUpperCase("tr-TR"), bar: true, style: "islev", table: null });
/** v5.6: 8 yönlü ok (sol / sağ çift ok; diğerleri tek ok) */
const SIGN_ARROWS = [["sol", "←", "Sol taraftadır"], ["sag", "→", "Sağ taraftadır"], ["yukari", "↑", "Düz ileride"], ["asagi", "↓", "Alt katta"], ["solyukari", "↖", "Sol ileride"], ["sagyukari", "↗", "Sağ ileride"], ["solasagi", "↙", "Soldan aşağı"], ["sagasagi", "↘", "Sağdan aşağı"]];
const arrowKey = v => v === "sol" ? "cift_sol" : v === "sag" ? "cift_sag" : "ok_" + v;
const fiyat = v => (+v || 0).toLocaleString("tr-TR", { maximumFractionDigits: 2 }) + " ₺";
/** v5.6: tarifeden fiyat tabelası (günler gün tarifesinden) */
function signPrices() {
  const T = ST().tariffs, types = ST().ticketTypes, DT = ST().dayTariff || {}, SH = ["Paz", "Pzt", "Sal", "Çar", "Per", "Cum", "Cmt"];
  const days = id => [1, 2, 3, 4, 5, 6, 0].filter(d => DT[d] === id).map(d => SH[d]).join(", ");
  const rows = T.map(t => [t.name + (days(t.id) ? ` (${days(t.id)})` : ""), ...types.map(x => fiyat((t.prices || {})[x.id]))]);
  return { tpl: "bilgi", icon: "p:bilet", iconPos: "ust", title: "BİLET FİYATLARI", sub: "", body: "", thanks: "", en: "Ticket prices", table: { head: ["", ...types.map(x => x.name)], rows }, name: "Bilet fiyatları" };
}
/** v5.6: salon kapısı tabelası (bugünün programından) */
function signHall(h) {
  const S = (schedOf(today()) || {})[h.id] || [], F = ST().films, by = new Map();
  for (const x of S) { const f = F.find(y => y.id === x.film); if (!f) continue; const k = f.name; if (!by.has(k)) by.set(k, { f, t: [] }); by.get(k).t.push(x.t); }
  const L = [...by.values()], sub = L.map(o => `${o.f.name.toLocaleUpperCase("tr-TR")}${o.f.age ? " · " + o.f.age : ""}`).join("\n");
  return { tpl: "yon", icon: "p:perde", iconPos: "ust", title: String(h.name || "SALON").toLocaleUpperCase("tr-TR"), sub, body: L.map(o => [...new Set(o.t)].sort((a, b) => seansOrder(a) - seansOrder(b)).join(" · ")).join("\n"), thanks: "", en: "Screen " + ((/(\d+)/.exec(h.name || "") || [])[1] || ""), arrow: "", arrowText: "", table: null, name: "Salon kapısı " + h.name };
}
const SIGN_PRESETS = [
  ["Personel harici giriş yasaktır", { tpl: "yasak", icon: "p:dur", title: "PERSONEL HARİCİ\nGİRİŞ YASAKTIR", en: "Staff only — no entry." }],
  ["Bu koltuk kullanım dışıdır", { tpl: "uyari", icon: "p:uyari", title: "BU KOLTUK", sub: "GEÇİCİ OLARAK KULLANIM DIŞIDIR", body: "Arızası en kısa sürede giderilecektir.\nLütfen bu koltuğa oturmayınız.", thanks: "Anlayışınız için teşekkür ederiz.", en: "This seat is temporarily out of order. Please do not use it. Thank you for your understanding." }],
  ["Teras alanı (yön)", { tpl: "yon", color: "#1e8a3e", title: "TERAS ALANI", sub: "Hava almak ve sigara içmek için", arrow: "sol", arrowText: "Sol taraftadır" }],
  ["Sinemada lavabo yok", { tpl: "bilgi", icon: "p:wc", iconPos: "sol", greet: "Değerli Misafirlerimiz,", title: "Sinemamızda lavabo\nbulunmamaktadır.", body: "Lavabolar, AVM'nin *iki ayrı ucunda*,\n*yürüyen merdivenlerin yanında* yer almaktadır.", thanks: "Anlayışınız için teşekkür ederiz.", en: "There are no restrooms inside the cinema. Restrooms are located at both ends of the mall, next to the escalators." }],
  ["Telefonlarınızı kapatınız", { tpl: "uyari", icon: "p:telefon_yok", title: "LÜTFEN TELEFONLARINIZI\nSESSİZE ALINIZ", body: "Film süresince ekran ışığı diğer seyircileri rahatsız eder.", en: "Please switch your phone to silent mode." }],
  ["Görüntü ve ses kaydı yasaktır", { tpl: "yasak", icon: "p:kamera_yok", title: "GÖRÜNTÜ VE SES\nKAYDI YASAKTIR", en: "Recording of any kind is prohibited." }],
  ["Sigara içilmez", { tpl: "yasak", icon: "p:sigara_yok", title: "SİGARA İÇİLMEZ", en: "No smoking." }],
  ["Dışarıdan yiyecek-içecek", { tpl: "yasak", icon: "p:yiyecek_yok", title: "SALONA DIŞARIDAN\nYİYECEK-İÇECEK GETİRİLMEZ", en: "Outside food and drinks are not allowed." }],
  ["Islak zemin", { tpl: "uyari", icon: "p:islak", color: "#e07b00", title: "DİKKAT", sub: "ISLAK ZEMİN", en: "Caution: wet floor." }],
  ["Çıkış (yön)", { tpl: "yon", icon: "p:cikis", color: "#1e8a3e", title: "ÇIKIŞ", arrow: "sag", arrowText: "Bu yönde", en: "Exit" }],
  ["Seans başladı", { tpl: "duyuru", icon: "p:sessiz", title: "SEANS BAŞLADI", body: "Lütfen salona sessizce giriniz.", en: "The show has started. Please enter quietly." }],
  ["Gişe geçici olarak kapalı", { tpl: "duyuru", icon: "p:saat", title: "GİŞE GEÇİCİ\nOLARAK KAPALIDIR", body: "Kısa süre içinde hizmetinizdeyiz.", en: "The box office is temporarily closed." }],
  ["Kredi kartı geçerlidir", { tpl: "bilgi", icon: "p:kart", color: "#1d4ed8", title: "KREDİ KARTI\nGEÇERLİDİR", en: "Credit cards accepted." }],
];
let SG = null, SGSEL = null;
const signDims = sg => { const [a, b] = PAPER[sg.size] || PAPER.A4; return sg.orient === "dikey" ? [b, a] : [a, b]; };
/** büyük baskı: tabela A3 / A2 boyutunda tasarlanır, A4 sayfalara bölünür */
const TILES = { a4x2: ["A3", "2 × A4 (A3 boyutu)"], a4x4: ["A2", "4 × A4 (A2 boyutu)"] };
const bigDims = sg => sg.tile ? signDims({ ...sg, size: TILES[sg.tile][0] }) : signDims(sg);
const accent = s => esc(s).replace(/\*([^*]+)\*/g, '<span class="ac">$1</span>');
const iconHTML = (k, cls) => !k ? "" : k.startsWith("p:") ? `<div class="${cls}">${pictoSVG(k.slice(2))}</div>` : `<div class="${cls} emo">${esc(k.slice(2))}</div>`;

const SIGNCSS = `.sg{position:relative;background:#fff;color:#141414;overflow:hidden;box-sizing:border-box;--k:1;--tk:1;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sg *{box-sizing:border-box}
.sg .fr{position:absolute;inset:calc(var(--u)*7mm);border:calc(var(--u)*2.6mm) solid #141414;border-radius:calc(var(--u)*var(--rad))}
.sg .in{position:absolute;inset:calc(var(--u)*7mm + var(--u)*var(--pad));display:flex;flex-direction:column}
.sg .ct{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;gap:calc(var(--k)*var(--u)*4mm);overflow:hidden;padding:0 calc(var(--u)*6mm)}
.sg .ic{width:calc(var(--k)*var(--u)*34mm);height:calc(var(--k)*var(--u)*34mm);color:var(--c);flex:none;display:flex;align-items:center;justify-content:center}
.sg .ic.emo,.sg .ics.emo{font-family:"Segoe UI Emoji","Noto Color Emoji",sans-serif;font-size:calc(var(--k)*var(--u)*28mm);line-height:1}
.sg .hr{display:flex;align-items:center;gap:calc(var(--k)*var(--u)*6mm);justify-content:center}
.sg .ics{width:calc(var(--k)*var(--u)*26mm);height:calc(var(--k)*var(--u)*26mm);color:#141414;flex:none;display:flex;align-items:center;justify-content:center}
.sg .gr{font-style:italic;color:#555;font-size:calc(var(--k)*var(--u)*13mm);line-height:1.1}
.sg .tt{font-weight:900;font-size:calc(var(--k)*var(--tk)*var(--u)*30mm);line-height:1.04;white-space:pre;letter-spacing:-.01em}
.sg .su{font-weight:800;color:var(--c);font-size:calc(var(--k)*var(--u)*13mm);line-height:1.1;white-space:pre-wrap}
.sg.yon .su{color:#444;font-weight:400}
.sg .bd{font-size:calc(var(--k)*var(--u)*11mm);line-height:1.18;white-space:pre-line}
.sg .ac{color:var(--c);font-weight:800}
.sg .th{font-weight:800;font-size:calc(var(--k)*var(--u)*10mm)}
.sg .en{color:#4d4d4d;font-weight:500;font-size:calc(var(--k)*var(--u)*8mm);line-height:1.25}
.sg .en::before{content:"";display:block;width:calc(var(--u)*24mm);height:calc(var(--u)*.8mm);background:currentColor;opacity:.35;margin:0 auto calc(var(--k)*var(--u)*3mm)}
.sg.klasik .en{font-style:italic;color:#7a7a7a;font-weight:400;font-size:calc(var(--k)*var(--u)*5.6mm)}.sg.klasik .en::before{display:none}
.sg .pt{border-collapse:collapse;font-size:calc(var(--k)*var(--u)*10mm);line-height:1.15}.sg .pt th{font-size:.7em;color:#666;font-weight:700;padding:0 calc(var(--u)*4mm) calc(var(--u)*2mm)}
.sg .pt td{padding:calc(var(--k)*var(--u)*2.4mm) calc(var(--u)*4mm);border-top:calc(var(--u)*.6mm) solid #ddd;font-weight:800;white-space:nowrap}.sg .pt td:first-child{text-align:left;font-weight:600;font-size:.8em}.sg .pt td+td{color:var(--c)}
/* v5.6: şablona göre tasarım dili */
.sg.islev.yasak .fr{border-color:var(--c)}.sg.islev.yasak .tt{color:var(--c)}
.sg.islev.uyari .fr{border-radius:0;border-width:calc(var(--u)*6mm);border-image:repeating-linear-gradient(-45deg,#f5b800 0 calc(var(--u)*5mm),#141414 calc(var(--u)*5mm) calc(var(--u)*10mm)) 1}
.sg.islev.uyari .su{color:#141414;background:#f5b800;padding:calc(var(--k)*var(--u)*1.5mm) calc(var(--k)*var(--u)*6mm);border-radius:calc(var(--u)*2mm)}
.sg.islev.yon{background:var(--c);color:#fff}.sg.islev.yon .fr{border-color:#fff}.sg.islev.yon :is(.su,.gr,.en,.bd){color:rgba(255,255,255,.9)}
.sg.islev.yon :is(.ic,.ics,.ar .ch,.ac){color:#fff}.sg.islev.yon .ar .pl{background:#fff;color:var(--c)}.sg.islev.yon .ft{border-top-color:#fff}.sg.islev.yon .ft img{filter:brightness(0) invert(1)}
.sg.islev.bilgi .ct{align-items:flex-start;text-align:left;border-left:calc(var(--u)*4mm) solid var(--c);padding-left:calc(var(--u)*12mm);margin-left:calc(var(--u)*4mm)}.sg.islev.bilgi .en::before{margin-left:0}.sg.islev.bilgi :is(.hr,.ar){justify-content:flex-start}
.sg.islev.duyuru .in::before{content:"";flex:none;height:calc(var(--u)*5mm);background:var(--c);border-radius:calc(var(--u)*2.5mm);margin:0 calc(var(--u)*6mm)}.sg.islev.duyuru .tt{color:var(--c)}
.sg .ar{display:flex;align-items:center;gap:calc(var(--k)*var(--u)*6mm);width:100%;justify-content:center}
.sg .ar .ch{width:calc(var(--k)*var(--u)*30mm);height:calc(var(--k)*var(--u)*30mm);color:var(--c);flex:none}
.sg .ar .pl{background:var(--c);color:#fff;font-weight:800;border-radius:calc(var(--u)*4mm);padding:calc(var(--k)*var(--u)*3mm) calc(var(--k)*var(--u)*10mm);font-size:calc(var(--k)*var(--u)*17mm);white-space:nowrap;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sg .ft{flex:none;border-top:calc(var(--u)*2.4mm) solid var(--c);display:flex;align-items:center;justify-content:space-between;padding:calc(var(--u)*3mm) calc(var(--u)*6mm) 0;height:calc(var(--u)*20mm);gap:8mm}
.sg .ft img{max-height:calc(var(--u)*13mm);max-width:45%;object-fit:contain}
.sg .ft .lc{font-weight:800;letter-spacing:.35em;font-size:calc(var(--u)*5.4mm);white-space:nowrap;margin-left:auto}
.sg .ft.nobar{border-top-color:transparent}`;

/** tabela sayfasının HTML'i (mm ölçülü; sığdırma tarayıcıda fitSign ile yapılır) */
function signPage(sg, dims = bigDims(sg)) {
  const [W, H] = dims, u = Math.min(W, H) / 210, B = ST().brand;
  const head = sg.icon && sg.iconPos === "sol" ? `<div class="hr">${iconHTML(sg.icon, "ics")}${sg.greet ? `<div class="gr">${esc(sg.greet)}</div>` : ""}</div>` : `${iconHTML(sg.icon, "ic")}${sg.greet ? `<div class="gr">${esc(sg.greet)}</div>` : ""}`;
  const ak = arrowKey(sg.arrow), right = String(sg.arrow).startsWith("sag"), ch = `<div class="ch">${pictoSVG(ak)}</div>`;
  const arrow = sg.arrow && PICTO[ak] ? `<div class="ar">${right ? "" : ch}${sg.arrowText ? `<div class="pl">${esc(sg.arrowText)}</div>` : ""}${right ? ch : ""}</div>` : "";
  const tb = sg.table && sg.table.rows && sg.table.rows.length ? `<table class="pt"><thead><tr>${sg.table.head.map(h => `<th>${esc(h)}</th>`).join("")}</tr></thead><tbody>${sg.table.rows.map(r => `<tr>${r.map(c => `<td>${esc(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>` : "";
  const foot = sg.logo || sg.loc ? `<div class="ft ${sg.bar ? "" : "nobar"}">${sg.logo && LOGO ? `<img src="${LOGO}">` : `<b style="font-size:calc(var(--u)*7mm)">${sg.logo ? esc(B.cinema) : ""}</b>`}<span class="lc">${esc(sg.loc || "")}</span></div>` : "";
  return `<div class="sg ${sg.tpl} ${sg.style === "islev" ? "islev" : "klasik"}" style="width:${W}mm;height:${H}mm;--u:${u.toFixed(4)};--c:${sg.color};--pc:${pictoRed(sg.color)};--pad:${sg.frame ? 8 : 2}mm;--rad:${sg.round ? 9 : 0}mm;font-family:'${sg.font}',Arial,sans-serif">
${sg.frame ? `<div class="fr"></div>` : ""}<div class="in"><div class="ct">${head}${sg.title ? `<div class="tt">${esc(sg.title)}</div>` : ""}${sg.sub ? `<div class="su">${accent(sg.sub)}</div>` : ""}${arrow}
${tb}${sg.body ? `<div class="bd">${accent(sg.body)}</div>` : ""}${sg.thanks ? `<div class="th">${accent(sg.thanks)}</div>` : ""}${sg.en ? `<div class="en">${esc(sg.en)}</div>` : ""}</div>${foot}</div></div>`;
}
/** yazılar sayfaya sığana kadar küçültülür; başlık önce genişliğe göre */
function fitSign(pg) {
  const ct = pg.querySelector(".ct"), wide = [...pg.querySelectorAll(".tt,.ar")]; let k = 1, tk = 1;
  pg.style.setProperty("--k", 1); pg.style.setProperty("--tk", 1);
  for (let i = 0; i < 60 && wide.some(e => (e.classList.contains("ar") ? e.scrollWidth : e.offsetWidth) > ct.clientWidth + 1); i++) { if (pg.querySelector(".tt") && pg.querySelector(".tt").offsetWidth > ct.clientWidth + 1) tk *= .95; else k *= .95; pg.style.setProperty("--tk", tk); pg.style.setProperty("--k", k); }
  for (let i = 0; i < 80 && ct.scrollHeight > ct.clientHeight + 1; i++) { k *= .95; pg.style.setProperty("--k", k); }
  return { k, tk };
}
/** önizlemedeki sığdırılmış sayfadan çıktı belgesi */
function signDoc(pageHTML, sg) {
  const [W, H] = bigDims(sg), head = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff}${SIGNCSS}`;
  if (!sg.tile) return `${head}@page{size:${W}mm ${H}mm;margin:0}</style></head><body>${pageHTML}</body></html>`;
  // A4 sayfalara bölme: her sayfada büyük tabelanın bir parçası, %94 ölçekle; kesik çizgi parçanın sınırı
  const cols = W > H ? (sg.tile === "a4x4" ? 2 : 2) : (sg.tile === "a4x4" ? 2 : 1), rows = sg.tile === "a4x2" ? (W > H ? 1 : 2) : 2;
  const sw = W / cols, sh = H / rows, k = .94, mx = sw * (1 - k) / 2, my = sh * (1 - k) / 2, n = cols * rows, NM = { "0,0": "SOL ÜST", "1,0": "SAĞ ÜST", "0,1": "SOL ALT", "1,1": "SAĞ ALT" };
  let pages = "", i = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { i++;
    const nm = n === 2 ? (cols === 2 ? ["SOL", "SAĞ"][c] : ["ÜST", "ALT"][r]) : NM[`${c},${r}`];
    pages += `<div style="position:relative;width:${sw}mm;height:${sh}mm;overflow:hidden;page-break-after:always">
<div style="position:absolute;left:${mx}mm;top:${my}mm;width:${sw * k}mm;height:${sh * k}mm;overflow:hidden;outline:.3mm dashed #888">
<div style="position:absolute;left:0;top:0;transform-origin:0 0;transform:scale(${k}) translate(${-c * sw}mm,${-r * sh}mm)">${pageHTML}</div></div>
<div style="position:absolute;left:${mx}mm;top:${my / 2 - 1.5}mm;font:600 2.6mm Arial;color:#777">${i}/${n} · ${nm} — kesik çizgiden kesip birleştirin</div></div>`; }
  return `${head}@page{size:${sw}mm ${sh}mm;margin:0}</style></head><body>${pages}</body></html>`;
}

function drawTabela() {
  if (!SG) SG = { ...SIGN_BASE(), ...SIGN_PRESETS[0][1] };
  const sg = SG, L = ST().signs || [];
  const seg = (id, opts, cur) => `<div class="seg mini" id="${id}">${opts.map(([k, l]) => `<button data-v="${k}" class="${String(cur) === String(k) ? "on" : ""}">${l}</button>`).join("")}</div>`;
  const ta = (id, v, ph, rows = 2) => `<textarea id="${id}" rows="${rows}" placeholder="${ph}">${esc(v)}</textarea>`;
  $("#tbody2").innerHTML = `<div class="tbl">
  <div class="tbf">
   <div class="card"><div class="lbl"><span><b class="ekno">1</b>Hazır metin ya da programdan</span></div><select id="sg_pre"><option value="">Seçin… (alanları doldurur)</option>${SIGN_PRESETS.map(([n], i) => `<option value="${i}">${esc(n)}</option>`).join("")}
     <optgroup label="Programdan"><option value="fiyat">Bilet fiyatları (tarifelerden)</option>${ST().halls.map(h => `<option value="salon:${h.id}">Salon kapısı: ${esc(h.name)} (bugünün filmleri)</option>`).join("")}</optgroup></select>
     ${L.length ? `<div class="lbl" style="margin-top:12px"><span>Tabelalarım</span></div><div class="sglist">${L.map(x => `<div class="sgi ${SGSEL === x.id ? "on" : ""}"><a data-tso="${x.id}">${esc(x.name || x.title || "Tabela")}</a><span class="small">${x.size}${x.tile ? " · bölünmüş" : ""} · ${x.orient}</span><a class="lnk" data-tsc="${x.id}" title="Kopyasını aç">Kopyala</a><a class="lnk danger" data-tsx="${x.id}">Sil</a></div>`).join("")}</div>` : ""}</div>
   <div class="card f"><div class="lbl"><span><b class="ekno">2</b>Şablon ve kâğıt</span></div>
     ${seg("sg_tpl", Object.entries(SIGN_TPL), sg.tpl)}
     <div class="inl" style="margin-top:8px;flex-wrap:wrap">${seg("sg_sz", [["A4", "A4"], ["A3", "A3"]], sg.tile ? "" : sg.size)}${seg("sg_or", [["yatay", "Yatay"], ["dikey", "Dikey"]], sg.orient)}
       ${seg("sg_tl", [["", "Tek sayfa"], ["a4x2", "2 × A4"], ["a4x4", "4 × A4"]], sg.tile)}</div>
     <div class="small" style="margin-top:4px">${sg.tile ? `${TILES[sg.tile][1]}: A4 yazıcıyla basılır, kesik çizgilerden kesilip birleştirilir.` : "Büyük tabela için A3 yazıcı yoksa \"2 × A4\" ya da \"4 × A4\" seçin."}</div>
     <div class="inl" style="margin-top:10px;flex-wrap:wrap"><label><input type="checkbox" id="sg_fr" ${sg.frame ? "checked" : ""}> Çerçeve</label><label><input type="checkbox" id="sg_rd" ${sg.round ? "checked" : ""} ${sg.frame ? "" : "disabled"}> Yuvarlak köşe</label>
       <label><input type="checkbox" id="sg_bar" ${sg.bar ? "checked" : ""}> Alt renkli şerit</label><label title="Yasak: renkli çerçeve · Uyarı: sarı-siyah şerit · Yön: renkli zemin · Bilgi: sol çizgi · Duyuru: üst bant"><input type="checkbox" id="sg_sty" ${sg.style === "islev" ? "checked" : ""}> Şablonun kendi görünümü</label></div>
     <div class="lbl" style="margin-top:10px"><span>Ana renk</span></div><div class="inl" style="flex-wrap:wrap">${SIGN_COLORS.map(([c, n]) => `<button class="sw1 ${sg.color === c ? "on" : ""}" data-col="${c}" title="${n}" style="background:${c}"></button>`).join("")}<input type="color" id="sg_col" value="${sg.color}" title="Özel renk" class="colin" style="flex:none;width:44px"></div>
     <div class="lbl" style="margin-top:10px"><span>Yazı tipi</span></div><select id="sg_font">${SIGN_FONTS.map(f => `<option ${sg.font === f ? "selected" : ""} style="font-family:'${f}'">${f}</option>`).join("")}</select></div>
   <div class="card f"><div class="lbl"><span><b class="ekno">3</b>İkon</span><a id="sg_icx">${sg.icon ? "Kaldır" : ""}</a></div>
     <div class="pgrid">${Object.entries(PICTO).filter(([k]) => !/^cift_/.test(k)).map(([k, [n]]) => `<button data-pk="p:${k}" class="${sg.icon === "p:" + k ? "on" : ""}" title="${esc(n)}">${pictoSVG(k)}</button>`).join("")}</div>
     <details style="margin-top:8px"><summary class="small">Emoji (Windows)</summary><div class="egrid">${SIGN_EMOJI.map(e => `<button data-pk="e:${e}" class="${sg.icon === "e:" + e ? "on" : ""}">${e}</button>`).join("")}</div></details>
     <div class="inl" style="margin-top:8px"><span>Konum</span>${seg("sg_ip", [["ust", "Başlığın üstünde"], ["sol", "Selamlamanın solunda"]], sg.iconPos)}</div></div>
   <div class="card f"><div class="lbl"><span><b class="ekno">4</b>Metinler</span><span class="small">*yıldız* arası kelimeler ana renkte</span></div>
     <label>Selamlama</label><input id="sg_gr" value="${esc(sg.greet)}" placeholder="Değerli Misafirlerimiz,">
     <label>Başlık <small>(Enter ile satır)</small></label>${ta("sg_tt", sg.title, "BAŞLIK")}
     <label>Alt başlık</label>${ta("sg_su", sg.sub, "Renkli alt başlık", 1)}
     <label>Açıklama</label>${ta("sg_bd", sg.body, "Açıklama satırları", 3)}
     <label>Teşekkür satırı</label><input id="sg_th" value="${esc(sg.thanks)}" placeholder="Anlayışınız için teşekkür ederiz.">
     <label>İngilizce satır</label><input id="sg_en" value="${esc(sg.en)}" placeholder="İsteğe bağlı">
     <label>Yön oku</label><div class="inl" style="flex-wrap:wrap">${seg("sg_ar", [["", "Yok"], ...SIGN_ARROWS.map(([v, a]) => [v, a])], sg.arrow)}<input id="sg_at" value="${esc(sg.arrowText)}" placeholder="Sol taraftadır" style="max-width:220px"></div>
     ${sg.table ? `<div class="small" style="margin-top:8px">Fiyat tablosu tarifelerden alındı (${sg.table.rows.length} tarife). <a class="lnk" id="sg_tbr">Güncelle</a> · <a class="lnk danger" id="sg_tbx">Tabloyu kaldır</a></div>` : ""}
     <div class="inl" style="margin-top:10px"><label><input type="checkbox" id="sg_lg" ${sg.logo ? "checked" : ""}> Logo (sol alt)</label><input id="sg_loc" value="${esc(sg.loc)}" placeholder="Konum yazısı (sağ alt)"></div></div>
  </div>
  <div class="tbp"><div class="card"><div class="lbl"><span><b class="ekno">5</b>Önizleme ve çıktı</span><span class="small" id="sg_dim"></span></div><div class="sgpv" id="sg_pv"></div>
    <div class="row2 wrap" style="margin-top:12px"><button class="btn dark" id="sg_pdf">${ic("download")}PDF</button><button class="btn" id="sg_png">${ic("image")}PNG</button><button class="btn" id="sg_jpg">JPG</button><button class="btn" id="sg_doc">Word</button><button class="btn" id="sg_prt">${ic("printer")}Yazdır</button></div>
    <div class="row2 wrap" style="margin-top:8px"><input id="sg_nm" value="${esc(sg.name || "")}" placeholder="Tabela adı (kaydetmek için)"><button class="btn" id="sg_sv">${SGSEL ? "Güncelle" : "Tabelalarıma kaydet"}</button>${SGSEL ? `<button class="btn" id="sg_new">Yeni</button>` : ""}</div>
    <div class="hint">PDF birebir görünümdür; Word'de metinler düzenlenebilir (ikon ve emoji resim olarak gelir; şablon görünümünün renkli zemin ve şeritleri yalnızca PDF / görselde). Dosyalar masaüstüne kaydedilir. Yazı tipleri Windows'ta hazır bulunan yazı tipleridir; ek dosya gerekmez.</div></div></div></div>`;
  drawSignPreview();
  const re = () => { drawTabela(); };
  const pick = (sel, fn) => $$(sel + " button").forEach(b => b.onclick = () => { fn(b.dataset.v); re(); });
  pick("#sg_tpl", v => { sg.tpl = v; }); pick("#sg_sz", v => { sg.size = v; sg.tile = ""; }); pick("#sg_or", v => { sg.orient = v; }); pick("#sg_tl", v => { sg.tile = v; });
  pick("#sg_ip", v => { sg.iconPos = v; }); pick("#sg_ar", v => { const was = SIGN_ARROWS.some(a => a[2] === sg.arrowText); sg.arrow = v; if (v && (!sg.arrowText || was)) sg.arrowText = (SIGN_ARROWS.find(a => a[0] === v) || [])[2] || ""; });
  $("#sg_sty").onchange = e => { sg.style = e.target.checked ? "islev" : "klasik"; re(); };
  if ($("#sg_tbr")) $("#sg_tbr").onclick = () => { sg.table = signPrices().table; re(); }; if ($("#sg_tbx")) $("#sg_tbx").onclick = () => { sg.table = null; re(); };
  $("#sg_fr").onchange = e => { sg.frame = e.target.checked; re(); }; $("#sg_rd").onchange = e => { sg.round = e.target.checked; re(); }; $("#sg_bar").onchange = e => { sg.bar = e.target.checked; re(); };
  bind("[data-col]", "onclick", b => { sg.color = b.dataset.col; re(); }); $("#sg_col").onchange = e => { sg.color = e.target.value; re(); };
  $("#sg_font").onchange = e => { sg.font = e.target.value; re(); };
  bind("[data-pk]", "onclick", b => { sg.icon = sg.icon === b.dataset.pk ? "" : b.dataset.pk; re(); }); $("#sg_icx").onclick = () => { sg.icon = ""; re(); };
  const txt = { sg_gr: "greet", sg_tt: "title", sg_su: "sub", sg_bd: "body", sg_th: "thanks", sg_en: "en", sg_at: "arrowText", sg_loc: "loc" };
  for (const [id, k] of Object.entries(txt)) $("#" + id).oninput = e => { sg[k] = e.target.value; clearTimeout(drawTabela.h); drawTabela.h = setTimeout(drawSignPreview, 180); };
  $("#sg_lg").onchange = e => { sg.logo = e.target.checked; re(); };
  $("#sg_pre").onchange = e => { const v = e.target.value, keep = { size: sg.size, orient: sg.orient, tile: sg.tile, font: sg.font };
    if (v === "fiyat") { SG = { ...SIGN_BASE(), ...keep, color: sg.color, ...signPrices() }; SGSEL = null; return re(); }
    if (v.startsWith("salon:")) { const h = ST().halls.find(x => x.id === v.slice(6)); if (h) { SG = { ...SIGN_BASE(), ...keep, color: sg.color, ...signHall(h) }; SGSEL = null; } return re(); }
    const p = SIGN_PRESETS[+v]; if (!p) return; SG = { ...SIGN_BASE(), ...keep, ...p[1], name: p[0] }; SGSEL = null; re(); };
  bind("[data-tso]", "onclick", a => { const x = L.find(s => s.id === a.dataset.tso); if (x) { SG = { style: "klasik", table: null, ...clone(x) }; SGSEL = x.id; re(); } });
  bind("[data-tsc]", "onclick", a => { const x = L.find(s => s.id === a.dataset.tsc); if (x) { SG = { style: "klasik", table: null, ...clone(x), id: undefined, name: (x.name || "") + " (kopya)" }; SGSEL = null; re(); } });
  bind("[data-tsx]", "onclick", a => { const x = L.find(s => s.id === a.dataset.tsx); confirmBox(`"${x.name || x.title}" silinsin mi?`, () => { ST().signs = L.filter(s => s !== x); if (SGSEL === x.id) SGSEL = null; saveST(); re(); }, { yes: "Sil" }); });
  $("#sg_sv").onclick = () => { const nm = $("#sg_nm").value.trim() || sg.title.split("\n")[0] || "Tabela"; sg.name = nm;
    if (SGSEL) { const i = L.findIndex(s => s.id === SGSEL); if (i >= 0) L[i] = { ...clone(sg), id: SGSEL }; } else { const id = uid("t"); L.push({ ...clone(sg), id }); SGSEL = id; ST().signs = L.slice(-100); }
    saveST(); logAct("tabela", `Kaydedildi: ${nm}`); toast("Tabelalarıma kaydedildi"); re(); };
  if ($("#sg_new")) $("#sg_new").onclick = () => { SGSEL = null; SG = { ...SIGN_BASE() }; re(); };
  const label = () => (($("#sg_nm").value.trim() || sg.title.split("\n")[0] || "Tabela").replace(/\s+/g, "_")) + `_${sg.tile ? TILES[sg.tile][1].split(" (")[0].replace(/\s/g, "") : sg.size}_${sg.orient}`;
  const page = () => $("#sg_pv .sg").outerHTML;
  $("#sg_pdf").onclick = async () => { const r = await window.db.signPdf(signDoc(page(), sg), label()); toast(r.ok ? "PDF masaüstüne kaydedildi" : "PDF oluşturulamadı: " + errText(r.err || "", "disa"), 4000); if (r.ok) logAct("tabela", `PDF: ${label()}`); };
  $("#sg_prt").onclick = async () => { const [W, H] = bigDims(sg), pw = sg.tile ? (sg.tile === "a4x4" || W > H ? W / 2 : W) : W, ph = sg.tile ? (sg.tile === "a4x4" || W <= H ? H / 2 : H) : H;
    const r = await window.db.printHtml(signDoc(page(), sg), { page: { w: Math.min(pw, ph), h: Math.max(pw, ph) }, landscape: pw > ph, silent: false }); if (r && !r.ok && r.err && r.err !== "cancelled") toast("Yazdırılamadı: " + errText(r.err, "yazdir")); };
  const img = async fmt => { const [W, H] = bigDims(sg), dpi = Math.max(W, H) > 450 ? 120 : 150, z = dpi / 96, wPx = Math.round(W / 25.4 * dpi), hPx = Math.round(H / 25.4 * dpi);
    const html = `<!doctype html><html><head><meta charset="utf-8"><style>html,body{margin:0;padding:0;background:#fff;overflow:hidden}${SIGNCSS}</style></head><body><div style="zoom:${z}">${page()}</div></body></html>`;
    toast("Görsel hazırlanıyor…"); const r = await window.db.signImage(html, wPx, hPx, fmt, label()); toast(r.ok ? `${fmt.toUpperCase()} masaüstüne kaydedildi (${wPx} × ${hPx})` : "Görsel oluşturulamadı: " + (r.err || ""), 4000); };
  $("#sg_png").onclick = () => img("png"); $("#sg_jpg").onclick = () => img("jpg");
  $("#sg_doc").onclick = async () => { const r = await window.db.signDocx(await signDocx(sg), label()); toast(r.ok ? "Word dosyası masaüstüne kaydedildi" : "Word oluşturulamadı: " + errText(r.err || "", "disa"), 4000); };
}
function drawSignPreview() {
  const box = $("#sg_pv"); if (!box) return; const [W, H] = bigDims(SG);
  box.innerHTML = `<div class="sgsc">${signPage(SG)}</div>`;
  const pg = box.querySelector(".sg"), sc = box.querySelector(".sgsc"), pxW = pg.offsetWidth, pxH = pg.offsetHeight, s = Math.min((box.clientWidth - 4) / pxW, 640 / pxH);
  sc.style.transform = `scale(${s})`; sc.style.width = pxW + "px"; box.style.height = Math.ceil(pxH * s) + 4 + "px";
  fitSign(pg); $("#sg_dim").textContent = `${W} × ${H} mm${SG.tile ? ` · ${TILES[SG.tile][1]}` : ""}`;
}
/** Word modeli: önizlemedeki sığdırılmış yazı boyutları alınır */
async function signDocx(sg) {
  const pg = $("#sg_pv .sg"), [W, H] = bigDims(sg), pt = sel => { const e = pg.querySelector(sel); return e ? Math.round(parseFloat(getComputedStyle(e).fontSize) * 0.75 * 10) / 10 : 12; };
  const col = sg.color, images = [], imgSize = [], paras = [];
  const runs = (s, base) => String(s).split(/(\*[^*]+\*)/).filter(Boolean).map(x => x.startsWith("*") && x.endsWith("*") ? { ...base, t: x.slice(1, -1), b: true, color: col } : { ...base, t: x });
  if (sg.icon) {
    const png = sg.icon.startsWith("p:") ? await pictoPNG(sg.icon.slice(2), sg.iconPos === "sol" ? "#141414" : col, 300, pictoRed(col)) : await emojiPNG(sg.icon.slice(2));
    if (png) { images.push(png); const s = sg.iconPos === "sol" ? 22 : 30; imgSize.push({ w: s, h: s }); }
    if (images.length && sg.iconPos !== "sol") paras.push({ runs: [{ img: 0 }], after: 6 });
  }
  const gr = sg.greet ? { t: sg.greet, i: true, color: "555555", size: pt(".gr") } : null;
  if (sg.iconPos === "sol" && (images.length || gr)) paras.push({ runs: [...(images.length ? [{ img: 0 }, { t: "   " }] : []), ...(gr ? [gr] : [])], after: 6 });
  else if (gr) paras.push({ runs: [gr], after: 6 });
  if (sg.title) paras.push({ runs: [{ t: sg.title, b: true, size: pt(".tt") }], after: 6 });
  if (sg.sub) paras.push({ runs: runs(sg.sub, { b: sg.tpl !== "yon", color: sg.tpl === "yon" ? "444444" : col, size: pt(".su") }), after: 6 });
  if (sg.arrow) { const a = (SIGN_ARROWS.find(x => x[0] === sg.arrow) || [])[1] || "", r = String(sg.arrow).startsWith("sag"); paras.push({ runs: [{ t: `${r ? "" : a + "  "}${sg.arrowText || ""}${r ? "  " + a : ""}`, b: true, color: col, size: pt(".pl") }], after: 6 }); }
  if (sg.table && sg.table.rows) { const hd = sg.table.head.slice(1); for (const r of sg.table.rows) paras.push({ runs: [{ t: r[0] + "   ", b: true, size: pt(".pt td") }, ...r.slice(1).flatMap((c, i) => [{ t: (i ? "  ·  " : "") + hd[i] + " " }, { t: c, b: true, color: col }].map(x => ({ size: pt(".pt td"), ...x })))], after: 4 }); }
  if (sg.body) paras.push({ runs: runs(sg.body, { size: pt(".bd") }), after: 6 });
  if (sg.thanks) paras.push({ runs: runs(sg.thanks, { b: true, size: pt(".th") }), after: 4 });
  if (sg.en) paras.push({ runs: [{ t: sg.en, i: sg.style !== "islev", color: sg.style === "islev" ? "4D4D4D" : "7A7A7A", size: pt(".en") }], after: 8 });
  if (sg.logo || sg.loc) {
    if (sg.bar) paras.push({ runs: [], bar: { color: col, sz: 48 }, after: 4 });
    const fr = []; if (sg.logo && LOGO && /^data:image\/png;base64,/.test(LOGO)) { const b = Uint8Array.from(atob(LOGO.split(",")[1]), c => c.charCodeAt(0)); images.push(b); imgSize.push({ w: 38, h: 13 }); fr.push({ img: images.length - 1 }); }
    else if (sg.logo) fr.push({ t: ST().brand.cinema, b: true, size: 14 });
    fr.push({ tab: true }, { t: sg.loc || "", b: true, spacing: 4, size: 12 });
    paras.push({ runs: fr, align: "left", tabRight: W - 30, after: 0 });
  }
  return { page: { w: W, h: H }, margin: 15, border: sg.frame ? { color: "141414", sz: 24 } : null, font: sg.font, paras, images, imgSize };
}
(() => { const st = document.createElement("style"); st.textContent = SIGNCSS; document.head.appendChild(st); })();   // önizleme için
