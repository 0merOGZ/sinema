/* ===== v5.5: sosyal medya şablonları (haftanın filmi, yakında, film konusu, tiyatro / etkinlik, bayram, hatırlatma).
   Haftalık program ve bugünün seansları ekran-motor.js'teki vizyon programı çizimini kullanır. Otomatik paylaşım yoktur: dosya + metin üretilir. */
const ESOS = (() => {
  const H = () => EM.H;
  /** üstte vurgu renginde küçük etiket ("HAFTANIN FİLMİ") */
  function pill(g, t, x, y, h, c, acc) {
    const { text, rrect } = H(); g.font = H().font(900, h * .52); const w = g.measureText(t).width + h * 1.1;
    g.fillStyle = acc; rrect(g, x, y, w, h, h * .22); g.fill(); text(g, t, x + w / 2, y + h * .54, { size: h * .52, weight: 900, color: c.ink, align: "center", base: "middle", spacing: 1 }); return w;
  }
  /** salon etiketi + saatler (kısa liste) */
  function sched(g, f, x, y, w, rowH, c, acc, maxRows) {
    const { tag, text, timeChip } = H(), rows = (f.groups || []).filter(r => (r.times || []).length || (r.late || []).length).slice(0, maxRows); let yy = y;
    for (const r of rows) { const th = rowH * .8, tgw = rowH * 2.4, cy = yy + rowH / 2;
      g.fillStyle = acc; tag(g, x, cy - th / 2, tgw, th, Math.min(8, th * .14)); g.fill();
      text(g, String(r.short || r.hall || "").toLocaleUpperCase("tr-TR"), x + tgw * .42, cy, { size: th * .5, weight: 900, color: c.ink, align: "center", base: "middle", maxW: tgw * .7 });
      let tx = x + tgw + rowH * .35, sz = rowH * .66; const all = [...(r.times || []).map(t => [t, false]), ...(r.late || []).map(t => [t + "*", true])];
      g.font = H().font(800, sz); const need = all.reduce((a, [t]) => a + g.measureText(t).width + rowH * .62, 0); if (need > x + w - tx) sz *= Math.max(.5, (x + w - tx) / need);
      for (const [t, late] of all) tx = timeChip(g, t, tx, cy, sz, rowH * sz / (rowH * .66), c, acc, late, "kutu");
      yy += rowH * 1.12; }
    return yy - y;
  }
  /** görsel: sığdır (bulanık dolgu) ya da yer tutucu */
  function img(g, im, x, y, w, h, c, focus, fx, fill) {
    if (H().drawFit(g, im, x, y, w, h, fill ? "doldur" : "sigdir", focus ?? 30, null, fx ?? 50)) return;
    g.fillStyle = c.card; g.fillRect(x, y, w, h);
  }
  /** görselin alt kenarını zemine karıştırır */
  function fade(g, x, y, w, h, c) { const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, "rgba(0,0,0,0)"); gr.addColorStop(1, c.light ? "rgba(255,255,255,.95)" : "rgba(0,0,0,.85)"); g.fillStyle = gr; g.fillRect(x, y, w, h); }
  /** başlık bloğu: ad (2 satır), yaş + içerik simgeleri, alt bilgi. Döner: kullanılan yükseklik */
  function nameBlock(g, f, x, y, w, size, c, align = "left") {
    const { wrap, track, badgeRow, badgeW, upper, text } = H(), n = wrap(g, upper(f.name), w, size, 900, 2);
    g.font = H().font(900, n.s); g.fillStyle = c.fg; g.textAlign = align; g.textBaseline = "top"; track(n.s);
    n.lines.forEach((l, i) => g.fillText(l, align === "center" ? x + w / 2 : x, y + i * n.s * 1.06)); let h = n.lines.length * n.s * 1.06 + n.s * .2;
    const r = size * .42; if (f.age || (f.cw || []).length) { const bw = badgeW(f, r); badgeRow(g, f, align === "center" ? x + (w - bw) / 2 : x, y + h + r, r); h += r * 2.4; }
    if (f.meta) { text(g, String(f.meta).toLocaleUpperCase("tr-TR"), align === "center" ? x + w / 2 : x, y + h + size * .2, { size: size * .32, weight: 700, color: c.mute, align, base: "middle", maxW: w }); h += size * .55; }
    return h;
  }

  /* ---------- şablonlar ---------- */
  function film(g, S, W, Hh, konu) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), f = S.films[0] || { name: "Film seçin", groups: [] }, port = Hh > W * 1.05, sq = !port && W < Hh * 1.2, pad = Math.round(Math.min(W, Hh) * .05);
    const label = cfg.soc.title || (konu ? "FİLMİN KONUSU" : "HAFTANIN FİLMİ"), lh = Math.min(W, Hh) * .055;
    if (port || sq) {
      const ph = Math.round(Hh * (konu ? (port ? .5 : .46) : (port ? .62 : .56))); img(g, f.img, 0, 0, W, ph, c, f.focus, f.fx); fade(g, 0, ph * .72, W, ph * .28, c);
      pill(g, label, pad, pad, lh, c, acc);
      let y = ph + pad * .4; y += nameBlock(g, f, pad, y, W - 2 * pad, Math.min(W, Hh) * (konu ? .065 : .075), c);
      const left = Hh - y - pad * .6;
      if (konu) synopsis(g, cfg.soc.konu, pad, y + pad * .2, W - 2 * pad, left - pad * .2, c);
      else sched(g, f, pad, y + pad * .2, W - 2 * pad, Math.min(Hh * .075, left / Math.max(1, Math.min(4, (f.groups || []).length)) / 1.12), c, acc, 4);
    } else {
      const pw = Math.round(W * .36); img(g, f.img, 0, 0, pw, Hh, c, f.focus, f.fx);
      const x = pw + pad, w = W - x - pad; pill(g, label, x, pad, lh, c, acc);
      let y = pad + lh * 1.6; y += nameBlock(g, f, x, y, w, Hh * .085, c);
      if (konu) synopsis(g, cfg.soc.konu, x, y + pad * .3, w, Hh - y - pad * 1.3, c);
      else sched(g, f, x, y + pad * .3, w, Math.min(Hh * .09, (Hh - y - pad * 1.5) / Math.max(1.6, Math.min(4, (f.groups || []).length) * 1.15)), c, acc, 4);
    }
  }
  function synopsis(g, t, x, y, w, h, c) {
    if (!t || h < 20) return; const { wrap, track } = H(); let size = Math.min(h / 4, w * .05), r;
    for (let i = 0; i < 30; i++) { const n = Math.max(1, Math.floor(h / (size * 1.38))); r = wrap(g, t, w, size, 500, n); if (r.lines.length * r.s * 1.38 <= h) break; size *= .92; }
    g.font = H().font(500, r.s); g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "top"; track(r.s); r.lines.forEach((l, i) => g.fillText(l, x, y + i * r.s * 1.38));
  }
  function yakinda(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, rrect, wrap, upper } = H(), L = S.films.slice(0, 6), port = Hh > W * 1.05, pad = Math.round(Math.min(W, Hh) * .05);
    const th = Hh * (port ? .09 : .12); text(g, cfg.soc.title || "YAKINDA", W / 2, pad + th * .5, { size: th * .8, weight: 900, color: c.fg, align: "center", base: "middle", maxW: W - 2 * pad, spacing: 4 });
    g.fillStyle = acc; g.fillRect(W / 2 - W * .06, pad + th * 1.02, W * .12, Math.max(4, th * .06));
    if (!L.length) { text(g, "Beklenen filmleri ekleyin", W / 2, Hh / 2, { size: Hh * .04, weight: 700, color: c.mute, align: "center", base: "middle" }); return; }
    const n = L.length, cols = port ? (n <= 1 ? 1 : 2) : n <= 3 ? n : 3, rows = Math.ceil(n / cols), gap = pad * .6, top = pad + th * 1.35, bot = Hh - pad * .6;
    const cw = (W - 2 * pad - (cols - 1) * gap) / cols, ch = (bot - top - (rows - 1) * gap) / rows, poster = L.some(f => f.img);
    L.forEach((f, i) => { const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols), off = (cols - inRow) * (cw + gap) / 2, x = pad + off + k * (cw + gap), y = top + r * (ch + gap);
      const nh = Math.min(ch * .26, cw * .3), ih = poster ? ch - nh : 0;
      g.save(); rrect(g, x, y, cw, ch, Math.min(cw, ch) * .04); g.clip(); g.fillStyle = c.card; g.fillRect(x, y, cw, ch); if (ih) img(g, f.img, x, y, cw, ih, c, f.focus, f.fx, true); g.restore();
      const ny = poster ? y + ih : y, nhh = poster ? nh : ch, w2 = wrap(g, upper(f.name), cw * .9, Math.min(nhh * (poster ? .3 : .22), cw * .12), 900, 2);
      g.font = H().font(900, w2.s); g.fillStyle = c.fg; g.textAlign = "center"; g.textBaseline = "middle"; H().track(w2.s);
      const blockH = w2.lines.length * w2.s * 1.05 + (f.date ? w2.s * 1.25 : 0), y0 = ny + (nhh - blockH) / 2 + w2.s * .5;
      w2.lines.forEach((l, j) => g.fillText(l, x + cw / 2, y0 + j * w2.s * 1.05));
      if (f.date) text(g, String(f.date).toLocaleUpperCase("tr-TR"), x + cw / 2, y0 + w2.lines.length * w2.s * 1.05 + w2.s * .15, { size: w2.s * .62, weight: 800, color: acc, align: "center", base: "middle", maxW: cw * .9 }); });
  }
  function etkinlik(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, wrap, upper, rrect } = H(), E = cfg.soc.ev || {}, port = Hh > W * 1.05, sq = !port && W < Hh * 1.2, pad = Math.round(Math.min(W, Hh) * .05), lh = Math.min(W, Hh) * .055;
    let x = pad, y = pad, w = W - 2 * pad;
    if (S.evImg) { if (port || sq) { const ph = Math.round(Hh * (port ? .5 : .44)); img(g, S.evImg, 0, 0, W, ph, c); fade(g, 0, ph * .7, W, ph * .3, c); y = ph + pad * .2; }
      else { const pw = Math.round(W * .36); img(g, S.evImg, 0, 0, pw, Hh, c); x = pw + pad; w = W - x - pad; } }
    pill(g, E.kind || "ETKİNLİK", x, S.evImg && (port || sq) ? pad : y, lh, c, acc); if (!S.evImg || !(port || sq)) y += lh * 1.6;
    const big = Math.min(W, Hh) * (S.evImg ? .075 : .1), t = wrap(g, upper(E.title || "Etkinlik adı"), w, big, 900, 2);
    g.font = H().font(900, t.s); g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "top"; H().track(t.s); t.lines.forEach((l, i) => g.fillText(l, x, y + i * t.s * 1.06)); y += t.lines.length * t.s * 1.06 + t.s * .15;
    if (E.sub) { text(g, E.sub, x, y + big * .22, { size: big * .38, weight: 600, color: c.mute, base: "middle", maxW: w }); y += big * .6; }
    const D = (E.dates || []).slice(0, 6), rest = Hh - y - pad * (E.note || E.place ? 2.2 : 1), rh = Math.min(big * .85, rest / Math.max(1, D.length) / 1.25);
    y += rh * .4;
    for (const d of D) { const cy = y + rh / 2; g.fillStyle = acc; rrect(g, x, y + rh * .12, Math.max(4, rh * .1), rh * .76, 2); g.fill();
      const dw = text(g, String(d.text || "").toLocaleUpperCase("tr-TR"), x + rh * .4, cy, { size: rh * .52, weight: 800, color: c.fg, base: "middle", maxW: w * .55 });
      g.font = H().font(800, dw); let tx = x + rh * .4 + Math.min(g.measureText(String(d.text || "").toLocaleUpperCase("tr-TR")).width, w * .55) + rh * .5;
      for (const tt of d.times || []) tx = H().timeChip(g, tt, tx, cy, rh * .52, rh * .8, c, acc, false, "dolu");
      y += rh * 1.25; }
    const fy = Hh - pad * .9;
    if (E.place) text(g, E.place, x, E.note ? fy - big * .62 : fy, { size: big * .44, weight: 800, color: c.fg, base: "middle", maxW: w });
    if (E.note) text(g, E.note, x, fy, { size: big * .38, weight: 600, color: c.mute, base: "middle", maxW: w });
  }
  function bayram(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, wrap, stars } = H(), B = cfg.soc.bay || {}, pad = Math.round(Math.min(W, Hh) * .07), T = EM.THEME(cfg);
    if (!T || T.deco !== "yildiz") stars(g, W, Hh, acc, .5);
    let y = Hh * .16; const L = S.logo;
    if (L) { const k = Math.min(W * .34 / L.width, Hh * .14 / L.height); g.drawImage(L, (W - L.width * k) / 2, y - L.height * k / 2, L.width * k, L.height * k); y += Hh * .1; }
    const m = wrap(g, B.msg || "", W - 2 * pad, Math.min(W, Hh) * .11, 900, 4); g.font = H().font(900, m.s); g.fillStyle = c.fg; g.textAlign = "center"; g.textBaseline = "middle"; H().track(m.s);
    const bh = m.lines.length * m.s * 1.12, y0 = Math.max(y + m.s, Hh * .5 - bh / 2 + m.s * .5); m.lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * m.s * 1.12));
    g.fillStyle = acc; g.fillRect(W / 2 - W * .07, y0 + bh - m.s * .2, W * .14, Math.max(4, m.s * .07));
    if (B.sub) text(g, B.sub, W / 2, y0 + bh + m.s * .55, { size: m.s * .4, weight: 600, color: c.mute, align: "center", base: "middle", maxW: W - 2 * pad });
    if (!(cfg.brand || {}).on && (cfg.brand || {}).name) text(g, H().upper(cfg.brand.name), W / 2, Hh - pad, { size: Math.min(W, Hh) * .035, weight: 800, color: c.mute, align: "center", base: "middle", maxW: W - 2 * pad, spacing: 2 });
  }
  function hatirlatma(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, wrap, upper } = H(), Rm = cfg.soc.rem || {}, f = S.films[0], port = Hh > W * 1.05, pad = Math.round(Math.min(W, Hh) * .06);
    const big = Math.min(W, Hh) * .1, t = wrap(g, upper(Rm.title || "HATIRLATMA"), W - 2 * pad, big, 900, 2); let y = pad + (f ? 0 : Hh * .12);
    g.font = H().font(900, t.s); g.fillStyle = acc; g.textAlign = "left"; g.textBaseline = "top"; H().track(t.s); t.lines.forEach((l, i) => g.fillText(l, pad, y + i * t.s * 1.06)); y += t.lines.length * t.s * 1.06 + t.s * .3;
    if (Rm.text) { const n = wrap(g, Rm.text, W - 2 * pad, big * .5, 600, 4); g.font = H().font(600, n.s); g.fillStyle = c.fg; H().track(n.s); n.lines.forEach((l, i) => g.fillText(l, pad, y + i * n.s * 1.3)); y += n.lines.length * n.s * 1.3 + n.s * .6; }
    if (!f) return;
    const left = Hh - y - pad, pw = f.img ? Math.min(left * .68, (W - 2 * pad) * (port ? .42 : .3)) : 0, ph = pw * 1.48 > left ? left : pw * 1.48;
    if (pw) img(g, f.img, pad, y, pw, ph, c, f.focus, f.fx, true);
    const x = pad + (pw ? pw + pad * .6 : 0), w = W - x - pad; let yy = y + nameBlock(g, f, x, y, w, big * .62, c);
    sched(g, f, x, yy + pad * .2, w, Math.min(big * .75, (Hh - yy - pad * 1.2) / Math.max(1.6, Math.min(4, (f.groups || []).length) * 1.15)), c, acc, 4);
  }
  function draw(g, S, W0, H0) {
    const I = H().inset(S.cfg, W0, H0); g.save(); g.translate(I.x, I.y); const W = W0 - 2 * I.x, Hh = H0 - 2 * I.y, k = (S.cfg.soc || {}).kind;
    if (k === "film") film(g, S, W, Hh, false); else if (k === "konu") film(g, S, W, Hh, true); else if (k === "yakinda") yakinda(g, S, W, Hh);
    else if (k === "etkinlik") etkinlik(g, S, W, Hh); else if (k === "bayram") bayram(g, S, W, Hh); else if (k === "hatirlatma") hatirlatma(g, S, W, Hh);
    g.restore();
  }
  return { draw };
})();
