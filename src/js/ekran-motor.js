/* ===== v5: ekran içerikleri çizim motoru (uygulama ve canlı ekran penceresi ortak kullanır) =====
   cfg = { tpl: dikey|yatay|izgara|vitrin, res: "1080"|"720", rot, look: koyu|acik, accent, grid: 3|6|9, slide (sn), dur (sn),
           films: [{ name, age, dur, poster (url), trailer (url), crop:{t,b}, focus (0-100), groups:[{ hall, short, lang, times:[] }], text }],
           posterFit: sigdir|doldur, trailerFit: sigdir|doldur, brand } */
const EM = (() => {
  const BASE = { dikey: [1080, 1920], yatay: [1920, 1080], izgara: [1920, 1080], vitrin: [1920, 1080] };
  const FONT = '"Segoe UI",Bahnschrift,Arial,sans-serif';
  /** çıktı boyutu: döndürülmüş dikey → yatay dosya */
  function dims(cfg) { const [w, h] = BASE[cfg.tpl] || BASE.yatay, s = cfg.res === "720" ? 2 / 3 : 1; const W = Math.round(w * s / 2) * 2, H = Math.round(h * s / 2) * 2; return cfg.rot ? { W: H, H: W, cw: W, ch: H } : { W, H, cw: W, ch: H }; }
  const C = cfg => cfg.look === "acik" ? { bg: "#f2f1ee", fg: "#141414", mute: "#555", band: "#ffffff", line: "#d8d6d0" } : { bg: "#0b0b0d", fg: "#ffffff", mute: "#b9b9b9", band: "#151518", line: "#2a2a2e" };
  /* ---------- kaynaklar ---------- */
  function loadImg(url) { return new Promise(r => { if (!url) return r(null); const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => r(i); i.onerror = () => r(null); i.src = url; }); }
  function loadVid(url, host) {
    return new Promise(r => { if (!url) return r(null); const v = document.createElement("video"); v.crossOrigin = "anonymous"; v.muted = true; v.loop = true; v.playsInline = true; v.preload = "auto";
      let done = false; const ok = () => { if (!done) { done = true; r(v); } }; v.oncanplay = ok; v.onerror = () => { if (!done) { done = true; r(null); } }; setTimeout(() => { if (!done) { done = true; r(v.readyState >= 2 ? v : null); } }, 15000);
      v.src = url; host.appendChild(v); });
  }
  /** küçük tuvale çizilip büyütülen kopya = ucuz bulanık arka plan */
  const tiny = document.createElement("canvas"); tiny.width = 32; tiny.height = 18;
  function srcSize(s) { return s ? (s.videoWidth ? [s.videoWidth, s.videoHeight] : [s.naturalWidth || s.width, s.naturalHeight || s.height]) : [0, 0]; }
  /** kaynak kırpma: siyah bantlar (oran olarak) */
  function srcRect(s, crop) { const [w, h] = srcSize(s), t = crop ? Math.round(h * (crop.t || 0)) : 0, b = crop ? Math.round(h * (crop.b || 0)) : 0; return [0, t, w, Math.max(1, h - t - b)]; }
  function drawFit(g, s, x, y, w, h, mode, focus = 50, crop) {
    if (!s) return false; const [sx, sy, sw, sh] = srcRect(s, crop); if (!sw || !sh) return false;
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (mode === "doldur") { const k = Math.max(w / sw, h / sh), dw = sw * k, dh = sh * k; g.drawImage(s, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) * (focus / 100), dw, dh); }
    else {
      const tg = tiny.getContext("2d"); tg.drawImage(s, sx, sy, sw, sh, 0, 0, 32, 18); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = "low";
      const kc = Math.max(w / 32, h / 18); g.drawImage(tiny, x + (w - 32 * kc) / 2, y + (h - 18 * kc) / 2, 32 * kc, 18 * kc); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x, y, w, h);
      g.imageSmoothingQuality = "high"; const k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k; g.drawImage(s, sx, sy, sw, sh, x + (w - dw) / 2, y + (h - dh) / 2, dw, dh);
    }
    g.restore(); return true;
  }
  /* ---------- yazı ---------- */
  function fitFont(g, text, maxW, size, weight = 800, min = 10) { let s = size; g.font = `${weight} ${s}px ${FONT}`; while (s > min && g.measureText(text).width > maxW) { s *= .94; g.font = `${weight} ${s}px ${FONT}`; } return s; }
  /** satırlara böler (en çok n satır), sığdırır */
  function wrap(g, text, maxW, size, weight, n) {
    let s = size;
    for (let it = 0; it < 30; it++) { g.font = `${weight} ${s}px ${FONT}`; const words = String(text).split(/\s+/), lines = []; let cur = "";
      for (const w of words) { const t = cur ? cur + " " + w : w; if (g.measureText(t).width <= maxW || !cur) cur = t; else { lines.push(cur); cur = w; } } if (cur) lines.push(cur);
      if (lines.length <= n && lines.every(l => g.measureText(l).width <= maxW)) return { lines, s }; s *= .92; }
    return { lines: [String(text)], s };
  }
  function text(g, t, x, y, { size = 40, weight = 800, color = "#fff", align = "left", base = "alphabetic", maxW, spacing } = {}) {
    if (maxW) size = fitFont(g, t, maxW, size, weight); g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = base;
    if (spacing && "letterSpacing" in g) g.letterSpacing = spacing + "px"; g.fillText(t, x, y); if ("letterSpacing" in g) g.letterSpacing = "0px"; return size;
  }
  function rrect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /** yaş derecelendirmesi rozeti */
  function ageBadge(g, age, cx, cy, r) {
    if (!age) return; const a = String(age), gen = /genel/i.test(a);
    g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fillStyle = "#fff"; g.fill(); g.lineWidth = r * .14; g.strokeStyle = "#141414"; g.beginPath(); g.arc(cx, cy, r * .86, 0, Math.PI * 2); g.stroke();
    if (gen) { text(g, "GENEL", cx, cy - r * .06, { size: r * .42, weight: 900, color: "#141414", align: "center", base: "middle", maxW: r * 1.5 }); text(g, "İZLEYİCİ", cx, cy + r * .38, { size: r * .26, weight: 800, color: "#141414", align: "center", base: "middle", maxW: r * 1.4 }); }
    else text(g, a.replace(/\s+/g, ""), cx, cy + r * .04, { size: r * .78, weight: 900, color: "#141414", align: "center", base: "middle", maxW: r * 1.45 });
    g.restore();
  }
  /** seans satırları: "SALON 4 · DUBLAJ" + "11:00  15:30  17:15" */
  function timeRows(f) {
    if (f.text) return String(f.text).split("\n").filter(Boolean).map(l => ({ head: "", times: l }));
    return (f.groups || []).map(gr => ({ head: [gr.hall, gr.lang].filter(Boolean).join(" · ").toLocaleUpperCase("tr-TR"), times: gr.times.join("   ") }));
  }
  function drawTimes(g, f, x, y, w, h, c, acc, align = "center") {
    const rows = timeRows(f); if (!rows.length) return;
    // çok salonda gösterilen film: iki sütun; satır kısaysa salon ve saatler tek satırda
    const cols = rows.length > 3 ? 2 : 1, nr = Math.ceil(rows.length / cols), gap = 24, cw = (w - (cols - 1) * gap) / cols, per = h / nr;
    rows.forEach((r, i) => { const xx = x + Math.floor(i / nr) * (cw + gap), yy = y + (i % nr) * per, ax = align === "center" ? xx + cw / 2 : align === "right" ? xx + cw : xx;
      if (!r.head) return text(g, r.times, ax, yy + per * .66, { size: Math.min(per * .5, 80), weight: 800, color: c.fg, align, maxW: cw });
      if (per >= 120) { text(g, r.head, ax, yy + per * .38, { size: Math.min(per * .3, 60), weight: 800, color: acc, align, maxW: cw, spacing: 2 }); text(g, r.times, ax, yy + per * .82, { size: Math.min(per * .42, 96), weight: 800, color: c.fg, align, maxW: cw }); return; }
      let sz = Math.min(per * .52, 64); g.font = `800 ${sz}px ${FONT}`; const hd = r.head + "   ", tot = g.measureText(hd).width + g.measureText(r.times).width; if (tot > cw) sz *= cw / tot;
      g.font = `800 ${sz}px ${FONT}`; const hw = g.measureText(hd).width, tw = g.measureText(r.times).width, sx = align === "center" ? xx + (cw - hw - tw) / 2 : align === "right" ? xx + cw - hw - tw : xx, by = yy + per * .64;
      g.textAlign = "left"; g.textBaseline = "alphabetic"; g.fillStyle = acc; g.font = `800 ${sz * .78}px ${FONT}`; g.fillText(r.head, sx, by); g.fillStyle = c.fg; g.font = `800 ${sz}px ${FONT}`; g.fillText(r.times, sx + hw, by); });
  }
  function placeholder(g, x, y, w, h, c, label) { g.fillStyle = c.band; g.fillRect(x, y, w, h); text(g, label, x + w / 2, y + h / 2, { size: Math.min(w, h) * .08, weight: 600, color: c.mute, align: "center", base: "middle", maxW: w * .9 }); }

  /* ---------- şablonlar (temel koordinatlarda) ---------- */
  function dikey(g, S, f, t) {
    const c = C(S.cfg), acc = S.cfg.accent || "#c8102e"; g.fillStyle = c.bg; g.fillRect(0, 0, 1080, 1920);
    // üst: film adı
    const w = wrap(g, (f.name || "").toLocaleUpperCase("tr-TR"), 1000, 104, 900, 2);
    g.font = `900 ${w.s}px ${FONT}`; g.fillStyle = c.fg; g.textAlign = "center"; g.textBaseline = "middle";
    const top = 150; w.lines.forEach((l, i) => g.fillText(l, 540, top + (i - (w.lines.length - 1) / 2) * w.s * 1.05));
    g.fillStyle = acc; g.fillRect(40, 286, 1000, 8);
    // fragman 16:9
    if (!drawFit(g, f.vid, 0, 310, 1080, 608, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, 0, 310, 1080, 608, "doldur", f.focus) || placeholder(g, 0, 310, 1080, 608, c, "Fragman");
    // afiş
    if (!drawFit(g, f.img, 0, 930, 1080, 690, S.cfg.posterFit, f.focus)) placeholder(g, 0, 930, 1080, 690, c, "Afiş");
    // alt: salon ve saatler
    g.fillStyle = c.band; g.fillRect(0, 1630, 1080, 290); g.fillStyle = acc; g.fillRect(0, 1630, 1080, 8);
    drawTimes(g, f, f.age ? 250 : 40, 1650, f.age ? 790 : 1000, 250, c, acc, "center");
    ageBadge(g, f.age, 130, 1775, 92);
  }
  function yatayPanel(g, S, f, t, ox = 0) {
    const c = C(S.cfg), acc = S.cfg.accent || "#c8102e";
    g.save(); g.translate(ox, 0); g.fillStyle = c.bg; g.fillRect(0, 0, 1920, 1080);
    if (!drawFit(g, f.img, 0, 0, 640, 1080, S.cfg.posterFit, f.focus)) placeholder(g, 0, 0, 640, 1080, c, "Afiş");
    ageBadge(g, f.age, 100, 980, 70);
    const nm = (f.name || "").toLocaleUpperCase("tr-TR"); text(g, nm, 1280, 120, { size: 92, weight: 900, color: c.fg, align: "center", maxW: 1200 });
    g.fillStyle = acc; g.fillRect(700, 160, 1160, 7);
    if (!drawFit(g, f.vid, 700, 190, 1160, 653, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, 700, 190, 1160, 653, "sigdir", f.focus) || placeholder(g, 700, 190, 1160, 653, c, "Fragman");
    drawTimes(g, f, 700, 860, 1160, 200, c, acc, "center");
    g.restore();
  }
  function yatay(g, S, f, t) { yatayPanel(g, S, f, t); }
  function izgara(g, S, t) {
    const c = C(S.cfg), acc = S.cfg.accent || "#c8102e", n = [3, 6, 9].includes(+S.cfg.grid) ? +S.cfg.grid : 6, cols = 3, rows = n / 3, gap = 8;
    g.fillStyle = c.bg; g.fillRect(0, 0, 1920, 1080);
    const cw = (1920 - gap * (cols + 1)) / cols, chh = (1080 - gap * (rows + 1)) / rows;
    for (let i = 0; i < n; i++) { const f = S.films[i]; const x = gap + (i % cols) * (cw + gap), y = gap + Math.floor(i / cols) * (chh + gap); if (!f) { g.fillStyle = c.band; g.fillRect(x, y, cw, chh); continue; }
      const nh = Math.max(36, chh * .14); g.fillStyle = c.band; g.fillRect(x, y, cw, nh); g.fillStyle = acc; g.fillRect(x, y + nh - 4, cw, 4);
      text(g, (f.name || "").toLocaleUpperCase("tr-TR"), x + 14, y + nh * .66, { size: nh * .5, weight: 900, color: c.fg, maxW: cw - 28 - (f.age ? nh : 0) });
      if (f.age) ageBadge(g, f.age, x + cw - nh * .55, y + nh * .48, nh * .4);
      const by = y + nh, bh = chh - nh;
      if (rows === 1) {           // 3'lü: hücre uzun → fragman üstte, afiş ortada, saatler altta
        const vh = cw * 9 / 16; if (!drawFit(g, f.vid, x, by, cw, vh, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, x, by, cw, vh, "doldur", f.focus) || placeholder(g, x, by, cw, vh, c, "Fragman");
        const th = Math.min(220, bh * .3); if (!drawFit(g, f.img, x, by + vh, cw, bh - vh - th, S.cfg.posterFit, f.focus)) placeholder(g, x, by + vh, cw, bh - vh - th, c, "Afiş");
        g.fillStyle = c.band; g.fillRect(x, y + chh - th, cw, th); drawTimes(g, f, x + 10, y + chh - th, cw - 20, th, c, acc, "center");
      } else {                    // 6 / 9: fragman solda, saatler sağ sütunda dikey
        const sw = Math.max(110, cw * .2), vw = cw - sw; if (!drawFit(g, f.vid, x, by, vw, bh, S.cfg.trailerFit, 50, f.crop)) drawFit(g, f.img, x, by, vw, bh, "sigdir", f.focus) || placeholder(g, x, by, vw, bh, c, "Fragman");
        g.fillStyle = c.band; g.fillRect(x + vw, by, sw, bh); sideTimes(g, f, x + vw, by, sw, bh, c, acc);
      } }
  }
  /** ızgara yan sütunu: "S4" ve alt alta saatler */
  function sideTimes(g, f, x, y, w, h, c, acc) {
    const L = []; if (f.text) String(f.text).split(/[\n,]+/).map(s => s.trim()).filter(Boolean).forEach(s => L.push([s, c.fg]));
    else for (const gr of f.groups || []) { L.push([gr.short || gr.hall, acc]); if (gr.lang) L.push([String(gr.lang).toLocaleUpperCase("tr-TR"), c.mute]); gr.times.forEach(tm => L.push([tm, c.fg])); }
    if (!L.length) return; const lh = Math.min(h / L.length, w * .42);
    L.forEach(([s, col], i) => text(g, s, x + w / 2, y + (h - lh * L.length) / 2 + lh * (i + .72), { size: lh * .78, weight: col === c.fg ? 800 : 900, color: col, align: "center", maxW: w - 10 }));
  }
  function vitrin(g, S, t) {
    const n = S.films.length; if (!n) return; const sl = Math.max(3, +S.cfg.slide || 8), tr = .8, cyc = t % (sl * n), i = Math.floor(cyc / sl), p = cyc - i * sl;
    if (p > sl - tr) { const k = (p - (sl - tr)) / tr, e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; yatayPanel(g, S, S.films[i], t, -1920 * e); yatayPanel(g, S, S.films[(i + 1) % n], t, 1920 * (1 - e)); }
    else yatayPanel(g, S, S.films[i], t);
    // ilerleme noktaları
    const c = C(S.cfg); for (let k = 0; k < n; k++) { g.beginPath(); g.arc(960 - (n - 1) * 14 + k * 28, 1056, 7, 0, Math.PI * 2); g.fillStyle = k === i ? (S.cfg.accent || "#c8102e") : c.line; g.fill(); }
  }
  /** vitrinde yalnızca görünen filmlerin fragmanı oynar (zayıf bilgisayar için) */
  function vitrinPlay(S, t) { const n = S.films.length, sl = Math.max(3, +S.cfg.slide || 8), i = Math.floor((t % (sl * n)) / sl), nx = (i + 1) % n;
    S.films.forEach((f, k) => { if (!f.vid) return; const on = k === i || k === nx; if (on && f.vid.paused) f.vid.play().catch(() => {}); else if (!on && !f.vid.paused) { f.vid.pause(); f.vid.currentTime = 0; } }); }

  /* ---------- sahne ---------- */
  async function scene(cfg, host) {
    const S = { cfg, films: [], host };
    const list = cfg.tpl === "izgara" ? cfg.films.slice(0, +cfg.grid || 6) : cfg.tpl === "vitrin" ? cfg.films : cfg.films.slice(0, 1);
    S.films = await Promise.all(list.map(async f => ({ ...f, img: await loadImg(f.poster), vid: await loadVid(f.trailer, host) })));
    const d = dims(cfg); S.dims = d;
    S.canvas = document.createElement("canvas"); S.canvas.width = d.W; S.canvas.height = d.H;
    S.work = cfg.rot ? Object.assign(document.createElement("canvas"), { width: d.cw, height: d.ch }) : S.canvas;
    S.start = async () => { if (cfg.tpl === "vitrin") { vitrinPlay(S, 0); } else await Promise.all(S.films.filter(f => f.vid).map(f => { f.vid.currentTime = 0; return f.vid.play().catch(() => {}); })); };
    S.seek = async frac => { await Promise.all(S.films.filter(f => f.vid).map(f => new Promise(r => { f.vid.pause(); const to = (f.vid.duration || 10) * frac; if (Math.abs(f.vid.currentTime - to) < .05) return r(); f.vid.onseeked = () => r(); f.vid.currentTime = to; setTimeout(r, 4000); }))); };
    S.stop = () => { S.films.forEach(f => { if (f.vid) { f.vid.pause(); f.vid.removeAttribute("src"); f.vid.load(); f.vid.remove(); } }); };
    S.draw = t => {
      const g = S.work.getContext("2d"), [bw] = BASE[cfg.tpl] || BASE.yatay; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); const k = S.work.width / bw; g.scale(k, k);
      if (cfg.tpl === "dikey") dikey(g, S, S.films[0] || {}, t); else if (cfg.tpl === "izgara") izgara(g, S, t); else if (cfg.tpl === "vitrin") { vitrinPlay(S, t); vitrin(g, S, t); } else yatay(g, S, S.films[0] || {}, t);
      g.restore();
      if (cfg.rot) { const o = S.canvas.getContext("2d"); o.save(); o.setTransform(1, 0, 0, 1, 0, 0); if (cfg.rot === "ccw") { o.translate(0, S.canvas.height); o.rotate(-Math.PI / 2); } else { o.translate(S.canvas.width, 0); o.rotate(Math.PI / 2); } o.drawImage(S.work, 0, 0); o.restore(); }
    };
    S.update = c2 => { for (const f of S.films) { const n = (c2.films || []).find(x => x.key === f.key); if (n) { f.groups = n.groups; f.text = n.text; f.name = n.name; f.age = n.age; } } };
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
  return { dims, scene, detectBars, BASE };
})();
