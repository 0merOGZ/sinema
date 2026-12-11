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
  /** v5.6: yazı karakteri seti (Sinema / Modern / Prestij): başlıklar görüntü yazısıyla, bilgi satırları gövde yazısıyla. Set yoksa seçilen tek yazı tipi */
  const setFont = cfg => { const T = (SOS().TYPES || {})[cfg.type];
    if (T && T.d) { DFONT = T.d; DW = T.dw || 800; DST = T.st || "normal"; FONT = T.b || '"Segoe UI",Arial,sans-serif'; return; }
    FONT = `"${String(cfg.font || "Segoe UI").replace(/"/g, "")}","Segoe UI",Arial,sans-serif`; DFONT = FONT; DW = 900; DST = "normal"; };
  /** yazı tipini ayarlar; disp: başlık (görüntü) yazısı */
  const setF = (g, w, s, disp) => { g.font = `${disp ? DW : w} ${s}px ${disp ? DFONT : FONT}`; if ("fontStretch" in g) g.fontStretch = disp ? DST : "normal"; };

  /** temel çizim boyutu (1080p sınıfı): oran ve yön */
  function base(cfg) {
    if (cfg.tpl === "sosyal") { const z = SOS().SIZES[(cfg.soc || {}).size] || [1080, 1080]; return [z[0], z[1]]; }
    const port = cfg.tpl === "dikey" || ((cfg.tpl === "vitrin" || cfg.tpl === "program") && cfg.vdir === "dikey");
    let a = 1920, b = cfg.ratio === "1610" ? 1200 : 1080; if (cfg.ratio === "43") a = 1440;
    if (cfg.ratio === "ozel") { const x = Math.round(+cfg.cw || 0), y = Math.round(+cfg.ch || 0); if (x >= 320 && y >= 320) { a = Math.min(2160, Math.max(x, y)); b = Math.max(320, Math.min(x, y) * a / Math.max(x, y)); } }
    a = Math.round(a / 2) * 2; b = Math.round(b / 2) * 2; return port ? [b, a] : [a, b];
  }
  /** çıktı boyutu: döndürülmüş dikey → yatay dosya */
  function dims(cfg) { const [w, h] = base(cfg), s = cfg.res === "720" ? 2 / 3 : 1; const W = Math.round(w * s / 2) * 2, H = Math.round(h * s / 2) * 2; return cfg.rot ? { W: H, H: W, cw: W, ch: H, bw: w, bh: h } : { W, H, cw: W, ch: H, bw: w, bh: h }; }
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
  /** tema süsü için içerik payı (perde kenarları, altın çerçeve) */
  function inset(cfg, W, H) { const T = theme(cfg), m = Math.min(W, H); return !T ? { x: 0, y: 0 } : T.deco === "perde" ? { x: Math.round(W * .05), y: Math.round(m * .045) } : T.deco === "cerceve" ? { x: Math.round(m * .04), y: Math.round(m * .04) } : { x: 0, y: 0 }; }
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
  /** zemin: düz renk ya da tema geçişi + süs. v5.6: bir kez çizilir, sonraki karelerde kopyalanır (video hızı) */
  const BGC = new Map();
  function paintBg(g, cfg, W, H) {
    const T = theme(cfg); if (!T) { g.fillStyle = C(cfg).bg; g.fillRect(0, 0, W, H); return; }
    const key = [cfg.theme, T.bg.c.join(), A(cfg), Math.round(W), Math.round(H)].join("|"); let cv = BGC.get(key);
    if (!cv) { cv = document.createElement("canvas"); cv.width = Math.max(1, Math.round(W)); cv.height = Math.max(1, Math.round(H)); const x = cv.getContext && cv.getContext("2d");
      if (!x) { paintBgTo(g, T, W, H); return; } paintBgTo(x, T, cv.width, cv.height); if (BGC.size > 24) BGC.clear(); BGC.set(key, cv); }
    g.drawImage(cv, 0, 0, W, H);
  }
  function paintBgTo(g, T, W, H) {
    const b = T.bg, gr = b.k === "rad" ? g.createRadialGradient(W * .5, H * .3, 0, W * .5, H * .45, Math.hypot(W, H) * .62) : g.createLinearGradient(0, 0, W * .15, H);
    b.c.forEach((c, i) => gr.addColorStop(i / (b.c.length - 1), c)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    ambient(g, W, H, T.acc || "#ffffff", !!T.light);
    if (T.deco === "yildiz") stars(g, W, H, T.acc); else if (T.deco === "perde") curtain(g, W, H); else if (T.deco === "cerceve") frame(g, W, H, T.acc);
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
  function blurBg(g, s, sx, sy, sw, sh, x, y, w, h) {
    const tw = 160, th = Math.max(24, Math.min(320, Math.round(160 * h / Math.max(1, w)))); if (tiny.width !== tw || tiny.height !== th) { tiny.width = tw; tiny.height = th; }
    const tg = tiny.getContext("2d"), k = Math.max(tw / sw, th / sh) * 1.15, dw = sw * k, dh = sh * k; let ok = false;
    try { tg.filter = "blur(5px) saturate(1.25) brightness(.58)"; ok = tg.filter !== "none" && !!tg.filter; } catch (e) {}
    tg.clearRect(0, 0, tw, th); tg.drawImage(s, sx, sy, sw, sh, (tw - dw) / 2, (th - dh) / 2, dw, dh); try { tg.filter = "none"; } catch (e) {}
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "high"; g.drawImage(tiny, x, y, w, h);
    if (!ok) { g.fillStyle = "rgba(0,0,0,.4)"; g.fillRect(x, y, w, h); }
  }
  /** yüzen kart: gölge, yuvarlak köşe, ince açık kenar */
  function floatImg(g, s, sx, sy, sw, sh, x, y, w, h) {
    const r = Math.min(w, h) * .025, sb = Math.max(w, h) * .06; g.save(); g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = sb; g.shadowOffsetY = sb * .25;
    rrect(g, x, y, w, h, r); g.fillStyle = "#000"; g.fill(); g.restore();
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
  const soonTxt = v => { const d = v - NOWM; return d <= 0 ? "şimdi" : d < 60 ? d + " dk sonra" : d < 180 ? Math.floor(d / 60) + " sa " + (d % 60 ? (d % 60) + " dk " : "") + "sonra" : ""; };

  /* ---------- salon ve saatler ---------- */
  /** geniş bant: her satırda solda ok biçimli salon etiketi (altında dil), sağında saatler; çok satırda iki sütun */
  function drawSched(g, f, x, y, w, h, c, acc, { band = true, line = true } = {}) {
    if (band) { g.fillStyle = c.band; g.fillRect(x, y, w, h); }
    if (line) { g.fillStyle = acc; g.fillRect(x, y, w, Math.max(3, h * .025)); }
    const rows = rowsOf(f); if (!rows.length) return; const nt = nextOf(f);
    const pad = clamp(Math.min(w, h) * .07, 6, 30), ix = x + pad, iy = y + pad + (line ? h * .02 : 0), iw = w - 2 * pad, ih = h - 2 * pad - (line ? h * .02 : 0);
    const cols = rows.length >= 4 && iw >= 800 ? 2 : 1, nr = Math.ceil(rows.length / cols), cgap = pad * 1.5, colw = (iw - (cols - 1) * cgap) / cols, rh = ih / nr;
    rows.forEach((r, i) => {
      const rx = ix + Math.floor(i / nr) * (colw + cgap), ry = iy + (i % nr) * rh, bh = Math.min(rh * .84, 190), by = ry + (rh - bh) / 2;
      const hall = upper(r.short && colw < 500 ? r.short : r.hall || ""), lang = langS(r.lang);
      // v5.8.2: salon gizliyse etiket yok (dil varsa ince dil etiketi); saatler bütün genişliği kullanır
      const lsz = Math.min(bh * .26, 44); g.font = `900 ${lsz}px ${FONT}`; const lw = hall ? Math.min(colw * .36, bh * 3.4) : lang ? Math.min(colw * .26, g.measureText(lang).width + lsz * 2.2) : 0;
      if (lw && hall) { g.fillStyle = acc; tag(g, rx, by, lw, bh, Math.min(10, bh * .12)); g.fill(); }
      const tw0 = lw - bh * .32 - bh * .22;
      const lh = Math.min(bh, lsz * 2.4), ly = by + (bh - lh) / 2;
      if (!lw) {} else if (!hall) { g.fillStyle = acc; tag(g, rx, ly, lw, lh, Math.min(10, lh * .16)); g.fill(); text(g, lang, rx + lsz * .55, by + bh / 2, { size: lsz, weight: 900, color: c.ink, base: "middle", maxW: lw - lsz * 1.4 }); }
      else if (lang && bh >= 44) { text(g, hall, rx + bh * .2, by + bh * .47, { size: bh * .38, weight: 900, color: c.ink, maxW: tw0 }); text(g, lang, rx + bh * .2, by + bh * .82, { size: bh * .22, weight: 800, color: c.ink, maxW: tw0 }); }
      else text(g, lang ? `${hall} · ${lang}` : hall, rx + bh * .2, by + bh / 2, { size: bh * .4, weight: 900, color: c.ink, base: "middle", maxW: tw0 });
      // v5.8: saatler eşit aralıklı ızgarada; 1–3 satırdan en büyük yazıyı veren seçilir (az saatte büyür)
      const tx = rx + (lw ? lw + Math.max(10, bh * .25) : 0), tw = rx + colw - tx, T = allT(r), n = T.length;
      g.font = `800 100px ${FONT}`; const uw = Math.max(...T.map(t => g.measureText(t).width)) / 100;
      let best = null;
      for (let k = 1; k <= Math.min(3, n); k++) { if (k > 1 && bh < 60) break; const cols = Math.ceil(n / k), sz = Math.min(tw / cols * .84 / uw, bh * (k === 1 ? .6 : k === 2 ? .4 : .28), 150);
        if (!best || sz > best.sz * 1.06) best = { k, cols, sz }; }
      const { k: nk, cols: nc } = best, sz = best.sz, cw2 = Math.min(tw / nc, uw * sz * 2.1), gx = tx + (tw - cw2 * nc) / 2;
      g.font = `800 ${sz}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; track(sz);
      T.forEach((t, i) => { const row = Math.floor(i / nc), col = i % nc, cx = gx + cw2 * (col + .5), cy = by + bh * (row + .5) / nk, w = g.measureText(t).width, nx = nt && nt.t === t;
        if (nx) { const ph = sz * 1.2, px = sz * .3; g.fillStyle = acc; rrect(g, cx - w / 2 - px, cy - ph / 2, w + 2 * px, ph, ph * .22); g.fill(); g.fillStyle = c.ink;
          const st = soonTxt(nt.v); if (st && cy - ph / 2 - sz * .42 > ry) { g.save(); text(g, st, cx, cy - ph / 2 - sz * .08, { size: sz * .34, weight: 800, color: acc, align: "center", base: "bottom" }); g.restore(); g.font = `800 ${sz}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; } }
        else g.fillStyle = t.endsWith("*") ? acc : c.fg;
        g.globalAlpha = isPast(t) ? .35 : 1; g.fillText(t, cx, cy); g.globalAlpha = 1; });
      g.textAlign = "left";
    });
    if (LNOTE && rows.some(r => (r.late || []).length)) text(g, LNOTE, x + w - pad, y + h - 2, { size: Math.max(9, pad * .8), weight: 600, color: c.mute, align: "right", base: "bottom", maxW: w * .6 });
  }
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
    const tcol = t => t.endsWith("*") ? acc : c.fg, one = (t, xx, cy, mw) => { const nx = nt && nt.t === t; g.globalAlpha = isPast(t) ? .35 : 1;
      if (nx) { g.fillStyle = acc; rrect(g, xx - mw / 2, cy - lh * .42, mw, lh * .84, lh * .18); g.fill(); }
      text(g, t, xx, cy, { size: lh * .74, weight: 800, color: nx ? c.ink : tcol(t), align: "center", base: "middle", maxW: mw * .94 }); g.globalAlpha = 1; };
    L.forEach(e => { const eh = lh * WT[e.k], cy = y0 + eh / 2; y0 += eh;
      if (e.k === "h") { g.fillStyle = acc; rrect(g, cx - iw * .46, cy - eh * .42, iw * .92, eh * .84, Math.min(8, eh * .2)); g.fill(); text(g, e.t[0], cx, cy, { size: eh * .56, weight: 900, color: c.ink, align: "center", base: "middle", maxW: iw * .84 }); }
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
    const maxW = r.w - 2 * pad - (ar ? ar * 2 + nCw(f) * ar * 1.95 + pad * .6 : 0), w = wrap(g, upper(f.name), maxW, Math.min(r.h * .44, 130) * K, 900, r.h > 150 ? 2 : 1, true);
    const room = (r.h - ln) * .84; if (w.lines.length * w.s * 1.08 > room) w.s = room / (w.lines.length * 1.08);
    setF(g, 900, w.s, true); g.fillStyle = c.fg; g.textAlign = "center"; g.textBaseline = "middle"; track(w.s);
    const cx = r.x + pad + maxW / 2, cy = r.y + (r.h - ln) / 2; w.lines.forEach((l, i) => g.fillText(l, cx, cy + (i - (w.lines.length - 1) / 2) * w.s * 1.05));
    if (ar) ageBadge(g, f.age, r.x + r.w - pad - ar, cy, ar, f.cw);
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
  const COMPS = { sinematik: "Sinematik tam boy", kart: "Yüzen kart", sahne: "Afiş + sahne", bolunmus: "Bölünmüş sahne", dinamik: "Dinamik (afiş → fragman → seans)" };
  /** görselin kenarını temanın zemin rengine eritir: dir aşağı | sağa */
  function meltTo(g, c, x, y, w, h, dir = "down", a1 = .97) { const gr = dir === "right" ? g.createLinearGradient(x, 0, x + w, 0) : g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, rgba(c.bg, 0)); gr.addColorStop(.45, rgba(c.bg, a1 * .6)); gr.addColorStop(1, rgba(c.bg, a1)); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  /** başlık + rozetler (kutusuz, bindirme) */
  function heroTitle(g, S, f, x, y, w, size, c, align = "left") {
    const K = clamp(+S.cfg.titleK || 100, 50, 160) / 100, ar = f.age || nCw(f) ? size * .42 : 0, n = wrap(g, upper(f.name), w - (align === "left" ? 0 : 0), size * K, 900, 2, true);
    setF(g, 900, n.s, true); g.fillStyle = c.fg; g.textAlign = align; g.textBaseline = "top"; track(n.s); n.lines.forEach((l, i) => g.fillText(l, align === "center" ? x + w / 2 : x, y + i * n.s * 1.04)); if ("fontStretch" in g) g.fontStretch = "normal";
    let h = n.lines.length * n.s * 1.04 + n.s * .15; if (ar) { const bw = badgeW(f, ar); badgeRow(g, f, align === "center" ? x + (w - bw) / 2 : x, y + h + ar, ar); h += ar * 2.5; } return h;
  }
  /** arka plan kaynağı: fragman (oynuyorsa) ya da afiş */
  const backSrc = f => f.vid && f.vid.readyState >= 2 ? f.vid : f.img;
  function compCard(g, S, f, W, H, port, comp) {
    const c = C(S.cfg), acc = A(S.cfg), m = Math.min(W, H), pad = Math.max(16, m * .045), t = S.t || 0;
    if (comp === "dinamik") {                                  // afiş + saatler → fragman büyük (ince bantta ad ve saatler) → seans kartı
      const P = Math.max(12, +S.cfg.dur || 20), tt = t % P, xf = (a, b) => clamp((tt - a) / .7, 0, 1) * (1 - clamp((tt - b) / .7, 0, 1));
      if (!S.cfg.live && S.t === 3 && !S.playing) return compCard(g, S, f, W, H, port, "kart");
      compCard(g, S, f, W, H, port, "kart"); const kB = f.vid ? xf(3, P - 4.7) : 0;
      if (kB > 0) { g.save(); g.globalAlpha = kB; paintBg(g, S.cfg, W, H); const bh = Math.max(60, H * (port ? .1 : .14)); drawFit(g, f.vid, 0, 0, W, H - bh, "doldur", 50, f.crop) || drawFit(g, f.img, 0, 0, W, H - bh, "doldur", f.focus, null, f.fx, f.zoom);
        g.fillStyle = c.band; g.fillRect(0, H - bh, W, bh); g.fillStyle = acc; g.fillRect(0, H - bh, W, Math.max(3, bh * .05));
        const nm = upper(f.name), ns = text(g, nm, pad, H - bh / 2, { size: bh * .42, weight: 900, color: c.fg, base: "middle", maxW: W * .45, disp: true }); setF(g, 900, ns, true);
        text(g, shortTimes(f), W - pad, H - bh / 2, { size: bh * .3, weight: 800, color: c.fg, align: "right", base: "middle", maxW: W - pad * 3 - Math.min(W * .45, g.measureText(nm).width) }); g.restore(); }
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
    text(g, upper(f.name), x + 14, by + bh * (st ? .42 : .6), { size: bh * (st ? .3 : .38), weight: 900, color: "#fff", disp: true, maxW: w - 28 - ar * 2.4 - nCw(f) * ar * 1.95 });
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
    } else if (mode === "afis") {               // afiş hücreyi kaplar, ad ve saatler altta
      if (!drawFit(g, f.img, x, y, cw, ch, S.cfg.posterFit, f.focus, null, f.fx)) placeholder(g, x, y, cw, ch, c, "Afiş"); hit(g, S, f, { x, y, w: cw, h: ch }); overBand(g, f, x, y, cw, ch, c, acc);
    } else if (mode === "kart") {               // solda 2:3 afiş, yanında ad ve saatler
      const pw = Math.min(cw * .45, ch * 2 / 3); if (!drawFit(g, f.img, x, y, pw, ch, S.cfg.posterFit, f.focus, null, f.fx)) placeholder(g, x, y, pw, ch, c, "Afiş"); hit(g, S, f, { x, y, w: pw, h: ch });
      const rx = x + pw, rw = cw - pw, nh = Math.max(44, ch * (rw > 500 ? .26 : .22)); title(g, S, f, { x: rx, y, w: rw, h: nh }, c, acc, true);
      if (rw > 500) drawSched(g, f, rx, y + nh, rw, ch - nh, c, acc, { band: false, line: false }); else sideSched(g, f, rx, y + nh, rw, ch - nh, c, acc);
    } else if (cw / ch > 2.2) {                 // 6'lı (2 × 3): tam 16:9 fragman, sağ sütunda ad ve alt alta saatler
      const vw = Math.min(cw * .7, ch * 16 / 9), vh = Math.min(ch, vw * 9 / 16), vy = y + (ch - vh) / 2;
      if (!drawFit(g, f.vid, x, vy, vw, vh, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, x, vy, vw, vh, "sigdir", f.focus, null, f.fx) || placeholder(g, x, vy, vw, vh, c, "Fragman");
      const rx = x + vw, rw = cw - vw; g.fillStyle = acc; g.fillRect(rx, y, 5, ch);
      // v5.8.3: çok seans satırı olan filmde ad en çok hücrenin ~%30'u (2 satır); saatler küçülmesin
      const R6 = rowsOf(f), many = R6.length > 1 || R6.some(r => allT(r).length > 4), bud = ch * (many ? .3 : .45);
      let nm = wrap(g, upper(f.name), rw - 26, Math.min(ch * .13, 46), 900, 3, true);
      if (nm.lines.length * nm.s * 1.08 + 18 > bud) nm = wrap(g, upper(f.name), rw - 26, Math.min(ch * .13, 46, (bud - 18) / 2.16), 900, 2, true);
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
    const c = C(S.cfg), acc = A(S.cfg), n = GRID[+S.cfg.grid] ? +S.cfg.grid : 6, [cols, rows] = GRID[n], gap = 8, emp = S.cfg.empty || "ortala";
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
  /* ---------- vitrin ---------- */
  function vitrin(g, S, t, W, H) {
    const n = S.films.length; if (!n) return; const port = S.cfg.vdir === "dikey", sl = Math.max(3, +S.cfg.slide || 8), tr = .8, cyc = t % (sl * n), i = Math.floor(cyc / sl), p = cyc - i * sl;
    const pane = (f, ox) => { g.save(); g.translate(ox, 0); g.beginPath(); g.rect(0, 0, W, H); g.clip(); card(g, S, f, W, H, port); g.restore(); };
    if (p > sl - tr) { const k = (p - (sl - tr)) / tr, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; pane(S.films[i], -W * e); pane(S.films[(i + 1) % n], W * (1 - e)); }
    else pane(S.films[i], 0);
    const c = C(S.cfg), dy = H - Math.max(14, H * .012); for (let k = 0; k < n; k++) { g.beginPath(); g.arc(W / 2 - (n - 1) * 14 + k * 28, dy, 7, 0, Math.PI * 2); g.fillStyle = k === i ? (A(S.cfg)) : c.line; g.fill(); }
  }
  /** vitrinde yalnızca görünen filmlerin fragmanı oynar (zayıf bilgisayar için) */
  function vitrinPlay(S, t) { const n = S.films.length, sl = Math.max(3, +S.cfg.slide || 8), i = Math.floor((t % (sl * n)) / sl), nx = (i + 1) % n;
    S.films.forEach((f, k) => { if (!f.vid) return; const on = k === i || k === nx; if (on && f.vid.paused) f.vid.play().catch(() => {}); else if (!on && !f.vid.paused) { f.vid.pause(); f.vid.currentTime = 0; } }); }
  /* ---------- v5.3: vizyon programı (metin odaklı) ---------- */
  /** filmler sütunlara dağıtılır; sütun sayısı en büyük yazıyı verecek şekilde seçilir. Gece seansları vurgu renginde ve * ile */
  function program(g, S, W0, H0) {
    const I = inset(S.cfg, W0, H0); g.save(); g.translate(I.x, I.y); programIn(g, S, W0 - 2 * I.x, H0 - 2 * I.y); g.restore();
  }
  /** saat yazısı; v5.5: yalın, çerçeveli ya da dolu kutu. Döner: sonraki x */
  function timeChip(g, t, x, cy, sz, u, c, acc, late, tb) {
    g.font = `800 ${sz}px ${FONT}`; g.textBaseline = "middle"; g.textAlign = "left"; track(sz); const w = g.measureText(t).width;
    if (tb === "kutu" || tb === "dolu" || tb === "cam") { const pb = sz * .34, h = sz * 1.32; rrect(g, x, cy - h / 2, w + 2 * pb, h, Math.min(h * .26, u * .22));
      if (tb === "dolu") { g.fillStyle = late ? acc : c.chip; g.fill(); }
      else if (tb === "cam") { g.fillStyle = late ? rgba(acc, .22) : c.light ? "rgba(0,0,0,.05)" : "rgba(255,255,255,.10)"; g.fill(); g.lineWidth = Math.max(1, sz * .04); g.strokeStyle = late ? acc : c.light ? "rgba(0,0,0,.16)" : "rgba(255,255,255,.24)"; g.stroke(); }
      else { g.lineWidth = Math.max(1.5, sz * .06); g.strokeStyle = late ? acc : c.mute; g.stroke(); }
      g.fillStyle = tb === "dolu" && late ? c.ink : late ? acc : c.fg; g.fillText(t, x + pb, cy); return x + w + 2 * pb + u * .3; }
    g.fillStyle = late ? acc : c.fg; g.fillText(t, x, cy); return x + w + u * .5;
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
    g.font = `800 100px ${FONT}`; const tw = t => g.measureText(t).width / 100, per = tb === "duz" ? .5 : .86;
    // v5.8.3: saatler satırlara bölünebilir (wk = satır başına en çok saat); çok seanslı film bütün yazıyı küçültmesin
    const lines = (r, wk) => { const a = [...r.times.map(t => [t, false]), ...r.late.map(t => [t + "*", true])], o = []; for (let i = 0; i < a.length; i += wk) o.push(a.slice(i, i + wk)); return o.length ? o : [[]]; };
    const needW = (f, wk) => Math.max(...f.groups.map(r => (r.short || r.hall ? 2.9 : .2) + Math.max(...lines(r, wk).map(L => L.reduce((a, [t]) => a + tw(t) * .8 + per, 0))) + (r.lang ? tw(langS(r.lang)) * .45 + .6 : 0)), 6) + (kart ? .8 : 0);
    const nRows = (f, wk) => f.groups.reduce((a, r) => a + lines(r, wk).length, 0);
    const units = (f, wk) => 1.12 + (f.meta ? .62 : 0) + nRows(f, wk) * 1.08 + (kart ? .9 : .5), maxN = Math.max(...Fs.flatMap(f => f.groups.map(r => r.times.length + r.late.length)), 1);
    let best = null;
    const story = soc && (S.cfg.soc || {}).size === "hikaye", thumbs = soc && SOS().layOf && SOS().layOf(S.cfg.soc, (S.cfg.soc || {}).kind) === "afisli" ? S.films : null;
    for (const wk of [99, 5, 4, 3].filter((k, i) => !i || k < maxN)) for (let cols = 1; cols <= (story ? 1 : port ? 2 : 3); cols++) {
      if (cols > Fs.length) break; const units1 = f => units(f, wk), tot = Fs.reduce((a, f) => a + units1(f), 0), cl = [[]]; let acc2 = 0;
      Fs.forEach(f => { const u = units1(f); if (cl.length < cols && acc2 > 0 && acc2 + u / 2 > tot / cols * cl.length) cl.push([]); cl[cl.length - 1].push(f); acc2 += u; });
      const gap = pad * 1.2, cw = (W - 2 * pad - (cl.length - 1) * gap) / cl.length, mu = Math.max(...cl.map(L => L.reduce((a, f) => a + units1(f), 0)));
      const u = Math.min(bh / mu, cw / Math.max(...Fs.map(f => needW(f, wk))) * (thumbs ? .8 : 1), H * (port ? (soc ? (story ? .05 : .06) : .045) : (soc ? .1 : .075)));
      if (!best || u > best.u * (wk < 99 && best.wk === 99 ? 1.12 : 1.02)) best = { u, cl, cw, gap, mu, wk };   // bölmek ancak belirgin kazanç varsa
    }
    const { u, cl, cw: colW, gap, mu, wk } = best, oy = soc ? Math.max(0, (bh - mu * u) / 2) : 0;
    cl.forEach((L, ci) => {
      const X0 = pad + ci * (colW + gap); let y = top + oy;
      if (ci && !kart) { g.fillStyle = c.line; g.fillRect(X0 - gap / 2 - 1, top, 2, bh); }
      L.forEach((f, fi) => {
        let x0 = X0, cw = colW; const fa = S.t != null && S.cfg.anim ? clamp((S.t - .4 - (ci * L.length + fi) * .3) / .5, 0, 1) : 1; g.globalAlpha = fa;
        const th = thumbs && (thumbs.find(x => x.img && upper(x.name) === upper(f.name)) || {}).img;
        if (kart) { const ch = u * (1.12 + (f.meta ? .62 : 0) + nRows(f, wk) * 1.08 + .5); rrect(g, X0, y, colW, ch, u * .3); g.fillStyle = c.card; g.fill(); g.lineWidth = Math.max(1, u * .03); g.strokeStyle = c.line; g.stroke();
          g.fillStyle = acc; rrect(g, X0, y + u * .3, Math.max(3, u * .1), ch - u * .6, u * .05); g.fill(); x0 = X0 + u * .4; cw = colW - u * .8; y += u * .25; }
        else if (fi) { g.fillStyle = c.line; g.fillRect(x0, y - u * .26, cw, Math.max(1, u * .03)); }
        if (th) { const bhh = u * (1.12 + (f.meta ? .62 : 0) + nRows(f, wk) * 1.08) - u * .3, tw = Math.min(bhh * 2 / 3, cw * .24); g.save(); rrect(g, x0, y, tw, bhh, u * .14); g.clip(); drawFit(g, th, x0, y, tw, bhh, "doldur", 30); g.restore(); x0 += tw + u * .45; cw -= tw + u * .45; }
        const ar = f.age || nCw(f) ? u * .46 : 0, bw = badgeW(f, ar), nw = f.isNew ? u * 2.1 : 0;
        const ns = text(g, upper(f.name), x0, y + u * .5, { size: u * 1.0 * K, weight: 900, color: c.fg, base: "middle", maxW: cw - bw * 1.1 - nw - u * .3, disp: true });
        setF(g, 900, ns, true); let ex = x0 + Math.min(g.measureText(upper(f.name)).width, cw - bw * 1.1 - nw) + u * .3;
        if (f.isNew) { g.fillStyle = acc; rrect(g, ex, y + u * .5 - u * .3, u * 1.8, u * .6, u * .12); g.fill(); text(g, "YENİ", ex + u * .9, y + u * .52, { size: u * .36, weight: 900, color: c.ink, align: "center", base: "middle" }); ex += u * 2.1; }
        if (ar) badgeRow(g, f, Math.min(ex, x0 + cw - bw), y + u * .5, ar);
        y += u * 1.12;
        if (f.meta) { text(g, f.meta, x0, y + u * .26, { size: u * .46, weight: 500, color: c.mute, base: "middle", maxW: cw }); y += u * .62; }
        for (const r of f.groups) {
          const th = u * .82, hn = String(r.short || r.hall || "").toLocaleUpperCase("tr-TR"), tgw = hn ? u * 2.5 : 0, Ls = lines(r, wk), cy = y + u * .5 + (Ls.length - 1) * u * .54;
          if (hn) { g.fillStyle = acc; tag(g, x0, cy - th / 2, tgw, th, Math.min(8, th * .14)); g.fill();
            text(g, hn, x0 + tgw * .42, cy, { size: th * .5, weight: 900, color: c.ink, align: "center", base: "middle", maxW: tgw * .7 }); }
          const tx0 = x0 + (tgw ? tgw + u * .4 : 0), sz = u * .8; let tx = tx0, ly = y + u * .5;
          Ls.forEach((L, li) => { tx = tx0; ly = y + u * .5 + li * u * 1.08; for (const [t, late] of L) tx = timeChip(g, t, tx, ly, sz, u, c, acc, late, tb); });
          if (r.lang) text(g, langS(r.lang), tx + u * .1, ly, { size: u * .36, weight: 700, color: c.mute, base: "middle", maxW: Math.max(u, x0 + cw - tx) });
          y += u * 1.08 * Ls.length;
        }
        y += kart ? u * .65 : u * .5; g.globalAlpha = 1;
      });
    });
    foot();
    /** alt not: solda gece seansı notu (vurgu rengi), sağda / ortada iletişim ve serbest metin */
    function foot() {
      if (!hasFoot) return; const fy = H - pad * .6 - fn / 2, fs = fn * .62;
      if (P.note && P.info) { text(g, P.note, pad, fy, { size: fs, weight: 700, color: acc, base: "middle", maxW: (W - 2 * pad) * .42 }); text(g, P.info, W - pad, fy, { size: fs, weight: 700, color: c.mute, align: "right", base: "middle", maxW: (W - 2 * pad) * .55 }); }
      else if (P.note) text(g, P.note, pad, fy, { size: fs, weight: 700, color: acc, base: "middle", maxW: W - 2 * pad });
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
    const list = cfg.tpl === "program" ? [] : cfg.tpl === "sosyal" ? cfg.films || [] : cfg.tpl === "izgara" ? cfg.films.slice(0, GRID[+cfg.grid] ? +cfg.grid : 6) : cfg.tpl === "vitrin" ? cfg.films : cfg.films.slice(0, 1);
    S.films = await Promise.all(list.map(async f => ({ ...f, img: await loadImg(f.poster), vid: cfg.novid || cfg.tpl === "sosyal" || (cfg.tpl === "izgara" && cfg.cell && cfg.cell !== "fragman") ? null : await loadVid(f.trailer, host) })));
    const B = cfg.brand || {}; if ((B.on || cfg.empty === "logo" || cfg.tpl === "sosyal") && B.logo) S.logo = logoCanvas(await loadImg(B.logo), B.white !== false && !C(cfg).light);
    if (cfg.tpl === "sosyal" && cfg.soc && cfg.soc.img) S.evImg = await loadImg(cfg.soc.img);
    S.icons = {}; for (const [k, u] of Object.entries(cfg.icons || {})) { const im = u && await loadImg(u); if (im) S.icons[k] = im; }
    if (cfg.theme === "oto") { const im = (S.films.find(f => f.img) || {}).img || S.evImg; cfg._auto = im ? sampleTheme(im) : null; }
    const d = dims(cfg); S.dims = d;
    S.canvas = document.createElement("canvas"); S.canvas.width = d.W; S.canvas.height = d.H;
    S.work = cfg.rot ? Object.assign(document.createElement("canvas"), { width: d.cw, height: d.ch }) : S.canvas;
    S.start = async () => { S.playing = true; if (cfg.tpl === "vitrin") { vitrinPlay(S, 0); } else await Promise.all(S.films.filter(f => f.vid).map(f => { f.vid.currentTime = 0; return f.vid.play().catch(() => {}); })); };
    S.seek = async frac => { await Promise.all(S.films.filter(f => f.vid).map(f => new Promise(r => { f.vid.pause(); const to = (f.vid.duration || 10) * frac; if (Math.abs(f.vid.currentTime - to) < .05) return r(); f.vid.onseeked = () => r(); f.vid.currentTime = to; setTimeout(r, 4000); }))); };
    S.stop = () => { S.films.forEach(f => { if (f.vid) { f.vid.pause(); f.vid.removeAttribute("src"); f.vid.load(); f.vid.remove(); } }); };
    S.draw = t => {
      setFont(cfg); MINF = 1e9; S.hits = []; ICONS = S.icons || {}; LNOTE = cfg.lateNote || ""; NOWM = cfg.live ? (() => { const d = new Date(); let v = d.getHours() * 60 + d.getMinutes(); if (v < 300) v += 1440; return v; })() : null;
      const g = S.work.getContext("2d"), bw = d.bw, bh = d.bh, c = C(cfg); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const k = S.work.width / bw; g.scale(k, k);
      paintBg(g, cfg, bw, bh);
      const m = clamp(+cfg.safe || 0, 0, 10) / 100; if (m) { g.translate(bw * m, bh * m); g.scale(1 - 2 * m, 1 - 2 * m); }
      // v5.6: hikâyede güvenli alan (üst ve alt şeritlere yazı konmaz; görseller tam alana taşabilir)
      const so = cfg.soc || {}, SF = cfg.tpl === "sosyal" && so.safe !== false && SOS().SAFE && SOS().SAFE[so.size], st = SF ? Math.round(bh * SF[0]) : 0, sb = SF ? Math.round(bh * SF[1]) : 0;
      S.t = t; S.full = { fy: -st, fh: bh }; if (st) g.translate(0, st);
      let H = bh - st - sb; if (B.on) { const band = Math.round(bh * (bh > bw ? .055 : .085)); if (B.pos === "ust") { brandBand(g, S, bw, band); g.translate(0, band); S.full.fy -= band; } else { g.save(); g.translate(0, H - band); brandBand(g, S, bw, band); g.restore(); } H -= band; }
      g.save(); g.beginPath(); g.rect(0, 0, bw, H); g.clip();
      if (cfg.tpl === "dikey") card(g, S, S.films[0] || {}, bw, H, true); else if (cfg.tpl === "izgara") izgara(g, S, bw, H); else if (cfg.tpl === "vitrin") { vitrinPlay(S, t); vitrin(g, S, t, bw, H); } else if (cfg.tpl === "program" || (cfg.tpl === "sosyal" && cfg.vz)) program(g, S, bw, H); else if (cfg.tpl === "sosyal") { if (typeof ESOS !== "undefined") ESOS.draw(g, S, bw, H); } else card(g, S, S.films[0] || {}, bw, H, false);
      g.restore(); g.restore();
      // v5.8.2: TV kenar payı önizlemede kesik çizgiyle (dosyaya girmez)
      if (cfg.guides && m) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.scale(k, k); g.setLineDash([bw * .01, bw * .008]); g.lineWidth = Math.max(2, bw * .0018); g.strokeStyle = "rgba(255,255,255,.75)"; g.strokeRect(bw * m, bh * m, bw * (1 - 2 * m), bh * (1 - 2 * m)); g.setLineDash([]); g.restore(); }
      if (cfg.guides && SF) { g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.scale(k, k); g.setLineDash([bw * .012, bw * .01]); g.lineWidth = Math.max(2, bw * .002); g.strokeStyle = "rgba(255,255,255,.7)";
        for (const y of [st, bh - sb]) { g.beginPath(); g.moveTo(0, y); g.lineTo(bw, y); g.stroke(); } g.setLineDash([]); g.fillStyle = "rgba(0,0,0,.28)"; g.fillRect(0, 0, bw, st); g.fillRect(0, bh - sb, bw, sb);
        text(g, "Güvenli alan dışı (uygulama arayüzü)", bw / 2, st / 2, { size: bw * .026, weight: 700, color: "rgba(255,255,255,.85)", align: "center", base: "middle" }); g.restore(); }
      S.minFont = MINF < 1e9 ? MINF : 0;
      if (cfg.rot) { const o = S.canvas.getContext("2d"); o.save(); o.setTransform(1, 0, 0, 1, 0, 0); if (cfg.rot === "ccw") { o.translate(0, S.canvas.height); o.rotate(-Math.PI / 2); } else { o.translate(S.canvas.width, 0); o.rotate(Math.PI / 2); } o.drawImage(S.work, 0, 0); o.restore(); }
    };
    /** önizleme / canlı ekran: saat, ad, yaş ve afiş odağı yenilenir (video baştan yüklenmez) */
    S.update = c2 => { if (c2.vz) cfg.vz = c2.vz; for (const f of S.films) { const n = (c2.films || []).find(x => x.key === f.key); if (n) { f.groups = n.groups; f.name = n.name; f.age = n.age; if (n.focus != null) f.focus = n.focus; if (n.fx != null) f.fx = n.fx; if (n.zoom != null) f.zoom = n.zoom; } } };
    return S;
  }
  /** fragmandaki siyah bantları bulur (üst / alt oran) */
  async function detectBars(url) {
    const host = document.body, v = await loadVid(url, host); if (!v) return null;
    const cv = document.createElement("canvas"), W = 160, H = Math.max(2, Math.round(160 * v.videoHeight / v.videoWidth)); cv.width = W; cv.height = H; const g = cv.getContext("2d", { willReadFrequently: true });
    let top = 1, bot = 1;
    for (const fr of [.2, .4, .6, .8]) { await new Promise(r => { v.onseeked = r; v.currentTime = (v.duration || 10) * fr; setTimeout(r, 3000); }); g.drawImage(v, 0, 0, W, H); const d = g.getImageData(0, 0, W, H).data;
      const dark = y => { let s = 0; for (let x = 0; x < W; x++) { const i = (y * W + x) * 4; s += d[i] + d[i + 1] + d[i + 2]; } return s / (W * 3) < 22; };
      let t = 0; while (t < H / 2 && dark(t)) t++; let b = 0; while (b < H / 2 && dark(H - 1 - b)) b++; top = Math.min(top, t / H); bot = Math.min(bot, b / H); }
    const info = { w: v.videoWidth, h: v.videoHeight, dur: v.duration }; v.removeAttribute("src"); v.load(); v.remove();
    const r = x => x > .04 ? Math.round(x * 1000) / 1000 : 0; return { t: r(top), b: r(bot), ...info };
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
  const H = { langS, text, wrap, rrect, tag, ageBadge, badgeRow, badgeW, cwIcon, drawFit, upper, clamp, C, A, inset, stars, timeChip, nCw, font: (w, s, disp) => `${disp ? DW : w} ${s}px ${disp ? DFONT : FONT}`, setF, track, rgba, blurBg, floatImg, srcRect, allT, rowsOf, paintBg };
  return { H, THEME: theme, dims, base, scene, detectBars, rects, ratioName, fontOK, BLOCKS, LAY_DEF, PRESETS, FONTS, GRID, COMPS };
})();
