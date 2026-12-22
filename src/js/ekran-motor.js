/* ===== v5.1: ekran içerikleri çizim motoru (uygulama ve canlı ekran penceresi ortak kullanır) =====
   cfg = { tpl: dikey|yatay|izgara|vitrin, res: "1080"|"720", rot: ""|cw|ccw, look: koyu|acik, accent, font, titleK (%),
           ratio: 169|1610|43|ozel, cw, ch (özel boyut), safe (kenar payı %), vdir (vitrin: yatay|dikey),
           grid: 3|4|6|9, cell: fragman|kart|afis, empty: ortala|logo|bos, slide (sn),
           lay: { dikey: {order, pct}, yatay: {aside, side, aw, order, pct} }, posterFit, trailerFit,
           brand: { on, pos: ust|alt, name, sub, logo (url), white },
           films: [{ key, name, age, poster (url), trailer (url), crop:{t,b}, focus (0-100), fx (0-100), groups:[{ hall, short, lang, times:[] }] }] } */
const EM = (() => {
  const BLOCKS = { ad: "Film adı", fragman: "Fragman", afis: "Afiş", saat: "Salon ve saatler" };
  const LAY_DEF = { dikey: { order: ["ad", "fragman", "afis", "saat"], pct: { ad: 14, fragman: 32, afis: 40, saat: 14 } },
    yatay: { aside: "afis", side: "L", aw: 33, order: ["ad", "fragman", "saat"], pct: { ad: 14, fragman: 62, saat: 24 } } };
  /** hazır düzenler: kullanıcı ayar yapmak zorunda kalmasın */
  const PRESETS = {
    dikey: [["dengeli", "Dengeli", LAY_DEF.dikey],
      ["afis", "Afiş odaklı", { order: ["ad", "fragman", "afis", "saat"], pct: { ad: 9, fragman: 24, afis: 55, saat: 12 } }],
      ["afisust", "Afiş üstte", { order: ["ad", "afis", "fragman", "saat"], pct: { ad: 9, afis: 47, fragman: 32, saat: 12 } }],
      ["fragman", "Fragman odaklı", { order: ["ad", "fragman", "afis", "saat"], pct: { ad: 11, fragman: 42, afis: 32, saat: 15 } }],
      ["yalnizafis", "Yalnız afiş", { order: ["ad", "afis", "saat"], pct: { ad: 10, afis: 75, saat: 15 } }]],
    yatay: [["afissol", "Afiş solda", LAY_DEF.yatay],
      ["afissag", "Afiş sağda", { ...LAY_DEF.yatay, side: "R" }],
      ["fragman", "Fragman büyük", { aside: "afis", side: "L", aw: 24, order: ["ad", "fragman", "saat"], pct: { ad: 11, fragman: 71, saat: 18 } }],
      ["saatyan", "Saatler yanda", { aside: "saat", side: "R", aw: 28, order: ["ad", "fragman"], pct: { ad: 13, fragman: 87 } }],
      ["yalnizafis", "Yalnız afiş", { aside: "afis", side: "L", aw: 42, order: ["ad", "saat"], pct: { ad: 22, saat: 78 } }]] };
  const FONTS = ["Segoe UI", "Bahnschrift", "Arial", "Arial Black", "Calibri", "Tahoma", "Trebuchet MS", "Verdana", "Georgia", "Impact", "Franklin Gothic Medium"];
  let FONT = '"Segoe UI",Bahnschrift,Arial,sans-serif', DFONT = FONT, DW = 900, DST = "normal", MINF = 1e9, NOWM = null, LNOTE = "";
  /* v5.9: tasarım sistemi durumu (her çizimde cfg'den kurulur): salon etiketi, başlık biçimi, saat kutusu, gece işareti, kenar payı, bilgi satırı */
  let TAGS = "ok", TITS = "duz", TBX = "duz", LM = "*", MINT = 1e9, SP = { x: 0, y: 0 }, BGDONE = false, DLS = 0, DIT = false, TABN = false, TNOW = 0, CFG = {};
  const TS = () => (typeof MANTIK !== "undefined" && MANTIK.tasarim) || null;
  /** v5.6: yazı karakteri seti (Sinema / Modern / Prestij): başlıklar görüntü yazısıyla, bilgi satırları gövde yazısıyla. Set yoksa seçilen tek yazı tipi */
  const setFont = cfg => { const T = (SOS().TYPES || {})[cfg.type]; DLS = 0; DIT = false; TABN = false;
    if (T && T.d) { DFONT = T.d; DW = T.dw || 800; DST = T.st || "normal"; FONT = T.b || '"Segoe UI",Arial,sans-serif'; DLS = T.ls || 0; DIT = !!T.it; TABN = !!T.tab; return; }
    FONT = `"${String(cfg.font || "Segoe UI").replace(/"/g, "")}","Segoe UI",Arial,sans-serif`; DFONT = FONT; DW = 900; DST = "normal"; };
  /** başlık harf aralığı (Deco yazısı, "Aralıklı" başlık): ölçüm de aynı aralıkla yapılır */
  const dls = s => (TITS === "aralik" ? .08 : 0) + DLS > 0 ? s * ((TITS === "aralik" ? .08 : 0) + DLS) : 0;
  /** yazı tipini ayarlar; disp: başlık (görüntü) yazısı */
  const setF = (g, w, s, disp) => { g.font = `${disp ? DW : w} ${s}px ${disp ? DFONT : FONT}`; if ("fontStretch" in g) g.fontStretch = disp ? DST : "normal"; if ("letterSpacing" in g) g.letterSpacing = disp ? dls(s) + "px" : "0px"; };
  /** v5.9 TS5: başlık satırı biçimiyle (düz, aralıklı, metalik altın, kontur, iki renk, neon). g.font, hizalama önceden ayarlı */
  function ttl(g, s, x, y, size, color, acc) {
    if (!s) return; g.save();
    if (TITS === "altin") { const gr = g.createLinearGradient(0, y - size * .55, 0, y + size * .55); gr.addColorStop(0, "#fff3c4"); gr.addColorStop(.42, "#e6c260"); gr.addColorStop(.58, "#b8892a"); gr.addColorStop(1, "#f3dc8e"); g.fillStyle = gr; }
    else if (TITS === "neon") { g.shadowColor = acc || color; g.shadowBlur = size * .28; g.fillStyle = "#fbfdff"; }
    else g.fillStyle = color;
    if (TITS === "kontur") { g.lineWidth = Math.max(2, size * .045); g.strokeStyle = color; g.lineJoin = "round"; g.strokeText(s, x, y); }
    else if (TITS === "iki" && / /.test(s)) { const i = s.indexOf(" "), a = s.slice(0, i), b = s.slice(i), wa = g.measureText(a).width, wt = g.measureText(s).width, al = g.textAlign;
      const x0 = al === "center" ? x - wt / 2 : al === "right" ? x - wt : x; g.textAlign = "left"; g.fillStyle = acc || color; g.fillText(a, x0, y); g.fillStyle = color; g.fillText(b, x0 + wa, y); g.textAlign = al; }
    else { g.fillText(s, x, y); if (TITS === "neon") { g.shadowBlur = size * .08; g.fillText(s, x, y); } }
    g.restore();
  }
  /** v5.9 TS4: sabit genişlikli rakamlarla saat yazısı (Teknik yazı, pul / harf panosu kutuları); diğerlerinde normal */
  function tfill(g, t, x, y) {
    if (!TABN || !/^\d/.test(t)) return g.fillText(t, x, y);
    const d = g.measureText("0").width, w = [...t].reduce((a, ch) => a + (/\d/.test(ch) ? d : g.measureText(ch).width), 0), al = g.textAlign; let xx = al === "center" ? x - w / 2 : al === "right" ? x - w : x;
    g.textAlign = "left"; for (const ch of t) { const cw = /\d/.test(ch) ? d : g.measureText(ch).width; g.fillText(ch, xx + (cw - g.measureText(ch).width) / 2, y); xx += cw; } g.textAlign = al;
  }
  /** gece seansı saatinin görünen yazısı: "23:45*" → "23:45✱" (seçilen işaret) */
  const tdisp = t => LM !== "*" && String(t).endsWith("*") ? String(t).slice(0, -1) + LM : t;

  /** temel çizim boyutu (1080p sınıfı): oran ve yön */
  function base(cfg) {
    if (cfg.tpl === "sosyal") { const z = SOS().SIZES[(cfg.soc || {}).size] || [1080, 1080]; return [z[0], z[1]]; }
    if (cfg.ssz && SOS().SIZES[cfg.ssz]) { const z = SOS().SIZES[cfg.ssz]; return [z[0], z[1]]; }   // v5.9.1: Ekran şablonu sosyal medya boyutunda
    const port = cfg.tpl === "dikey" || (["vitrin", "program", "duvar", "pano"].includes(cfg.tpl) && cfg.vdir === "dikey");
    let a = 1920, b = cfg.ratio === "1610" ? 1200 : 1080; if (cfg.ratio === "43") a = 1440; if (cfg.ratio === "a4") { a = 1754; b = 1240; }
    if (cfg.ratio === "ozel") { const x = Math.round(+cfg.cw || 0), y = Math.round(+cfg.ch || 0); if (x >= 320 && y >= 320) { a = Math.min(2160, Math.max(x, y)); b = Math.max(320, Math.min(x, y) * a / Math.max(x, y)); } }
    a = Math.round(a / 2) * 2; b = Math.round(b / 2) * 2; return port ? [b, a] : [a, b];
  }
  /** çıktı boyutu: döndürülmüş dikey → yatay dosya */
  function dims(cfg) { const [w, h] = base(cfg), s = cfg.res === "720" ? 2 / 3 : cfg.res === "pv" ? .5 : 1; const W = Math.round(w * s / 2) * 2, H = Math.round(h * s / 2) * 2; return cfg.rot ? { W: H, H: W, cw: W, ch: H, bw: w, bh: h } : { W, H, cw: W, ch: H, bw: w, bh: h }; }
  /* ---------- v5.5: temalar ---------- */
  const SOS = () => (typeof MANTIK !== "undefined" && MANTIK.sosyal) || { THEMES: {}, CW: {}, cwList: () => [], SIZES: {} };
  /** tema; v5.6: "oto" = afişten hesaplanan ton (scene'de cfg._auto) */
  const theme = cfg => cfg.theme === "oto" ? cfg._auto || null : (cfg.theme && SOS().THEMES[cfg.theme]) || null;
  /** afişten ton: 48×48 örnek → MANTIK.sosyal.autoTheme */
  function sampleTheme(im) { try { const cv = document.createElement("canvas"); cv.width = cv.height = 48; const x = cv.getContext("2d", { willReadFrequently: true }); x.drawImage(im, 0, 0, 48, 48); return SOS().autoTheme ? SOS().autoTheme(x.getImageData(0, 0, 48, 48).data) : null; } catch (e) { return null; } }
  const C = cfg => { const T = theme(cfg);
    if (T) return { bg: T.bg.c[T.bg.c.length - 1], fg: T.fg, mute: T.mute, band: T.band, line: T.line, ink: T.acc ? T.ink : "#fff", card: T.card, chip: T.light ? "#e9ebef" : "rgba(255,255,255,.13)", light: !!T.light };
    return cfg.look === "acik" ? { bg: "#f2f1ee", fg: "#141414", mute: "#555", band: "#ffffff", line: "#d8d6d0", ink: "#fff", card: "#ffffff", chip: "#e6e4df", light: true }
      : { bg: "#0b0b0d", fg: "#ffffff", mute: "#b9b9b9", band: "#151518", line: "#2a2a2e", ink: "#fff", card: "#151518", chip: "rgba(255,255,255,.12)" }; };
  /** vurgu rengi: temanın kendi rengi, yoksa marka rengi */
  const A = cfg => { const T = theme(cfg); return (T && T.acc) || cfg.accent || "#c8102e"; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  /** v5.9 TS2: süs temadan bağımsız: cfg.deco ("" = temanınki, "yok" = süssüz) */
  const decoOf = cfg => { const d = cfg.deco; if (d === "yok") return ""; if (d) return d; const T = theme(cfg); return (T && T.deco) || ""; };
  /** tema süsü için içerik payı (perde kenarları, çerçeveler, film şeridi, ampuller) */
  function inset(cfg, W, H) { const d = decoOf(cfg), m = Math.min(W, H);
    return d === "perde" ? { x: Math.round(W * .05), y: Math.round(m * .045) } : d === "cerceve" || d === "cift" || d === "deco" || d === "neon" ? { x: Math.round(m * .04), y: Math.round(m * .04) }
      : d === "ampul" ? { x: Math.round(m * .05), y: Math.round(m * .05) } : d === "serit" ? (W >= H ? { x: Math.round(W * .045), y: 0 } : { x: 0, y: Math.round(H * .035) }) : { x: 0, y: 0 }; }
  /** sabit tohumlu rastgele (her karede aynı yıldızlar) */
  const rnd = seed => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
  /** v5.6: seyrek, küçük ve soluk yıldızlar (yazıların okunurluğunu bozmaz) */
  function stars(g, W, H, acc, k = 1) {
    const r = rnd(7), n = Math.round(46 * k * W * H / 2073600), s = Math.max(W, H) / 1920; g.save();
    for (let i = 0; i < n; i++) { g.globalAlpha = .08 + r() * .26; g.fillStyle = "#fff"; g.beginPath(); g.arc(r() * W, r() * H, (.5 + r() * 1.1) * s, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = acc; for (let i = 0; i < Math.round(4 * k); i++) { const x = r() * W, y = r() * H, a = (3 + r() * 5) * s; g.globalAlpha = .22 + r() * .22;
      g.beginPath(); g.moveTo(x, y - a * 2); g.quadraticCurveTo(x, y, x + a * 2, y); g.quadraticCurveTo(x, y, x, y + a * 2); g.quadraticCurveTo(x, y, x - a * 2, y); g.quadraticCurveTo(x, y, x, y - a * 2); g.fill(); }
    g.restore();
  }
  /** renk + saydamlık: "#rrggbb" ya da "rgba(...)" → rgba */
  function rgba(c, a) { const m = /^#([0-9a-f]{6})$/i.exec(String(c || "")); if (m) { const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; }
    const r = /rgba?\(([^,]+),([^,]+),([^,)]+)/.exec(String(c || "")); return r ? `rgba(${r[1]},${r[2]},${r[3]},${a})` : `rgba(0,0,0,${a})`; }
  /** ortam ışığı (vurgu renginde yumuşak parıltı), vinyet ve ince gren */
  let GRAIN = null;
  function ambient(g, W, H, acc, light) {
    if (!light) { for (const [x, y, r, a] of [[.18, .12, .55, .16], [.86, .78, .5, .1]]) { const gr = g.createRadialGradient(W * x, H * y, 0, W * x, H * y, Math.max(W, H) * r); gr.addColorStop(0, rgba(acc, a)); gr.addColorStop(1, rgba(acc, 0)); g.fillStyle = gr; g.fillRect(0, 0, W, H); } }
    const v = g.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .35, W / 2, H / 2, Math.hypot(W, H) * .62); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, light ? "rgba(0,0,0,.07)" : "rgba(0,0,0,.42)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
    try { if (!GRAIN) { GRAIN = document.createElement("canvas"); GRAIN.width = GRAIN.height = 160; const x = GRAIN.getContext("2d"), d = x.createImageData(160, 160), r = rnd(11);
        for (let i = 0; i < d.data.length; i += 4) { const v2 = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v2; d.data[i + 3] = 10; } x.putImageData(d, 0, 0); }
      const p = g.createPattern(GRAIN, "repeat"); if (p) { g.fillStyle = p; g.fillRect(0, 0, W, H); } } catch (e) {}
  }
  function curtain(g, W, H) {
    const cw = W * .045, vh = Math.min(W, H) * .04;
    for (const left of [true, false]) { const x0 = left ? 0 : W - cw, gr = g.createLinearGradient(x0, 0, x0 + cw, 0);
      for (let i = 0; i <= 6; i++) gr.addColorStop(i / 6, i % 2 ? "#5a0c12" : "#a3182a");
      g.fillStyle = gr; g.beginPath(); if (left) { g.moveTo(0, 0); g.lineTo(cw, 0); g.quadraticCurveTo(cw * .8, H * .5, cw * 1.1, H); g.lineTo(0, H); } else { g.moveTo(W, 0); g.lineTo(W - cw, 0); g.quadraticCurveTo(W - cw * .8, H * .5, W - cw * 1.1, H); g.lineTo(W, H); } g.closePath(); g.fill(); }
    const gv = g.createLinearGradient(0, 0, 0, vh * 1.4); gv.addColorStop(0, "#7d1220"); gv.addColorStop(1, "#4a080f"); g.fillStyle = gv; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, vh);
    const n = Math.max(6, Math.round(W / 160)); for (let i = n; i > 0; i--) { const x1 = W * (i - 1) / n; g.quadraticCurveTo(W * (i - .5) / n, vh * 1.6, x1, vh); } g.closePath(); g.fill();
    g.fillStyle = "#e3b448"; g.fillRect(0, vh * .18, W, Math.max(2, vh * .07));
  }
  function frame(g, W, H, acc) { const m = Math.min(W, H), a = m * .018, b = m * .028; g.save(); g.strokeStyle = acc; g.lineWidth = Math.max(2, m * .004); g.strokeRect(a, a, W - 2 * a, H - 2 * a); g.lineWidth = Math.max(1, m * .0015); g.strokeRect(b, b, W - 2 * b, H - 2 * b); g.restore(); }
  /* ---------- v5.9 TS2: yeni süsler (hepsi bir kez çizilip önbellekte tutulur; ampul ve kar her karede küçük çizimlerle) ---------- */
  const diamond = (g, x, y, r) => { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); g.fill(); };
  /** ince çift çerçeve, köşelerde elmas (Şık) */
  function frame2(g, W, H, acc) { const m = Math.min(W, H), a = m * .022, b = m * .032; g.save(); g.strokeStyle = acc; g.globalAlpha = .9; g.lineWidth = Math.max(1, m * .0018); g.strokeRect(a, a, W - 2 * a, H - 2 * a);
    g.globalAlpha = .55; g.strokeRect(b, b, W - 2 * b, H - 2 * b); g.globalAlpha = 1; g.fillStyle = acc; for (const [x, y] of [[a, a], [W - a, a], [a, H - a], [W - a, H - a]]) diamond(g, x, y, m * .009);
    const r = m * .006; diamond(g, W / 2, a, r); diamond(g, W / 2, H - a, r); g.restore(); }
  /** Art Deco: basamaklı köşeler ve köşe yelpazesi */
  function artdeco(g, W, H, acc) { const m = Math.min(W, H), a = m * .024, st = m * .03; g.save(); g.strokeStyle = acc; g.lineWidth = Math.max(1.5, m * .0025);
    const corner = (sx, sy) => { g.save(); g.translate(sx ? W : 0, sy ? H : 0); g.scale(sx ? -1 : 1, sy ? -1 : 1);
      g.beginPath(); g.moveTo(a, H * .5 > m ? m * .32 : m * .26); g.lineTo(a, a + st * 2); g.lineTo(a + st, a + st * 2); g.lineTo(a + st, a + st); g.lineTo(a + st * 2, a + st); g.lineTo(a + st * 2, a); g.lineTo(m * .32, a); g.stroke();
      g.beginPath(); g.moveTo(a * 1.8, m * .2); g.lineTo(a * 1.8, a * 1.8); g.lineTo(m * .2, a * 1.8); g.globalAlpha = .55; g.stroke(); g.globalAlpha = .35;
      for (let i = 0; i < 7; i++) { const t = (i + .5) / 7 * Math.PI / 2; g.beginPath(); g.moveTo(a + st * 2.4, a + st * 2.4); g.lineTo(a + st * 2.4 + Math.cos(t) * m * .11, a + st * 2.4 + Math.sin(t) * m * .11); g.stroke(); } g.restore(); };
    corner(0, 0); corner(1, 0); corner(0, 1); corner(1, 1);
    g.globalAlpha = .7; g.lineWidth = Math.max(1, m * .0012); g.strokeRect(a + st * .5, a + st * .5, W - 2 * a - st, H - 2 * a - st); g.restore(); }
  /** merkezden yayılan ince ışınlar */
  function rays(g, W, H, acc) { const cx = W / 2, cy = H * .38, R = Math.hypot(W, H); g.save(); g.fillStyle = acc; g.globalAlpha = .05;
    for (let i = 0; i < 36; i += 2) { const a1 = i / 36 * Math.PI * 2, a2 = (i + 1) / 36 * Math.PI * 2; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(a1) * R, cy + Math.sin(a1) * R); g.lineTo(cx + Math.cos(a2) * R, cy + Math.sin(a2) * R); g.closePath(); g.fill(); }
    g.restore(); }
  /** kılcal ızgara ve köşe işaretleri (Sade) */
  function hairgrid(g, W, H, c) { const m = Math.min(W, H), n = 12, st = W / n; g.save(); g.strokeStyle = c; g.globalAlpha = .07; g.lineWidth = 1;
    for (let x = st; x < W; x += st) { g.beginPath(); g.moveTo(Math.round(x) + .5, 0); g.lineTo(Math.round(x) + .5, H); g.stroke(); } for (let y = st; y < H; y += st) { g.beginPath(); g.moveTo(0, Math.round(y) + .5); g.lineTo(W, Math.round(y) + .5); g.stroke(); }
    g.globalAlpha = .55; g.lineWidth = Math.max(1, m * .0016); const a = m * .03, l = m * .03; for (const [x, y, sx, sy] of [[a, a, 1, 1], [W - a, a, -1, 1], [a, H - a, 1, -1], [W - a, H - a, -1, -1]]) { g.beginPath(); g.moveTo(x, y + sy * l); g.lineTo(x, y); g.lineTo(x + sx * l, y); g.stroke(); }
    g.restore(); }
  /** film şeridi: kenarlarda delikli koyu şerit (yazısız) */
  function filmstrip(g, W, H) { const land = W >= H, bw = land ? W * .038 : H * .03, L = land ? H : W; g.save();
    for (const side of [0, 1]) { g.save(); if (land) g.translate(side ? W - bw : 0, 0); else { g.translate(0, side ? H - bw : 0); g.rotate(0); }
      const w = land ? bw : W, h = land ? H : bw; g.fillStyle = "#070707"; g.fillRect(0, 0, w, h); g.fillStyle = "rgba(255,255,255,.82)";
      const hs = bw * .42, step = hs * 1.7; for (let p = step * .5; p < L; p += step) { const x = land ? (bw - hs * .9) / 2 : p, y = land ? p : (bw - hs * .9) / 2; rrect(g, x, y, land ? hs * .9 : hs * 1.1, land ? hs * 1.1 : hs * .9, hs * .18); g.fill(); }
      g.restore(); }
    g.restore(); }
  /** neon kontur: iki renkli parlayan çerçeve (parıltı bir kez çizilir) */
  function neonFrame(g, W, H, T) { const m = Math.min(W, H), a = m * .028, r = m * .03, c1 = T.acc || "#00e5ff", c2 = T.acc2 || "#ff2a85"; g.save(); g.lineWidth = Math.max(2, m * .005);
    for (const [col, k] of [[c1, 0], [c2, 1]]) { const o = a + k * m * .014; g.shadowColor = col; g.shadowBlur = m * .03; g.strokeStyle = col; rrect(g, o, o, W - 2 * o, H - 2 * o, r); g.stroke(); g.shadowBlur = m * .008; g.strokeStyle = "#ffffff"; g.globalAlpha = .55; g.lineWidth = Math.max(1, m * .0018); rrect(g, o, o, W - 2 * o, H - 2 * o, r); g.stroke(); g.globalAlpha = 1; g.lineWidth = Math.max(2, m * .005); }
    g.restore(); }
  /** sahne spotları: üst köşelerden iki hafif ışık hüzmesi */
  function spots(g, W, H) { g.save(); for (const sx of [0, 1]) { const x0 = sx ? W * .92 : W * .08, gr = g.createLinearGradient(x0, 0, W / 2, H * .9); gr.addColorStop(0, "rgba(255,244,214,.20)"); gr.addColorStop(1, "rgba(255,244,214,0)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(x0 - W * .015, 0); g.lineTo(x0 + W * .015, 0); g.lineTo(W / 2 + (sx ? -1 : 1) * W * .2, H); g.lineTo(W / 2 + (sx ? -1 : 1) * W * -.08, H); g.closePath(); g.fill(); } g.restore(); }
  /** kâğıt greni (Editoryal) */
  function paper(g, W, H, light) { try { const cv = document.createElement("canvas"); cv.width = cv.height = 200; const x = cv.getContext("2d"), d = x.createImageData(200, 200), r = rnd(23);
      for (let i = 0; i < d.data.length; i += 4) { const v = r() * 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = light ? 60 + v * .4 : v; d.data[i + 3] = 16; } x.putImageData(d, 0, 0); const p = g.createPattern(cv, "repeat"); if (p) { g.fillStyle = p; g.fillRect(0, 0, W, H); } } catch (e) {} }
  /** konfeti: kenarlarda renkli küçük şekiller (ortadaki yazıya binmez) */
  function confetti(g, W, H) { const r = rnd(31), C = ["#f97316", "#facc15", "#22c55e", "#38bdf8", "#a855f7", "#ec4899"], s = Math.max(W, H) / 1920; g.save();
    for (let i = 0; i < 70; i++) { let x = r() * W, y = r() * H; if (x > W * .12 && x < W * .88 && y > H * .12 && y < H * .88) { if (r() < .5) x = r() < .5 ? r() * W * .1 : W - r() * W * .1; else y = r() < .5 ? r() * H * .1 : H - r() * H * .1; }
      g.fillStyle = C[i % C.length]; g.globalAlpha = .55 + r() * .35; g.save(); g.translate(x, y); g.rotate(r() * Math.PI); const k = (6 + r() * 10) * s; if (i % 3) g.fillRect(-k / 2, -k / 4, k, k / 2); else { g.beginPath(); g.arc(0, 0, k / 2.4, 0, Math.PI * 2); g.fill(); } g.restore(); }
    g.restore(); }
  /** ampul çerçeve: duy ve sönük ampuller (yanan ampuller her karede, anim()) */
  function bulbPos(W, H) { const m = Math.min(W, H), a = m * .025, sp = m * .062, P = [], nx = Math.max(4, Math.round((W - 2 * a) / sp)), ny = Math.max(4, Math.round((H - 2 * a) / sp));
    for (let i = 0; i <= nx; i++) { P.push([a + (W - 2 * a) * i / nx, a]); P.push([a + (W - 2 * a) * i / nx, H - a]); } for (let j = 1; j < ny; j++) { P.push([a, a + (H - 2 * a) * j / ny]); P.push([W - a, a + (H - 2 * a) * j / ny]); }
    return P.slice(0, 140); }
  function bulbsBase(g, W, H) { const m = Math.min(W, H), r = m * .0105; g.save(); g.strokeStyle = "rgba(201,162,39,.65)"; g.lineWidth = Math.max(2, m * .006); const a = m * .025; g.strokeRect(a - m * .012, a - m * .012, W - 2 * a + m * .024, H - 2 * a + m * .024);
    for (const [x, y] of bulbPos(W, H)) { g.fillStyle = "#2a1a08"; g.beginPath(); g.arc(x, y, r * 1.35, 0, Math.PI * 2); g.fill(); g.fillStyle = "#7a5a2a"; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); } g.restore(); }
  let GLOW = null;
  function glowSprite() { if (GLOW) return GLOW; GLOW = document.createElement("canvas"); GLOW.width = GLOW.height = 64; const x = GLOW.getContext("2d"), gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,250,225,1)"); gr.addColorStop(.22, "rgba(255,226,140,.95)"); gr.addColorStop(.5, "rgba(255,190,70,.35)"); gr.addColorStop(1, "rgba(255,170,40,0)"); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); return GLOW; }
  /** hareketli süsler: ampuller sırayla yanar, kar yağar (gölge / bulanıklık yok) */
  function animDeco(g, d, W, H, t) {
    if (d === "ampul") { const P = bulbPos(W, H), m = Math.min(W, H), k = m * .05, ph = Math.floor((t || 0) * 2.5) % 3, sp = glowSprite();
      P.forEach(([x, y], i) => { if ((i + ph) % 3 === 0 && t != null) return; g.drawImage(sp, x - k / 2, y - k / 2, k, k); }); }
    else if (d === "kar") { const r = rnd(41), s = Math.max(W, H) / 1920; g.save(); g.fillStyle = "#ffffff";
      for (let i = 0; i < 90; i++) { const x0 = r() * W, sp = 30 + r() * 60, z = .5 + r(), y = ((r() * H + (t || 0) * sp * s * z) % (H + 20)) - 10, x = x0 + Math.sin((t || 0) * .8 + i) * 12 * s; g.globalAlpha = .35 + z * .3; g.beginPath(); g.arc(x, y, (1.5 + z * 2.2) * s, 0, Math.PI * 2); g.fill(); } g.restore(); }
  }
  /** çerçeve türü süsler tam boy görselin üstüne de çizilir (kompozisyonlarda görünsün) */
  const FRAMEDECO = ["cerceve", "cift", "deco", "ampul", "neon", "serit"];
  /** zemin: düz renk ya da tema geçişi + süs. v5.6: bir kez çizilir, sonraki karelerde kopyalanır (video hızı) */
  const BGC = new Map();
  function paintBg(g, cfg, W, H, force) {
    if (BGDONE && !force) return;                              // v5.9 D4: kenar payında zemin bir kez, tam ekran çizilir
    const T0 = theme(cfg), d = decoOf(cfg); if (!T0 && !d) { g.fillStyle = C(cfg).bg; g.fillRect(0, 0, W, H); return; }
    const c = C(cfg), T = T0 || { bg: { k: "lin", c: [c.bg, c.bg] }, acc: A(cfg), light: c.light, flat: true };
    const key = [cfg.theme, T.bg.c.join(), A(cfg), d, Math.round(W), Math.round(H)].join("|"); let cv = BGC.get(key);
    if (!cv) { cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(W)); cv.height = Math.max(1, Math.round(H)); const x = cv.getContext && cv.getContext("2d");
      if (!x) { paintBgTo(g, T, W, H, d, c); return; } paintBgTo(x, T, cv.width, cv.height, d, c); if (BGC.size > 24) BGC.clear(); BGC.set(key, cv); }
    g.drawImage(cv, 0, 0, W, H);
    if (TS() && TS().DECO_ANIM.includes(d)) animDeco(g, d, W, H, TNOW);
  }
  function paintBgTo(g, T, W, H, d, c) {
    const b = T.bg, gr = b.k === "rad" ? g.createRadialGradient(W * .5, H * .3, 0, W * .5, H * .45, Math.hypot(W, H) * .62) : g.createLinearGradient(0, 0, W * .15, H);
    b.c.forEach((cc, i) => gr.addColorStop(i / (b.c.length - 1), cc)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (!T.flat) ambient(g, W, H, T.acc || "#ffffff", !!T.light);
    decoTo(g, d, W, H, T, c);
  }
  function decoTo(g, d, W, H, T, c) {
    const acc = T.acc || A(CFG);
    if (d === "yildiz") stars(g, W, H, acc); else if (d === "perde") curtain(g, W, H); else if (d === "cerceve") frame(g, W, H, acc);
    else if (d === "cift") frame2(g, W, H, acc); else if (d === "deco") { rays(g, W, H, acc); artdeco(g, W, H, acc); } else if (d === "isin") rays(g, W, H, acc);
    else if (d === "izgara") hairgrid(g, W, H, (c || {}).fg || "#fff"); else if (d === "serit") filmstrip(g, W, H); else if (d === "neon") neonFrame(g, W, H, T);
    else if (d === "spot") { curtain(g, W, H); spots(g, W, H); } else if (d === "gren") paper(g, W, H, !!T.light); else if (d === "konfeti") confetti(g, W, H); else if (d === "ampul") bulbsBase(g, W, H);
  }
  /** kompozisyonların üstüne çerçeve süsü (önbellekli, saydam katman) */
  const TOPC = new Map();
  function decoTop(g, cfg, W, H) {
    const d = decoOf(cfg); if (!FRAMEDECO.includes(d)) return; const T = theme(cfg) || { acc: A(cfg) }, key = [d, A(cfg), T.acc2 || "", Math.round(W), Math.round(H)].join("|"); let cv = TOPC.get(key);
    if (!cv) { cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(W)); cv.height = Math.max(1, Math.round(H)); decoTo(cv.getContext("2d"), d, cv.width, cv.height, T, C(cfg)); if (TOPC.size > 12) TOPC.clear(); TOPC.set(key, cv); }
    g.drawImage(cv, 0, 0, W, H); if (d === "ampul") animDeco(g, d, W, H, TNOW);
  }
  /** içerik simgesi (şiddet / korku, cinsellik, olumsuz örnek): beyaz daire, koyu çizim */
  const P2D = {}; let ICONS = {};
  /** kullanıcının seçtiği simge görseli (ör. Bakanlık simgesi): daireye sığdırılır, oranı korunur */
  function iconImg(g, im, cx, cy, r) { const w = im.naturalWidth || im.width || 100, h = im.naturalHeight || im.height || 100; const k = r * 2 / Math.max(w, h); g.drawImage(im, cx - w * k / 2, cy - h * k / 2, w * k, h * k); return true; }
  function cwIcon(g, k, cx, cy, r) {
    if (ICONS[k] && r >= 5 && iconImg(g, ICONS[k], cx, cy, r)) return;
    const I = SOS().CW[k]; if (!I || r < 5 || typeof Path2D === "undefined") return; g.save();
    // ince beyaz kenar (koyu zeminde görünsün), siyah daire, beyaz işaret
    g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); g.beginPath(); g.arc(cx, cy, r * .93, 0, Math.PI * 2); g.fillStyle = "#141414"; g.fill(); g.clip();
    g.translate(cx, cy); if (I.rot) g.rotate(I.rot * Math.PI / 180); g.scale(r / 50, r / 50); g.translate(-50, -50); parts(g, I.p);
    g.restore();
  }
  function parts(g, L) {
    g.lineCap = "round"; g.lineJoin = "round";
    for (const [d, m, w] of L) { const p = P2D[d] || (P2D[d] = new Path2D(d));
      if (m === "ws") { g.strokeStyle = "#fff"; g.lineWidth = w || 7; g.stroke(p); } else if (m === "kw") { g.strokeStyle = "#fff"; g.lineWidth = w || 3; g.stroke(p); g.fillStyle = "#141414"; g.fill(p); }
      else { g.fillStyle = m === "w" ? "#fff" : "#141414"; g.fill(p); } }
  }
  const nCw = f => SOS().cwList(f && f.cw).length;

  /* ---------- kaynaklar ---------- */
  function loadImg(url) { return new Promise(r => { if (!url) return r(null); const i = new Image(); if (!/^data:/.test(url)) i.crossOrigin = "anonymous"; i.onload = () => r(i); i.onerror = () => r(null); i.src = url; }); }
  function loadVid(url, host) {
    return new Promise(r => { if (!url) return r(null); const v = document.createElement("video"); v.crossOrigin = "anonymous"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
      let done = false; const ok = () => { if (!done) { done = true; r(v); } }; v.oncanplay = ok; v.onerror = () => { if (!done) { done = true; r(null); } }; setTimeout(() => { if (!done) { done = true; r(v.readyState >= 2 ? v : null); } }, 15000);
      v.src = url; host.appendChild(v); });
  }
  /** logo: "beyaz" seçilirse koyu kısımlar beyaz olur, açık zemin saydamlaşır (siyah fiş logosu koyu ekranda görünsün) */
  function logoCanvas(img, white) {
    if (!img) return null; const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height; if (!w || !h) return null;
    const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0); if (!white) return c;
    try { const d = x.getImageData(0, 0, w, h), p = d.data; for (let i = 0; i < p.length; i += 4) { const l = .299 * p[i] + .587 * p[i + 1] + .114 * p[i + 2]; p[i + 3] = Math.round((255 - l) * p[i + 3] / 255); p[i] = p[i + 1] = p[i + 2] = 255; } x.putImageData(d, 0, 0); } catch (e) {}
    return c;
  }
  /** v5.6: bulanık arka plan küçük tuvalde bulanıklaştırılıp yumuşakça büyütülür (bantlanma olmaz, videoda da hızlı) */
  const tiny = document.createElement("canvas"); tiny.width = 160; tiny.height = 90;
  /** v5.9 PF3: durağan görselin (afiş) bulanık hâli bir kez hesaplanır; fragmanda her karede */
  const BLC = new Map(); let BLID = 0; const sid = s => s.__sid || (s.__sid = ++BLID);
  function blurBg(g, s, sx, sy, sw, sh, x, y, w, h) {
    const tw = 160, th = Math.max(24, Math.min(320, Math.round(160 * h / Math.max(1, w)))), still = !s.videoWidth, key = still ? [sid(s), sx, sy, sw, sh, th].join("|") : null;
    let src = key && BLC.get(key), ok = true;
    if (!src) { if (tiny.width !== tw || tiny.height !== th) { tiny.width = tw; tiny.height = th; }
      const tg = tiny.getContext("2d"), k = Math.max(tw / sw, th / sh) * 1.15, dw = sw * k, dh = sh * k; ok = false;
      try { tg.filter = "blur(5px) saturate(1.25) brightness(.58)"; ok = tg.filter !== "none" && !!tg.filter; } catch (e) {}
      tg.clearRect(0, 0, tw, th); tg.drawImage(s, sx, sy, sw, sh, (tw - dw) / 2, (th - dh) / 2, dw, dh); try { tg.filter = "none"; } catch (e) {}
      if (!ok) { tg.fillStyle = "rgba(0,0,0,.4)"; tg.fillRect(0, 0, tw, th); }
      src = tiny; if (key) { const c2 = document.createElement("canvas"); c2.width = tw; c2.height = th; c2.getContext("2d").drawImage(tiny, 0, 0); if (BLC.size > 40) BLC.clear(); BLC.set(key, c2); src = c2; } }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(src, x, y, w, h);
  }
  /** v5.9 PF3: yüzen kartın gölgesi aynı boyda bir kez çizilir (gölge hesabı her karede pahalı) */
  const SHC = new Map();
  function shadowCard(g, x, y, w, h, r, sb) {
    const W = Math.round(w), H2 = Math.round(h), key = [W, H2, Math.round(r), Math.round(sb)].join("|"); let cv = SHC.get(key); const m = Math.ceil(sb * 2.2);
    if (!cv) { cv = document.createElement("canvas"); cv.width = W + 2 * m; cv.height = H2 + 2 * m + Math.ceil(sb * .25); const x2 = cv.getContext("2d"); x2.shadowColor = "rgba(0,0,0,.55)"; x2.shadowBlur = sb; x2.shadowOffsetY = sb * .25;
      rrect(x2, m, m, W, H2, r); x2.fillStyle = "#000"; x2.fill(); if (SHC.size > 30) SHC.clear(); SHC.set(key, cv); }
    g.drawImage(cv, x - m, y - m, cv.width * w / W, cv.height * h / H2);
  }
  /** yüzen kart: gölge, yuvarlak köşe, ince açık kenar */
  function floatImg(g, s, sx, sy, sw, sh, x, y, w, h) {
    const r = Math.min(w, h) * .025, sb = Math.max(w, h) * .06; if (w > 4 && h > 4) shadowCard(g, x, y, w, h, r, sb);
    g.save(); rrect(g, x, y, w, h, r); g.clip(); g.drawImage(s, sx, sy, sw, sh, x, y, w, h); g.restore();
    g.save(); rrect(g, x + .5, y + .5, w - 1, h - 1, r); g.lineWidth = Math.max(1, Math.min(w, h) * .003); g.strokeStyle = "rgba(255,255,255,.16)"; g.stroke(); g.restore();
  }
  function srcSize(s) { return s ? (s.videoWidth ? [s.videoWidth, s.videoHeight] : [s.naturalWidth || s.width, s.naturalHeight || s.height]) : [0, 0]; }
  /** kaynak kırpma: siyah bantlar (oran olarak) */
  function srcRect(s, crop) { const [w, h] = srcSize(s), t = crop ? Math.round(h * (crop.t || 0)) : 0, b = crop ? Math.round(h * (crop.b || 0)) : 0; return [0, t, w, Math.max(1, h - t - b)]; }
  /** doldur: kutuyu kaplar (odak + yakınlaştırma); sığdır: tamamı görünür, kenarlar bulanık dolar; v5.6: boşluk kalıyorsa afiş yüzen kart olur */
  function drawFit(g, s, x, y, w, h, mode, focus = 50, crop, fx = 50, zoom = 100) {
    if (!s || w < 2 || h < 2) return false; const [sx, sy, sw, sh] = srcRect(s, crop); if (!sw || !sh) return false;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high";
    if (mode === "doldur") { const z = clamp(+zoom || 100, 100, 200) / 100, k = Math.max(w / sw, h / sh) * z, dw = sw * k, dh = sh * k; g.drawImage(s, sx, sy, sw, sh, x + (w - dw) * (fx / 100), y + (h - dh) * (focus / 100), dw, dh); }
    else {
      blurBg(g, s, sx, sy, sw, sh, x, y, w, h);
      let k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k;
      if (!s.videoWidth && (dw < w * .965 || dh < h * .965) && Math.min(w, h) > 120) { const m = Math.min(w, h) * .045; k = Math.min((w - 2 * m) / sw, (h - 2 * m) / sh); dw = sw * k; dh = sh * k; floatImg(g, s, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh); }
      else g.drawImage(s, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }
    g.restore(); return true;
  }
  /* ---------- yazı ---------- */
  const track = s => { if (s < MINF) MINF = s; };
  /** v5.9 D14: en küçük saat yazısı ayrıca ölçülür (okuma mesafesi: saatler / başlık) */
  const trackT = s => { if (s < MINT) MINT = s; };
  /** D9: gece seansı rengi — vurgu kırmızıysa nötr altın (kırmızı "dolu / hata" gibi okunmasın) */
  const lateCol = (c, acc) => TS() && TS().isRed(acc) ? (c.light ? "#8a6d1f" : "#e3b448") : acc;
  /** saat yazı tipi: "Tırnaklı" kutuda tırnaklı rakam */
  const tfont = sz => TBX === "tirnak" ? `700 ${sz}px Georgia,Cambria,"Times New Roman",serif` : `800 ${sz}px ${FONT}`;
  const boxed = () => TBX && TBX !== "duz" && TBX !== "tirnak";
  /** sabit genişlikli rakamla ölçü */
  function tmeas(g, t) { if (!(TABN || TBX === "pul" || TBX === "harf") || !/^\d/.test(t)) return g.measureText(t).width; const d = g.measureText("0").width; return [...t].reduce((a, ch) => a + (/\d/.test(ch) ? d : g.measureText(ch).width), 0); }
  function tfillT(g, t, x, y) { const o = TABN; if (TBX === "pul" || TBX === "harf") TABN = true; tfill(g, t, x, y); TABN = o; }
  /** v5.9 TS4: saat kutusu çizer (x, y sol üst); döner: yazı rengi */
  function chipBox(g, x, y, w, h, sz, late, c, acc) {
    const tb = TBX, la = late ? lateCol(c, acc) : null, r = Math.min(h * .26, 14); g.save();
    let col = la || c.fg;
    if (tb === "kutu") { rrect(g, x, y, w, h, r); g.lineWidth = Math.max(1.5, sz * .06); g.strokeStyle = la || c.mute; g.stroke(); }
    else if (tb === "dolu") { rrect(g, x, y, w, h, r); g.fillStyle = late ? acc : c.chip; g.fill(); col = late ? c.ink : c.fg; }
    else if (tb === "cam") { rrect(g, x, y, w, h, r); g.fillStyle = late ? rgba(acc, .22) : c.light ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.10)"; g.fill(); g.lineWidth = Math.max(1, sz * .04); g.strokeStyle = late ? acc : c.light ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.24)"; g.stroke(); col = late ? acc : c.fg; }
    else if (tb === "hap") { rrect(g, x, y, w, h, h / 2); g.fillStyle = late ? acc : c.chip; g.fill(); col = late ? c.ink : c.fg; }
    else if (tb === "sekiz") { const k = h * .28; g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w - k, y); g.lineTo(x + w, y + k); g.lineTo(x + w, y + h - k); g.lineTo(x + w - k, y + h); g.lineTo(x + k, y + h); g.lineTo(x, y + h - k); g.lineTo(x, y + k); g.closePath();
      g.fillStyle = rgba(acc, .1); g.fill(); g.lineWidth = Math.max(1.5, sz * .05); g.strokeStyle = la || acc; g.stroke(); }
    else if (tb === "pul") { rrect(g, x, y, w, h, Math.min(6, h * .1)); g.fillStyle = "#15171b"; g.fill(); g.fillStyle = "rgba(255,255,255,.05)"; g.fillRect(x, y, w, h / 2); g.fillStyle = "rgba(0,0,0,.65)"; g.fillRect(x, y + h / 2 - Math.max(1, h * .02), w, Math.max(2, h * .04)); col = late ? "#ffd166" : "#f4f4f4"; }
    else if (tb === "harf") { g.fillStyle = "#f3efe4"; g.fillRect(x, y, w, h); g.fillStyle = "rgba(0,0,0,.08)"; for (let i = 1; i < 4; i++) g.fillRect(x, y + h * i / 4, w, 1); col = late ? "#b3001b" : "#121212"; }
    else if (tb === "koc") { const nr = h * .14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w / 2 - nr, y); g.arc(x + w / 2, y, nr, Math.PI, 0, true); g.lineTo(x + w, y); g.lineTo(x + w, y + h); g.lineTo(x + w / 2 + nr, y + h); g.arc(x + w / 2, y + h, nr, 0, Math.PI, true); g.lineTo(x, y + h); g.closePath();
      g.fillStyle = rgba(acc, late ? .3 : .13); g.fill(); g.setLineDash([h * .09, h * .07]); g.lineWidth = Math.max(1, sz * .04); g.strokeStyle = la || acc; g.stroke(); g.setLineDash([]); }
    else if (tb === "neon") { rrect(g, x, y, w, h, h * .3); g.lineWidth = Math.max(3, sz * .1); g.strokeStyle = rgba(la || acc, .35); g.stroke(); g.lineWidth = Math.max(1.5, sz * .045); g.strokeStyle = la || acc; g.stroke(); col = late ? la : "#ffffff"; }
    g.restore(); return col;
  }
  function fitFont(g, text, maxW, size, weight = 800, min = 10, disp) { let s = size; setF(g, weight, s, disp); while (s > min && g.measureText(text).width > maxW) { s *= .94; setF(g, weight, s, disp); } return s; }
  /** satırlara böler (en çok n satır), sığdırır; disp: başlık yazısı */
  function wrap(g, text, maxW, size, weight, n, disp) {
    let s = size;
    for (let it = 0; it < 40; it++) { setF(g, weight, s, disp); const words = String(text).split(/\s+/), lines = []; let cur = "";
      for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } } if (cur) lines.push(cur);
      if (lines.length <= n && lines.every(l => g.measureText(l).width <= maxW)) return { lines, s }; s *= .92; }
    return { lines: [String(text)], s };
  }
  function text(g, t, x, y, { size = 40, weight = 800, color = "#fff", align = "left", base = "alphabetic", maxW, spacing, disp } = {}) {
    if (!t) return size; if (maxW) size = fitFont(g, t, maxW, size, weight, 10, disp); setF(g, weight, size, disp); g.fillStyle = color; g.textAlign = align; g.textBaseline = base; track(size);
    if (spacing && "letterSpacing" in g) g.letterSpacing = spacing + "px"; g.fillText(t, x, y); if ("letterSpacing" in g) g.letterSpacing = "0px"; if ("fontStretch" in g) g.fontStretch = "normal"; return size;
  }
  function rrect(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /** salon etiketi: sağa bakan ok biçimli kutu (yanındaki saatleri işaret eder) */
  function tag(g, x, y, w, h, r) { const p = Math.min(h * .32, w * .2); g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - p, y); g.lineTo(x + w, y + h / 2); g.lineTo(x + w - p, y + h); g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /** v5.9 TS3: salon etiketi biçimi (ok, kapsül, çizgi, mühür, bilet, cam, sekizgen) çizilir; yazı rengi tagInk ile */
  function tagDraw(g, x, y, w, h, r, acc, c) {
    const st = TAGS; g.save();
    if (st === "kapsul") { rrect(g, x, y, w, h, h / 2); g.fillStyle = acc; g.fill(); }
    else if (st === "cizgi") { g.fillStyle = acc; g.fillRect(x, y + h * .08, Math.max(3, h * .09), h * .84); }
    else if (st === "muhur") { g.fillStyle = acc; const lw = Math.max(1.5, h * .045); g.fillRect(x, y, w, lw); g.fillRect(x, y + h - lw, w, lw); diamond(g, x + w / 2, y + lw / 2, h * .08); diamond(g, x + w / 2, y + h - lw / 2, h * .08); }
    else if (st === "bilet") { const nr = h * .16; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y); g.lineTo(x + w, y + h / 2 - nr); g.arc(x + w, y + h / 2, nr, -Math.PI / 2, Math.PI / 2, true); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.lineTo(x, y + h / 2 + nr); g.arc(x, y + h / 2, nr, Math.PI / 2, -Math.PI / 2, true); g.closePath(); g.fillStyle = acc; g.fill();
      g.setLineDash([h * .08, h * .07]); g.strokeStyle = rgba((c || {}).ink || "#000", .45); g.lineWidth = Math.max(1, h * .03); g.beginPath(); g.moveTo(x + w - h * .42, y + h * .12); g.lineTo(x + w - h * .42, y + h * .88); g.stroke(); g.setLineDash([]); }
    else if (st === "cam") { rrect(g, x, y, w, h, Math.min(h * .3, 14)); g.fillStyle = (c || {}).light ? "rgba(0,0,0,.06)" : "rgba(255,255,255,.10)"; g.fill(); g.lineWidth = Math.max(1, h * .035); g.strokeStyle = acc; g.stroke(); }
    else if (st === "sekiz") { const k = Math.min(h * .26, w * .2); g.beginPath(); g.moveTo(x + k, y); g.lineTo(x + w - k, y); g.lineTo(x + w, y + k); g.lineTo(x + w, y + h - k); g.lineTo(x + w - k, y + h); g.lineTo(x + k, y + h); g.lineTo(x, y + h - k); g.lineTo(x, y + k); g.closePath(); g.fillStyle = acc; g.fill(); }
    else { tag(g, x, y, w, h, r); g.fillStyle = acc; g.fill(); }
    g.restore();
  }
  /** etiket yazısının rengi: dolgusuz biçimlerde (çizgi, mühür, cam) temanın yazı rengi */
  const tagInk = c => TAGS === "cizgi" || TAGS === "muhur" || TAGS === "cam" ? c.fg : c.ink;
  /** yaş derecelendirmesi rozeti */
  function ageBadge(g, age, cx, cy, r, cw) {
    if (r < 6) return; SOS().cwList(cw).reverse().forEach((k, i) => { const ox = age ? cx - r * 2.05 - i * r * 1.95 : cx - i * r * 1.95; cwIcon(g, k, ox, cy, r * .9); });
    if (!age) return; if (ICONS["yas:" + age] && iconImg(g, ICONS["yas:" + age], cx, cy, r)) return; const a = String(age), gen = /genel/i.test(a);
    // Bakanlık işareti: beyaz daire, kalın siyah halka; rakam büyük, "A" ve "+" küçük
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); g.lineWidth = r * .19; g.strokeStyle = "#141414"; g.beginPath(); g.arc(cx, cy, r * .83, 0, Math.PI * 2); g.stroke();
    const m = /^(\d+)([A+]?)$/i.exec(a.replace(/\s+/g, ""));
    if (gen && typeof Path2D !== "undefined") { g.beginPath(); g.arc(cx, cy, r * .735, 0, Math.PI * 2); g.clip(); g.translate(cx, cy); g.scale(r / 50, r / 50); g.translate(-50, -50); parts(g, SOS().GENEL || []); }
    else if (m) { const num = m[1], suf = m[2].toUpperCase(), F = '"Rockwell Extra Bold","Rockwell","Arial Black","Segoe UI Black",sans-serif';
      const hs = num.length > 1 ? .8 : .9; let ns = r * (num.length > 1 ? 1.18 : 1.26), ss = ns * (suf === "A" ? .46 : .6); g.font = `900 ${ns}px ${F}`; let wn = g.measureText(num).width * hs; g.font = `900 ${ss}px ${F}`; let wsu = suf ? g.measureText(suf).width * hs : 0;
      const room = r * (num.length > 1 ? 1.48 : 1.3), tot = wn + wsu; if (tot > room) { const k = room / tot; ns *= k; ss *= k; wn *= k; wsu *= k; }
      const x0 = cx - (wn + wsu) / 2, base = cy + ns * .36; g.fillStyle = "#141414"; g.textAlign = "left"; g.textBaseline = "alphabetic"; track(ns * hs);
      g.translate(x0, 0); g.scale(hs, 1); g.font = `900 ${ns}px ${F}`; g.fillText(num, 0, base); if (suf) { g.font = `900 ${ss}px ${F}`; if (suf === "+") { g.textBaseline = "middle"; g.fillText(suf, wn / hs, cy + ns * .02); } else g.fillText(suf, wn / hs, base); } }
    else text(g, gen ? "GENEL" : a, cx, cy, { size: r * .42, weight: 900, color: "#141414", align: "center", base: "middle", maxW: r * 1.4 });
    g.restore();
  }
  /** soldan sağa: yaş rozeti, sonra içerik simgeleri; döner: kaplanan genişlik */
  function badgeRow(g, f, x, cy, r) { let w = 0; if (f.age) { ageBadge(g, f.age, x + r, cy, r); w = r * 2.1; } for (const k of SOS().cwList(f.cw)) { cwIcon(g, k, x + w + r * .9, cy, r * .9); w += r * 1.95; } return w; }
  const badgeW = (f, r) => (f.age ? r * 2.1 : 0) + nCw(f) * r * 1.95;
  const upper = s => String(s || "").toLocaleUpperCase("tr-TR");
  /** v5.9 D3: film adının ekranda görünen büyük harfli hâli (kısa ad + Türkçe / yabancı kuralı; eCfg'de hazırlanır) */
  const NU = f => (f && f.nu) || upper((f || {}).name);
  /** v5.9 D8 / TS8: tek film kartında bilgi satırı ("3D · 149 dk · 2. hafta"); dil salon etiketinde olduğu için yazılmaz */
  const metaOf = f => (f && f.info9) || "";
  function metaLine(g, t, x, y, size, c, align = "left", maxW) { g.save(); g.font = `${DIT ? "italic " : ""}600 ${size}px ${FONT}`; if ("letterSpacing" in g) g.letterSpacing = size * .04 + "px"; g.fillStyle = c.mute; g.textAlign = align; g.textBaseline = "middle"; track(size);
    let s = size; if (maxW) while (s > 9 && g.measureText(t).width > maxW) { s *= .94; g.font = `${DIT ? "italic " : ""}600 ${s}px ${FONT}`; } g.fillText(t, x, y); g.restore(); }
  /** v5.8: afişte kısa dil etiketi (TÜRKÇE DUBLAJ → DUBLAJ): uzun etiket yazıyı küçültmesin */
  const langS = s => { const t = String(s || "").toLocaleLowerCase("tr-TR").trim(); if (!t) return ""; const d3 = /3d/.test(t) ? "3D " : "";
    return /dubla|dub/.test(t) ? d3 + "DUBLAJ" : /altyaz|alt/.test(t) ? d3 + "ALTYAZILI" : /orijinal|orj|original/.test(t) ? d3 + "ORİJİNAL" : /türkçe|turkce|tr/.test(t) ? d3 + "TÜRKÇE" : upper(s); };
  const rowsOf = f => (f.groups || []).filter(r => (r.times || []).length || (r.late || []).length);
  /** satırın bütün saatleri: gündüz + gece (* ile) */
  const allT = r => [...(r.times || []), ...(r.late || []).map(t => t + "*")];
  /** v5.6 canlı ekran: seansın dakikası (gece yarısından sonrakiler ertesi güne sayılır) */
  const tMin = t => { const m = /^(\d{1,2}):(\d{2})/.exec(t || ""); if (!m) return null; let v = +m[1] * 60 + +m[2]; if (v < 5 * 60) v += 1440; return v; };
  /** canlı ekranda filmin sıradaki seansı (yoksa null) */
  const nextOf = f => { if (NOWM == null) return null; let best = null; for (const r of rowsOf(f)) for (const t of allT(r)) { const v = tMin(t); if (v != null && v >= NOWM && (best == null || v < best.v)) best = { t, v }; } return best; };
  const isPast = t => NOWM != null && tMin(t) != null && tMin(t) < NOWM;
  // v5.9 CE2: seansa 15 dk kala "giriş başladı", ilk 10 dk "başladı"
  const soonTxt = v => { const d = v - NOWM; return d <= 0 ? (d > -10 ? "başladı" : "") : d <= 15 ? "giriş başladı · " + d + " dk" : d < 60 ? d + " dk sonra" : d < 180 ? Math.floor(d / 60) + " sa " + (d % 60 ? (d % 60) + " dk " : "") + "sonra" : ""; };

  /* ---------- salon ve saatler ---------- */
  /** geniş bant: her satırda solda ok biçimli salon etiketi (altında dil), sağında saatler; çok satırda iki sütun */
  let LASTSZ = 0;
  function drawSched(g, f, x, y, w, h, c, acc, { band = true, line = true } = {}) {
    LASTSZ = 0;
    if (band) { g.fillStyle = c.band; g.fillRect(x, y, w, h); }
    if (line) { g.fillStyle = acc; g.fillRect(x, y, w, Math.max(3, h * .025)); }
    const rows = rowsOf(f); if (!rows.length) return; const nt = nextOf(f);
    const pad = clamp(Math.min(w, h) * .07, 6, 30), ix = x + pad, iy = y + pad + (line ? h * .02 : 0), iw = w - 2 * pad, ih = h - 2 * pad - (line ? h * .02 : 0);
    const cols = rows.length >= 4 && iw >= 800 ? 2 : 1, nr = Math.ceil(rows.length / cols), cgap = pad * 1.5, colw = (iw - (cols - 1) * cgap) / cols, rh = ih / nr;
    rows.forEach((r, i) => {
      const rx = ix + Math.floor(i / nr) * (colw + cgap), ry = iy + (i % nr) * rh, bh = Math.min(rh * .84, 260), by = ry + (rh - bh) / 2;
      const hall = upper(r.short && colw < 500 ? r.short : r.hall || ""), lang = langS(r.lang);
      // v5.8.2: salon gizliyse etiket yok (dil varsa ince dil etiketi); saatler bütün genişliği kullanır
      const lsz = Math.min(bh * .26, 44); g.font = `900 ${lsz}px ${FONT}`; const lw = hall ? Math.min(colw * .36, bh * 3.4) : lang ? Math.min(colw * .26, g.measureText(lang).width + lsz * 2.2) : 0;
      // v5.9 D5: etiket yüksekliği sınırlı (tek satırlı filmde hücre boyunca uzamaz; bütün hücrelerde aynı); artan yer saatlere kalır
      const tgh = Math.min(bh, Math.max(56, ih / Math.max(2, nr) * .84)), ty = by + (bh - tgh) / 2;
      if (lw && hall) tagDraw(g, rx, ty, lw, tgh, Math.min(10, tgh * .12), acc, c);
      const tw0 = lw - tgh * .32 - tgh * .22, ink = tagInk(c), tx1 = rx + Math.max(tgh * .2, TAGS === "cizgi" ? tgh * .22 : 0);
      const lh = Math.min(bh, lsz * 2.4), ly = by + (bh - lh) / 2;
      if (!lw) {} else if (!hall) { tagDraw(g, rx, ly, lw, lh, Math.min(10, lh * .16), acc, c); text(g, lang, rx + lsz * .55, by + bh / 2, { size: lsz, weight: 900, color: ink, base: "middle", maxW: lw - lsz * 1.4 }); }
      else if (lang && tgh >= 44) { text(g, hall, tx1, ty + tgh * .47, { size: tgh * .38, weight: 900, color: ink, maxW: tw0 }); text(g, lang, tx1, ty + tgh * .82, { size: tgh * .22, weight: 800, color: ink, maxW: tw0 }); }
      else text(g, lang ? `${hall} · ${lang}` : hall, tx1, by + bh / 2, { size: tgh * .4, weight: 900, color: ink, base: "middle", maxW: tw0 });
      // v5.8: saatler eşit aralıklı ızgarada; 1–3 satırdan en büyük yazıyı veren seçilir (az saatte büyür)
      const tx = rx + (lw ? lw + Math.max(10, bh * .25) : 0), tw = rx + colw - tx, T = allT(r), n = T.length;
      g.font = `800 100px ${FONT}`; const uw = Math.max(...T.map(t => g.measureText(t).width)) / 100;
      let best = null;
      for (let k = 1; k <= Math.min(3, n); k++) { if (k > 1 && bh < 60) break; const cols = Math.ceil(n / k), sz = Math.min(tw / cols * .84 / uw, bh * (k === 1 ? .6 : k === 2 ? .4 : .28), 200);
        if (!best || sz > best.sz * 1.06) best = { k, cols, sz }; }
      const bx = boxed(), { k: nk, cols: nc } = best, sz = best.sz * (bx ? .82 : 1), cw2 = Math.min(tw / nc, uw * sz * 2.1), gx = tx + (tw - cw2 * nc) / 2;
      const setT = () => { g.font = tfont(sz); if ("letterSpacing" in g) g.letterSpacing = "0px"; g.textAlign = "center"; g.textBaseline = "middle"; }; setT(); track(sz); trackT(sz);
      T.forEach((t, i) => { const row = Math.floor(i / nc), col = i % nc, cx = gx + cw2 * (col + .5), cy = by + bh * (row + .5) / nk, td = tdisp(t), w = tmeas(g, td), nx = nt && nt.t === t;
        g.globalAlpha = isPast(t) ? .35 : 1;
        if (nx) { const ph = sz * 1.2, px = sz * .3; g.fillStyle = acc; rrect(g, cx - w / 2 - px, cy - ph / 2, w + 2 * px, ph, ph * .22); g.fill(); g.fillStyle = c.ink;
          const st = soonTxt(nt.v); if (st && cy - ph / 2 - sz * .42 > ry) { g.save(); text(g, st, cx, cy - ph / 2 - sz * .08, { size: sz * .34, weight: 800, color: acc, align: "center", base: "bottom" }); g.restore(); setT(); } }
        else if (bx) { const ph = sz * 1.32, px = sz * .34; g.fillStyle = chipBox(g, cx - w / 2 - px, cy - ph / 2, w + 2 * px, ph, sz, t.endsWith("*"), c, acc); setT(); }
        else g.fillStyle = t.endsWith("*") ? lateCol(c, acc) : c.fg;
        tfillT(g, td, cx, cy); g.globalAlpha = 1; });
      g.textAlign = "left"; LASTSZ = Math.max(LASTSZ, sz);
    });
    // v5.9 D9: gece notu saat yazısının en az %55'i (ör. "✱ yalnızca Cuma, Cumartesi")
    if (LNOTE && rows.some(r => (r.late || []).length)) text(g, lnote(), x + w - pad, y + h - 2, { size: Math.max(9, pad * .8, Math.min(LASTSZ * .55, h * .12)), weight: 600, color: c.mute, align: "right", base: "bottom", maxW: w * .7 });
  }
  /** program meta satırında gece işareti yok; "TÜRKÇE DUBLAJ" gibi */
  const tdispMeta = m => m;
  const lnote = () => LM !== "*" ? LNOTE.replace(/^\*/, LM) : LNOTE;
  /** dar sütun: salon (etiket), dil, alt alta saatler; saat çoğaldıkça küçülür, sığmazsa iki sütun */
  function sideSched(g, f, x, y, w, h, c, acc) {
    const rows = rowsOf(f); if (!rows.length) return;
    const pad = clamp(w * .06, 4, 16), iw = w - 2 * pad, ih = h - 2 * pad;
    // salon ve dil tam satır; saatler tek sütun, sığmazsa ikişerli (soldan sağa, yukarıdan aşağı okunur)
    // v5.6: satır ağırlıkları — salon etiketi 1.25, dil .8, saat 1 (etiket incelip okunmaz hâle gelmez)
    const WT = { h: 1.25, l: .8, t: 1 }, nt = nextOf(f);
    const build = two => { const L = []; for (const r of rows) { const T = allT(r); if (r.short || r.hall) L.push({ t: [upper(r.short || r.hall) + (r.lang ? " · " + langS(r.lang) : "")], k: "h" }); else if (r.lang) L.push({ t: [langS(r.lang)], k: "l" });   // v5.8.3: salon ve dil tek etikette
      for (let i = 0; i < T.length; i += two ? 2 : 1) L.push({ t: T.slice(i, i + (two ? 2 : 1)), k: "t" }); } return L; };
    const unit = L => ih / L.reduce((a, e) => a + WT[e.k], 0);
    let L = build(false), lh = unit(L); if (lh < iw * .28 && rows.some(r => allT(r).length > 1)) { L = build(true); lh = unit(L); }
    lh = Math.min(lh, iw * .42); let y0 = y + pad + (ih - lh * L.reduce((a, e) => a + WT[e.k], 0)) / 2; const cx = x + pad + iw / 2;
    const tcol = t => t.endsWith("*") ? lateCol(c, acc) : c.fg, one = (t, xx, cy, mw) => { const nx = nt && nt.t === t, td = tdisp(t), bx = boxed() && !nx; g.globalAlpha = isPast(t) ? .35 : 1;
      if (nx) { g.fillStyle = acc; rrect(g, xx - mw / 2, cy - lh * .42, mw, lh * .84, lh * .18); g.fill(); }
      let col = nx ? c.ink : tcol(t), sz = lh * .74;
      if (bx) { sz = fitFont(g, td, mw * .74, lh * .62, 800, 10); g.font = tfont(sz); const w = tmeas(g, td) + sz * .68, h = sz * 1.32; col = chipBox(g, xx - w / 2, cy - h / 2, w, h, sz, t.endsWith("*"), c, acc); }
      g.font = tfont(sz = fitFont(g, td, mw * (bx ? .74 : .94), sz, 800, 10)); if ("letterSpacing" in g) g.letterSpacing = "0px"; g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; track(sz); trackT(sz); tfillT(g, td, xx, cy); g.globalAlpha = 1; };
    L.forEach(e => { const eh = lh * WT[e.k], cy = y0 + eh / 2; y0 += eh;
      if (e.k === "h") { if (TAGS === "ok") { g.fillStyle = acc; rrect(g, cx - iw * .46, cy - eh * .42, iw * .92, eh * .84, Math.min(8, eh * .2)); g.fill(); } else tagDraw(g, cx - iw * .46, cy - eh * .42, iw * .92, eh * .84, Math.min(8, eh * .2), acc, c); text(g, e.t[0], cx, cy, { size: eh * .56, weight: 900, color: tagInk(c), align: "center", base: "middle", maxW: iw * .84 }); }
      else if (e.k === "l") text(g, e.t[0], cx, cy, { size: eh * .62, weight: 600, color: c.mute, align: "center", base: "middle", maxW: iw * .94 });
      else if (e.t.length === 1) one(e.t[0], cx, cy, iw);
      else e.t.forEach((t, j) => one(t, x + pad + iw * (j ? .75 : .25), cy, iw * .48)); });
  }
  /** tek satırlık kısa saat yazısı (bant içinde): "S4 11:00 14:30 · S2 20:00" */
  const shortTimes = f => rowsOf(f).map(r => `${r.short || r.hall || ""}${r.lang ? " " + langS(r.lang).replace("ALTYAZILI", "ALT").replace("DUBLAJ", "DUB").replace("TÜRKÇE", "TR").replace("ORİJİNAL", "ORJ") : ""}  ${allT(r).filter(t => !isPast(t)).join("  ")}`.trim()).join("   ·   ");
  function placeholder(g, x, y, w, h, c, label) { g.fillStyle = c.band; g.fillRect(x, y, w, h); text(g, label, x + w / 2, y + h / 2, { size: Math.min(w, h) * .08, weight: 600, color: c.mute, align: "center", base: "middle", maxW: w * .9 }); }

  /* ---------- kart düzeni ---------- */
  /** düzen → bloklar: yan sütun (yatay) + üst üste bloklar (yüzdeye göre) */
  function rects(lay, W, H, port) {
    const R = {}; let x0 = 0, cw = W;
    if (!port && lay.aside && BLOCKS[lay.aside]) { const aw = Math.round(W * clamp(+lay.aw || 33, 10, 70) / 100); R[lay.aside] = { x: lay.side === "R" ? W - aw : 0, y: 0, w: aw, h: H }; x0 = lay.side === "R" ? 0 : aw; cw = W - aw; }
    const ks = (lay.order || []).filter(k => BLOCKS[k] && !R[k] && (+(lay.pct || {})[k] || 0) > 0), tot = ks.reduce((a, k) => a + +lay.pct[k], 0) || 1; let y = 0;
    ks.forEach((k, i) => { const h = i === ks.length - 1 ? H - y : Math.round(H * lay.pct[k] / tot); R[k] = { x: x0, y, w: cw, h }; y += h; });
    return R;
  }
  function hit(g, S, f, r) { const m = g.getTransform(), a = m.transformPoint({ x: r.x, y: r.y }), b = m.transformPoint({ x: r.x + r.w, y: r.y + r.h }); S.hits.push({ key: f.key, x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) }); }
  function title(g, S, f, r, c, acc, age) {
    const K = clamp(+S.cfg.titleK || 100, 50, 160) / 100, ln = Math.max(4, Math.min(r.h * .05, 9)), pad = Math.max(16, r.w * .035), ar = age && (f.age || nCw(f)) ? Math.min(r.h * .34, 86) : 0;
    const maxW = r.w - 2 * pad - (ar ? ar * 2 + nCw(f) * ar * 1.95 + pad * .6 : 0), w = wrap(g, NU(f), maxW, Math.min(r.h * .44, 130) * K, 900, r.h > 150 ? 2 : 1, true);
    const room = (r.h - ln) * .84; if (w.lines.length * w.s * 1.08 > room) w.s = room / (w.lines.length * 1.08);
    const mt = metaOf(f), ms = mt && r.h > 110 ? Math.min(w.s * .36, r.h * .14) : 0; if (ms && w.lines.length * w.s * 1.08 + ms * 1.5 > room) w.s = (room - ms * 1.5) / (w.lines.length * 1.08);
    setF(g, 900, w.s, true); g.textAlign = "center"; g.textBaseline = "middle"; track(w.s);
    const cx = r.x + pad + maxW / 2, cy = r.y + (r.h - ln) / 2 - ms * .7; w.lines.forEach((l, i) => ttl(g, l, cx, cy + (i - (w.lines.length - 1) / 2) * w.s * 1.05, w.s, c.fg, acc));
    if (ms) metaLine(g, mt, cx, cy + w.lines.length * w.s * .54 + ms * .75, ms, c, "center", maxW);
    if (ar) ageBadge(g, f.age, r.x + r.w - pad - ar, cy + ms * .7, ar, f.cw);
    g.fillStyle = acc; g.fillRect(r.x + pad * .6, r.y + r.h - ln, r.w - pad * 1.2, ln);
  }
  function card(g, S, f, W, H, port) {
    if (S.cfg.comp && S.cfg.comp !== "blok" && COMPS[S.cfg.comp]) return compCard(g, S, f, W, H, port, S.cfg.comp);
    const c = C(S.cfg), acc = A(S.cfg), lay = (S.cfg.lay || {})[port ? "dikey" : "yatay"] || LAY_DEF[port ? "dikey" : "yatay"], R = rects(lay, W, H, port);
    paintBg(g, S.cfg, W, H);
    for (const [k, r] of Object.entries(R)) {
      if (k === "fragman") { if (!drawFit(g, f.vid, r.x, r.y, r.w, r.h, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, r.x, r.y, r.w, r.h, "sigdir", f.focus, null, f.fx) || placeholder(g, r.x, r.y, r.w, r.h, c, "Fragman"); }
      else if (k === "afis") { if (!drawFit(g, f.img, r.x, r.y, r.w, r.h, S.cfg.posterFit, f.focus, null, f.fx, f.zoom)) placeholder(g, r.x, r.y, r.w, r.h, c, "Afiş"); hit(g, S, f, r); }
      else if (k === "saat") { const side = !port && lay.aside === "saat"; g.fillStyle = c.band; g.fillRect(r.x, r.y, r.w, r.h); if (side) { g.fillStyle = acc; g.fillRect(lay.side === "R" ? r.x : r.x + r.w - 6, r.y, 6, r.h); sideSched(g, f, r.x + 6, r.y, r.w - 12, r.h, c, acc); } else drawSched(g, f, r.x, r.y, r.w, r.h, c, acc); }
      else if (k === "ad") title(g, S, f, r, c, acc, true);
    }
    if (!R.ad && (f.age || nCw(f))) { const t = R.afis || R.fragman; if (t) { const ar = Math.min(t.w, t.h) * .09; ageBadge(g, f.age, t.x + t.w - ar * 1.4, t.y + ar * 1.4, ar, f.cw); } }
    S.rects = R;
  }
  /* ---------- v5.6: hazır kompozisyonlar (dikey / yatay film kartı) ---------- */
  const COMPS = { sinematik: "Sinematik tam boy", kart: "Yüzen kart", sahne: "Afiş + sahne", bolunmus: "Bölünmüş sahne", dinamik: "Dinamik (afiş → fragman → seans)",
    // v5.9: YŞ2 film odağı (afişe göre kendisi seçer), YŞ11–YŞ17
    odak: "Film odağı (otomatik)", editoryal: "Editoryal çerçeve", isikli: "Işıklı afiş kutusu", bento: "Bento cam kartlar", diyagonal: "Diyagonal sahne", bilet: "Dev bilet", galeri: "Afiş + iki sahne", tipo: "Tipografik poster" };
  /** görselin kenarını temanın zemin rengine eritir: dir aşağı | sağa */
  function meltTo(g, c, x, y, w, h, dir = "down", a1 = .97) { const gr = dir === "right" ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, rgba(c.bg, 0)); gr.addColorStop(.45, rgba(c.bg, a1 * .6)); gr.addColorStop(1, rgba(c.bg, a1)); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  /** başlık + rozetler (kutusuz, bindirme) */
  function heroTitle(g, S, f, x, y, w, size, c, align = "left") {
    const K = clamp(+S.cfg.titleK || 100, 50, 160) / 100, ar = f.age || nCw(f) ? size * .42 : 0, n = wrap(g, NU(f), w - (align === "left" ? 0 : 0), size * K, 900, 2, true);
    setF(g, 900, n.s, true); g.textAlign = align; g.textBaseline = "top"; track(n.s); n.lines.forEach((l, i) => ttl(g, l, align === "center" ? x + w / 2 : x, y + i * n.s * 1.04, n.s, c.fg, A(S.cfg))); if ("fontStretch" in g) g.fontStretch = "normal";
    let h = n.lines.length * n.s * 1.04 + n.s * .15; if (ar) { const bw = badgeW(f, ar); badgeRow(g, f, align === "center" ? x + (w - bw) / 2 : x, y + h + ar, ar); h += ar * 2.5; }
    const mt = metaOf(f); if (mt) { const ms = Math.max(14, size * .3); metaLine(g, mt, align === "center" ? x + w / 2 : x, y + h + ms * .55, ms, c, align, w); h += ms * 1.5; } return h;
  }
  /** arka plan kaynağı: fragman (oynuyorsa) ya da afiş */
  const backSrc = f => f.vid && f.vid.readyState >= 2 ? f.vid : f.img;
  function compCard(g, S, f, W, H, port, comp) { compCard0(g, S, f, W, H, port, comp); decoTop(g, S.cfg, W, H); }
  /** v5.9 D7: dinamik bantta sıradaki 2–3 seans büyük; diğerleri 4 sn'de bir sırayla gelir */
  function bandTimes(g, f, x, cy, w, sz, c, acc, tt) {
    const all = rowsOf(f).flatMap(r => allT(r).map(t => ({ t, l: r.hall ? (r.short || r.hall) : langS(r.lang) }))).filter(e => !isPast(e.t)).sort((a, b) => tMin(a.t) - tMin(b.t));
    if (!all.length) return; let per = 3; g.font = tfont(sz); const one = e => tmeas(g, tdisp(e.t)) + sz * 1.1 + (e.l ? g.measureText(" " + e.l).width * .55 : 0);
    while (per > 1 && all.slice(0, per).reduce((a, e) => a + one(e), 0) > w) per--;
    const pages = Math.ceil(all.length / per), pg = pages > 1 ? Math.floor((tt || 0) / 4) % pages : 0, L = all.slice(pg * per, pg * per + per); let xx = x + w;
    for (const e of [...L].reverse()) { const ww = one(e); xx -= ww; let x2 = xx;
      if (e.l) { const ls = sz * .42; text(g, upper(e.l), x2, cy, { size: ls, weight: 800, color: c.mute, base: "middle" }); g.font = `800 ${ls}px ${FONT}`; x2 += g.measureText(upper(e.l)).width + sz * .25; }
      timeChip(g, e.t, x2, cy, sz, sz, c, acc, e.t.endsWith("*"), TBX === "duz" ? "duz" : TBX, nextOf(f) && nextOf(f).t === e.t); }
    if (pages > 1) for (let i = 0; i < pages; i++) { g.fillStyle = i === pg ? acc : c.line; g.beginPath(); g.arc(x + w - (pages - 1 - i) * sz * .42, cy + sz * .82, sz * .1, 0, Math.PI * 2); g.fill(); }
  }
  function compCard0(g, S, f, W, H, port, comp) {
    const c = C(S.cfg), acc = A(S.cfg), m = Math.min(W, H), pad = Math.max(16, m * .045) + Math.max(SP.x, SP.y), t = S.t || 0;
    if (comp === "odak") { const ph = f.img ? srcSize(f.img)[1] : 0; return compCard0(g, S, f, W, H, port, !f.img ? "tipo" : ph < 600 ? "editoryal" : port ? "isikli" : "sahne"); }
    if (NEWC[comp]) return NEWC[comp](g, S, f, W, H, port, c, acc, m, pad);
    if (comp === "dinamik") {                                  // afiş + saatler → fragman büyük (ince bantta ad ve saatler) → seans kartı
      const P = Math.max(12, +S.cfg.dur || 20), tt = t % P, xf = (a, b) => clamp((tt - a) / .7, 0, 1) * (1 - clamp((tt - b) / .7, 0, 1));
      if (!S.cfg.live && S.t === 3 && !S.playing) return compCard0(g, S, f, W, H, port, "kart");
      compCard0(g, S, f, W, H, port, "kart"); const kB = f.vid ? xf(3, P - 4.7) : 0;
      if (kB > 0) { g.save(); g.globalAlpha = kB; paintBg(g, S.cfg, W, H, true); const bh = Math.max(60, H * (port ? .16 : .14)), by = H - bh - SP.y, fit = port && S.cfg.dynFit !== "doldur" ? "sigdir" : "doldur";
        drawFit(g, f.vid, 0, 0, W, by, fit, 50, f.crop) || drawFit(g, f.img, 0, 0, W, by, "doldur", f.focus, null, f.fx, f.zoom);
        g.fillStyle = c.band; g.fillRect(0, by, W, H - by); g.fillStyle = acc; g.fillRect(0, by, W, Math.max(3, bh * .05));
        const nm = NU(f), ns = text(g, nm, pad, by + bh / 2, { size: bh * (port ? .3 : .42), weight: 900, color: c.fg, base: "middle", maxW: W * (port ? .36 : .4), disp: true }); setF(g, 900, ns, true);
        const nw = Math.min(W * (port ? .36 : .4), g.measureText(nm).width) + pad; bandTimes(g, f, pad + nw, by + bh * .48, W - pad * 2 - nw, bh * (port ? .3 : .36), c, acc, tt); g.restore(); }
      return;
    }
    const bs = backSrc(f);
    if (comp === "sinematik") {
      if (!drawFit(g, bs, 0, 0, W, H, "doldur", bs === f.img ? f.focus : 50, bs === f.vid ? f.crop : null, bs === f.img ? f.fx : 50, bs === f.img ? f.zoom : 100)) placeholder(g, 0, 0, W, H, c, "Afiş");
      if (bs === f.img) hit(g, S, f, { x: 0, y: 0, w: W, h: H });
      if (port) { meltTo(g, c, 0, H * .38, W, H * .62 + 1); const y0 = H * .6; const th = heroTitle(g, S, f, pad, y0, W - 2 * pad, m * .1, c); drawSched(g, f, pad * .3, y0 + th, W - pad * .6, H - y0 - th - pad * .4, c, acc, { band: false, line: false }); }
      else { meltTo(g, c, W * .6, 0, -W * .6, H, "right"); g.fillStyle = rgba(c.bg, .55); g.fillRect(0, 0, W * .22, H); const w = W * .48, th = heroTitle(g, S, f, pad, H * .2, w, m * .12, c); drawSched(g, f, pad * .3, H * .2 + th, w, H * .8 - th - pad, c, acc, { band: false, line: false }); }
      return;
    }
    if (comp === "kart" || comp === "sahne" || comp === "bolunmus") {
      // arka plan: kart → afişin bulanık hâli; sahne / bölünmüş → fragman (yoksa afiş, bulanık)
      const sahne = comp !== "kart" && f.vid && f.vid.readyState >= 2;
      if (sahne) drawFit(g, f.vid, 0, 0, W, H, "doldur", 50, f.crop); else if (f.img) { const [sx, sy, sw, sh] = srcRect(f.img); blurBg(g, f.img, sx, sy, sw, sh, 0, 0, W, H); } else paintBg(g, S.cfg, W, H);
      g.fillStyle = rgba(c.bg, sahne ? .25 : .35); g.fillRect(0, 0, W, H);
      const ar = f.img ? srcSize(f.img)[0] / srcSize(f.img)[1] : 2 / 3, card = (x, y, w, h) => { if (!f.img) { placeholder(g, x, y, w, h, c, "Afiş"); return [x, y, w, h]; } const [sx, sy, sw, sh] = srcRect(f.img), k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k; floatImg(g, f.img, sx, sy, sw, sh, x, y + (h - dh), dw, dh); hit(g, S, f, { x, y: y + h - dh, w: dw, h: dh }); return [x, y + h - dh, dw, dh]; };
      if (comp === "bolunmus" && !port && c.light) {             // v5.9 D11: açık temada fragman ince çerçeveli kutuda (geçiş yumuşatması onu silmesin)
        paintBg(g, S.cfg, W, H, true); const pw = W * .4; if (!drawFit(g, f.img, 0, 0, pw, H, "doldur", f.focus, null, f.fx, f.zoom)) placeholder(g, 0, 0, pw, H, c, "Afiş"); hit(g, S, f, { x: 0, y: 0, w: pw, h: H });
        const x = pw + pad, w = W - x - pad, vh = Math.min(w * 9 / 16, H * .36); if (!drawFit(g, f.vid, x, pad, w, vh, "doldur", 50, f.crop)) drawFit(g, f.img, x, pad, w, vh, "sigdir", f.focus, null, f.fx);
        g.save(); g.lineWidth = Math.max(1, m * .002); g.strokeStyle = c.line; g.strokeRect(x, pad, w, vh); g.restore();
        const th = heroTitle(g, S, f, x, pad + vh + pad * .6, w, m * .065, c); drawSched(g, f, x - pad * .3, pad + vh + pad * .6 + th, w + pad * .3, H - (pad + vh + pad * .6 + th) - pad * .6, c, acc, { band: false, line: false }); return; }
      if (comp === "bolunmus" && !port) { const pw = W * .4; if (!drawFit(g, f.img, 0, 0, pw, H, "doldur", f.focus, null, f.fx, f.zoom)) placeholder(g, 0, 0, pw, H, c, "Afiş"); hit(g, S, f, { x: 0, y: 0, w: pw, h: H });
        const gr = g.createLinearGradient(pw - W * .04, 0, pw + W * .1, 0); gr.addColorStop(0, rgba(c.bg, 0)); gr.addColorStop(.4, rgba(c.bg, .75)); gr.addColorStop(1, rgba(c.bg, .9)); g.fillStyle = gr; g.fillRect(pw - W * .04, 0, W * .14, H); g.fillStyle = rgba(c.bg, .9); g.fillRect(pw + W * .1, H * .45, W, H);
        meltTo(g, c, pw + W * .1, H * .2, W, H * .25 + 1); const x = pw + W * .06, w = W - x - pad, th = heroTitle(g, S, f, x, H * .42, w, m * .1, c); drawSched(g, f, x - pad * .3, H * .42 + th, w + pad * .3, H * .58 - th - pad, c, acc, { band: false, line: false }); return; }
      if (port) {
        if (comp === "sahne") { const vh = Math.min(H * .5, W * 9 / 16 * 1.25); meltTo(g, c, 0, vh * .55, W, vh * .45 + 1); g.fillStyle = rgba(c.bg, .97); g.fillRect(0, vh, W, H - vh);
          const cw = W * .38, ch = cw / ar, [, cy, dw] = card(pad, vh - ch * .45, cw, ch); const x = pad + dw + pad * .8, th = heroTitle(g, S, f, x, vh + pad * .2, W - x - pad, m * .085, c);
          drawSched(g, f, pad * .3, Math.max(cy + ch + pad * .4, vh + th + pad * .4), W - pad * .6, H - Math.max(cy + ch + pad * .4, vh + th + pad * .4) - pad * .4, c, acc, { band: false, line: false }); return; }
        const ch = H * .5, cw = Math.min(W - 2 * pad, ch * ar), [, cy, , dh] = card((W - cw) / 2, pad * 1.2, cw, ch); meltTo(g, c, 0, H * .55, W, H * .45 + 1);
        const th = heroTitle(g, S, f, pad, cy + dh + pad * .6, W - 2 * pad, m * .085, c, "center"); drawSched(g, f, pad * .3, cy + dh + pad * .6 + th, W - pad * .6, H - (cy + dh + pad * .6 + th) - pad * .3, c, acc, { band: false, line: false }); return;
      }
      if (comp === "sahne") { meltTo(g, c, 0, H * .45, W, H * .55 + 1); const ch = H * .62, cw = ch * ar, [cx] = card(pad * 1.4, H - pad * 1.2 - ch, cw, ch), x = cx + cw + pad * 1.2, w = W - x - pad;
        const th = heroTitle(g, S, f, x, H * .5, w, m * .1, c); drawSched(g, f, x - pad * .3, H * .5 + th, w + pad * .3, H * .5 - th - pad * .8, c, acc, { band: false, line: false }); return; }
      const ch = H - pad * 2.4, cw = Math.min(W * .4, ch * ar), [cx, , dw] = card(pad * 1.4, pad * 1.2, cw, ch), x = cx + dw + pad * 1.4, w = W - x - pad;
      g.fillStyle = rgba(c.bg, .45); g.fillRect(x - pad * .6, 0, W, H); const th = heroTitle(g, S, f, x, H * .16, w, m * .11, c); drawSched(g, f, x - pad * .3, H * .16 + th, w + pad * .3, H * .84 - th - pad, c, acc, { band: false, line: false });
    }
  }
  /* ---------- v5.9 CE1 / CE3: canlı ekran saati ve kayan duyuru ---------- */
  function tickerBar(g, cfg, W, y, th, t) {
    const c = C(cfg), acc = A(cfg); g.fillStyle = c.band; g.fillRect(-SP.x - 4000, y, W + 8000, th + 4000); g.fillStyle = acc; g.fillRect(-4000, y, W + 8000, Math.max(2, th * .06));
    const fs = th * .46, msg = cfg.ticker + "   ◆   "; g.font = `700 ${fs}px ${FONT}`; const mw = Math.max(1, g.measureText(msg).width), off = (t * th * 1.9) % mw;
    g.save(); g.beginPath(); g.rect(0, y, W, th); g.clip(); for (let x = -off; x < W; x += mw) text(g, msg, x, y + th * .54, { size: fs, weight: 700, color: c.fg, base: "middle" }); g.restore();
  }
  function clockPill(g, cfg, W, H) {
    const c = C(cfg), acc = A(cfg), d = new Date(), ck = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"), sub = cfg.dayInfo || "", s = Math.min(W, H) * .034;
    g.font = `800 ${s}px ${FONT}`; const cw = g.measureText(ck).width; g.font = `700 ${s * .5}px ${FONT}`; const sw = sub ? g.measureText(sub).width : 0, w = Math.max(cw, sw) + s * 1.1, h = s * (sub ? 1.95 : 1.45), x = cfg.tpl === "program" ? (W - w) / 2 : W - w - s * .5, y = cfg.tpl === "program" ? s * .15 : s * .5;
    g.save(); g.globalAlpha = .88; g.fillStyle = c.band; g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, s * .3) : g.rect(x, y, w, h); g.fill(); g.restore();
    text(g, ck, x + w / 2, y + s * .78, { size: s, weight: 800, color: acc, align: "center", base: "middle" }); if (sub) text(g, sub, x + w / 2, y + s * 1.55, { size: s * .5, weight: 700, color: c.fg, align: "center", base: "middle", maxW: w * .92 });
  }
  /* ---------- v5.9: yeni tek film kompozisyonları (YŞ11–YŞ17) ---------- */
  const sch = (g, f, x, y, w, h, c, acc) => { if (h > 30) drawSched(g, f, x, y, w, h, c, acc, { band: false, line: false }); };
  /** aralıklı küçük üst başlık */
  function kick(g, t, x, y, size, color, align = "left") { text(g, upper(t), x, y, { size, weight: 800, color, align, base: "middle", spacing: size * .32 }); }
  /** paspartulu, kırpılmamış afiş; döner [x, y, w, h] */
  function matted(g, S, f, x, y, w, h, c, acc, mat = .045) {
    if (!f.img) { placeholder(g, x, y, w, h, c, "Afiş"); return [x, y, w, h]; } const [sx, sy, sw, sh] = srcRect(f.img), k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k, dx = x + (w - dw) / 2, dy = y + (h - dh) / 2, mp = Math.min(dw, dh) * mat;
    g.fillStyle = c.light ? "#fff" : rgba(c.fg, .06); g.fillRect(dx - mp, dy - mp, dw + mp * 2, dh + mp * 2); g.lineWidth = Math.max(1, mp * .12); g.strokeStyle = acc; g.strokeRect(dx - mp * .45, dy - mp * .45, dw + mp * .9, dh + mp * .9);
    g.drawImage(f.img, sx, sy, sw, sh, dx, dy, dw, dh); hit(g, S, f, { x: dx, y: dy, w: dw, h: dh }); return [dx, dy, dw, dh];
  }
  /** cam kart: bulanık afiş + %8 beyaz + ince parlak kenar (filtre yok; bulanık görüntü önbellekte) */
  function glass(g, f, x, y, w, h, r, c) {
    g.save(); rr(g, x, y, w, h, r); g.clip(); if (f.img) { const [sx, sy, sw, sh] = srcRect(f.img); blurBg(g, f.img, sx, sy, sw, sh, x, y, w, h); g.fillStyle = rgba(c.bg, .55); g.fillRect(x, y, w, h); } g.fillStyle = c.light ? "rgba(255,255,255,.55)" : "rgba(255,255,255,.08)"; g.fillRect(x, y, w, h); g.restore();
    const gr = g.createLinearGradient(x, y, x + w, y + h); gr.addColorStop(0, "rgba(255,255,255,.55)"); gr.addColorStop(.5, "rgba(255,255,255,.08)"); gr.addColorStop(1, "rgba(255,255,255,.22)"); g.save(); rr(g, x, y, w, h, r); g.lineWidth = Math.max(1.5, Math.min(w, h) * .004); g.strokeStyle = gr; g.stroke(); g.restore();
  }
  function rr(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /** bento bilgi kartı: salon / format, süre, tür, vizyon haftası alt alta, büyük */
  function infoBox(g, f, x, y, w, h, c, acc, m) {
    const L = [hallLine(f), f.dur ? f.dur + " dk" : "", f.genre || "", f.isNew ? "YENİ" : ""].filter(Boolean); if (!L.length) return; const s = Math.min(h / (L.length * 1.7), m * .045);
    L.forEach((t, i) => text(g, i ? t : upper(t), x, y + s * (1 + i * 1.7), { size: i ? s * .8 : s, weight: i ? 700 : 900, color: i ? c.fg : acc, base: "middle", maxW: w })); }
  const hallLine = f => { const R = rowsOf(f), hs = [...new Set(R.map(r => r.hall).filter(Boolean))]; return [hs.length === 1 ? upper(hs[0]) : "", f.format || ""].filter(Boolean).join("  ·  "); };
  const NEWC = {
    /** YŞ11: paspartulu afiş, aralıklı üst başlık, tırnaklı ad, elmas ayraçlı bilgi */
    editoryal(g, S, f, W, H, port, c, acc, m, pad) {
      paintBg(g, S.cfg, W, H, true); const kt = upper(S.cfg.kick || (f.isNew ? "BU HAFTA VİZYONDA" : "VİZYONDA")), ks = m * .024;
      if (port) { const [, py, , ph] = matted(g, S, f, pad * 1.6, pad * 1.4, W - pad * 3.2, H * .5, c, acc); let y = py + ph + pad * 1.3; kick(g, kt, W / 2, y, ks, acc, "center"); y += ks * 1.6;
        const th = heroTitle(g, S, f, pad, y, W - 2 * pad, m * .085, c, "center"); sch(g, f, pad * .3, y + th, W - pad * .6, H - y - th - pad * .6, c, acc); return; }
      const [px, , pw] = matted(g, S, f, pad * 1.4, pad * 1.4, W * .36, H - pad * 2.8, c, acc), x = px + pw + pad * 1.8, w = W - x - pad * 1.2; let y = H * .17;
      kick(g, kt, x, y, ks, acc); y += ks * 1.4; g.fillStyle = acc; g.fillRect(x, y, w * .14, Math.max(2, m * .003)); y += ks * 1.4;
      const th = heroTitle(g, S, f, x, y, w, m * .1, c); sch(g, f, x - pad * .3, y + th, w + pad * .3, H - y - th - pad, c, acc);
    },
    /** YŞ12: koridordaki dijital afiş panosu: ince parlak çerçeveli tam afiş, üstte salon, altta tek şerit saatler */
    isikli(g, S, f, W, H, port, c, acc, m, pad) {
      g.fillStyle = "#050506"; g.fillRect(0, 0, W, H); const top = H * (port ? .07 : .1), bot = H * (port ? .15 : .2), ah = H - top - bot, [sx, sy, sw, sh] = f.img ? srcRect(f.img) : [0, 0, 2, 3];
      const k = Math.min((W - pad * 2) / sw, ah / sh), dw = sw * k, dh = sh * k, dx = (W - dw) / 2, dy = top + (ah - dh) / 2;
      if (f.img && dw < W * .8) { blurBg(g, f.img, sx, sy, sw, sh, 0, 0, W, H); g.fillStyle = "rgba(0,0,0,.72)"; g.fillRect(0, 0, W, H); }
      g.save(); g.shadowColor = rgba(acc, .8); g.shadowBlur = m * .03; g.fillStyle = "#fff"; g.fillRect(dx - 3, dy - 3, dw + 6, dh + 6); g.restore();
      if (f.img) { g.drawImage(f.img, sx, sy, sw, sh, dx, dy, dw, dh); hit(g, S, f, { x: dx, y: dy, w: dw, h: dh }); } else placeholder(g, dx, dy, dw, dh, c, "Afiş");
      const hl = hallLine(f); kick(g, ["VİZYONDA", hl].filter(Boolean).join("  ·  "), W / 2, top / 2, Math.min(top * .3, m * .03), "#fff", "center");
      const cc = { ...c, fg: "#fff", band: "rgba(0,0,0,0)" }; sch(g, f, pad, H - bot + bot * .08, W - pad * 2, bot * .86, cc, acc);
      if (f.age || nCw(f)) { const ar = Math.min(dw, dh) * .06; ageBadge(g, f.age, dx + dw - ar * 1.4, dy + ar * 1.4, ar, f.cw); }
    },
    /** YŞ13: ayrı yuvarlak köşeli cam kartlar: başlık, fragman, afiş, saatler */
    bento(g, S, f, W, H, port, c, acc, m, pad) {
      if (f.img) { const [sx, sy, sw, sh] = srcRect(f.img); blurBg(g, f.img, sx, sy, sw, sh, 0, 0, W, H); g.fillStyle = rgba(c.bg, .6); g.fillRect(0, 0, W, H); } else paintBg(g, S.cfg, W, H, true);
      const gp = Math.max(16, m * .018), r = Math.max(12, m * .022), vid = f.vid && f.vid.readyState >= 2 ? f.vid : null;
      const box = (x, y, w, h) => glass(g, f, x, y, w, h, r, c), poster = (x, y, w, h) => { box(x, y, w, h); g.save(); rr(g, x + gp * .5, y + gp * .5, w - gp, h - gp, r * .7); g.clip(); drawFit(g, f.img, x + gp * .5, y + gp * .5, w - gp, h - gp, "doldur", f.focus, null, f.fx, f.zoom) || placeholder(g, x, y, w, h, c, "Afiş"); g.restore(); hit(g, S, f, { x, y, w, h }); };
      const scene = (x, y, w, h) => { box(x, y, w, h); g.save(); rr(g, x + gp * .5, y + gp * .5, w - gp, h - gp, r * .7); g.clip(); drawFit(g, vid || f.img, x + gp * .5, y + gp * .5, w - gp, h - gp, "doldur", vid ? 50 : f.focus, vid ? f.crop : null, f.fx) || placeholder(g, x, y, w, h, c, "Fragman"); g.restore(); };
      const P = pad * .8;
      if (port) { const th = H * .15, sh2 = (W - 2 * P) * 9 / 16, y1 = P + th + gp, ph = H * .3, y2 = y1 + sh2 + gp, y3 = y2 + ph + gp;
        box(P, P, W - 2 * P, th); heroTitle(g, S, f, P + gp, P + gp * .6, W - 2 * P - gp * 2, Math.min(th * .32, m * .08), c); scene(P, y1, W - 2 * P, sh2);
        poster(P, y2, ph / 1.5, ph); box(P + ph / 1.5 + gp, y2, W - 2 * P - ph / 1.5 - gp, ph); infoBox(g, f, P + ph / 1.5 + gp * 2, y2 + gp, W - 2 * P - ph / 1.5 - gp * 3, ph - gp * 2, c, acc, m);
        box(P, y3, W - 2 * P, H - y3 - P); sch(g, f, P + gp * .4, y3 + gp * .4, W - 2 * P - gp * .8, H - y3 - P - gp * .8, c, acc); return; }
      const lw = (H - 2 * P) / 1.5, x2 = P + lw + gp, rw = W - x2 - P, th = H * .26, sh2 = Math.min(rw * .52 * 9 / 16, H - 2 * P - th - gp), y2 = P + th + gp;
      poster(P, P, lw, H - 2 * P); box(x2, P, rw, th); heroTitle(g, S, f, x2 + gp, P + gp * .7, rw - gp * 2, Math.min(th * .3, m * .09), c);
      const sw2 = sh2 * 16 / 9; scene(x2, y2, sw2, sh2); box(x2 + sw2 + gp, y2, rw - sw2 - gp, sh2); infoBox(g, f, x2 + sw2 + gp * 2, y2 + gp, rw - sw2 - gp * 3, sh2 - gp * 2, c, acc, m);
      const y3 = y2 + sh2 + gp; box(x2, y3, rw, H - y3 - P); sch(g, f, x2 + gp * .4, y3 + gp * .4, rw - gp * .8, H - y3 - P - gp * .8, c, acc);
    },
    /** YŞ14: eğik kesimli afiş solda, fragman sağda, koyu şeritte başlık ve saatler */
    diyagonal(g, S, f, W, H, port, c, acc, m, pad) {
      if (port) return compCard0(g, S, f, W, H, port, "sahne");
      const vid = f.vid && f.vid.readyState >= 2 ? f.vid : null; if (!drawFit(g, vid || f.img, W * .3, 0, W * .7, H, "doldur", vid ? 50 : f.focus, vid ? f.crop : null, f.fx)) paintBg(g, S.cfg, W, H, true);
      const sk = H * Math.tan(12 * Math.PI / 180), x1 = W * .42; g.save(); g.beginPath(); g.moveTo(0, 0); g.lineTo(x1 + sk / 2, 0); g.lineTo(x1 - sk / 2, H); g.lineTo(0, H); g.closePath(); g.fillStyle = c.bg; g.fill(); g.clip();
      drawFit(g, f.img, 0, 0, x1 + sk / 2, H, "doldur", f.focus, null, f.fx, f.zoom) || placeholder(g, 0, 0, x1, H, c, "Afiş"); g.restore(); hit(g, S, f, { x: 0, y: 0, w: x1, h: H });
      g.save(); g.lineWidth = Math.max(4, m * .008); g.strokeStyle = acc; g.beginPath(); g.moveTo(x1 + sk / 2, 0); g.lineTo(x1 - sk / 2, H); g.stroke(); g.restore();
      const by = H * .5, bx = x1 + pad * .4; g.fillStyle = rgba(c.bg, .88); g.beginPath(); g.moveTo(bx + (H - by) * Math.tan(12 * Math.PI / 180) * 0 + sk * (1 - by / H) - sk / 2, by); g.lineTo(W, by); g.lineTo(W, H); g.lineTo(x1 - sk / 2 + pad * .4, H); g.closePath(); g.fill();
      const x = x1 + pad * .9, w = W - x - pad, th = heroTitle(g, S, f, x, by + pad * .5, w, m * .085, c); sch(g, f, x - pad * .3, by + pad * .5 + th, w + pad * .3, H - by - pad * .5 - th - pad * .6, c, acc);
    },
    /** YŞ15: ortada çentikli, koparma çizgili bilet kartı */
    bilet(g, S, f, W, H, port, c, acc, m, pad) {
      paintBg(g, S.cfg, W, H, true); const bw = W - pad * 2.4, bh = H - pad * 2.4, bx = (W - bw) / 2, by = (H - bh) / 2, r = m * .03, cut = port ? by + Math.min(bh * .55, pad * 1.2 + (bw - pad * 1.2) * .55 * 1.5) : bx + bw * .44, nr = m * .035, paper = c.light ? "#fff" : c.band;
      g.save(); g.beginPath(); rr(g, bx, by, bw, bh, r); if (port) { g.moveTo(bx + nr, cut); g.arc(bx, cut, nr, 0, Math.PI * 2); g.moveTo(bx + bw + nr, cut); g.arc(bx + bw, cut, nr, 0, Math.PI * 2); } else { g.moveTo(cut + nr, by); g.arc(cut, by, nr, 0, Math.PI * 2); g.moveTo(cut + nr, by + bh); g.arc(cut, by + bh, nr, 0, Math.PI * 2); }
      g.shadowColor = "rgba(0,0,0,.45)"; g.shadowBlur = m * .03; g.fillStyle = paper; g.fill("evenodd"); g.restore();
      g.save(); g.setLineDash([m * .012, m * .01]); g.lineWidth = Math.max(2, m * .003); g.strokeStyle = rgba(c.fg, .45); g.beginPath(); if (port) { g.moveTo(bx + nr * 1.4, cut); g.lineTo(bx + bw - nr * 1.4, cut); } else { g.moveTo(cut, by + nr * 1.4); g.lineTo(cut, by + bh - nr * 1.4); } g.stroke(); g.restore();
      const ip = pad * .6, vid = f.vid && f.vid.readyState >= 2 ? f.vid : null;
      if (port) { const ax = bx + ip, ay = by + ip, aw = bw - ip * 2, ah = cut - by - ip * 2, pw = Math.min(aw * .55, ah / 1.5); g.save(); rr(g, ax, ay, pw, pw * 1.5, r * .5); g.clip(); drawFit(g, f.img, ax, ay, pw, pw * 1.5, "doldur", f.focus, null, f.fx) || placeholder(g, ax, ay, pw, pw * 1.5, c, "Afiş"); g.restore();
        const x = ax + pw + ip, w = aw - pw - ip; kick(g, "SİNEMA BİLETİ", x, ay + m * .02, m * .022, acc); heroTitle(g, S, f, x, ay + m * .05, w, m * .07, c); const hl = hallLine(f); if (hl) kick(g, hl, bx + bw / 2, cut + ip * 1.2, m * .028, acc, "center");
        sch(g, f, bx + ip * .5, cut + ip * 2, bw - ip, by + bh - cut - ip * 2.6, c, acc); return; }
      const ax = bx + ip, ay = by + ip, aw = cut - bx - ip * 2, ah = bh - ip * 2; g.save(); rr(g, ax, ay, aw, ah, r * .5); g.clip(); drawFit(g, vid || f.img, ax, ay, aw, ah, "doldur", vid ? 50 : f.focus, vid ? f.crop : null, f.fx) || placeholder(g, ax, ay, aw, ah, c, "Afiş"); g.restore(); hit(g, S, f, { x: ax, y: ay, w: aw, h: ah });
      const x = cut + ip * 1.2, w = bx + bw - x - ip; kick(g, "SİNEMA BİLETİ", x, ay + m * .025, m * .022, acc); const hl = hallLine(f); if (hl) kick(g, hl, x, ay + m * .065, m * .026, c.mute);
      const th = heroTitle(g, S, f, x, ay + m * .1, w, m * .075, c); sch(g, f, x - ip * .3, ay + m * .1 + th, w + ip * .3, by + bh - ip - (ay + m * .1 + th), c, acc);
    },
    /** YŞ16: ana afiş + fragmandan iki net sahne */
    galeri(g, S, f, W, H, port, c, acc, m, pad) {
      paintBg(g, S.cfg, W, H, true); const G = (f.gal || []).filter(Boolean), gp = pad * .4, vid = f.vid && f.vid.readyState >= 2 ? f.vid : null, A2 = [G[0] || vid || f.img, G[1] || G[0] || vid || f.img];
      const tile = (src, x, y, w, h) => { g.save(); rr(g, x, y, w, h, m * .012); g.clip(); drawFit(g, src, x, y, w, h, "doldur", 50, null, 50) || placeholder(g, x, y, w, h, c, "Sahne"); g.restore(); };
      if (port) { const pw = W * .5, ph = pw * 1.5; matted(g, S, f, pad, pad, pw, ph, c, acc, .02); const sx = pad + pw + gp, sw = W - sx - pad, sh = (ph - gp) / 2; tile(A2[0], sx, pad, sw, sh); tile(A2[1], sx, pad + sh + gp, sw, sh);
        const y = pad + ph + pad * .8, th = heroTitle(g, S, f, pad, y, W - 2 * pad, m * .085, c); sch(g, f, pad * .3, y + th, W - pad * .6, H - y - th - pad * .5, c, acc); return; }
      const ph = H - pad * 2, pw = ph / 1.5; matted(g, S, f, pad, pad, pw, ph, c, acc, .02); const x = pad + pw + pad * .8, w = W - x - pad, sh = Math.min(H * .36, (w - gp) / 2 * 9 / 16), sw = (w - gp) / 2;
      tile(A2[0], x, pad, sw, sh); tile(A2[1], x + sw + gp, pad, sw, sh); const th = heroTitle(g, S, f, x, pad + sh + pad * .6, w, m * .085, c); sch(g, f, x - pad * .3, pad + sh + pad * .6 + th, w + pad * .3, H - (pad + sh + pad * .6 + th) - pad * .6, c, acc);
    },
    /** YŞ17: afişsiz / küçük afişli, festival: dev başlık ve büyük saat matrisi */
    tipo(g, S, f, W, H, port, c, acc, m, pad) {
      paintBg(g, S.cfg, W, H, true); const kt = upper(S.cfg.kick || [f.genre, f.isNew ? "YENİ" : ""].filter(Boolean).join("  ·  ") || "VİZYONDA"); let y = H * (port ? .1 : .12);
      kick(g, kt, pad * 1.4, y, m * .026, acc); y += m * .05; const n = wrap(g, NU(f), W - pad * 2.8, m * (port ? .17 : .16), 900, 3, true); setF(g, 900, n.s, true); g.textAlign = "left"; g.textBaseline = "top"; track(n.s);
      n.lines.forEach((l, i) => ttl(g, l, pad * 1.4, y + i * n.s * .98, n.s, c.fg, acc)); if ("fontStretch" in g) g.fontStretch = "normal"; y += n.lines.length * n.s * .98 + m * .02;
      g.fillStyle = acc; g.fillRect(pad * 1.4, y, W * .2, Math.max(4, m * .008)); y += m * .035; const mt = metaOf(f); if (mt) { metaLine(g, mt, pad * 1.4, y + m * .02, m * .032, c, "left", W - pad * 2.8); y += m * .06; }
      if (f.age || nCw(f)) { const ar = m * .035; badgeRow(g, f, pad * 1.4, y + ar, ar); y += ar * 2.6; } sch(g, f, pad, y, W - pad * 2, H - y - pad, c, acc);
    },
  };
  /* ---------- ızgara ---------- */
  const GRID = { 3: [3, 1], 4: [2, 2], 6: [2, 3], 9: [3, 3] };
  function brandCell(g, S, x, y, w, h, c) {
    g.fillStyle = c.band; g.fillRect(x, y, w, h); const B = S.cfg.brand || {}, L = S.logo;
    if (L) { const k = Math.min(w * .6 / L.width, h * .38 / L.height); g.drawImage(L, x + (w - L.width * k) / 2, y + h * .42 - L.height * k, L.width * k, L.height * k); }
    text(g, upper(B.name || ""), x + w / 2, y + h * (L ? .62 : .5), { size: Math.min(h * .12, 60), weight: 900, color: c.fg, align: "center", base: "middle", maxW: w * .86 });
    if (B.sub) text(g, B.sub, x + w / 2, y + h * (L ? .76 : .66), { size: Math.min(h * .07, 34), weight: 700, color: c.mute, align: "center", base: "middle", maxW: w * .86 });
  }
  /** bilgi bandı (hücrenin altına bindirilir): ad ve kısa saatler */
  function overBand(g, f, x, y, w, h, c, acc) {
    const bh = Math.max(40, h * .26), by = y + h - bh, gr = g.createLinearGradient(0, by - bh * .5, 0, y + h); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(.35, "rgba(0,0,0,.78)"); gr.addColorStop(1, "rgba(0,0,0,.9)");
    g.fillStyle = gr; g.fillRect(x, by - bh * .5, w, bh * 1.5); g.fillStyle = acc; g.fillRect(x + 12, by + bh * .06, Math.min(90, w * .15), 4);
    const st = shortTimes(f), ar = f.age || nCw(f) ? bh * .26 : 0;
    text(g, NU(f), x + 14, by + bh * (st ? .42 : .6), { size: bh * (st ? .3 : .38), weight: 900, color: "#fff", disp: true, maxW: w - 28 - ar * 2.4 - nCw(f) * ar * 1.95 });
    if (st) text(g, st, x + 14, by + bh * .82, { size: bh * .25, weight: 800, color: "#fff", maxW: w - 28 });
    if (ar) ageBadge(g, f.age, x + w - ar * 1.3, by + bh * .4, ar, f.cw);
  }
  function cell(g, S, f, x, y, cw, ch, c, acc) {
    const mode = S.cfg.cell || "fragman";
    g.save(); g.beginPath(); g.rect(x, y, cw, ch); g.clip(); g.fillStyle = c.band; g.fillRect(x, y, cw, ch);
    if (ch > cw * 1.2) {                       // 3'lü: uzun hücre → üstte ad, fragman, afiş, altta saatler
      const nh = Math.max(60, ch * .085), th = ch * .22; title(g, S, f, { x, y, w: cw, h: nh }, c, acc, true);
      let yy = y + nh; if (mode === "fragman") { const vh = cw * 9 / 16; if (!drawFit(g, f.vid, x, yy, cw, vh, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, x, yy, cw, vh, "doldur", f.focus, null, f.fx) || placeholder(g, x, yy, cw, vh, c, "Fragman"); yy += vh; }
      const ph = y + ch - th - yy; if (!drawFit(g, f.img, x, yy, cw, ph, S.cfg.posterFit, f.focus, null, f.fx)) placeholder(g, x, yy, cw, ph, c, "Afiş"); hit(g, S, f, { x, y: yy, w: cw, h: ph });
      drawSched(g, f, x, y + ch - th, cw, th, c, acc);
    } else if (mode === "afis" && cw > ch * .9) { // v5.9 D6: afiş kırpılmadan tam boy solda, zemin afişin bulanık hâli; ad ve saatler sağda
      if (f.img) { const [sx, sy, sw, sh] = srcRect(f.img); blurBg(g, f.img, sx, sy, sw, sh, x, y, cw, ch); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, y, cw, ch); }
      const pw = Math.min(cw * .5, ch * 2 / 3), ph = pw * 1.5 > ch ? ch : pw * 1.5, py = y + (ch - ph) / 2; if (!drawFit(g, f.img, x, py, pw, ph, "doldur", f.focus, null, f.fx, f.zoom)) placeholder(g, x, py, pw, ph, c, "Afiş"); hit(g, S, f, { x, y: py, w: pw, h: ph });
      const dc = { ...c, fg: "#ffffff", mute: "rgba(255,255,255,.75)", band: "rgba(0,0,0,0)", line: "rgba(255,255,255,.2)", light: false };
      const rx = x + pw, rw = cw - pw, nh = Math.max(44, ch * .24); title(g, S, f, { x: rx, y, w: rw, h: nh }, dc, acc, rw > 500);
      if (rw <= 500 && (f.age || nCw(f))) { const ar = Math.min(pw, ph) * .085; ageBadge(g, f.age, x + pw - ar * 1.35, py + ar * 1.35, ar, f.cw); }
      if (rw > 500) drawSched(g, f, rx, y + nh, rw, ch - nh, dc, acc, { band: false, line: false }); else sideSched(g, f, rx, y + nh, rw, ch - nh, dc, acc);
    } else if (mode === "afis") {               // afiş hücreyi kaplar, ad ve saatler altta
      if (!drawFit(g, f.img, x, y, cw, ch, S.cfg.posterFit, f.focus, null, f.fx)) placeholder(g, x, y, cw, ch, c, "Afiş"); hit(g, S, f, { x, y, w: cw, h: ch }); overBand(g, f, x, y, cw, ch, c, acc);
    } else if (mode === "kart") {               // solda 2:3 afiş, yanında ad ve saatler
      const pw = Math.min(cw * .45, ch * 2 / 3); if (!drawFit(g, f.img, x, y, pw, ch, S.cfg.posterFit, f.focus, null, f.fx)) placeholder(g, x, y, pw, ch, c, "Afiş"); hit(g, S, f, { x, y, w: pw, h: ch });
      // v5.9: dar sütunda yaş / içerik işaretleri afişin köşesine (ad tam genişlikte, büyük)
      const rx = x + pw, rw = cw - pw, nh = Math.max(44, ch * (rw > 500 ? .26 : .22)); title(g, S, f, { x: rx, y, w: rw, h: nh }, c, acc, rw > 500);
      if (rw <= 500 && (f.age || nCw(f))) { const ar = Math.min(pw, ch) * .085; ageBadge(g, f.age, x + pw - ar * 1.35, y + ar * 1.35, ar, f.cw); }
      if (rw > 500) drawSched(g, f, rx, y + nh, rw, ch - nh, c, acc, { band: false, line: false }); else sideSched(g, f, rx, y + nh, rw, ch - nh, c, acc);
    } else if (cw / ch > 2.2) {                 // 6'lı (2 × 3): tam 16:9 fragman, sağ sütunda ad ve alt alta saatler
      const vw = Math.min(cw * .7, ch * 16 / 9), vh = Math.min(ch, vw * 9 / 16), vy = y + (ch - vh) / 2;
      if (!drawFit(g, f.vid, x, vy, vw, vh, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, x, vy, vw, vh, "sigdir", f.focus, null, f.fx) || placeholder(g, x, vy, vw, vh, c, "Fragman");
      const rx = x + vw, rw = cw - vw; g.fillStyle = acc; g.fillRect(rx, y, 5, ch);
      // v5.8.3: çok seans satırı olan filmde ad en çok hücrenin ~%30'u (2 satır); saatler küçülmesin
      const R6 = rowsOf(f), many = R6.length > 1 || R6.some(r => allT(r).length > 4), bud = ch * (many ? .3 : .45);
      let nm = wrap(g, NU(f), rw - 26, Math.min(ch * .13, 46), 900, 3, true);
      if (nm.lines.length * nm.s * 1.08 + 18 > bud) nm = wrap(g, NU(f), rw - 26, Math.min(ch * .13, 46, (bud - 18) / 2.16), 900, 2, true);
      const nh = nm.lines.length * nm.s * 1.08 + 18, ar = f.age ? Math.min(ch * .08, 26) : 0;
      setF(g, 900, nm.s, true); g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "top"; track(nm.s); nm.lines.forEach((l, i) => g.fillText(l, rx + 16, y + 10 + i * nm.s * 1.08));
      if (ar) ageBadge(g, f.age, x + vw - ar * 1.4, vy + ar * 1.4, ar, f.cw);
      sideSched(g, f, rx + 5, y + nh, rw - 5, ch - nh, c, acc);
    } else {                                    // 4'lü / 9'lu: hücre 16:9 → fragman tam hücre, bilgi alta bindirilir
      if (!drawFit(g, f.vid, x, y, cw, ch, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, x, y, cw, ch, "sigdir", f.focus, null, f.fx) || placeholder(g, x, y, cw, ch, c, "Fragman");
      overBand(g, f, x, y, cw, ch, c, acc);
    }
    g.restore();
  }
  function izgara(g, S, W, H) {
    const c = C(S.cfg), acc = A(S.cfg), n = GRID[+S.cfg.grid] ? +S.cfg.grid : 6, gap = 8, emp = S.cfg.empty || "ortala";
    // v5.9 D6: yatay ekranda afişli / kartlı 6'lı ızgara 3 × 2 (dikey afiş kırpılmaz, bulanık boşluk kalmaz)
    const [cols, rows] = n === 6 && W > H && S.cfg.cell && S.cfg.cell !== "fragman" ? [3, 2] : GRID[n];
    paintBg(g, S.cfg, W, H);
    const cw = (W - gap * (cols + 1)) / cols, ch = (H - gap * (rows + 1)) / rows, cnt = Math.min(n, S.films.length);
    const usedRows = Math.ceil(cnt / cols), oy = emp === "ortala" ? (rows - usedRows) * (ch + gap) / 2 : 0, lastN = cnt - (usedRows - 1) * cols;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / cols), col = i % cols, ox = emp === "ortala" && row === usedRows - 1 && i < cnt ? (cols - lastN) * (cw + gap) / 2 : 0;
      const x = gap + col * (cw + gap) + ox, y = gap + row * (ch + gap) + oy;
      if (i < cnt) cell(g, S, S.films[i], x, y, cw, ch, c, acc);
      else if (emp === "logo") brandCell(g, S, x, y, cw, ch, c);
      else if (emp === "bos") { g.fillStyle = c.band; g.fillRect(x, y, cw, ch); }
    }
    S.empty = n - cnt;
  }
  /* ---------- v5.9 YŞ1: afiş duvarı (4–6 sütun kırpılmamış 2:3 afiş; altında ad, rozet ve büyük saatler) ---------- */
  function duvar(g, S, W, H) {
    const c = C(S.cfg), acc = A(S.cfg), I = inset(S.cfg, W, H), F = S.films.slice(0, 8), n = F.length; S.empty = 0; if (!n) return;
    const port = H > W * 1.05, want = +S.cfg.wcol || 0; let cols = port ? Math.min(n <= 4 ? 2 : 3, n) : Math.min(want || n, n, 6); const rows = Math.ceil(n / cols);
    const gap = Math.max(10, Math.min(W, H) * .014), cw = (W - 2 * I.x - gap * (cols + 1)) / cols, ch = (H - 2 * I.y - gap * (rows + 1)) / rows, lastN = n - (rows - 1) * cols;
    F.forEach((f, i) => { const col = i % cols, row = Math.floor(i / cols), ox = row === rows - 1 ? (cols - lastN) * (cw + gap) / 2 : 0; duvarCol(g, S, f, I.x + gap + col * (cw + gap) + ox, I.y + gap + row * (ch + gap), cw, ch, c, acc); });
  }
  function duvarCol(g, S, f, x, y, w, h, c, acc) {
    g.save(); rrect(g, x, y, w, h, Math.min(w * .03, 14)); g.clip(); g.fillStyle = c.card || c.band; g.fillRect(x, y, w, h);
    const ph = Math.min(w * 1.5, h * .6), pw = ph / 1.5, px = x + (w - pw) / 2;
    if (pw < w - 2 && f.img) { const [sx, sy, sw, sh] = srcRect(f.img); blurBg(g, f.img, sx, sy, sw, sh, x, y, w, ph); }
    if (!drawFit(g, f.img, px, y, pw, ph, "doldur", f.focus, null, f.fx, f.zoom)) placeholder(g, px, y, pw, ph, c, "Afiş"); hit(g, S, f, { x: px, y, w: pw, h: ph });
    if (f.age || nCw(f)) { const ar = Math.min(w, ph) * .075; ageBadge(g, f.age, px + pw - ar * 1.35, y + ar * 1.35, ar, f.cw); }
    if (f.isNew) { const s = Math.max(12, w * .055); g.save(); g.fillStyle = acc; rrect(g, x + s * .5, y + s * .5, s * 3.6, s * 1.5, s * .3); g.fill(); text(g, "YENİ", x + s * 2.3, y + s * 1.25, { size: s * .8, weight: 900, color: c.ink, align: "center", base: "middle" }); g.restore(); }
    g.fillStyle = acc; g.fillRect(x, y + ph, w, Math.max(3, h * .006));
    const pad = Math.max(8, w * .05); let yy = y + ph + pad * .8;
    const nm = wrap(g, NU(f), w - 2 * pad, Math.min(w * .13, h * .065, 66), 900, 2, true); setF(g, 900, nm.s, true); g.textAlign = "center"; g.textBaseline = "top"; track(nm.s);
    nm.lines.forEach((l, i) => ttl(g, l, x + w / 2, yy + i * nm.s * 1.05, nm.s, c.fg, acc)); yy += nm.lines.length * nm.s * 1.05 + pad * .3;
    const mt = metaOf(f); if (mt) { const ms = Math.max(12, nm.s * .42); metaLine(g, mt, x + w / 2, yy + ms * .6, ms, c, "center", w - 2 * pad); yy += ms * 1.5; }
    flowTimes(g, f, x + pad * .5, yy, w - pad, y + h - yy - pad * .5, c, acc);
    g.restore();
  }
  /** saat grupları (salon / dil etiketi + saat kutuları) alana sığan en büyük boyda akar; canlıda geçen saatler gizlenir, sıradaki vurgulanır */
  function flowTimes(g, f, x, y, w, h, c, acc, align = "center") {
    const nt = nextOf(f); let G = rowsOf(f).map(r => ({ l: r.hall ? `${r.short || r.hall}${r.lang ? " · " + langS(r.lang) : ""}` : langS(r.lang), T: allT(r) }));
    if (NOWM != null) { const G2 = G.map(q => ({ ...q, T: q.T.filter(t => !isPast(t)) })).filter(q => q.T.length); if (G2.length) G = G2; }
    if (!G.length || h < 20) return;
    const fit = sz => { g.font = tfont(sz); const cwid = Math.max(...G.flatMap(q => q.T.map(t => tmeas(g, tdisp(t))))) + sz * (boxed() ? .9 : .5), gp = sz * .25, per = Math.max(1, Math.floor((w + gp) / (cwid + gp)));
      let tot = 0; for (const q of G) tot += (q.l ? sz * .62 : 0) + Math.ceil(q.T.length / per) * sz * 1.45 + sz * .2; return { tot, per, cwid, gp }; };
    let sz = Math.min(h * .4, w * .2, 120), L = fit(sz); while (sz > 12 && L.tot > h) { sz *= .93; L = fit(sz); }
    let yy = y + Math.max(0, (h - L.tot) / 2);
    for (const q of G) {
      if (q.l) { text(g, upper(q.l), align === "center" ? x + w / 2 : x, yy + sz * .3, { size: sz * .38, weight: 800, color: c.mute, align, base: "middle", maxW: w }); yy += sz * .62; }
      for (let i = 0; i < q.T.length; i += L.per) { const row = q.T.slice(i, i + L.per), rw = row.length * L.cwid + (row.length - 1) * L.gp; let xx = align === "center" ? x + (w - rw) / 2 : x;
        for (const t of row) { g.font = tfont(sz); const tw = tmeas(g, tdisp(t)), inner = boxed() || (nt && nt.t === t) ? tw + sz * .68 : tw; timeChip(g, t, xx + (L.cwid - inner) / 2, yy + sz * .7, sz, sz, c, acc, t.endsWith("*"), null, nt && nt.t === t); xx += L.cwid + L.gp; }
        yy += sz * 1.45; }
      yy += sz * .2;
    }
    if (nt && NOWM != null) { const st = soonTxt(nt.v); if (st) text(g, st.toLocaleUpperCase("tr-TR"), x + w / 2, Math.min(y + h - sz * .2, yy + sz * .1), { size: sz * .34, weight: 900, color: acc, align: "center", base: "middle" }); }
  }
  /* ---------- vitrin ---------- */
  function vitrin(g, S, t, W, H) {
    const n = S.films.length; if (!n) return; const port = S.cfg.vdir === "dikey", sl = Math.max(3, +S.cfg.slide || 8), tr = .8, cyc = t % (sl * n), i = Math.floor(cyc / sl), p = cyc - i * sl;
    const pane = (f, ox) => { g.save(); g.translate(ox, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); card(g, S, f, W, H, port); g.restore(); };
    // v5.9 YŞ22: geçiş çeşitleri: kayma (bugünkü), yumuşak geçiş, perde açılışı, yavaş yakınlaşma (Ken Burns)
    const T = S.cfg.trans || "kay", zoomed = (f, z) => { g.save(); g.translate(W / 2, H / 2); g.scale(z, z); g.translate(-W / 2, -H / 2); pane(f, 0); g.restore(); };
    const cur = T === "ken" ? f => zoomed(f, 1 + .06 * (p / sl)) : f => pane(f, 0);
    if (p > sl - tr) { const k = (p - (sl - tr)) / tr, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2, A0 = S.films[i], B0 = S.films[(i + 1) % n];
      if (T === "kay") { pane(A0, -W * e); pane(B0, W * (1 - e)); }
      else if (T === "perde") { pane(B0, 0); const c = C(S.cfg), half = W / 2 * (e < .5 ? e * 2 : 2 - e * 2); if (e < .5) { cur(A0); } const gr = g.createLinearGradient(0, 0, W, 0); gr.addColorStop(0, "#3a0508"); gr.addColorStop(.5, "#8e1219"); gr.addColorStop(1, "#3a0508");
        g.fillStyle = gr; g.fillRect(0, 0, half, H); g.fillRect(W - half, 0, half, H); g.fillStyle = "rgba(0,0,0,.25)"; for (let x = 0; x < half; x += W * .03) { g.fillRect(x, 0, W * .008, H); g.fillRect(W - x - W * .008, 0, W * .008, H); } void c; }
      else { cur(A0); g.save(); g.globalAlpha = e; T === "ken" ? zoomed(B0, 1) : pane(B0, 0); g.restore(); } }
    else cur(S.films[i]);
    const c = C(S.cfg), dy = H - Math.max(14, H * .012); for (let k = 0; k < n; k++) { g.beginPath(); g.arc(W / 2 - (n - 1) * 14 + k * 28, dy, 7, 0, Math.PI * 2); g.fillStyle = k === i ? (A(S.cfg)) : c.line; g.fill(); }
  }
  /** vitrinde yalnızca görünen filmlerin fragmanı oynar (zayıf bilgisayar için) */
  function vitrinPlay(S, t) { const n = S.films.length, sl = Math.max(3, +S.cfg.slide || 8), i = Math.floor((t % (sl * n)) / sl), nx = (i + 1) % n;
    S.films.forEach((f, k) => { if (!f.vid) return; const on = k === i || k === nx; if (on && f.vid.paused) f.vid.play().catch(() => {}); else if (!on && !f.vid.paused) { f.vid.pause(); f.vid.currentTime = f.t0 ? f.t0() : 0; } }); }
  /* ---------- v5.3: vizyon programı (metin odaklı) ---------- */
  /** filmler sütunlara dağıtılır; sütun sayısı en büyük yazıyı verecek şekilde seçilir. Gece seansları vurgu renginde ve * ile */
  function program(g, S, W0, H0) {
    const I = inset(S.cfg, W0, H0); g.save(); g.translate(I.x, I.y); programIn(g, S, W0 - 2 * I.x, H0 - 2 * I.y); g.restore();
  }
  /** saat yazısı; v5.5: yalın, çerçeveli ya da dolu kutu. Döner: sonraki x */
  function timeChip(g, t, x, cy, sz, u, c, acc, late, tb, hl) {
    const T0 = TBX; if (tb) TBX = tb; const td = tdisp(t); let nx;
    g.font = tfont(sz); if ("letterSpacing" in g) g.letterSpacing = "0px"; g.textBaseline = "middle"; g.textAlign = "left"; track(sz); trackT(sz); const w = tmeas(g, td);
    if (hl) { const pb = sz * .34, h = sz * 1.32; g.save(); rrect(g, x, cy - h / 2, w + 2 * pb, h, h * .26); g.fillStyle = acc; g.fill(); g.restore(); g.fillStyle = c.ink; g.font = tfont(sz); tfillT(g, td, x + pb, cy); nx = x + w + 2 * pb + u * .3; }
    else if (boxed()) { const pb = sz * .34, h = sz * 1.32, col = chipBox(g, x, cy - h / 2, w + 2 * pb, h, sz, late, c, acc); g.fillStyle = col; g.font = tfont(sz); g.textAlign = "left"; g.textBaseline = "middle"; tfillT(g, td, x + pb, cy); nx = x + w + 2 * pb + u * .3; }
    else { g.fillStyle = late ? lateCol(c, acc) : c.fg; tfillT(g, td, x, cy); nx = x + w + u * .5; }
    TBX = T0; return nx;
  }
  function programIn(g, S, W, H) {
    const c = C(S.cfg), acc = A(S.cfg), P = S.cfg.vz || { films: [] }, port = H > W * 1.05, K = clamp(+S.cfg.titleK || 100, 50, 160) / 100, kart = S.cfg.pLay === "kart", tb = S.cfg.tbox || "duz", soc = S.cfg.tpl === "sosyal";
    const pad = Math.round(Math.min(W, H) * .035), hh = Math.round(H * (port ? .09 : .13)), ln = Math.max(4, Math.round(hh * .06));
    g.fillStyle = c.band; g.fillRect(0, 0, W, hh); g.fillStyle = acc; g.fillRect(0, hh - ln, W, ln);
    if (port) { text(g, P.title || "VİZYON PROGRAMI", W / 2, hh * .4, { size: hh * .36, weight: 900, color: c.fg, align: "center", base: "middle", maxW: W - 2 * pad, spacing: 2, disp: true });
      text(g, P.sub || "", W / 2, hh * .76, { size: hh * .2, weight: 700, color: c.mute, align: "center", base: "middle", maxW: W - 2 * pad }); }
    else { const s1 = text(g, P.title || "VİZYON PROGRAMI", pad, hh * .5, { size: hh * .4, weight: 900, color: c.fg, base: "middle", maxW: W * .55, spacing: 2, disp: true });
      text(g, P.sub || "", W - pad, hh * .5, { size: Math.min(hh * .27, s1 * .8), weight: 800, color: c.mute, align: "right", base: "middle", maxW: W * .4 }); }
    const hasFoot = !!(P.note || P.info), fn = hasFoot ? Math.round(H * (port ? .03 : .045)) : 0, top = hh + pad * .8, bot = H - pad * .6 - fn, bh = bot - top, Fs = P.films || [];
    if (!Fs.length) { text(g, P.empty || "Programda seans yok", W / 2, top + bh / 2, { size: H * .05, weight: 700, color: c.mute, align: "center", base: "middle" }); foot(); return; }
    // genişlik ihtiyacı (birim yazı boyu 1 için)
    // genişlikler çizimden önce bir kez ölçülür (çizim sırasında yazı tipi değişir); saat kutusu timeChip ile aynı hesap
    const WC = new Map(), LC = new Map(), T0 = TBX; TBX = tb; const bx = boxed(); g.font = tfont(100); if ("letterSpacing" in g) g.letterSpacing = "0px";
    for (const f of Fs) for (const r of f.groups) for (const t of [...r.times, ...r.late.map(t => t + "*")]) if (!WC.has(t)) WC.set(t, tmeas(g, tdisp(t)) / 100);
    TBX = T0; g.font = `700 100px ${FONT}`; for (const f of Fs) for (const r of f.groups) if (r.lang && !LC.has(r.lang)) LC.set(r.lang, g.measureText(langS(r.lang)).width / 100);
    // v5.9.2: saatler sütun genişliğine göre satırlara dizilir (her film kendi genişliğine sığdığı kadar; sağda boşluk kalmaz).
    // Satırlar dengelenir (10 saat → 4 + 3 + 3 değil, sığıyorsa 5 + 5). Yazı boyu: bütün program yüksekliğe ve genişliğe sığana kadar en büyük değer
    const items = r => [...r.times.map(t => [t, false]), ...r.late.map(t => [t + "*", true])], wOf = ([t]) => (WC.get(t) || 2.4) * .8 + (bx ? .8 * .68 + .3 : .5);
    const tagU = r => r.short || r.hall ? 2.9 : .2, langU = r => r.lang ? (LC.get(r.lang) || 2) * .36 + .25 : 0;
    /** r: saat grubu, av: kullanılabilir genişlik (birim). Döner: satırlar ya da null (tek saat bile sığmıyor) */
    const pack = (r, av) => { const a = items(r), room = av - tagU(r); if (!a.length) return [[]];
      const sum = L => L.reduce((q, x) => q + wOf(x), 0), cut = k => { const o = []; for (let q = 0; q < a.length; q += k) o.push(a.slice(q, q + k)); return o; }, fits = o => o.every(L => sum(L) <= room);
      // her satırda eşit sayıda saat (son satır eksik kalabilir): sığan en büyük k, sonra aynı satır sayısıyla dengelenir (10 → 5 + 5, 7 → 4 + 3)
      for (let k = a.length; k >= Math.min(2, a.length); k--) { const o = cut(k); if (!fits(o)) continue;   // k ≥ 2: satırda tek saat kalmasın (yazı biraz küçülür ama sütun dolar)
        const b = cut(Math.ceil(a.length / o.length)), R = b.length === o.length && fits(b) ? b : o;
        if (langU(r) && sum(R[R.length - 1]) + langU(r) > room && R[R.length - 1].length > 1) R.push([R[R.length - 1].pop()]);   // dil yazısı son satıra sığsın
        return R; }
      return null; };
    // v5.9.2: afişli listede bütün afişler aynı boyda (TWU × THU birim); kısa bloklar afiş boyuna uzar, uzun bloklarda afiş üstte kalır
    const TWU = 2.6, THU = 3.9, avOf = (cw, u) => cw / u - (thumbs ? TWU + .45 : 0) - (kart ? .8 : 0);
    const blockU = (f, nr) => { const t = 1.12 + (f.meta ? .62 : 0) + nr * 1.08; return thumbs ? Math.max(t, THU) : t; };
    const packF = (f, av) => { const P2 = f.groups.map(r => pack(r, av)); return P2.some(x => !x) ? null : P2; };
    const unitsP = (f, P2) => blockU(f, P2.reduce((a, L) => a + L.length, 0)) + (kart ? .9 : .5);
    let best = null;
    const story = soc && (S.cfg.soc || {}).size === "hikaye", thumbs = soc && SOS().layOf && SOS().layOf(S.cfg.soc, (S.cfg.soc || {}).kind) === "afisli" ? S.films : null;
    const cap = H * (port ? (soc ? (story ? .05 : .06) : .045) : (soc ? .1 : .075));
    for (let cols = 1; cols <= (story ? 1 : port ? 2 : 3); cols++) {
      if (cols > Fs.length) break; const gap = pad * 1.2, cw = (W - 2 * pad - (cols - 1) * gap) / cols;
      /** u yazı boyunda yerleşim: sütunlara dengeli dağıtım ve en uzun sütunun yüksekliği; sığmıyorsa null */
      const lay = u => { const av = avOf(cw, u); if (av < 6) return null; const PP = Fs.map(f => packF(f, av)); if (PP.some(x => !x)) return null;
        const U = Fs.map((f, k) => unitsP(f, PP[k])), tot = U.reduce((a, b) => a + b, 0), cl = [[]], cu = [0]; let acc2 = 0;
        Fs.forEach((f, k) => { if (cl.length < cols && acc2 > 0 && acc2 + U[k] / 2 > tot / cols * cl.length) { cl.push([]); cu.push(0); } cl[cl.length - 1].push(f); cu[cu.length - 1] += U[k]; acc2 += U[k]; });
        const mu = Math.max(...cu); return mu * u <= bh ? { u, cl, cw, gap, mu } : null; };
      let lo = Math.min(2, cap), hi = cap, ok = lay(hi);
      if (!ok) { for (let it = 0; it < 22; it++) { const m = (lo + hi) / 2, r = lay(m); if (r) { ok = r; lo = m; } else hi = m; } if (!ok) ok = lay(lo); }
      if (ok && (!best || ok.u > best.u * 1.02)) best = ok;
    }
    if (!best) { const cw = W - 2 * pad, u = Math.max(4, Math.min(bh / Fs.reduce((a, f) => a + 4, 0), cap)); best = { u, cl: [Fs], cw, gap: 0, mu: bh / u }; }
    const { u, cl, cw: colW, gap, mu } = best, avD = avOf(colW, u), oy = soc ? Math.max(0, (bh - mu * u) / 2) : 0;
    cl.forEach((L, ci) => {
      const X0 = pad + ci * (colW + gap); let y = top + oy;
      if (ci && !kart) { g.fillStyle = c.line; g.fillRect(X0 - gap / 2 - 1, top, 2, bh); }
      L.forEach((f, fi) => {
        let x0 = X0, cw = colW; const fa = S.t != null && S.cfg.anim ? clamp((S.t - .4 - (ci * L.length + fi) * .3) / .5, 0, 1) : 1; g.globalAlpha = fa;
        const th = thumbs && (thumbs.find(x => x.img && upper(x.name) === upper(f.name)) || {}).img;
        const PK = packF(f, avD) || f.groups.map(r => [items(r)]), nR = PK.reduce((a, L) => a + L.length, 0);
        if (kart) { const ch = u * (blockU(f, nR) + .5); rrect(g, X0, y, colW, ch, u * .3); g.fillStyle = c.card; g.fill(); g.lineWidth = Math.max(1, u * .03); g.strokeStyle = c.line; g.stroke();
          g.fillStyle = acc; rrect(g, X0, y + u * .3, Math.max(3, u * .1), ch - u * .6, u * .05); g.fill(); x0 = X0 + u * .4; cw = colW - u * .8; y += u * .25; }
        else if (fi) { g.fillStyle = c.line; g.fillRect(x0, y - u * .26, cw, Math.max(1, u * .03)); }
        const y0 = y; if (thumbs) { const tw = TWU * u, thh = THU * u; if (th) { g.save(); rrect(g, x0, y, tw, thh, u * .14); g.clip(); drawFit(g, th, x0, y, tw, thh, "doldur", 30); g.restore(); }
          else { rrect(g, x0, y, tw, thh, u * .14); g.fillStyle = c.card; g.fill(); g.lineWidth = Math.max(1, u * .03); g.strokeStyle = c.line; g.stroke(); text(g, NU(f).slice(0, 1), x0 + tw / 2, y + thh / 2, { size: tw * .5, weight: 900, color: c.mute, align: "center", base: "middle", disp: true }); }   // afişi yok: boş çerçeve, hiza bozulmasın
          x0 += tw + u * .45; cw -= tw + u * .45; }
        const ar = f.age || nCw(f) ? u * .46 : 0, bw = badgeW(f, ar), nw = f.isNew ? u * 2.1 : 0;
        const ns = text(g, NU(f), x0, y + u * .5, { size: u * 1.0 * K, weight: 900, color: c.fg, base: "middle", maxW: cw - bw * 1.1 - nw - u * .3, disp: true });
        setF(g, 900, ns, true); let ex = x0 + Math.min(g.measureText(NU(f)).width, cw - bw * 1.1 - nw) + u * .3;
        if (f.isNew) { g.fillStyle = acc; rrect(g, ex, y + u * .5 - u * .3, u * 1.8, u * .6, u * .12); g.fill(); text(g, "YENİ", ex + u * .9, y + u * .52, { size: u * .36, weight: 900, color: c.ink, align: "center", base: "middle" }); ex += u * 2.1; }
        if (ar) badgeRow(g, f, Math.min(ex, x0 + cw - bw), y + u * .5, ar);
        y += u * 1.12;
        if (f.meta) { text(g, tdispMeta(f.meta), x0, y + u * .26, { size: u * .46, weight: 500, color: c.mute, base: "middle", maxW: cw }); y += u * .62; }
        for (const [gi, r] of f.groups.entries()) {
          const th = u * .82, hn = String(r.short || r.hall || "").toLocaleUpperCase("tr-TR"), tgw = hn ? u * 2.5 : 0, Ls = PK[gi], cy = y + u * .5 + (Ls.length - 1) * u * .54;
          if (hn) { tagDraw(g, x0, cy - th / 2, tgw, th, Math.min(8, th * .14), acc, c);
            text(g, hn, x0 + tgw * (TAGS === "ok" ? .42 : .5), cy, { size: th * .5, weight: 900, color: tagInk(c), align: "center", base: "middle", maxW: tgw * .7 }); }
          const tx0 = x0 + (tgw ? tgw + u * .4 : 0), sz = u * .8; let tx = tx0, ly = y + u * .5;
          Ls.forEach((L, li) => { tx = tx0; ly = y + u * .5 + li * u * 1.08; for (const [t, late] of L) tx = timeChip(g, t, tx, ly, sz, u, c, acc, late, tb); });
          if (r.lang) text(g, langS(r.lang), tx + u * .1, ly, { size: u * .36, weight: 700, color: c.mute, base: "middle", maxW: Math.max(u, x0 + cw - tx) });
          y += u * 1.08 * Ls.length;
        }
        if (thumbs) y = Math.max(y, y0 + THU * u);
        y += kart ? u * .65 : u * .5; g.globalAlpha = 1;
      });
    });
    foot();
    /** alt not: solda gece seansı notu (vurgu rengi), sağda / ortada iletişim ve serbest metin */
    function foot() {
      if (!hasFoot) return; const fy = H - pad * .6 - fn / 2, fs = fn * .62;
      const pnote = LM !== "*" && P.note ? String(P.note).replace(/^\*/, LM) : P.note;
      if (P.note && P.info) { text(g, pnote, pad, fy, { size: fs, weight: 700, color: acc, base: "middle", maxW: (W - 2 * pad) * .42 }); text(g, P.info, W - pad, fy, { size: fs, weight: 700, color: c.mute, align: "right", base: "middle", maxW: (W - 2 * pad) * .55 }); }
      else if (P.note) text(g, pnote, pad, fy, { size: fs, weight: 700, color: acc, base: "middle", maxW: W - 2 * pad });
      else text(g, P.info, W / 2, fy, { size: fs, weight: 700, color: c.mute, align: "center", base: "middle", maxW: W - 2 * pad });
    }
  }
  /* ---------- kimlik bandı ---------- */
  function brandBand(g, S, W, bh) {
    const c = C(S.cfg), acc = A(S.cfg), B = S.cfg.brand || {}, L = S.logo, top = B.pos === "ust";
    g.fillStyle = c.band; g.fillRect(0, 0, W, bh); g.fillStyle = acc; g.fillRect(0, top ? bh - 5 : 0, W, 5);
    const pad = bh * .3; let x = pad;
    if (L) { const k = Math.min(bh * .62 / L.height, W * .3 / L.width); g.drawImage(L, x, (bh - L.height * k) / 2, L.width * k, L.height * k); x += L.width * k + pad; }
    text(g, upper(B.name || ""), x, bh / 2, { size: bh * .36, weight: 900, color: c.fg, base: "middle", maxW: W * (B.sub ? .66 : .9) - x });
    if (B.sub) text(g, B.sub, W - pad, bh / 2, { size: bh * .3, weight: 700, color: c.mute, align: "right", base: "middle", maxW: W * .3 });
  }

  /* ---------- sahne ---------- */
  async function scene(cfg, host) {
    const S = { cfg, films: [], host, hits: [], rects: null, empty: 0 };
    const list = cfg.tpl === "program" ? [] : cfg.tpl === "sosyal" ? cfg.films || [] : cfg.tpl === "izgara" ? cfg.films.slice(0, GRID[+cfg.grid] ? +cfg.grid : 6) : cfg.tpl === "vitrin" || cfg.tpl === "duvar" || cfg.tpl === "pano" ? cfg.films : cfg.films.slice(0, 1);
    S.films = await Promise.all(list.map(async f => ({ ...f, img: await loadImg(f.poster), vid: cfg.novid || (cfg.tpl === "sosyal" && !(cfg.soc && cfg.soc.kind === "film" && (cfg.soc.lay || {}).film === "fragman")) || cfg.tpl === "duvar" || cfg.tpl === "pano" || (cfg.tpl === "izgara" && cfg.cell && cfg.cell !== "fragman") ? null : await loadVid(f.trailer, host) })));
    // v5.9 YŞ16: "Afiş + iki sahne" için fragmandan iki net kare (kapak karesi civarı ve sonrası)
    if (cfg.comp === "galeri" && (cfg.tpl === "dikey" || cfg.tpl === "yatay")) for (const f of S.films.slice(0, 1)) if (f.trailer) { try { const fr = await frames(f.trailer, 3, Math.max(+f.tAuto || 0, +(cfg.skip ?? 6) || 0), 960); f.gal = await Promise.all([fr[1], fr[2] || fr[0]].filter(Boolean).map(x => loadImg(x.url))); } catch (e) { f.gal = []; } }
    // v5.9 D1: fragman jenerik / dağıtımcı logosundan sonra başlar ve bitiş saniyesinde başa (başlangıca) döner
    S.films.forEach(f => { if (!f.vid) return; const v = f.vid; f.t0 = () => { const d = v.duration || 0, a = f.tIn != null && f.tIn !== "" ? +f.tIn : f.tAuto != null ? +f.tAuto : +(cfg.skip ?? 6) || 0; return d && a > d * .6 ? 0 : a; };
      v.addEventListener("timeupdate", () => { if (!S.playing) return; const a = f.t0(), b = +f.tOut || 0; if ((b > a && v.currentTime >= b) || v.currentTime < a - .6) v.currentTime = a; }); });
    const B = cfg.brand || {}; if ((B.on || cfg.empty === "logo" || cfg.tpl === "sosyal") && B.logo) S.logo = logoCanvas(await loadImg(B.logo), B.white !== false && !C(cfg).light);
    if (cfg.tpl === "sosyal" && cfg.soc && cfg.soc.img) S.evImg = await loadImg(cfg.soc.img);
    if (cfg.tpl === "pano" && cfg.pano) { S.pimg = {}; for (const x of [...(cfg.pano.soon || []), ...(cfg.pano.items || [])]) if (x.poster && !S.pimg[x.poster] && !S.films.some(f => f.poster === x.poster)) S.pimg[x.poster] = await loadImg(x.poster); }
    S.icons = {}; for (const [k, u] of Object.entries(cfg.icons || {})) { const im = u && await loadImg(u); if (im) S.icons[k] = im; }
    if (cfg.theme === "oto") { const im = (S.films.find(f => f.img) || {}).img || S.evImg; cfg._auto = im ? sampleTheme(im) : null; }
    const d = dims(cfg); S.dims = d;
    S.canvas = document.createElement("canvas"); S.canvas.width = d.W; S.canvas.height = d.H;
    S.work = cfg.rot ? Object.assign(document.createElement("canvas"), { width: d.cw, height: d.ch }) : S.canvas;
    // ızgarada fragmanlar 2,5 sn arayla başlar (aynı anda aynı sahne görünmesin)
    S.start = async () => { S.playing = true; if (cfg.tpl === "vitrin") { vitrinPlay(S, 0); } else await Promise.all(S.films.filter(f => f.vid).map((f, i) => { f.vid.currentTime = f.t0() + (cfg.tpl === "izgara" ? i * 2.5 : 0); return f.vid.play().catch(() => {}); })); };
    /** v5.9 D2: durağan çıktıda fragman karesi: filmin seçilen kapak saniyesi, yoksa taramada bulunan en canlı kare, yoksa başlangıçtan sonraki ~%35 */
    S.seek = async frac => { await Promise.all(S.films.filter(f => f.vid).map(f => new Promise(r => { f.vid.pause(); const d = f.vid.duration || 10, a = f.t0 ? f.t0() : 0;
      let to = f.cover != null && f.cover !== "" ? +f.cover : a + (d - a) * (frac === .25 ? .35 : frac); to = clamp(to, 0, Math.max(0, d - .1));
      if (Math.abs(f.vid.currentTime - to) < .05) return r(); f.vid.onseeked = () => r(); f.vid.currentTime = to; setTimeout(r, 4000); }))); };
    S.stop = () => { S.films.forEach(f => { if (f.vid) { f.vid.pause(); f.vid.removeAttribute("src"); f.vid.load(); f.vid.remove(); } }); };
    S.draw = t => {
      setFont(cfg); MINF = 1e9; MINT = 1e9; S.hits = []; CFG = cfg; TNOW = t || 0;
      TAGS = cfg.tagS || "ok"; TITS = cfg.titleS || "duz"; TBX = cfg.tbox || "duz"; LM = cfg.lateMark || "✱"; ICONS = S.icons || {}; LNOTE = cfg.lateNote || ""; NOWM = cfg.live ? (() => { const d = new Date(); let v = d.getHours() * 60 + d.getMinutes(); if (v < 300) v += 1440; return v; })() : null;
      const g = S.work.getContext("2d"), bw = d.bw, bh = d.bh, c = C(cfg); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const k = S.work.width / bw; g.scale(k, k);
      // v5.9 D4: zemin, süs ve tam boy görseller bütün ekrana taşar; yalnızca yazı ve kartlar kenar payı kadar içeri alınır
      const m = clamp(+cfg.safe || 0, 0, 10) / 100, bleed = !!m && (cfg.tpl === "dikey" || cfg.tpl === "yatay") && cfg.comp && cfg.comp !== "blok" && !!COMPS[cfg.comp] && cfg.bleed !== false;
      BGDONE = false; SP = bleed ? { x: bw * m, y: bh * m } : { x: 0, y: 0 }; paintBg(g, cfg, bw, bh); BGDONE = !!m && !bleed && cfg.tpl !== "vitrin";
      if (m && !bleed) { g.translate(bw * m, bh * m); g.scale(1 - 2 * m, 1 - 2 * m); }
      // v5.6: hikâyede güvenli alan (üst ve alt şeritlere yazı konmaz; görseller tam alana taşabilir)
      const so = cfg.soc || {}, SF = SOS().SAFE && (cfg.tpl === "sosyal" ? so.safe !== false && SOS().SAFE[so.size] : cfg.ssz && cfg.sSafe !== false && SOS().SAFE[cfg.ssz]), st = SF ? Math.round(bh * SF[0]) : 0, sb = SF ? Math.round(bh * SF[1]) : 0;
      S.t = t; S.full = { fy: -st, fh: bh }; if (st) g.translate(0, st);
      let H = bh - st - sb; if (B.on) { const band = Math.round(bh * (bh > bw ? .055 : .085)); if (B.pos === "ust") { brandBand(g, S, bw, band); g.translate(0, band); S.full.fy -= band; } else { g.save(); g.translate(0, H - band); brandBand(g, S, bw, band); g.restore(); } H -= band; }
      // v5.9 CE3: kayan duyuru şeridi (pano ve sosyal dışında; ekranın en çok %6'sı, içerik üstünde yer açılır)
      const tick = cfg.ticker && cfg.tpl !== "pano" && cfg.tpl !== "sosyal" ? Math.round(Math.min(bw, bh) * .055) : 0; H -= tick;
      g.save(); g.beginPath(); g.rect(0, 0, bw, H); g.clip();
      if (cfg.tpl === "dikey") card(g, S, S.films[0] || {}, bw, H, cfg.ssz ? bh >= bw : true); else if (cfg.tpl === "duvar") duvar(g, S, bw, H); else if (cfg.tpl === "pano") { if (typeof EPANO !== "undefined") EPANO.draw(g, S, bw, H); } else if (cfg.tpl === "izgara") izgara(g, S, bw, H); else if (cfg.tpl === "vitrin") { vitrinPlay(S, t); vitrin(g, S, t, bw, H); } else if (cfg.tpl === "program" || (cfg.tpl === "sosyal" && cfg.vz)) program(g, S, bw, H); else if (cfg.tpl === "sosyal") { if (typeof ESOS !== "undefined") ESOS.draw(g, S, bw, H); } else card(g, S, S.films[0] || {}, bw, H, cfg.ssz ? bh >= bw : false);
      g.restore();
      if (tick) tickerBar(g, cfg, bw, H, tick, t || 0);
      if (cfg.live && cfg.clockOn && cfg.tpl !== "pano" && cfg.tpl !== "sosyal") clockPill(g, cfg, bw, bh);
      g.restore();
      // v5.8.2: TV kenar payı önizlemede kesik çizgiyle (dosyaya girmez)
      if (cfg.guides && m) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.scale(k, k); g.setLineDash([bw * .01, bw * .008]); g.lineWidth = Math.max(2, bw * .0018); g.strokeStyle = "rgba(255,255,255,.75)"; g.strokeRect(bw * m, bh * m, bw * (1 - 2 * m), bh * (1 - 2 * m)); g.setLineDash([]); g.restore(); }
      if (cfg.guides && SF) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.scale(k, k); g.setLineDash([bw * .012, bw * .01]); g.lineWidth = Math.max(2, bw * .002); g.strokeStyle = "rgba(255,255,255,.7)";
        for (const y of [st, bh - sb]) { g.beginPath(); g.moveTo(0, y); g.lineTo(bw, y); g.stroke(); } g.setLineDash([]); g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, 0, bw, st); g.fillRect(0, bh - sb, bw, sb);
        text(g, "Güvenli alan dışı (uygulama arayüzü)", bw / 2, st / 2, { size: bw * .026, weight: 700, color: "rgba(255,255,255,.85)", align: "center", base: "middle" }); g.restore(); }
      S.minFont = MINF < 1e9 ? MINF : 0; S.minTime = MINT < 1e9 ? MINT : 0; BGDONE = false; SP = { x: 0, y: 0 };
      // v5.9 PF1: canlı ekranda hareket var mı (fragman, vitrin geçişi, hareketli süs, dinamik): yoksa saniyede bir çizilir
      S.animated = S.films.some(f => f.vid) || cfg.tpl === "vitrin" || cfg.tpl === "sosyal" || (TS() && TS().DECO_ANIM.includes(decoOf(cfg))) || (EPANO_ANIM(cfg)) || !!(cfg.ticker && cfg.tpl !== "sosyal");
      if (cfg.rot) { const o = S.canvas.getContext("2d"); o.save(); o.setTransform(1, 0, 0, 1, 0, 0); if (cfg.rot === "ccw") { o.translate(0, S.canvas.height); o.rotate(-Math.PI / 2); } else { o.translate(S.canvas.width, 0); o.rotate(Math.PI / 2); } o.drawImage(S.work, 0, 0); o.restore(); }
    };
    /** önizleme / canlı ekran: saat, ad, yaş ve afiş odağı yenilenir (video baştan yüklenmez) */
    S.update = c2 => { if (c2.vz) cfg.vz = c2.vz; if (c2.pano) cfg.pano = c2.pano; for (const f of S.films) { const n = (c2.films || []).find(x => x.key === f.key); if (n) { f.groups = n.groups; f.name = n.name; f.age = n.age; if (n.focus != null) f.focus = n.focus; if (n.fx != null) f.fx = n.fx; if (n.zoom != null) f.zoom = n.zoom; } } };
    return S;
  }
  const EPANO_ANIM = cfg => cfg.tpl === "pano" && typeof EPANO !== "undefined" && EPANO.animated ? EPANO.animated(cfg) : false;
  /** fragmandaki siyah bantları bulur (üst / alt oran). v5.9 D1/D2: ayrıca baştaki siyah / logo bölümünün bitişi (tAuto) ve en canlı kare (cover) */
  async function detectBars(url) {
    const host = document.body, v = await loadVid(url, host); if (!v) return null;
    const cv = document.createElement("canvas"), W = 160, H = Math.max(2, Math.round(160 * v.videoHeight / v.videoWidth)); cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true });
    let top = 1, bot = 1;
    for (const fr of [.2, .4, .6, .8]) { await new Promise(r => { v.onseeked = r; v.currentTime = (v.duration || 10) * fr; setTimeout(r, 3000); }); g.drawImage(v, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data;
      const dark = y => { let s = 0; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; s += d[i] + d[i + 1] + d[i + 2]; } return s / (W * 3) < 22; };
      let t = 0; while (t < H / 2 && dark(t)) t++; let b = 0; while (b < H / 2 && dark(H - 1 - b)) b++; top = Math.min(top, t / H); bot = Math.min(bot, b / H); }
    const seekTo = s => new Promise(r => { v.onseeked = r; v.currentTime = s; setTimeout(r, 3000); });
    const stat = () => { g.drawImage(v, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data; let s = 0, s2 = 0, sat = 0, n = 0;
      for (let i = 0; i < d.length; i += 16) { const r = d[i], gg = d[i + 1], b = d[i + 2], l = (r + gg + b) / 3, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b); s += l; s2 += l * l; sat += mx ? (mx - mn) / mx : 0; n++; }
      const mean = s / n; return { mean, sd: Math.sqrt(Math.max(0, s2 / n - mean * mean)), sat: sat / n }; };
    const dur = v.duration || 0; let tAuto = Math.min(6, dur * .3);
    // 6. saniyeden sonra hâlâ karanlık / tek renkli (logo) kare varsa ilk dolu kareye kadar atlanır (en çok 20 sn)
    for (let s = Math.ceil(tAuto); s <= Math.min(20, dur * .5); s++) { await seekTo(s); const q = stat(); if (q.mean > 32 && q.sd > 28) { tAuto = s; break; } tAuto = s + 1; }
    if (tAuto > Math.min(20, dur * .5)) tAuto = Math.min(6, dur * .3);
    let cover = null, best = -1; for (let i = 0; i < 8; i++) { const s = dur * (.2 + i * .5 / 7); if (!(s > tAuto)) continue; await seekTo(s); const q = stat(); const sc = q.sat * 1.4 + q.sd / 60 - Math.abs(q.mean - 115) / 160; if (q.mean > 35 && sc > best) { best = sc; cover = Math.round(s * 10) / 10; } }
    const info = { w: v.videoWidth, h: v.videoHeight, dur: v.duration, tAuto: Math.round(tAuto * 10) / 10, cover }; v.removeAttribute("src"); v.load(); v.remove();
    const r = x => x > .04 ? Math.round(x * 1000) / 1000 : 0; return { t: r(top), b: r(bot), ...info };
  }
  /** v5.9 D2: fragmandan n kare (küçük görsel + saniye); kare şeridi için */
  async function frames(url, n = 8, from = 0, fw = 240) {
    const v = await loadVid(url, document.body); if (!v) return []; const W = Math.min(fw, v.videoWidth || fw), out = [], H = Math.max(2, Math.round(W * v.videoHeight / v.videoWidth)), d = v.duration || 10;
    for (let i = 0; i < n; i++) { const s = from + (d - from) * (i + .5) / n; await new Promise(r => { v.onseeked = r; v.currentTime = s; setTimeout(r, 3000); }); const cv = document.createElement("canvas"); cv.width = W; cv.height = H; cv.getContext("2d").drawImage(v, 0, 0, W, H); out.push({ s: Math.round(s * 10) / 10, url: cv.toDataURL("image/jpeg", .7) }); }
    v.removeAttribute("src"); v.load(); v.remove(); return out;
  }
  /** görüntü oranı adı: 1920×1080 → "16:9" */
  function ratioName(w, h) {
    if (!w || !h) return ""; const r = w / h, L = [[16 / 9, "16:9"], [16 / 10, "16:10"], [4 / 3, "4:3"], [3 / 2, "3:2"], [1, "1:1"], [2 / 3, "2:3"], [27 / 40, "27:40"], [3 / 4, "3:4"], [9 / 16, "9:16"], [10 / 16, "10:16"], [2.39, "2.39:1"], [1.85, "1.85:1"]];
    let best = null, bd = 1; for (const [v, n] of L) { const d = Math.abs(r - v) / v; if (d < bd) { bd = d; best = n; } } return bd < .03 ? best : (r >= 1 ? r.toFixed(2) + ":1" : "1:" + (1 / r).toFixed(2));
  }
  /** yerel yazı tipi yüklü mü (ölçü karşılaştırması) */
  function fontOK(name) {
    const c = document.createElement("canvas").getContext("2d"), s = "ŞİĞÜÇÖ wmWMil 0123456789";
    return ["monospace", "serif"].some(fb => { c.font = `72px ${fb}`; const a = c.measureText(s).width; c.font = `72px "${name}",${fb}`; return c.measureText(s).width !== a; });
  }
  /** v5.5: sosyal medya şablonları (ekran-sosyal.js) için ortak çizim araçları */
  const H = { langS, text, wrap, rrect, tag, ageBadge, badgeRow, badgeW, cwIcon, drawFit, upper, clamp, C, A, inset, stars, timeChip, nCw, font: (w, s, disp) => `${disp ? DW : w} ${s}px ${disp ? DFONT : FONT}`, setF, track, rgba, blurBg, floatImg, srcRect, allT, rowsOf, paintBg,
    NU, ttl, tagDraw, tagInk, chipBox, tfont, tmeas, tfillT, tdisp, lateCol, metaOf, metaLine, flowTimes, drawSched, sideSched, placeholder, title, heroTitle, decoTop, decoOf, hit, nextOf, isPast, soonTxt, tMin, diamond, trackT,
    lnote: () => lnote(), now: () => NOWM, sp: () => SP };
  return { H, THEME: theme, dims, base, scene, detectBars, frames, rects, ratioName, fontOK, BLOCKS, LAY_DEF, PRESETS, FONTS, GRID, COMPS };
})();
