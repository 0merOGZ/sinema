// Minimal .docx yazıcı (bağımlılık yok): tabela / uyarı metnini Word'de düzenlenebilir biçimde kaydeder.
// m = { page:{ w, h } (mm), margin (mm), border:{ color, sz (1/8 pt) } | null,
//       paras:[{ align, before, after (pt), bar:{ color, sz }, tabRight (mm), runs:[{ t, b, i, color, size (pt), font, spacing (pt), tab, img }] }],
//       images:[Buffer png] , imgSize:[{ w, h } mm] }   run.img = görsel sırası
const { zip } = require("./xlsx.js");
const esc = s => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const tw = mm => Math.round(mm * 56.6929), emu = mm => Math.round(mm * 36000);
const hex = c => String(c || "000000").replace(/^#/, "").toUpperCase().slice(0, 6);

function runXml(r, m, ids) {
  if (r.tab) return "<w:r><w:tab/></w:r>";
  if (r.img !== undefined) {
    const n = r.img, sz = (m.imgSize || [])[n] || { w: 30, h: 30 }, id = ids.next++;
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${emu(sz.w)}" cy="${emu(sz.h)}"/><wp:docPr id="${id}" name="Resim ${id}"/>
<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">
<pic:nvPicPr><pic:cNvPr id="${id}" name="resim${n + 1}.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg${n + 1}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${emu(sz.w)}" cy="${emu(sz.h)}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }
  const f = r.font || m.font || "Segoe UI";
  const pr = `<w:rFonts w:ascii="${esc(f)}" w:hAnsi="${esc(f)}" w:cs="${esc(f)}"/>${r.b ? "<w:b/>" : ""}${r.i ? "<w:i/>" : ""}<w:color w:val="${hex(r.color)}"/>${r.spacing ? `<w:spacing w:val="${Math.round(r.spacing * 20)}"/>` : ""}<w:sz w:val="${Math.round((r.size || 12) * 2)}"/><w:szCs w:val="${Math.round((r.size || 12) * 2)}"/>`;
  return String(r.t ?? "").split("\n").map((line, i) => `${i ? "<w:r><w:br/></w:r>" : ""}<w:r><w:rPr>${pr}</w:rPr><w:t xml:space="preserve">${esc(line)}</w:t></w:r>`).join("");
}
function paraXml(p, m, ids) {
  const bar = p.bar ? `<w:pBdr><w:bottom w:val="single" w:sz="${p.bar.sz || 48}" w:space="4" w:color="${hex(p.bar.color)}"/></w:pBdr>` : "";
  const tabs = p.tabRight ? `<w:tabs><w:tab w:val="right" w:pos="${tw(p.tabRight)}"/></w:tabs>` : "";
  return `<w:p><w:pPr>${tabs}${bar}<w:spacing w:before="${Math.round((p.before || 0) * 20)}" w:after="${Math.round((p.after ?? 4) * 20)}" w:line="240" w:lineRule="auto"/><w:jc w:val="${p.align || "center"}"/></w:pPr>${(p.runs || []).map(r => runXml(r, m, ids)).join("")}</w:p>`;
}
function build(m) {
  const W = m.page.w, H = m.page.h, mg = m.margin ?? 15, ids = { next: 1 }, imgs = m.images || [];
  const B = m.border ? ["top", "left", "bottom", "right"].map(s => `<w:${s} w:val="single" w:sz="${m.border.sz || 24}" w:space="20" w:color="${hex(m.border.color)}"/>`).join("") : "";
  const body = (m.paras || []).map(p => paraXml(p, m, ids)).join("");
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><w:body>${body}
<w:sectPr><w:pgSz w:w="${tw(W)}" w:h="${tw(H)}"${W > H ? ' w:orient="landscape"' : ""}/><w:pgMar w:top="${tw(mg)}" w:right="${tw(mg)}" w:bottom="${tw(mg)}" w:left="${tw(mg)}" w:header="0" w:footer="0" w:gutter="0"/>${B ? `<w:pgBorders w:offsetFrom="page">${B}</w:pgBorders>` : ""}<w:vAlign w:val="center"/></w:sectPr></w:body></w:document>`;
  const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${imgs.map((_, i) => `<Relationship Id="rImg${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/resim${i + 1}.png"/>`).join("")}</Relationships>`;
  return zip([
    ["[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ["_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ["word/document.xml", doc], ["word/_rels/document.xml.rels", rels],
    ...imgs.map((b, i) => [`word/media/resim${i + 1}.png`, Buffer.from(b)]),
  ]);
}
module.exports = { build };
