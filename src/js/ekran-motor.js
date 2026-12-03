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
  let FONT = '"Segoe UI",Bahnschrift,Arial,sans-serif', MINF = 1e9;
  const setFont = cfg => { FONT = `"${String(cfg.font || "Segoe UI").replace(/"/g, "")}","Segoe UI",Arial,sans-serif`; };

  /** temel çizim boyutu (1080p sınıfı): oran ve yön */
  function base(cfg) {
    const port = cfg.tpl === "dikey" || ((cfg.tpl === "vitrin" || cfg.tpl === "program") && cfg.vdir === "dikey");
    let a = 1920, b = cfg.ratio === "1610" ? 1200 : 1080; if (cfg.ratio === "43") a = 1440;
    if (cfg.ratio === "ozel") { const x = Math.round(+cfg.cw || 0), y = Math.round(+cfg.ch || 0); if (x >= 320 && y >= 320) { a = Math.min(2160, Math.max(x, y)); b = Math.max(320, Math.min(x, y) * a / Math.max(x, y)); } }
    a = Math.round(a / 2) * 2; b = Math.round(b / 2) * 2; return port ? [b, a] : [a, b];
  }
  /** çıktı boyutu: döndürülmüş dikey → yatay dosya */
  function dims(cfg) { const [w, h] = base(cfg), s = cfg.res === "720" ? 2 / 3 : 1; const W = Math.round(w * s / 2) * 2, H = Math.round(h * s / 2) * 2; return cfg.rot ? { W: H, H: W, cw: W, ch: H, bw: w, bh: h } : { W, H, cw: W, ch: H, bw: w, bh: h }; }
  const C = cfg => cfg.look === "acik" ? { bg: "#f2f1ee", fg: "#141414", mute: "#555", band: "#ffffff", line: "#d8d6d0", ink: "#fff" } : { bg: "#0b0b0d", fg: "#ffffff", mute: "#b9b9b9", band: "#151518", line: "#2a2a2e", ink: "#fff" };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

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
  /** küçük tuvale çizilip büyütülen kopya = ucuz bulanık arka plan */
  const tiny = document.createElement("canvas"); tiny.width = 32; tiny.height = 18;
  function srcSize(s) { return s ? (s.videoWidth ? [s.videoWidth, s.videoHeight] : [s.naturalWidth || s.width, s.naturalHeight || s.height]) : [0, 0]; }
  /** kaynak kırpma: siyah bantlar (oran olarak) */
  function srcRect(s, crop) { const [w, h] = srcSize(s), t = crop ? Math.round(h * (crop.t || 0)) : 0, b = crop ? Math.round(h * (crop.b || 0)) : 0; return [0, t, w, Math.max(1, h - t - b)]; }
  function drawFit(g, s, x, y, w, h, mode, focus = 50, crop, fx = 50) {
    if (!s || w < 2 || h < 2) return false; const [sx, sy, sw, sh] = srcRect(s, crop); if (!sw || !sh) return false;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (mode === "doldur") { const k = Math.max(w / sw, h / sh), dw = sw * k, dh = sh * k; g.drawImage(s, sx, sy, sw, sh, x + (w - dw) * (fx / 100), y + (h - dh) * (focus / 100), dw, dh); }
    else {
      const tg = tiny.getContext("2d"); tg.drawImage(s, sx, sy, sw, sh, 0, 0, 32, 18); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "low";
      const kc = Math.max(w / 32, h / 18); g.drawImage(tiny, x + (w - 32 * kc) / 2, y + (h - 18 * kc) / 2, 32 * kc, 18 * kc); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, y, w, h);
      g.imageSmoothingQuality = "high"; const k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k; g.drawImage(s, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }
    g.restore(); return true;
  }
  /* ---------- yazı ---------- */
  const track = s => { if (s < MINF) MINF = s; };
  function fitFont(g, text, maxW, size, weight = 800, min = 10) { let s = size; g.font = `${weight} ${s}px ${FONT}`; while (s > min && g.measureText(text).width > maxW) { s *= .94; g.font = `${weight} ${s}px ${FONT}`; } return s; }
  /** satırlara böler (en çok n satır), sığdırır */
  function wrap(g, text, maxW, size, weight, n) {
    let s = size;
    for (let it = 0; it < 40; it++) { g.font = `${weight} ${s}px ${FONT}`; const words = String(text).split(/\s+/), lines = []; let cur = "";
      for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } } if (cur) lines.push(cur);
      if (lines.length <= n && lines.every(l => g.measureText(l).width <= maxW)) return { lines, s }; s *= .92; }
    return { lines: [String(text)], s };
  }
  function text(g, t, x, y, { size = 40, weight = 800, color = "#fff", align = "left", base = "alphabetic", maxW, spacing } = {}) {
    if (!t) return size; if (maxW) size = fitFont(g, t, maxW, size, weight); g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = base; track(size);
    if (spacing && "letterSpacing" in g) g.letterSpacing = spacing + "px"; g.fillText(t, x, y); if ("letterSpacing" in g) g.letterSpacing = "0px"; return size;
  }
  function rrect(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /** salon etiketi: sağa bakan ok biçimli kutu (yanındaki saatleri işaret eder) */
  function tag(g, x, y, w, h, r) { const p = Math.min(h * .32, w * .2); g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - p, y); g.lineTo(x + w, y + h / 2); g.lineTo(x + w - p, y + h); g.lineTo(x + r, y + h); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /** yaş derecelendirmesi rozeti */
  function ageBadge(g, age, cx, cy, r) {
    if (!age || r < 6) return; const a = String(age), gen = /genel/i.test(a);
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); g.lineWidth = r * .14; g.strokeStyle = "#141414"; g.beginPath(); g.arc(cx, cy, r * .86, 0, Math.PI * 2); g.stroke();
    if (gen) { text(g, "GENEL", cx, cy - r * .06, { size: r * .42, weight: 900, color: "#141414", align: "center", base: "middle", maxW: r * 1.5 }); text(g, "İZLEYİCİ", cx, cy + r * .38, { size: r * .26, weight: 800, color: "#141414", align: "center", base: "middle", maxW: r * 1.4 }); }
    else text(g, a.replace(/\s+/g, ""), cx, cy + r * .04, { size: r * .78, weight: 900, color: "#141414", align: "center", base: "middle", maxW: r * 1.45 });
    g.restore();
  }
  const upper = s => String(s || "").toLocaleUpperCase("tr-TR");
  const rowsOf = f => (f.groups || []).filter(r => (r.times || []).length);

  /* ---------- salon ve saatler ---------- */
  /** geniş bant: her satırda solda ok biçimli salon etiketi (altında dil), sağında saatler; çok satırda iki sütun */
  function drawSched(g, f, x, y, w, h, c, acc, { band = true, line = true } = {}) {
    if (band) { g.fillStyle = c.band; g.fillRect(x, y, w, h); }
    if (line) { g.fillStyle = acc; g.fillRect(x, y, w, Math.max(3, h * .025)); }
    const rows = rowsOf(f); if (!rows.length) return;
    const pad = clamp(Math.min(w, h) * .07, 6, 30), ix = x + pad, iy = y + pad + (line ? h * .02 : 0), iw = w - 2 * pad, ih = h - 2 * pad - (line ? h * .02 : 0);
    const cols = rows.length >= 4 && iw >= 800 ? 2 : 1, nr = Math.ceil(rows.length / cols), cgap = pad * 1.5, colw = (iw - (cols - 1) * cgap) / cols, rh = ih / nr;
    rows.forEach((r, i) => {
      const rx = ix + Math.floor(i / nr) * (colw + cgap), ry = iy + (i % nr) * rh, bh = Math.min(rh * .84, 190), by = ry + (rh - bh) / 2;
      const lw = Math.min(colw * .36, bh * 3.4), hall = upper(r.short && colw < 500 ? r.short : r.hall), lang = upper(r.lang);
      g.fillStyle = acc; tag(g, rx, by, lw, bh, Math.min(10, bh * .12)); g.fill();
      const tw0 = lw - bh * .32 - bh * .22;
      if (lang && bh >= 44) { text(g, hall, rx + bh * .2, by + bh * .47, { size: bh * .38, weight: 900, color: c.ink, maxW: tw0 }); text(g, lang, rx + bh * .2, by + bh * .82, { size: bh * .22, weight: 800, color: "rgba(255,255,255,.88)", maxW: tw0 }); }
      else text(g, lang ? `${hall} · ${lang}` : hall, rx + bh * .2, by + bh / 2, { size: bh * .4, weight: 900, color: c.ink, base: "middle", maxW: tw0 });
      // saatler: tek satıra sığmazsa iki satır; yine sığmazsa küçülür
      const tx = rx + lw + Math.max(10, bh * .25), tw = rx + colw - tx, T = r.times;
      const lay1 = sz => { g.font = `800 ${sz}px ${FONT}`; const gp = sz * .55; return T.reduce((a, t) => a + g.measureText(t).width, 0) + gp * (T.length - 1); };
      let sz = Math.min(bh * .62, 120), lines = [T];
      if (lay1(sz) > tw && T.length > 2 && bh >= 70) { const h2 = Math.ceil(T.length / 2); lines = [T.slice(0, h2), T.slice(h2)]; sz = Math.min(bh * .4, 90); }
      const widest = () => Math.max(...lines.map(L => { g.font = `800 ${sz}px ${FONT}`; return L.reduce((a, t) => a + g.measureText(t).width, 0) + sz * .55 * (L.length - 1); }));
      while (sz > 8 && widest() > tw) sz *= .95;
      g.font = `800 ${sz}px ${FONT}`; g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "middle"; track(sz);
      lines.forEach((L, li) => { let cx = tx; const cy = lines.length === 1 ? by + bh / 2 : by + bh * (li === 0 ? .27 : .75);
        L.forEach(t => { g.fillText(t, cx, cy); cx += g.measureText(t).width + sz * .55; }); });
    });
  }
  /** dar sütun: salon (etiket), dil, alt alta saatler; saat çoğaldıkça küçülür, sığmazsa iki sütun */
  function sideSched(g, f, x, y, w, h, c, acc) {
    const rows = rowsOf(f); if (!rows.length) return;
    const pad = clamp(w * .06, 4, 16), iw = w - 2 * pad, ih = h - 2 * pad;
    // salon ve dil tam satır; saatler tek sütun, sığmazsa ikişerli (soldan sağa, yukarıdan aşağı okunur)
    const build = two => { const L = []; for (const r of rows) { L.push({ t: [upper(r.short || r.hall)], k: "h" }); if (r.lang) L.push({ t: [upper(r.lang)], k: "l" });
      for (let i = 0; i < r.times.length; i += two ? 2 : 1) L.push({ t: r.times.slice(i, i + (two ? 2 : 1)), k: "t" }); } return L; };
    let L = build(false), lh = ih / L.length; if (lh < iw * .2 && rows.some(r => r.times.length > 1)) { L = build(true); lh = ih / L.length; }
    lh = Math.min(lh, iw * .42); const top = y + pad + (ih - lh * L.length) / 2, cx = x + pad + iw / 2;
    L.forEach((e, i) => { const cy = top + i * lh + lh / 2;
      if (e.k === "h") { g.fillStyle = acc; rrect(g, cx - iw * .46, cy - lh * .44, iw * .92, lh * .88, Math.min(8, lh * .2)); g.fill(); text(g, e.t[0], cx, cy, { size: lh * .62, weight: 900, color: c.ink, align: "center", base: "middle", maxW: iw * .84 }); }
      else if (e.k === "l") text(g, e.t[0], cx, cy, { size: lh * .5, weight: 800, color: c.mute, align: "center", base: "middle", maxW: iw * .94 });
      else if (e.t.length === 1) text(g, e.t[0], cx, cy, { size: lh * .74, weight: 800, color: c.fg, align: "center", base: "middle", maxW: iw * .94 });
      else e.t.forEach((t, j) => text(g, t, x + pad + iw * (j ? .75 : .25), cy, { size: lh * .74, weight: 800, color: c.fg, align: "center", base: "middle", maxW: iw * .47 })); });
  }
  /** tek satırlık kısa saat yazısı (bant içinde): "S4 11:00 14:30 · S2 20:00" */
  const shortTimes = f => rowsOf(f).map(r => `${r.short || r.hall}${r.lang ? " " + upper(r.lang).slice(0, 3) : ""}  ${r.times.join("  ")}`).join("   ·   ");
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
    const K = clamp(+S.cfg.titleK || 100, 50, 160) / 100, ln = Math.max(4, Math.min(r.h * .05, 9)), pad = Math.max(16, r.w * .035), ar = age && f.age ? Math.min(r.h * .34, 86) : 0;
    const maxW = r.w - 2 * pad - (ar ? ar * 2 + pad * .6 : 0), w = wrap(g, upper(f.name), maxW, Math.min(r.h * .44, 130) * K, 900, r.h > 150 ? 2 : 1);
    const room = (r.h - ln) * .84; if (w.lines.length * w.s * 1.08 > room) w.s = room / (w.lines.length * 1.08);
    g.font = `900 ${w.s}px ${FONT}`; g.fillStyle = c.fg; g.textAlign = "center"; g.textBaseline = "middle"; track(w.s);
    const cx = r.x + pad + maxW / 2, cy = r.y + (r.h - ln) / 2; w.lines.forEach((l, i) => g.fillText(l, cx, cy + (i - (w.lines.length - 1) / 2) * w.s * 1.05));
    if (ar) ageBadge(g, f.age, r.x + r.w - pad - ar, cy, ar);
    g.fillStyle = acc; g.fillRect(r.x + pad * .6, r.y + r.h - ln, r.w - pad * 1.2, ln);
  }
  function card(g, S, f, W, H, port) {
    const c = C(S.cfg), acc = S.cfg.accent || "#c8102e", lay = (S.cfg.lay || {})[port ? "dikey" : "yatay"] || LAY_DEF[port ? "dikey" : "yatay"], R = rects(lay, W, H, port);
    g.fillStyle = c.bg; g.fillRect(0, 0, W, H);
    for (const [k, r] of Object.entries(R)) {
      if (k === "fragman") { if (!drawFit(g, f.vid, r.x, r.y, r.w, r.h, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, r.x, r.y, r.w, r.h, "sigdir", f.focus, null, f.fx) || placeholder(g, r.x, r.y, r.w, r.h, c, "Fragman"); }
      else if (k === "afis") { if (!drawFit(g, f.img, r.x, r.y, r.w, r.h, S.cfg.posterFit, f.focus, null, f.fx)) placeholder(g, r.x, r.y, r.w, r.h, c, "Afiş"); hit(g, S, f, r); }
      else if (k === "saat") { const side = !port && lay.aside === "saat"; g.fillStyle = c.band; g.fillRect(r.x, r.y, r.w, r.h); if (side) { g.fillStyle = acc; g.fillRect(lay.side === "R" ? r.x : r.x + r.w - 6, r.y, 6, r.h); sideSched(g, f, r.x + 6, r.y, r.w - 12, r.h, c, acc); } else drawSched(g, f, r.x, r.y, r.w, r.h, c, acc); }
      else if (k === "ad") title(g, S, f, r, c, acc, true);
    }
    if (!R.ad && f.age) { const t = R.afis || R.fragman; if (t) { const ar = Math.min(t.w, t.h) * .09; ageBadge(g, f.age, t.x + t.w - ar * 1.4, t.y + ar * 1.4, ar); } }
    S.rects = R;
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
    const st = shortTimes(f), ar = f.age ? bh * .26 : 0;
    text(g, upper(f.name), x + 14, by + bh * (st ? .42 : .6), { size: bh * (st ? .3 : .38), weight: 900, color: "#fff", maxW: w - 28 - ar * 2.4 });
    if (st) text(g, st, x + 14, by + bh * .82, { size: bh * .25, weight: 800, color: "#fff", maxW: w - 28 });
    if (ar) ageBadge(g, f.age, x + w - ar * 1.3, by + bh * .4, ar);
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
      const nm = wrap(g, upper(f.name), rw - 26, Math.min(ch * .13, 46), 900, 3), nh = nm.lines.length * nm.s * 1.08 + 18, ar = f.age ? Math.min(ch * .08, 26) : 0;
      g.font = `900 ${nm.s}px ${FONT}`; g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "top"; track(nm.s); nm.lines.forEach((l, i) => g.fillText(l, rx + 16, y + 10 + i * nm.s * 1.08));
      if (ar) ageBadge(g, f.age, x + vw - ar * 1.4, vy + ar * 1.4, ar);
      sideSched(g, f, rx + 5, y + nh, rw - 5, ch - nh, c, acc);
    } else {                                    // 4'lü / 9'lu: hücre 16:9 → fragman tam hücre, bilgi alta bindirilir
      if (!drawFit(g, f.vid, x, y, cw, ch, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, x, y, cw, ch, "sigdir", f.focus, null, f.fx) || placeholder(g, x, y, cw, ch, c, "Fragman");
      overBand(g, f, x, y, cw, ch, c, acc);
    }
    g.restore();
  }
  function izgara(g, S, W, H) {
    const c = C(S.cfg), acc = S.cfg.accent || "#c8102e", n = GRID[+S.cfg.grid] ? +S.cfg.grid : 6, [cols, rows] = GRID[n], gap = 8, emp = S.cfg.empty || "ortala";
    g.fillStyle = c.bg; g.fillRect(0, 0, W, H);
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
    const c = C(S.cfg), dy = H - Math.max(14, H * .012); for (let k = 0; k < n; k++) { g.beginPath(); g.arc(W / 2 - (n - 1) * 14 + k * 28, dy, 7, 0, Math.PI * 2); g.fillStyle = k === i ? (S.cfg.accent || "#c8102e") : c.line; g.fill(); }
  }
  /** vitrinde yalnızca görünen filmlerin fragmanı oynar (zayıf bilgisayar için) */
  function vitrinPlay(S, t) { const n = S.films.length, sl = Math.max(3, +S.cfg.slide || 8), i = Math.floor((t % (sl * n)) / sl), nx = (i + 1) % n;
    S.films.forEach((f, k) => { if (!f.vid) return; const on = k === i || k === nx; if (on && f.vid.paused) f.vid.play().catch(() => {}); else if (!on && !f.vid.paused) { f.vid.pause(); f.vid.currentTime = 0; } }); }
  /* ---------- v5.3: vizyon programı (metin odaklı) ---------- */
  /** filmler sütunlara dağıtılır; sütun sayısı en büyük yazıyı verecek şekilde seçilir. Gece seansları vurgu renginde ve * ile */
  function program(g, S, W, H) {
    const c = C(S.cfg), acc = S.cfg.accent || "#c8102e", P = S.cfg.vz || { films: [] }, port = H > W, K = clamp(+S.cfg.titleK || 100, 50, 160) / 100;
    g.fillStyle = c.bg; g.fillRect(0, 0, W, H);
    const pad = Math.round(Math.min(W, H) * .035), hh = Math.round(H * (port ? .09 : .13)), ln = Math.max(4, Math.round(hh * .06));
    g.fillStyle = c.band; g.fillRect(0, 0, W, hh); g.fillStyle = acc; g.fillRect(0, hh - ln, W, ln);
    if (port) { text(g, P.title || "VİZYON PROGRAMI", W / 2, hh * .4, { size: hh * .36, weight: 900, color: c.fg, align: "center", base: "middle", maxW: W - 2 * pad, spacing: 2 });
      text(g, P.sub || "", W / 2, hh * .76, { size: hh * .2, weight: 700, color: c.mute, align: "center", base: "middle", maxW: W - 2 * pad }); }
    else { const s1 = text(g, P.title || "VİZYON PROGRAMI", pad, hh * .5, { size: hh * .4, weight: 900, color: c.fg, base: "middle", maxW: W * .55, spacing: 2 });
      text(g, P.sub || "", W - pad, hh * .5, { size: Math.min(hh * .27, s1 * .8), weight: 800, color: c.mute, align: "right", base: "middle", maxW: W * .4 }); }
    const fn = P.note ? Math.round(H * (port ? .03 : .045)) : 0, top = hh + pad * .8, bot = H - pad * .6 - fn, bh = bot - top, Fs = P.films || [];
    if (!Fs.length) { text(g, "Programda seans yok", W / 2, top + bh / 2, { size: H * .05, weight: 700, color: c.mute, align: "center", base: "middle" }); return; }
    // genişlik ihtiyacı (birim yazı boyu 1 için)
    g.font = `800 100px ${FONT}`; const tw = t => g.measureText(t).width / 100;
    const needW = f => Math.max(...f.groups.map(r => 2.9 + [...r.times, ...r.late.map(t => t + "*")].reduce((a, t) => a + tw(t) * .8 + .5, 0) + (r.lang ? tw(r.lang) * .45 + .6 : 0)), 6);
    const units = f => 1.12 + (f.meta ? .62 : 0) + f.groups.length * 1.08 + .5;
    let best = null;
    for (let cols = 1; cols <= (port ? 2 : 3); cols++) {
      if (cols > Fs.length) break; const tot = Fs.reduce((a, f) => a + units(f), 0), cl = [[]]; let acc2 = 0;
      Fs.forEach((f, i) => { const u = units(f); if (cl.length < cols && acc2 > 0 && acc2 + u / 2 > tot / cols * cl.length) cl.push([]); cl[cl.length - 1].push(f); acc2 += u; });
      const gap = pad * 1.2, cw = (W - 2 * pad - (cl.length - 1) * gap) / cl.length, mu = Math.max(...cl.map(L => L.reduce((a, f) => a + units(f), 0)));
      const u = Math.min(bh / mu, cw / Math.max(...Fs.map(needW)), H * (port ? .045 : .075));
      if (!best || u > best.u * 1.02) best = { u, cl, cw, gap };
    }
    const { u, cl, cw, gap } = best;
    cl.forEach((L, ci) => {
      const x0 = pad + ci * (cw + gap); let y = top;
      if (ci) { g.fillStyle = c.line; g.fillRect(x0 - gap / 2 - 1, top, 2, bh); }
      L.forEach((f, fi) => {
        if (fi) { g.fillStyle = c.line; g.fillRect(x0, y - u * .26, cw, Math.max(1, u * .03)); }
        const ar = f.age ? u * .46 : 0, nw = f.isNew ? u * 2.1 : 0;
        const ns = text(g, String(f.name || "").toLocaleUpperCase("tr-TR"), x0, y + u * .5, { size: u * 1.0 * K, weight: 900, color: c.fg, base: "middle", maxW: cw - ar * 2.4 - nw - u * .3 });
        g.font = `900 ${ns}px ${FONT}`; let ex = x0 + Math.min(g.measureText(String(f.name || "").toLocaleUpperCase("tr-TR")).width, cw - ar * 2.4 - nw) + u * .3;
        if (f.isNew) { g.fillStyle = acc; rrect(g, ex, y + u * .5 - u * .3, u * 1.8, u * .6, u * .12); g.fill(); text(g, "YENİ", ex + u * .9, y + u * .52, { size: u * .36, weight: 900, color: c.ink, align: "center", base: "middle" }); ex += u * 2.1; }
        if (ar) ageBadge(g, f.age, Math.min(ex + ar, x0 + cw - ar), y + u * .5, ar);
        y += u * 1.12;
        if (f.meta) { text(g, f.meta.toLocaleUpperCase("tr-TR"), x0, y + u * .26, { size: u * .44, weight: 700, color: c.mute, base: "middle", maxW: cw }); y += u * .62; }
        for (const r of f.groups) {
          const th = u * .82, tgw = u * 2.5, cy = y + u * .5;
          g.fillStyle = acc; tag(g, x0, cy - th / 2, tgw, th, Math.min(8, th * .14)); g.fill();
          text(g, String(r.short || r.hall || "").toLocaleUpperCase("tr-TR"), x0 + tgw * .42, cy, { size: th * .5, weight: 900, color: c.ink, align: "center", base: "middle", maxW: tgw * .7 });
          let tx = x0 + tgw + u * .4; const sz = u * .8; g.textBaseline = "middle"; g.textAlign = "left"; track(sz);
          for (const t of r.times) { g.font = `800 ${sz}px ${FONT}`; g.fillStyle = c.fg; g.fillText(t, tx, cy); tx += g.measureText(t).width + u * .5; }
          for (const t of r.late) { g.font = `800 ${sz}px ${FONT}`; g.fillStyle = acc; g.fillText(t + "*", tx, cy); tx += g.measureText(t + "*").width + u * .5; }
          if (r.lang) text(g, String(r.lang).toLocaleUpperCase("tr-TR"), tx + u * .1, cy, { size: u * .36, weight: 700, color: c.mute, base: "middle", maxW: Math.max(u, x0 + cw - tx) });
          y += u * 1.08;
        }
        y += u * .5;
      });
    });
    if (P.note) text(g, P.note, pad, H - pad * .6 - fn / 2, { size: fn * .62, weight: 700, color: acc, base: "middle", maxW: W - 2 * pad });
  }
  /* ---------- kimlik bandı ---------- */
  function brandBand(g, S, W, bh) {
    const c = C(S.cfg), acc = S.cfg.accent || "#c8102e", B = S.cfg.brand || {}, L = S.logo, top = B.pos === "ust";
    g.fillStyle = c.band; g.fillRect(0, 0, W, bh); g.fillStyle = acc; g.fillRect(0, top ? bh - 5 : 0, W, 5);
    const pad = bh * .3; let x = pad;
    if (L) { const k = Math.min(bh * .62 / L.height, W * .3 / L.width); g.drawImage(L, x, (bh - L.height * k) / 2, L.width * k, L.height * k); x += L.width * k + pad; }
    text(g, upper(B.name || ""), x, bh / 2, { size: bh * .36, weight: 900, color: c.fg, base: "middle", maxW: W * (B.sub ? .66 : .9) - x });
    if (B.sub) text(g, B.sub, W - pad, bh / 2, { size: bh * .3, weight: 700, color: c.mute, align: "right", base: "middle", maxW: W * .3 });
  }

  /* ---------- sahne ---------- */
  async function scene(cfg, host) {
    const S = { cfg, films: [], host, hits: [], rects: null, empty: 0 };
    const list = cfg.tpl === "program" ? [] : cfg.tpl === "izgara" ? cfg.films.slice(0, GRID[+cfg.grid] ? +cfg.grid : 6) : cfg.tpl === "vitrin" ? cfg.films : cfg.films.slice(0, 1);
    S.films = await Promise.all(list.map(async f => ({ ...f, img: await loadImg(f.poster), vid: cfg.tpl === "izgara" && cfg.cell && cfg.cell !== "fragman" ? null : await loadVid(f.trailer, host) })));
    const B = cfg.brand || {}; if ((B.on || cfg.empty === "logo") && B.logo) S.logo = logoCanvas(await loadImg(B.logo), B.white !== false);
    const d = dims(cfg); S.dims = d;
    S.canvas = document.createElement("canvas"); S.canvas.width = d.W; S.canvas.height = d.H;
    S.work = cfg.rot ? Object.assign(document.createElement("canvas"), { width: d.cw, height: d.ch }) : S.canvas;
    S.start = async () => { if (cfg.tpl === "vitrin") { vitrinPlay(S, 0); } else await Promise.all(S.films.filter(f => f.vid).map(f => { f.vid.currentTime = 0; return f.vid.play().catch(() => {}); })); };
    S.seek = async frac => { await Promise.all(S.films.filter(f => f.vid).map(f => new Promise(r => { f.vid.pause(); const to = (f.vid.duration || 10) * frac; if (Math.abs(f.vid.currentTime - to) < .05) return r(); f.vid.onseeked = () => r(); f.vid.currentTime = to; setTimeout(r, 4000); }))); };
    S.stop = () => { S.films.forEach(f => { if (f.vid) { f.vid.pause(); f.vid.removeAttribute("src"); f.vid.load(); f.vid.remove(); } }); };
    S.draw = t => {
      setFont(cfg); MINF = 1e9; S.hits = [];
      const g = S.work.getContext("2d"), bw = d.bw, bh = d.bh, c = C(cfg); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const k = S.work.width / bw; g.scale(k, k);
      g.fillStyle = c.bg; g.fillRect(0, 0, bw, bh);
      const m = clamp(+cfg.safe || 0, 0, 10) / 100; if (m) { g.translate(bw * m, bh * m); g.scale(1 - 2 * m, 1 - 2 * m); }
      let H = bh; if (B.on) { const band = Math.round(bh * (bh > bw ? .055 : .085)); if (B.pos === "ust") { brandBand(g, S, bw, band); g.translate(0, band); } else { g.save(); g.translate(0, bh - band); brandBand(g, S, bw, band); g.restore(); } H = bh - band; }
      g.save(); g.beginPath(); g.rect(0, 0, bw, H); g.clip();
      if (cfg.tpl === "dikey") card(g, S, S.films[0] || {}, bw, H, true); else if (cfg.tpl === "izgara") izgara(g, S, bw, H); else if (cfg.tpl === "vitrin") { vitrinPlay(S, t); vitrin(g, S, t, bw, H); } else if (cfg.tpl === "program") program(g, S, bw, H); else card(g, S, S.films[0] || {}, bw, H, false);
      g.restore(); g.restore();
      S.minFont = MINF < 1e9 ? MINF : 0;
      if (cfg.rot) { const o = S.canvas.getContext("2d"); o.save(); o.setTransform(1, 0, 0, 1, 0, 0); if (cfg.rot === "ccw") { o.translate(0, S.canvas.height); o.rotate(-Math.PI / 2); } else { o.translate(S.canvas.width, 0); o.rotate(Math.PI / 2); } o.drawImage(S.work, 0, 0); o.restore(); }
    };
    /** önizleme / canlı ekran: saat, ad, yaş ve afiş odağı yenilenir (video baştan yüklenmez) */
    S.update = c2 => { if (c2.vz) cfg.vz = c2.vz; for (const f of S.films) { const n = (c2.films || []).find(x => x.key === f.key); if (n) { f.groups = n.groups; f.name = n.name; f.age = n.age; if (n.focus != null) f.focus = n.focus; if (n.fx != null) f.fx = n.fx; } } };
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
  return { dims, base, scene, detectBars, rects, ratioName, fontOK, BLOCKS, LAY_DEF, PRESETS, FONTS, GRID };
})();
