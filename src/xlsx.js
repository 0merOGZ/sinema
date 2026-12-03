// Minimal .xlsx yazıcı (bağımlılık yok): koltuk fişini Excel sayfası olarak üretir.
const zlib = require("zlib");

/* ---------- ZIP (deflate) ---------- */
const CRC = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(buf) { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
function zip(files) {
  const parts = [], central = []; let off = 0;
  for (const [name, str] of files) {
    const data = Buffer.isBuffer(str) ? str : Buffer.from(str, "utf8"), comp = zlib.deflateRawSync(data), nm = Buffer.from(name, "utf8"), crc = crc32(data);
    const h = Buffer.alloc(30); h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x0800, 6); h.writeUInt16LE(8, 8);
    h.writeUInt32LE(0, 10); h.writeUInt32LE(crc, 14); h.writeUInt32LE(comp.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(nm.length, 26); h.writeUInt16LE(0, 28);
    parts.push(h, nm, comp);
    const c = Buffer.alloc(46); c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt16LE(0x0800, 8); c.writeUInt16LE(8, 10);
    c.writeUInt32LE(0, 12); c.writeUInt32LE(crc, 16); c.writeUInt32LE(comp.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(nm.length, 28);
    c.writeUInt32LE(off, 42); central.push(c, nm);
    off += 30 + nm.length + comp.length;
  }
  const cd = Buffer.concat(central), e = Buffer.alloc(22);
  e.writeUInt32LE(0x06054b50, 0); e.writeUInt16LE(files.length, 8); e.writeUInt16LE(files.length, 10); e.writeUInt32LE(cd.length, 12); e.writeUInt32LE(off, 16);
  return Buffer.concat([...parts, cd, e]);
}

/* ---------- stiller ---------- */
// fonts: [boyut, stil, renk]
const FONTS = [
  [10, ""], [24, "b"], [9, "bu"], [12, "b"], [14, "b"], [10, "b"], [11, "b"], [10, "b"], [17, "b"], [11, "b"], [10.5, "b", "FFFFFFFF"], [12, "b"], [10.5, "b"],
  [13, "b"], [19, "b"], [26, "b"], [8.5, "b"],
  [9, ""], [11, "b"], [15, "b"],          // 17-19: metin odaklı bilet (küçük / orta / büyük)
];
const fontXml = FONTS.map(([sz, f, c]) => `<font>${f.includes("b") ? "<b/>" : ""}${f.includes("u") ? "<u/>" : ""}<sz val="${sz}"/><color rgb="${c || "FF000000"}"/><name val="Arial"/></font>`).join("");
const side = (k, st) => st ? `<${k} style="${st}"><color rgb="FF000000"/></${k}>` : `<${k}/>`;
const B = (l, r, t, b) => `<border>${side("left", l)}${side("right", r)}${side("top", t)}${side("bottom", b)}<diagonal/></border>`;
const BORDERS = [B(), B("thin", "thin", "thin", "thin"), B("medium", "medium", "medium", "medium"), B("dashed", "dashed", "dashed", "dashed"),
  B(null, null, "thick", null), B(null, null, null, "medium"), B(null, null, "dashed", null),
  B("medium", null, "medium", "medium"), B(null, "medium", "medium", "medium"), B(null, null, "medium", "medium"),
  // koltuk tipleri: yataklı çift çizgi; çift koltuğun sol / sağ yarısı arası noktalı, altı kalın
  B("double", "double", "double", "double"), B("thin", "dotted", "thin", "medium"), B("dotted", "thin", "thin", "medium")];
// xf: [font, border, yatay hiza, kaydır, dolgu, küçült]
const TXF = {}; for (const z of [1, 2, 3]) for (const [a, h] of [["l", "left"], ["c", "center"], ["r", "right"]]) TXF[`tx${z}${a}`] = [16 + z, 0, h, 1];
const XF = {
  ...TXF,
  def: [0, 0, null], title: [1, 0, "center"], welcome: [2, 0, "center", 0, 0, 1],
  seansL: [4, 0, "left", 0, 0, 1], tutarR: [4, 0, "right", 0, 0, 1], film: [13, 0, "center", 0, 0, 1], filmW: [13, 0, "center", 1],
  seat: [5, 1, "center", 0, 0, 1], sel: [10, 2, "center", 0, 2, 1],
  seatBd: [5, 10, "center", 0, 0, 1], seatPl: [5, 11, "center", 0, 0, 1], seatPr: [5, 12, "center", 0, 0, 1],
  selBd: [10, 10, "center", 0, 2, 1], selPl: [10, 11, "center", 0, 2, 1], selPr: [10, 12, "center", 0, 2, 1], blk: [5, 3, "center", 0, 0, 1], rowl: [6, 0, "center", 0, 0, 1], perde: [6, 4, "center"],
  note: [7, 0, "center", 1], seatsv: [8, 0, "center", 0, 0, 1], date: [9, 0, "center", 0, 0, 1], line: [0, 5, null], dash: [0, 6, null],
  merdL: [12, 0, "left", 0, 0, 1], merdR: [12, 0, "right", 0, 0, 1], tk: [11, 0, "center", 0, 0, 1],
  // davetiye
  ivTitle: [14, 0, "center", 0, 0, 1], ivSmall: [16, 0, "center", 0, 0, 1], kvL: [12, 0, "left", 0, 0, 1], kvR: [12, 0, "right", 0, 0, 1],
  boxL: [15, 7, "center", 0, 0, 1], boxR: [15, 8, "center", 0, 0, 1], boxM: [15, 9, "center", 0, 0, 1],
  codeL: [15, 7, "center", 0, 0, 1], warn: [7, 0, "center", 1], stamp: [14, 2, "center", 0, 0, 1],
  // tablo (dışa aktarma)
  th: [5, 5, "left"], td: [0, 0, "left"], tdn: [0, 0, "right"], ttl: [11, 0, "left"],
};
const XFK = Object.keys(XF);
const xfXml = XFK.map(k => { const [f, b, h, w, fill, shr] = XF[k];
  return `<xf numFmtId="0" fontId="${f}" fillId="${fill || 0}" borderId="${b}" xfId="0" applyFont="1" applyBorder="1" applyFill="1" applyAlignment="1"><alignment ${h ? `horizontal="${h}" ` : ""}vertical="center"${w ? ' wrapText="1"' : ""}${shr ? ' shrinkToFit="1"' : ""}/></xf>`; }).join("");
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="${FONTS.length}">${fontXml}</fonts>
<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF000000"/><bgColor indexed="64"/></patternFill></fill></fills>
<borders count="${BORDERS.length}">${BORDERS.join("")}</borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
<cellXfs count="${XFK.length}">${xfXml}</cellXfs>
<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>
</styleSheet>`;
const S = k => XFK.indexOf(k);
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const col = n => { let s = ""; n++; while (n) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };

function sheetBuilder(N) {
  const rows = [], merges = [], heights = {}; let r = 0;
  const api = {
    put(cells, h) { rows.push(cells); if (h) heights[r] = h; r++; },
    full(v, st, h) { merges.push(`A${r + 1}:${col(N - 1)}${r + 1}`); const cells = [{ v, s: st }]; for (let i = 1; i < N; i++) cells.push({ s: st }); api.put(cells, h); },
    half(a, sa, b, sb, h, split) { const m = split || Math.floor(N / 2);
      merges.push(`A${r + 1}:${col(m - 1)}${r + 1}`, `${col(m)}${r + 1}:${col(N - 1)}${r + 1}`);
      const cells = []; for (let i = 0; i < N; i++) cells.push(i === 0 ? { v: a, s: sa } : i === m ? { v: b, s: sb } : { s: i < m ? sa : sb }); api.put(cells, h); },
    box(v, h) { merges.push(`A${r + 1}:${col(N - 1)}${r + 1}`); const cells = []; for (let i = 0; i < N; i++) cells.push(i === 0 ? { v, s: "boxL" } : { s: i === N - 1 ? "boxR" : "boxM" }); api.put(cells, h); },
    gap(h) { api.put(Array(N).fill({ s: "def" }), h); },
    get row() { return r; }, merges,
    xlsx(cw) {
      const sheetRows = rows.map((cells, i) => {
        const h = heights[i] ? ` ht="${heights[i]}" customHeight="1"` : "";
        const cs = cells.map((c, j) => { const ref = `${col(j)}${i + 1}`, s = S(c.s || "def");
          if (c.v === undefined || c.v === "" || c.v === null) return `<c r="${ref}" s="${s}"/>`;
          return `<c r="${ref}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${esc(c.v)}</t></is></c>`; }).join("");
        return `<row r="${i + 1}"${h}>${cs}</row>`; }).join("");
      const sheet = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetPr><pageSetUpPr fitToPage="1"/></sheetPr>
<sheetViews><sheetView workbookViewId="0" showGridLines="0"/></sheetViews>
<sheetFormatPr defaultRowHeight="15"/>
<cols><col min="1" max="${N}" width="${cw}" customWidth="1"/></cols>
<sheetData>${sheetRows}</sheetData>
<mergeCells count="${merges.length}">${merges.map(m => `<mergeCell ref="${m}"/>`).join("")}</mergeCells>
<printOptions horizontalCentered="1"/>
<pageMargins left="0.05" right="0.05" top="0.05" bottom="0.05" header="0" footer="0"/>
<pageSetup orientation="portrait" fitToWidth="1" fitToHeight="0"/>
</worksheet>`;
      const last = `$A$1:$${col(N - 1)}$${rows.length}`;
      return zip([
        ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
        ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
        ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Fis" sheetId="1" r:id="rId1"/></sheets><definedNames><definedName name="_xlnm.Print_Area" localSheetId="0">Fis!${last}</definedName></definedNames></workbook>`],
        ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
        ["xl/styles.xml", STYLES],
        ["xl/worksheets/sheet1.xml", sheet],
      ]);
    },
  };
  return api;
}

/** Koltuk fişi. f = { title, film, welcome, dateText, time, totalText, ticketsText, seatsText, stairsText, stairsSide, molaText, quote, footer, grid } */
function build(f) {
  const N = f.grid.find(g => !g.gap).length, b = sheetBuilder(N);
  b.full(f.title, "title", 32);
  if (f.film) { const long = String(f.film).length > N * 1.45; b.full(f.film, long ? "filmW" : "film", long ? 34 : 19); }
  if (f.welcome) b.full(f.welcome, "welcome", 14);
  if (f.dateText) b.full(f.dateText, "date", 16);
  b.half(`Seans: ${f.time}`, "seansL", `Tutar: ${f.totalText}`, "tutarR", 22);
  if (f.ticketsText) b.full(f.ticketsText, "tk", 18);
  b.full("", "line", 4);
  b.gap(4);
  if (!f.noMap) for (const g of f.grid) { if (g.gap) { b.gap(8); continue; }
    b.put(g.map(c => ({ v: c.v, s: (c.t === "sel" || c.t === "seat") ? c.t + (c.k ? c.k[0].toUpperCase() + c.k.slice(1) : "") : c.t === "blk" ? "blk" : c.t === "lbl" ? "rowl" : "def" })), 17); }
  b.gap(3);
  if (!f.noMap) { const r = b.row, cells = []; b.merges.push(`B${r + 1}:${col(N - 2)}${r + 1}`); for (let i = 0; i < N; i++) cells.push(i === 1 ? { v: "P   E   R   D   E", s: "perde" } : { s: i > 0 && i < N - 1 ? "perde" : "def" }); b.put(cells, 17); }
  if (f.stairsText) b.full(f.stairsText, f.stairsSide === "R" ? "merdR" : f.stairsSide === "B" ? "date" : "merdL", 16);
  b.full("", "dash", 4);
  b.full("KOLTUKLARINIZ", "date", 16);
  b.full(f.seatsText, "seatsv", 25);
  if (f.molaText || f.footer) b.full("", "dash", 4);
  if (f.molaText) b.full(f.molaText, "note", 30);
  if (f.quote) { const n = Math.ceil(f.quote.length / (N * 1.5)); b.full(f.quote, "note", 6 + 11 * Math.max(1, n)); }
  if (f.footer) b.full(f.footer, "date", 16);
  return b.xlsx("3.1");
}

/** Metin odaklı bilet: satırlar = [{ v, z: 1|2|3, a: "l"|"c"|"r" }] (barkod Excel yolunda basılmaz) */
function buildText(lines) {
  const N = 12, b = sheetBuilder(N);
  for (const l of lines) { if (l.gap) { b.gap(6); continue; } const n = Math.max(1, Math.ceil(String(l.v).length / (l.z === 3 ? 18 : l.z === 2 ? 26 : 34)));
    b.full(l.v, `tx${l.z || 1}${l.a || "l"}`, (l.z === 3 ? 22 : l.z === 2 ? 17 : 14) * n); }
  return b.xlsx("3.1");
}

/** Davetiye fişi. t = davetiye kaydı (+ used: true ise kullanım fişi) */
function buildInvite(t) {
  const N = 12, b = sheetBuilder(N), dt = iso => iso ? new Date(iso).toLocaleString("tr-TR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  const dd = s => s ? s.split("-").reverse().join(".") : "Süresiz";
  b.full(t.brandTitle || "SİNEMA", "ivTitle", 26);
  b.full(t.brandSub || "", "ivSmall", 13);
  b.full("", "dash", 5);
  if (t.used) {
    b.full("DAVETİYE KULLANIM FİŞİ", "ivTitle", 26); b.full(t.no, "ivSmall", 13); b.gap(4);
    b.full("KULLANILDI", "stamp", 30); b.gap(4);
    b.half("Kod", "kvL", t.code, "kvR", 18, 4); b.half("Kim adına", "kvL", t.name, "kvR", 18, 4);
    b.half("Kişi", "kvL", String(t.usedN || t.persons), "kvR", 18, 4); if (t.remaining) b.half("Kalan hak", "kvL", String(t.remaining), "kvR", 18, 4); b.half("Kullanım", "kvL", dt(t.usedAt), "kvR", 18, 4);
    if (t.usedBy) b.half("Personel", "kvL", t.usedBy, "kvR", 18, 4);
  } else {
    b.full("DAVETİYE BİLET", "ivTitle", 28); b.full(t.no, "ivSmall", 13);
    b.full("", "dash", 5);
    b.half("Kim adına", "kvL", t.name, "kvR", 19, 4); b.half("Veriliş", "kvL", dt(t.createdAt), "kvR", 19, 4); b.half("Son kullanım", "kvL", dd(t.expires), "kvR", 19, 4);
    b.gap(6);
    b.full("KİŞİ HAKKI", "ivSmall", 13); b.box(`${t.persons} KİŞİLİK`, 34);
    b.gap(6);
    b.full("BİLET KODU", "ivSmall", 13); b.box(t.code, 38);
    b.gap(4);
    b.full("Bu kod tek kullanımlıktır. Lütfen kimseyle paylaşmayınız. Kod gişede sistemden kontrol edilir; kullanılmış kod, fotokopi veya ekran görüntüsü geçersizdir.", "warn", 58);
  }
  b.full("", "dash", 5);
  b.full(t.footer || "İyi seyirler!", "ivSmall", 14);
  return b.xlsx("3.1");
}

/** Dışa aktarma: çok sayfalı tablo. sheets = [{ name, title?, head:[..], rows:[[..]], widths:[..] }] (sayılar sayı olarak yazılır) */
function buildTables(sheets) {
  const sheetXml = sh => {
    let r = 0; const out = [];
    const row = (cells, st) => { r++; out.push(`<row r="${r}">${cells.map((v, j) => { const ref = `${col(j)}${r}`;
      if (v === null || v === undefined || v === "") return `<c r="${ref}" s="${S(st)}"/>`;
      if (typeof v === "number") return `<c r="${ref}" s="${S("tdn")}"><v>${v}</v></c>`;
      return `<c r="${ref}" s="${S(st)}" t="inlineStr"><is><t xml:space="preserve">${esc(v)}</t></is></c>`; }).join("")}</row>`); };
    if (sh.title) { row([sh.title], "ttl"); r++; }
    const headRow = r + 1; row(sh.head, "th");
    for (const rw of sh.rows) row(rw, "td");
    const cols = sh.head.map((_, i) => `<col min="${i + 1}" max="${i + 1}" width="${(sh.widths && sh.widths[i]) || 14}" customWidth="1"/>`).join("");
    return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
<sheetViews><sheetView workbookViewId="0"><pane ySplit="${headRow}" topLeftCell="A${headRow + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>
<sheetFormatPr defaultRowHeight="15"/><cols>${cols}</cols><sheetData>${out.join("")}</sheetData>
${sh.rows.length ? `<autoFilter ref="A${headRow}:${col(sh.head.length - 1)}${headRow + sh.rows.length}"/>` : ""}
<pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/>
</worksheet>`; };
  const names = sheets.map((s, i) => String(s.name || `Sayfa${i + 1}`).replace(/[\\/?*\[\]:]/g, " ").slice(0, 31));
  return zip([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")}<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ["xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${names.map((n, i) => `<sheet name="${esc(n)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("")}</sheets>${sheets.some(s => s.rows.length) ? `<definedNames>${sheets.map((s, i) => s.rows.length ? `<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${esc(names[i])}'!$A$${s.title ? 3 : 1}:$${col(s.head.length - 1)}$${(s.title ? 3 : 1) + s.rows.length}</definedName>` : "").join("")}</definedNames>` : ""}</workbook>`],
    ["xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("")}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ["xl/styles.xml", STYLES],
    ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s)]),
  ]);
}
module.exports = { build, buildInvite, buildTables, buildText, zip };
