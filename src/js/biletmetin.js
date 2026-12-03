/* ===== v5: bilet doğrulama numarası + metin odaklı bilet teması ===== */
const MV5 = MANTIK.dogrulama;
const VER = () => ST().verify;
/** bilete basılan doğrulama numarası: fiş nesnesi başına bir kez üretilir (önizleme = baskı), hiçbir yere kaydedilmez */
const vnoOf = o => { if (!VER().on) return ""; if (!("vno" in o)) o.vno = MV5.makeNumber(VER(), o.date || today()); return o.vno; };
const verifyCode = (d = today()) => MV5.dayCode(VER(), d);

/* metin odaklı bilet: öğeler (sırası sabit, fotodaki gibi) */
const TXT_EL = [["header", "Üst başlık"], ["logo", "Logo"], ["name", "İşletme adı"], ["film", "Film adı"], ["salon", "Salon"], ["tarih", "Tarih ve seans"], ["koltuk", "Koltuk"],
  ["fiyat", "Fiyat ve bilet türü"], ["islem", "İşlem no ve ödeme"], ["mola", "Mola bilgisi"], ["replik", "Film repliği"], ["zaman", "Satış zamanı satırı"], ["not", "Alt not"], ["barkod", "Süs barkod"]];
const TXT_DEF = {
  header: "SATIŞ FİŞİ", name: "", note: "Biletinizi seans sonuna kadar saklayınız. İyi seyirler!", labels: true, seatFmt: "dash", font: "sans", hfont: "serif",
  el: { header: { on: true, a: "c", z: 2 }, logo: { on: false, a: "c", z: 2 }, name: { on: true, a: "c", z: 3 }, film: { on: true, a: "l", z: 2 }, salon: { on: true, a: "l", z: 2 },
    tarih: { on: true, a: "l", z: 2 }, koltuk: { on: true, a: "l", z: 2 }, fiyat: { on: true, a: "l", z: 2 }, islem: { on: true, a: "l", z: 2 }, mola: { on: false, a: "c", z: 1 },
    replik: { on: true, a: "c", z: 1 }, zaman: { on: true, a: "c", z: 1 }, not: { on: true, a: "l", z: 1 }, barkod: { on: true, a: "c", z: 2 } },
};
const SEAT_FMT = [["dash", "I-12, I-11"], ["plain", "I12 I11"], ["row", "Sıra I: 11-12"]];
const FONTS_T = { sans: 'Arial,"Liberation Sans",sans-serif', serif: '"Times New Roman",Georgia,serif', mono: '"Courier New",monospace', cond: 'Bahnschrift,"Arial Narrow",Arial,sans-serif' };
const FONT_NAMES = [["sans", "Düz (Arial)"], ["serif", "Tırnaklı (Times)"], ["mono", "Daktilo"], ["cond", "Dar (Bahnschrift)"]];
function txtCfg() { const t = (ST().ticket.text || {}); const el = {}; for (const [k] of TXT_EL) el[k] = { ...TXT_DEF.el[k], ...((t.el || {})[k] || {}) }; return { ...TXT_DEF, ...t, el }; }
const theme = () => ST().ticket.theme === "metin" ? "metin" : "gorsel";

/** koltuk yazımı */
function seatFmtText(h, ids, fmt) {
  const L = seatSort(h, ids), sp = id => { const m = /^(.*?)-?(\d+)$/.exec(id); return m ? [m[1], m[2]] : [id, ""]; };
  if (fmt === "plain") return L.join(" ");
  if (fmt === "row") { const g = []; for (const id of L) { const [r, n] = sp(id), last = g[g.length - 1]; if (last && last.r === r) last.n.push(n); else g.push({ r, n: [n] }); }
    return g.map(x => `Sıra ${x.r}: ${x.n.join("-")}`).join(" · "); }
  return L.map(id => { const [r, n] = sp(id); return n ? `${r}-${n}` : id; }).join(", ");
}
/** "2 TAM · 1 ÖĞRENCİ" */
function shortCounts(o) {
  const c = o.counts || {}, out = ST().ticketTypes.filter(t => c[t.id]).map(t => `${c[t.id]} ${t.name.toLocaleUpperCase("tr-TR")}`);
  for (const k of Object.keys(c)) if (c[k] && !ST().ticketTypes.some(t => t.id === k)) out.push(`${c[k]} ${k.toLocaleUpperCase("tr-TR")}`);
  if (o.dav) out.push(`${o.dav} DAVETİYE`); return out.join(" · ");
}
/** süs barkod: rastgele çubuklar; başlangıç / bitiş deseni yok, hiçbir okuyucu çözemez.
    seed aynıysa çubuklar aynıdır (önizleme, "Başka replik" ve baskı aynı barkodu gösterir) */
function fakeBarcode(wMm, hMm, seed) {
  let s = (seed >>> 0) || 1;
  const rnd = () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  let x = 0, bars = ""; const R = () => 1 + Math.floor(rnd() * 3);
  while (x < 180) { const w = R(); bars += `<rect x="${x}" y="0" width="${w}" height="10"/>`; x += w + R(); }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${wMm}mm" height="${hMm}mm" viewBox="0 0 ${x} 10" preserveAspectRatio="none" shape-rendering="crispEdges" fill="#000">${bars}</svg>`;
}
/** metin odaklı biletin satırları (ekran / yazıcı / Excel ortak) */
function textLines(o) {
  const C = txtCfg(), B = ST().brand, h = o.hall, E = C.el, L = [], lab = (l, v) => C.labels ? [l, v] : [null, v];
  const add = (k, v, extra = {}) => { if (E[k].on && v) L.push({ k, a: E[k].a, z: E[k].z, ...(Array.isArray(v) ? { l: v[0], v: v[1] } : { v }), ...extra }); };
  add("header", C.header);
  if (E.logo.on && LOGO) L.push({ k: "logo", a: E.logo.a, z: E.logo.z, img: true });
  add("name", (C.name || [B.cinema, B.branch].filter(Boolean).join(" ")).toLocaleUpperCase("tr-TR"));
  add("film", o.film && lab("Film Adı", o.film));
  add("salon", lab("Salon", h.name.toLocaleUpperCase("tr-TR")));
  const d = new Date((o.date || today()) + "T12:00").toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", weekday: "long" });
  add("tarih", lab("Tarih", `${d} ${o.time}`));
  add("koltuk", lab("Koltuk", seatFmtText(h, o.seats, C.seatFmt) + (ST().seatTypeOnTicket !== false && seatTypeText(h, o.seats) ? ` (${seatTypeText(h, o.seats)})` : "")));
  add("fiyat", lab("Fiyat", `${o.totalText}${shortCounts(o) ? "   " + shortCounts(o) : ""}`));
  const no = vnoOf(o) || (o.no ? String(o.no) : ""), pay = o.pay ? (MS.PAY[o.pay] || "") : "";
  add("islem", (no || pay) && lab(VER().on ? VER().label || "İşlem No" : "Fiş No", `${no}${pay ? "   " + pay : ""}`));
  add("mola", tShow().mola !== false && molaText(o.time) ? molaText(o.time).replace(/\n/g, " ") : "");
  if (E.replik.on && quoteOf(o)) add("replik", `"${o.quote.q}"${o.quote.f ? " — " + o.quote.f : ""}`);
  const at = o.at ? new Date(o.at) : new Date();
  add("zaman", `${at.toLocaleDateString("tr-TR")} ${pad(at.getHours())}:${pad(at.getMinutes())}${o.no ? ` / Fiş ${o.no}` : ""}`);
  add("not", C.note);
  if (E.barkod.on) L.push({ k: "barkod", a: E.barkod.a, z: E.barkod.z, bar: true });
  return L;
}
/** barkod tohumu: satış ekranındaki fişte S'de tutulur; kayıtlı fişte (tekrar baskı) fiş no + zamandan */
const barSeed = o => { if (o.bar) return o.bar; let h = 2166136261; for (const c of `${o.no || ""}|${o.at || ""}|${(o.seats || []).join()}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
const TZ = { 1: 7.6, 2: 9.6, 3: 12.4 };
function textReceipt(o) {
  const C = txtCfg(), W = tW(), k = tK(), T = ST().ticket, L = textLines(o), al = { l: "left", c: "center", r: "right" }, jf = { l: "flex-start", c: "center", r: "flex-end" };
  const head = new Set(["header", "name"]);
  const body = L.map(x => {
    const fs = `calc(var(--k)*${TZ[x.z] || 9.6}pt)`, ff = head.has(x.k) ? FONTS_T[C.hfont] : FONTS_T[C.font];
    if (x.img) return `<div class="tg" style="text-align:${al[x.a]}"><img src="${LOGO}" style="max-height:calc(var(--k)*${x.z * 5 + 3}mm)"></div>`;
    if (x.bar) return `<div class="tb" style="justify-content:${jf[x.a]}">${fakeBarcode(Math.min(56, W - 8) * (x.z === 1 ? .7 : x.z === 3 ? 1 : .85), 9, barSeed(o))}</div>`;
    if (x.l) return `<div class="tl" style="justify-content:${jf[x.a]};font-size:${fs};font-family:${ff}"><span>${esc(x.l)}</span><i>:</i><b>${esc(x.v)}</b></div>`;
    return `<div class="tx tx-${x.k}" style="text-align:${al[x.a]};font-size:${fs};font-family:${ff}">${esc(x.v)}</div>`;
  }).join("");
  return `<div class="rc rt" style="--k:${k.toFixed(3)};width:${W}mm;padding-top:${T.topPad}mm;padding-bottom:${T.botPad}mm">${body}</div>`;
}
function textExcel(o) {
  return textLines(o).filter(x => !x.img && !x.bar).map(x => ({ v: x.l ? `${x.l} : ${x.v}` : x.v, z: x.z, a: x.a }));
}
/** tema seçimine göre fiş (ekran / yazıcı / Excel) */
const ticketHTML = o => theme() === "metin" ? textReceipt(o) : seatReceipt(o);
const ticketPrint = o => theme() === "metin" ? printDoc("text", textExcel(o), printDocHTML(textReceipt(o))) : printDoc("seat", seatExcel(o), printDocHTML(seatReceipt(o)));

/* ---------- üst çubuktaki gün kodu (saat ve günün solunda) ---------- */
let VMASK = true;
function drawVcode() {
  const el = $("#vcode"); if (!el || !D || !D.settings) return;
  const V = VER(), on = V.on && V.header !== false && verifyCode();
  el.style.display = on ? "" : "none"; if (!on) return;
  const hide = V.mask !== false && VMASK, c = verifyCode();
  el.innerHTML = `<span>KOD</span><b>${hide ? "••••" : c}</b>`; el.title = `Bugünün bilet doğrulama kodu: bilet numarasının ${MV5.posText(V, today())}${V.mask !== false ? " · göstermek / gizlemek için tıklayın" : ""}`;
}
if ($("#vcode")) $("#vcode").onclick = () => { VMASK = !VMASK; drawVcode(); if (!VMASK) setTimeout(() => { VMASK = true; drawVcode(); }, 15000); };
/* satış ekranında bilet teması: seçilen tema bir sonraki seçime kadar kalır */
function drawThSeg() {
  const el = $("#thseg"); if (!el || !D || !D.settings) return;
  el.innerHTML = [["gorsel", "Görsel bilet", "harita + kutular"], ["metin", "Metin bilet", "sade satırlar"]].map(([k, a, b]) => `<button data-th="${k}" class="${theme() === k ? "on" : ""}">${a}<small>${b}</small></button>`).join("");
  el.querySelectorAll("button").forEach(b => b.onclick = () => { if (theme() === b.dataset.th) return; ST().ticket.theme = b.dataset.th; saveST(); logAct("ayar", `Bilet teması: ${b.dataset.th === "metin" ? "metin odaklı" : "görsel"}`); drawThSeg(); toast(b.dataset.th === "metin" ? "Metin odaklı bilet seçildi (Ayarlar → Fiş & Mola'dan düzenlenir)" : "Görsel bilet seçildi"); });
}
