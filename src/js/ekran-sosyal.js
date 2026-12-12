/* ===== v5.5: sosyal medya şablonları (haftanın filmi, yakında, film konusu, tiyatro / etkinlik, bayram, hatırlatma).
   Haftalık program ve bugünün seansları ekran-motor.js'teki vizyon programı çizimini kullanır. Otomatik paylaşım yoktur: dosya + metin üretilir.
   v5.6: her türde yerleşim çeşitleri (Sinematik, Yüzen kart, Editoryal, Tipografik…), rozetler, kaydırmalı set kapağı, hareketli hikâye (MP4) */
const ESOS = (() => {
  const H = () => EM.H;
  let AT = null;                                             // hareketli hikâye: geçen süre (sn); durağan görselde null
  /** belirme: d saniye sonra len saniyede 0 → 1 (durağanda 1) */
  // v5.9 D17: giriş iki kat hızlı (ilk saniyede bilgi okunur); sonrasında 4 sn'de bir ince ışık geçer
  const ap = (d, len = .5) => AT == null ? 1 : Math.max(0, Math.min(1, (AT * 2 - d) / len));
  let HL = null;                                             // D16: hatırlatmada vurgulanan seans
  function sweep(g, W, Hh) { if (AT == null || AT < 2) return; const p = (AT % 4) / 1.2; if (p > 1) return; const x = -W * .3 + p * W * 1.6, gr = g.createLinearGradient(x - W * .15, 0, x + W * .15, 0);
    gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.5, "rgba(255,255,255,.10)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.save(); g.fillStyle = gr; g.fillRect(0, 0, W, Hh); g.restore(); }
  const ease = k => 1 - Math.pow(1 - k, 3);
  const SOS = () => MANTIK.sosyal;
  const tbOf = cfg => cfg.tbox && cfg.tbox !== "duz" ? cfg.tbox : "cam";
  const up = s => String(s || "").toLocaleUpperCase("tr-TR");

  /* ---------- parçalar ---------- */
  /** üstte vurgu renginde küçük etiket ("HAFTANIN FİLMİ") */
  function pill(g, t, x, y, h, c, acc) {
    const { text, rrect } = H(); g.globalAlpha = ap(.15, .4); g.font = H().font(900, h * .5); const w = g.measureText(t).width + h * 1.2;
    g.fillStyle = acc; rrect(g, x, y, w, h, h * .22); g.fill(); text(g, t, x + w / 2, y + h * .54, { size: h * .5, weight: 900, color: c.ink, align: "center", base: "middle", spacing: 1.5 }); g.globalAlpha = 1; return w;
  }
  /** harf aralıklı küçük başlık (editoryal / tipografik) */
  function kicker(g, t, x, y, h, color, align = "left") { g.globalAlpha = ap(.15, .4); H().text(g, up(t), x, y, { size: h, weight: 700, color, align, base: "middle", spacing: h * .28 }); g.globalAlpha = 1; }
  /** rozet hapları (SON HAFTA, 3D…); döner: genişlik */
  function badges(g, L, x, y, h, c, acc, maxW) {
    const { rrect, text, rgba } = H(); let xx = x; g.globalAlpha = ap(.7, .4);
    for (const t of L || []) { g.font = H().font(800, h * .5); const w = g.measureText(t).width + h * .95; if (xx + w > x + maxW) break;
      rrect(g, xx, y, w, h, h / 2); g.fillStyle = rgba(acc, .16); g.fill(); g.lineWidth = Math.max(1, h * .06); g.strokeStyle = acc; g.stroke();
      text(g, t, xx + w / 2, y + h * .54, { size: h * .5, weight: 800, color: c.fg, align: "center", base: "middle", spacing: 1 }); xx += w + h * .35; }
    g.globalAlpha = 1; return xx - x;
  }
  /** salon etiketi + saatler; dry: yalnızca genişlik ölçer. Döner: { h, w } */
  function sched(g, f, x, y, w, rowH, c, acc, maxRows, tb = "cam", dry) {
    const { tag, text, timeChip, allT } = H(), rows = H().rowsOf(f).slice(0, maxRows); let yy = y, mw = 0;
    rows.forEach((r, i) => {
      const th = rowH * .76, cy = yy + rowH / 2, hall = up(r.short || r.hall || (r.lang ? H().langS(r.lang) : "")); g.font = H().font(900, th * .5);
      // v5.8.2: salon gizliyse etiket yalnızca dil (yoksa hiç); saatler başa kayar
      const tgw = hall ? Math.max(th * 1.7, g.measureText(hall).width + th * 1.15) : 0, all = allT(r); let sz = rowH * .6, u = rowH * .75, tx0 = x + (tgw ? tgw + rowH * .3 : 0);
      g.font = H().font(800, sz); const need = all.reduce((a, t) => a + g.measureText(t).width + sz * .68 + u * .3, 0), room = x + w - tx0;
      if (need > room) { const k = Math.max(.7, room / need); sz *= k; u *= k; }
      g.font = H().font(800, sz); const cwOf = t => g.measureText(t).width + sz * .68 + u * .3, lines = [[]]; let lw = 0;
      for (const t of all) { const w1 = cwOf(t); if (lines[lines.length - 1].length && lw + w1 > room) { lines.push([]); lw = 0; } lines[lines.length - 1].push(t); lw += w1; }
      const rw = (tgw ? tgw + rowH * .3 : 0) + Math.max(...lines.map(L => L.reduce((a, t) => a + cwOf(t), 0))); mw = Math.max(mw, rw);
      if (!dry) { const a0 = ap(1.1 + i * .35, .45); g.globalAlpha = a0; if (tgw) H().tagDraw(g, x, cy - th / 2, tgw, th, Math.min(8, th * .16), acc, c);
        if (tgw) text(g, hall, x + (tgw - th * .3) / 2, cy, { size: th * .5, weight: 900, color: H().tagInk(c), align: "center", base: "middle", maxW: tgw * .8 });
        lines.forEach((L, li) => { let tx = tx0; for (const t of L) { g.globalAlpha = HL && t !== HL ? a0 * .55 : a0; tx = timeChip(g, t, tx, cy + li * rowH * .95, sz, u, c, acc, t.endsWith("*"), tb, HL === t); } }); g.globalAlpha = 1; }
      yy += rowH * 1.12 + (lines.length - 1) * rowH * .95; });
    return { h: yy - y, w: mw };
  }
  /** görsel: sığdır (bulanık dolgu + yüzen kart) ya da doldur; hareketli hikâyede yavaş yakınlaşma */
  function img(g, im, x, y, w, h, c, focus, fx, fill) {
    if (!im) { g.fillStyle = c.card; g.fillRect(x, y, w, h); return false; }
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    if (AT != null) { const k = 1 + .08 * ease(Math.min(1, AT / 12)), cx = x + w / 2, cy = y + h / 2; g.translate(cx, cy); g.scale(k, k); g.translate(-cx, -cy); }
    H().drawFit(g, im, x, y, w, h, fill ? "doldur" : "sigdir", focus ?? 30, null, fx ?? 50); g.restore(); return true;
  }
  /** görselin kenarını temanın zemin rengine eritir (düz siyah değil). dir: aşağı | yukarı | sağa */
  function fade(g, x, y, w, h, c, dir = "down", a1 = .97) {
    const { rgba } = H(), gr = dir === "right" ? g.createLinearGradient(x, 0, x + w, 0) : dir === "up" ? g.createLinearGradient(0, y + h, 0, y) : g.createLinearGradient(0, y, 0, y + h);
    gr.addColorStop(0, rgba(c.bg, 0)); gr.addColorStop(.45, rgba(c.bg, a1 * .55)); gr.addColorStop(1, rgba(c.bg, a1)); g.fillStyle = gr; g.fillRect(x, y, w, h);
  }
  /** başlık bloğu: ad (disp, 2 satır), yaş + içerik simgeleri, rozetler, bilgi satırı. Döner: kullanılan yükseklik */
  function nameBlock(g, S, f, x, y, w, size, c, acc, align = "left", lines = 2) {
    const { wrap, track, badgeRow, badgeW, setF, text } = H(), n = wrap(g, (f.nu || up(f.name)), w, size, 900, lines, true), ax = t => align === "center" ? x + w / 2 : x;
    g.globalAlpha = ap(.3, .6); setF(g, 900, n.s, true); g.fillStyle = c.fg; g.textAlign = align; g.textBaseline = "top"; track(n.s);
    n.lines.forEach((l, i) => g.fillText(l, ax(), y + i * n.s * 1.04)); if ("fontStretch" in g) g.fontStretch = "normal"; g.globalAlpha = 1;
    let h = n.lines.length * n.s * 1.04 + n.s * .22; const r = size * .4, B = SOS().badgesOf(f, (S.cfg.soc || {}).badges);
    if (f.age || (f.cw || []).length || B.length) { g.globalAlpha = ap(.55, .4); const bw = badgeW(f, r), bh = r * 1.3, tw = B.length ? (() => { let s = 0; for (const t of B) { g.font = H().font(800, bh * .5); s += g.measureText(t).width + bh * 1.3; } return s; })() : 0;
      const x0 = align === "center" ? x + (w - bw - tw - (bw && tw ? r * .5 : 0)) / 2 : x; if (bw) badgeRow(g, f, x0, y + h + r, r); g.globalAlpha = 1;
      if (B.length) badges(g, B, x0 + bw + (bw ? r * .5 : 0), y + h + r - bh / 2, bh, c, acc, w - bw); h += r * 2.4; }
    const meta = dedupe(f.meta, B);
    if (meta) { g.globalAlpha = ap(.6, .4); text(g, meta, ax(), y + h + size * .2, { size: size * .32, weight: 500, color: c.mute, align, base: "middle", maxW: w }); g.globalAlpha = 1; h += size * .55; }
    return h;
  }
  /** v5.9 D15: rozette yazan bilgi (ALTYAZILI, 3D…) alt satırda tekrar yazılmaz */
  function dedupe(meta, B) { if (!meta || !(B || []).length) return meta || ""; const bw = B.map(b => up(b));
    return String(meta).split(" · ").filter(t => { const u = up(t); return !bw.some(b => b === u || u.includes(b) || b.includes(u)); }).join(" · "); }
  function synopsis(g, t, x, y, w, h, c) {
    if (!t || h < 20) return; const { wrap, track } = H(); let size = Math.min(h / 4, w * .075), r;   // v5.8.3: dar sütunda da okunur boy (sığmazsa aşağıda küçülür)
    for (let i = 0; i < 30; i++) { const n = Math.max(1, Math.floor(h / (size * 1.38))); r = wrap(g, t, w, size, 500, n); if (r.lines.length * r.s * 1.38 <= h && r.s >= size * .85) break; size *= .92; }
    g.globalAlpha = ap(.9, .7); g.font = H().font(500, r.s); g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "top"; track(r.s); r.lines.forEach((l, i) => g.fillText(l, x, y + i * r.s * 1.38)); g.globalAlpha = 1;
  }
  /** film gövdesi: seanslar ya da konu metni */
  function body(g, S, f, konu, x, y, w, h, c, acc, big, center) {
    if (konu) return synopsis(g, S.cfg.soc.konu, x, y, w, h, c);
    const n = Math.max(1, Math.min(4, H().rowsOf(f).length)), rh = Math.max(10, Math.min(big, h / (n * 1.12)));
    let xx = x; if (center) { const m = sched(g, f, x, y, w, rh, c, acc, 4, tbOf(S.cfg), true); xx = x + Math.max(0, (w - m.w) / 2); }
    sched(g, f, xx, y, w, rh, c, acc, 4, tbOf(S.cfg));
  }
  /** tam alan (hikâyede güvenli alanın dışına da taşar) */
  const full = (S, Hh) => S.full && S.full.fh ? { y: S.full.fy, h: S.full.fh } : { y: 0, h: Hh };

  /* ---------- film / konu ---------- */
  function film(g, S, W, Hh, konu) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), f = S.films[0] || { name: "Film seçin", groups: [] }, port = Hh > W * 1.05, sq = !port && W < Hh * 1.2, pad = Math.round(Math.min(W, Hh) * .05);
    const label = cfg.soc.title || (konu ? "FİLMİN KONUSU" : "HAFTANIN FİLMİ"), lh = Math.min(W, Hh) * .052, lay = SOS().layOf(cfg.soc, konu ? "konu" : "film"), m = Math.min(W, Hh), F = full(S, Hh);
    const L = { f, konu, label, lh, pad, port, sq, c, acc, m, F };
    if (lay === "sinematik") return cinematic(g, S, W, Hh, L);
    if (lay === "kart") return floating(g, S, W, Hh, L);
    if (lay === "editoryal") return editorial(g, S, W, Hh, L);
    if (lay === "tipo") return typo(g, S, W, Hh, L);
    if (lay === "fragman") return reels(g, S, W, Hh, L);
    if (port || sq) {
      const ph = Math.round(Hh * (konu ? (port ? .5 : .46) : (port ? .6 : .54))); img(g, f.img, 0, F.y, W, ph - F.y, c, f.focus, f.fx); fade(g, 0, ph * .7, W, ph * .3 + 1, c);
      pill(g, label, pad, pad, lh, c, acc);
      let y = ph + pad * .4; y += nameBlock(g, S, f, pad, y, W - 2 * pad, m * (konu ? .065 : .075), c, acc);
      body(g, S, f, konu, pad, y + pad * .2, W - 2 * pad, Hh - y - pad * .8, c, acc, Hh * .075);
    } else {
      const pw = Math.round(W * .36); img(g, f.img, 0, 0, pw, Hh, c, f.focus, f.fx);
      const x = pw + pad, w = W - x - pad; pill(g, label, x, pad, lh, c, acc);
      let y = pad + lh * 1.6; y += nameBlock(g, S, f, x, y, w, Hh * .085, c, acc);
      body(g, S, f, konu, x, y + pad * .3, w, Hh - y - pad * 1.3, c, acc, Hh * .09);
    }
  }
  /** Sinematik: afiş tam alan, alt (yatayda sol) kısım temanın zeminine erir; bilgiler eriyen karanlığın üstünde */
  function cinematic(g, S, W, Hh, { f, konu, label, lh, pad, port, sq, c, acc, m, F }) {
    img(g, f.img, 0, F.y, W, F.h, c, f.focus, f.fx, true);
    if (port || sq) {
      const top = Hh * (konu ? (port ? .4 : .34) : (port ? .48 : .4)), y1 = top - Hh * .2, y2 = top + Hh * .03; fade(g, 0, y1, W, y2 - y1, c, "down", .93); g.fillStyle = H().rgba(c.bg, .93); g.fillRect(0, y2, W, Hh - y2);
      g.fillStyle = H().rgba(c.bg, .97); g.fillRect(0, Hh - 1, W, F.y + F.h - Hh + 2); fade(g, 0, F.y, W, pad * 3 - F.y, c, "up", .55);
      pill(g, label, pad, pad, lh, c, acc);
      let y = top; y += nameBlock(g, S, f, pad, y, W - 2 * pad, m * (konu ? .072 : .085), c, acc);
      body(g, S, f, konu, pad, y + pad * .2, W - 2 * pad, Hh - y - pad * .8, c, acc, Hh * .072);
    } else {
      fade(g, W * .62, 0, -W * .62, Hh, c, "right"); g.fillStyle = H().rgba(c.bg, .85); g.fillRect(0, 0, W * .3, Hh);
      const x = pad * 1.4, w = W * .5; pill(g, label, x, pad, lh, c, acc);
      let y = pad + lh * 1.7; y += nameBlock(g, S, f, x, y, w, Hh * .095, c, acc);
      body(g, S, f, konu, x, y + pad * .3, w, Hh - y - pad * 1.2, c, acc, Hh * .09);
    }
  }
  /** Yüzen kart: afişin bulanık hâli zemin, önde gölgeli afiş kartı */
  function floating(g, S, W, Hh, { f, konu, label, lh, pad, port, sq, c, acc, m, F, note }) {
    const { blurBg, floatImg, srcRect, rgba } = H();
    // v5.8.3: hatırlatmanın kısa metni (kart düzeninde de görünsün). Döner: kullanılan yükseklik
    const say = (x, y, w, align) => { if (!note) return 0; const n = H().wrap(g, note, w, m * .042, 600, 3); g.font = H().font(600, n.s); g.fillStyle = c.fg; g.textAlign = align; g.textBaseline = "top"; H().track(n.s);
      n.lines.forEach((l, i) => g.fillText(l, align === "center" ? x + w / 2 : x, y + i * n.s * 1.3)); return n.lines.length * n.s * 1.3 + n.s * .5; };
    if (f.img) { const [sx, sy, sw, sh] = srcRect(f.img); blurBg(g, f.img, sx, sy, sw, sh, 0, F.y, W, F.h); g.fillStyle = rgba(c.bg, .38); g.fillRect(0, F.y, W, F.h); }
    const card = (x, y, w, h) => { if (!f.img) { g.fillStyle = c.card; g.fillRect(x, y, w, h); return [x, y, w, h]; } const [sx, sy, sw, sh] = srcRect(f.img), k = Math.min(w / sw, h / sh), dw = sw * k, dh = sh * k, X = x + (w - dw) / 2, Y = y + (h - dh) / 2;
      g.save(); if (AT != null) { const kk = .96 + .04 * ease(Math.min(1, AT / 1.2)); g.translate(X + dw / 2, Y + dh / 2); g.scale(kk, kk); g.translate(-X - dw / 2, -Y - dh / 2); g.globalAlpha = ap(0, .6); } floatImg(g, f.img, sx, sy, sw, sh, X, Y, dw, dh); g.restore(); return [X, Y, dw, dh]; };
    if (port) {
      pill(g, label, pad, pad, lh, c, acc); const ch = Hh * (konu ? .4 : .46), [, Y, , dh] = card(pad, pad + lh * 1.6, W - 2 * pad, ch);
      let y = Y + dh + pad * .7; y += nameBlock(g, S, f, pad, y, W - 2 * pad, m * (konu ? .066 : .078), c, acc, "center"); y += say(pad, y, W - 2 * pad, "center");
      body(g, S, f, konu, pad, y + pad * .2, W - 2 * pad, Hh - y - pad * .8, c, acc, Hh * .07, true);
    } else {
      const cw = (sq ? W * .44 : W * .34), [X, , dw] = card(pad, pad, cw, Hh - 2 * pad), x = X + dw + pad * 1.2, w = W - x - pad;
      pill(g, label, x, pad, lh, c, acc); let y = pad + lh * 1.7; y += nameBlock(g, S, f, x, y, w, m * (sq ? .07 : .085), c, acc, "left", 3); y += say(x, y, w, "left");
      body(g, S, f, konu, x, y + pad * .3, w, Hh - y - pad * 1.2, c, acc, m * .085);
    }
  }
  /** Editoryal: paspartu içinde ince çerçeveli afiş, harf aralıklı küçük başlık, ince çizgi, sola hizalı bilgiler */
  function editorial(g, S, W, Hh, { f, konu, label, pad, port, sq, c, acc, m }) {
    const mg = Math.round(m * .045); g.save(); g.lineWidth = Math.max(1, m * .002); g.strokeStyle = c.line; g.strokeRect(mg * .55, mg * .55, W - mg * 1.1, Hh - mg * 1.1); g.restore();
    // afiş kendi oranında (kırpılmadan) ince çerçeve içinde
    const ar = f.img ? (f.img.naturalWidth || 2) / (f.img.naturalHeight || 3) : 2 / 3;
    const frameImg = (x, y, mw, mh) => { const w = Math.min(mw, mh * ar), h = w / ar; img(g, f.img, x, y, w, h, c, f.focus, f.fx, true); g.save(); g.lineWidth = Math.max(1, m * .003); g.strokeStyle = c.fg; g.globalAlpha = .55; g.strokeRect(x - mg * .3, y - mg * .3, w + mg * .6, h + mg * .6); g.restore(); return [w, h]; };
    let x, y, w;
    if (port) { const mh = Hh * (konu ? .42 : .48), pw0 = Math.min(W - mg * 3.2, mh * ar), [, ph] = frameImg((W - pw0) / 2, mg * 1.6, W - mg * 3.2, mh); x = mg * 1.6; w = W - mg * 3.2; y = mg * 1.6 + ph + mg * 1.4; }
    else { const [pw] = frameImg(mg * 1.6, mg * 1.6, sq ? W * .42 : W * .34, Hh - mg * 3.2); x = mg * 1.6 + pw + mg * 1.6; w = W - x - mg * 1.6; y = mg * 2; }
    const kh = m * .028; kicker(g, label, x, y + kh / 2, kh, acc); y += kh * 1.9;
    y += nameBlock(g, S, f, x, y, w, m * (port ? .075 : .08), c, acc, "left", 3);
    g.fillStyle = acc; g.fillRect(x, y, w * .14, Math.max(2, m * .005)); y += pad * .55;
    body(g, S, f, konu, x, y, w, Hh - y - mg * 1.8, c, acc, m * .07);
  }
  /** Tipografik: afişsiz; büyük başlık, ince vurgu çizgisi, büyük saatler */
  function typo(g, S, W, Hh, { f, konu, label, pad, port, c, acc, m }) {
    const x = pad * 1.3, w = W - pad * 2.6, kh = m * .03; let y = pad * (port ? 2.2 : 1.6);
    kicker(g, label, x, y, kh, acc); y += kh * 1.6;
    y += nameBlock(g, S, f, x, y, w, m * (konu ? .11 : .13), c, acc, "left", 3);
    g.fillStyle = acc; g.fillRect(x, y, w * .18, Math.max(3, m * .007)); y += pad * .8;
    body(g, S, f, konu, x, y, w, Hh - y - pad * 1.2, c, acc, m * .1);
  }

  /* ---------- yakında ---------- */
  function yakinda(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, rrect, wrap } = H(), L = S.films.slice(0, 6), port = Hh > W * 1.05, pad = Math.round(Math.min(W, Hh) * .05), lay = SOS().layOf(cfg.soc, "yakinda");
    const th = Hh * (port ? .085 : .11); g.globalAlpha = ap(.1, .5); text(g, cfg.soc.title || "YAKINDA", W / 2, pad + th * .5, { size: th * .8, weight: 900, color: c.fg, align: "center", base: "middle", maxW: W - 2 * pad, spacing: 4, disp: true }); g.globalAlpha = 1;
    g.fillStyle = acc; g.fillRect(W / 2 - W * .06, pad + th * 1.02, W * .12, Math.max(4, th * .06));
    if (!L.length) { text(g, "Beklenen filmleri ekleyin", W / 2, Hh / 2, { size: Hh * .04, weight: 700, color: c.mute, align: "center", base: "middle" }); return; }
    const top = pad + th * 1.35, bot = Hh - pad * .6, n = L.length;
    const nameIn = (f, x, y, w, h, size, align = "center") => { const w2 = wrap(g, (f.nu || up(f.name)), w, size, 900, 2, true); H().setF(g, 900, w2.s, true); g.fillStyle = c.fg; g.textAlign = align; g.textBaseline = "middle"; H().track(w2.s);
      const blockH = w2.lines.length * w2.s * 1.05 + (f.date ? w2.s * 1.25 : 0), y0 = y + (h - blockH) / 2 + w2.s * .5, ax = align === "center" ? x + w / 2 : x;
      w2.lines.forEach((l, j) => g.fillText(l, ax, y0 + j * w2.s * 1.05)); if ("fontStretch" in g) g.fontStretch = "normal";
      if (f.date) text(g, up(f.date), ax, y0 + w2.lines.length * w2.s * 1.05 + w2.s * .15, { size: w2.s * .62, weight: 800, color: acc, align, base: "middle", maxW: w }); };
    if (lay === "kapak") {                                    // bir film öne çıkar, diğerleri küçük
      const [a, ...rest] = L, side = !port; const bw = side ? (W - 2 * pad) * (rest.length ? .56 : 1) : W - 2 * pad, bh = side ? bot - top : (bot - top) * (rest.length ? .62 : 1);
      g.globalAlpha = ap(.3, .6); g.save(); rrect(g, pad, top, bw, bh, Math.min(bw, bh) * .03); g.clip(); img(g, a.img, pad, top, bw, bh, c, a.focus, a.fx, true); fade(g, pad, top + bh * .55, bw, bh * .45 + 1, c); g.restore(); g.globalAlpha = 1;
      nameIn(a, pad + bw * .05, top + bh * .72, bw * .9, bh * .26, Math.min(bh * .1, bw * .11));
      const rx = side ? pad + bw + pad * .6 : pad, ry = side ? top : top + bh + pad * .5, rw = side ? W - pad - rx : W - 2 * pad, rh = side ? bot - top : bot - ry, k = rest.length;
      rest.forEach((f, i) => { g.globalAlpha = ap(.8 + i * .25, .4); const ih = side ? (rh - (k - 1) * pad * .4) / k : rh, iw = side ? rw : (rw - (k - 1) * pad * .4) / k, x = side ? rx : rx + i * (iw + pad * .4), y = side ? ry + i * (ih + pad * .4) : ry;
        const tw = Math.min(ih * .68, iw * .4); g.save(); rrect(g, x, y, tw, ih, tw * .06); g.clip(); img(g, f.img, x, y, tw, ih, c, f.focus, f.fx, true); g.restore();
        nameIn(f, x + tw + pad * .35, y, iw - tw - pad * .35, ih, Math.min(ih * .2, iw * .08), "left"); g.globalAlpha = 1; });
      return;
    }
    if (lay === "liste") {                                    // tarih etiketli satırlar
      const rh = Math.min((bot - top) / n, Hh * .16), gap = rh * .14;
      L.forEach((f, i) => { const y = top + i * rh, h = rh - gap; g.globalAlpha = ap(.5 + i * .3, .45); let x = pad;
        if (f.img) { const tw = h * .68; g.save(); rrect(g, x, y, tw, h, tw * .06); g.clip(); img(g, f.img, x, y, tw, h, c, f.focus, f.fx, true); g.restore(); x += tw + pad * .5; }
        const dw = f.date ? (() => { g.font = H().font(900, h * .26); return g.measureText(up(f.date)).width + h * .5; })() : 0;
        if (dw) { g.fillStyle = acc; rrect(g, W - pad - dw, y + h / 2 - h * .21, dw, h * .42, h * .1); g.fill(); text(g, up(f.date), W - pad - dw / 2, y + h / 2, { size: h * .26, weight: 900, color: c.ink, align: "center", base: "middle" }); }
        text(g, (f.nu || up(f.name)), x, y + h / 2, { size: h * .36, weight: 900, color: c.fg, base: "middle", maxW: W - pad - x - dw - pad * .5, disp: true });
        g.globalAlpha = 1; if (i < n - 1) { g.fillStyle = c.line; g.fillRect(pad, y + rh - gap / 2, W - 2 * pad, Math.max(1, rh * .01)); } });
      return;
    }
    const cols = port ? (n <= 1 ? 1 : 2) : n <= 3 ? n : 3, rows = Math.ceil(n / cols), gap = pad * .6;
    const cw = (W - 2 * pad - (cols - 1) * gap) / cols, ch = (bot - top - (rows - 1) * gap) / rows, poster = L.some(f => f.img);
    L.forEach((f, i) => { const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols), off = (cols - inRow) * (cw + gap) / 2, x = pad + off + k * (cw + gap), y = top + r * (ch + gap);
      const nh = Math.min(ch * .26, cw * .3), ih = poster ? ch - nh : 0; g.globalAlpha = ap(.4 + i * .25, .45);
      g.save(); rrect(g, x, y, cw, ch, Math.min(cw, ch) * .04); g.clip(); g.fillStyle = c.card; g.fillRect(x, y, cw, ch); if (ih) img(g, f.img, x, y, cw, ih, c, f.focus, f.fx, true); g.restore();
      nameIn(f, x + cw * .05, poster ? y + ih : y, cw * .9, poster ? nh : ch, Math.min((poster ? nh : ch) * (poster ? .3 : .22), cw * .12)); g.globalAlpha = 1; });
  }

  /* ---------- etkinlik ---------- */
  function dateRows(g, D, x, y, w, rh, c, acc, center) {
    const { text, rrect, timeChip } = H(), tb = "cam";
    D.forEach((d, i) => { const cy = y + rh / 2, t = up(d.text); g.globalAlpha = ap(1 + i * .3, .45);
      g.font = H().font(800, rh * .5); const dw = Math.min(g.measureText(t).width, w * .55), tws = (d.times || []).reduce((a, tt) => { g.font = H().font(800, rh * .5); return a + g.measureText(tt).width + rh * .5 * .68 + rh * .8 * .3; }, 0);
      const x0 = center ? x + Math.max(0, (w - (rh * .4 + dw + rh * .5 + tws)) / 2) : x;
      g.fillStyle = acc; rrect(g, x0, y + rh * .14, Math.max(4, rh * .1), rh * .72, 2); g.fill();
      text(g, t, x0 + rh * .4, cy, { size: rh * .5, weight: 800, color: c.fg, base: "middle", maxW: w * .55 });
      let tx = x0 + rh * .4 + dw + rh * .5; for (const tt of d.times || []) tx = timeChip(g, tt, tx, cy, rh * .5, rh * .8, c, acc, false, tb); g.globalAlpha = 1;
      y += rh * 1.25; });
    return y;
  }
  function etkinlik(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, wrap, rrect, rgba } = H(), E = cfg.soc.ev || {}, port = Hh > W * 1.05, sq = !port && W < Hh * 1.2, pad = Math.round(Math.min(W, Hh) * .05), lh = Math.min(W, Hh) * .052, m = Math.min(W, Hh), F = full(S, Hh);
    const lay = SOS().layOf(cfg.soc, "etkinlik"), D = (E.dates || []).slice(0, 6);
    const title = (x, y, w, size, align = "left", n = 2) => { const t = wrap(g, up(E.title || "Etkinlik adı"), w, size, 900, n, true); g.globalAlpha = ap(.3, .6); H().setF(g, 900, t.s, true); g.fillStyle = c.fg; g.textAlign = align; g.textBaseline = "top"; H().track(t.s);
      t.lines.forEach((l, i) => g.fillText(l, align === "center" ? x + w / 2 : x, y + i * t.s * 1.05)); if ("fontStretch" in g) g.fontStretch = "normal"; g.globalAlpha = 1; return t.lines.length * t.s * 1.05 + t.s * .15; };
    const foot = (x, w, big, align = "left") => { const fy = Hh - pad * .9, ax = align === "center" ? x + w / 2 : x;
      if (E.place) text(g, E.place, ax, E.note ? fy - big * .62 : fy, { size: big * .44, weight: 800, color: c.fg, align, base: "middle", maxW: w });
      if (E.note) text(g, E.note, ax, fy, { size: big * .38, weight: 500, color: c.mute, align, base: "middle", maxW: w }); };
    if (lay === "sade") {                                     // bulanık görsel zemin, ortada kart
      if (S.evImg) { const [sx, sy, sw, sh] = H().srcRect(S.evImg); H().blurBg(g, S.evImg, sx, sy, sw, sh, 0, F.y, W, F.h); g.fillStyle = rgba(c.bg, .4); g.fillRect(0, F.y, W, F.h); }
      const cx = pad * 1.2, cw = W - pad * 2.4, cy = pad * 1.4, chh = Hh - pad * 2.8; g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = m * .05; rrect(g, cx, cy, cw, chh, m * .03); g.fillStyle = c.light ? "rgba(255,255,255,.94)" : rgba(c.bg, .86); g.fill(); g.restore();
      const kh = m * .028, big = m * .085, tl = wrap(g, up(E.title || "Etkinlik adı"), cw - pad * 1.2, big, 900, 3, true), drh = big * .8 * 1.25;
      const need = kh * 1.8 + tl.lines.length * tl.s * 1.05 + tl.s * .15 + (E.sub ? big * .62 : 0) + pad * .7 + D.length * drh, room = chh - pad * (E.note || E.place ? 3.4 : 2);
      let y = cy + pad * 1.1 + Math.max(0, (room - need) * .42); kicker(g, E.kind || "ETKİNLİK", cx + cw / 2, y, kh, acc, "center"); y += kh * 1.8; y += title(cx + pad * .6, y, cw - pad * 1.2, big, "center", 3);
      if (E.sub) { text(g, E.sub, W / 2, y + big * .22, { size: big * .36, weight: 500, color: c.mute, align: "center", base: "middle", maxW: cw - pad }); y += big * .62; }
      g.fillStyle = acc; g.fillRect(W / 2 - cw * .07, y + pad * .2, cw * .14, Math.max(3, m * .005)); y += pad * .7;
      const rest = cy + chh - y - pad * (E.note || E.place ? 2.4 : 1); dateRows(g, D, cx + pad * .6, y, cw - pad * 1.2, Math.min(big * .8, rest / Math.max(1, D.length) / 1.25), c, acc, true);
      const fy = cy + chh - pad * .9; if (E.place) text(g, E.place, W / 2, E.note ? fy - big * .5 : fy, { size: big * .4, weight: 800, color: c.fg, align: "center", base: "middle", maxW: cw - pad });
      if (E.note) text(g, E.note, W / 2, fy, { size: big * .34, weight: 500, color: c.mute, align: "center", base: "middle", maxW: cw - pad }); return;
    }
    if (lay === "tipo") {                                     // afişsiz, büyük yazı
      const x = pad * 1.3, w = W - pad * 2.6, kh = m * .03, big = m * .13; let y = pad * (port ? 2.2 : 1.5);
      kicker(g, E.kind || "ETKİNLİK", x, y, kh, acc); y += kh * 1.6; y += title(x, y, w, big, "left", 3);
      if (E.sub) { text(g, E.sub, x, y + big * .2, { size: big * .3, weight: 500, color: c.mute, base: "middle", maxW: w }); y += big * .5; }
      g.fillStyle = acc; g.fillRect(x, y + pad * .2, w * .18, Math.max(3, m * .007)); y += pad * .8;
      const rest = Hh - y - pad * (E.note || E.place ? 2.4 : 1); dateRows(g, D, x, y, w, Math.min(big * .62, rest / Math.max(1, D.length) / 1.25), c, acc); foot(x, w, big * .75); return;
    }
    let x = pad, y = pad, w = W - 2 * pad;
    if (S.evImg) { if (port || sq) { const ph = Math.round(Hh * (port ? .5 : .44)); img(g, S.evImg, 0, F.y, W, ph - F.y, c); fade(g, 0, ph * .7, W, ph * .3 + 1, c); y = ph + pad * .2; }
      else { const pw = Math.round(W * .36); img(g, S.evImg, 0, 0, pw, Hh, c); x = pw + pad; w = W - x - pad; } }
    pill(g, E.kind || "ETKİNLİK", x, S.evImg && (port || sq) ? pad : y, lh, c, acc); if (!S.evImg || !(port || sq)) y += lh * 1.6;
    const big = m * (S.evImg ? .075 : .1); y += title(x, y, w, big);
    if (E.sub) { text(g, E.sub, x, y + big * .22, { size: big * .38, weight: 500, color: c.mute, base: "middle", maxW: w }); y += big * .6; }
    const rest = Hh - y - pad * (E.note || E.place ? 2.2 : 1), rh = Math.min(big * .85, rest / Math.max(1, D.length) / 1.25);
    dateRows(g, D, x, y + rh * .4, w, rh, c, acc); foot(x, w, big);
  }
  function bayram(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, wrap, stars } = H(), B = cfg.soc.bay || {}, pad = Math.round(Math.min(W, Hh) * .07), T = EM.THEME(cfg);
    if (!T || T.deco !== "yildiz") stars(g, W, Hh, acc, .5);
    let y = Hh * .16; const L = S.logo;
    if (L) { const k = Math.min(W * .34 / L.width, Hh * .14 / L.height); g.globalAlpha = ap(0, .6); g.drawImage(L, (W - L.width * k) / 2, y - L.height * k / 2, L.width * k, L.height * k); g.globalAlpha = 1; y += Hh * .1; }
    const m = wrap(g, B.msg || "", W - 2 * pad, Math.min(W, Hh) * .11, 900, 4, true); g.globalAlpha = ap(.4, .7); H().setF(g, 900, m.s, true); g.fillStyle = c.fg; g.textAlign = "center"; g.textBaseline = "middle"; H().track(m.s);
    const bh = m.lines.length * m.s * 1.12, y0 = Math.max(y + m.s, Hh * .5 - bh / 2 + m.s * .5); m.lines.forEach((l, i) => g.fillText(l, W / 2, y0 + i * m.s * 1.12)); if ("fontStretch" in g) g.fontStretch = "normal"; g.globalAlpha = 1;
    g.fillStyle = acc; g.fillRect(W / 2 - W * .07, y0 + bh - m.s * .2, W * .14, Math.max(4, m.s * .07));
    if (B.sub) text(g, B.sub, W / 2, y0 + bh + m.s * .55, { size: m.s * .4, weight: 500, color: c.mute, align: "center", base: "middle", maxW: W - 2 * pad });
    if (!(cfg.brand || {}).on && (cfg.brand || {}).name) text(g, H().upper(cfg.brand.name), W / 2, Hh - pad, { size: Math.min(W, Hh) * .035, weight: 800, color: c.mute, align: "center", base: "middle", maxW: W - 2 * pad, spacing: 2 });
  }
  function hatirlatma(g, S, W, Hh) { const f0 = S.films[0]; HL = null;
    if (f0) { const R = H().rowsOf(f0), lates = R.flatMap(r => (r.late || []).map(t => t + "*")), all = R.flatMap(r => r.times || []).sort(); HL = lates[lates.length - 1] || all[all.length - 1] || null; }
    try { hatirlatma0(g, S, W, Hh); } finally { HL = null; } }
  function hatirlatma0(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { wrap } = H(), Rm = cfg.soc.rem || {}, f = S.films[0], port = Hh > W * 1.05, sq = !port && W < Hh * 1.2, pad = Math.round(Math.min(W, Hh) * .06), m = Math.min(W, Hh), F = full(S, Hh);
    let lay = SOS().layOf(cfg.soc, "hatirlatma"); if ((lay === "sinematik" || lay === "kart") && !(f && f.img)) lay = "tipo";
    const big = m * .1, head = (x, y, w, align = "left") => { const t = wrap(g, up(Rm.title || "HATIRLATMA"), w, big, 900, 2, true); g.globalAlpha = ap(.2, .5); H().setF(g, 900, t.s, true); g.fillStyle = acc; g.textAlign = align; g.textBaseline = "top"; H().track(t.s);
      t.lines.forEach((l, i) => g.fillText(l, align === "center" ? x + w / 2 : x, y + i * t.s * 1.05)); if ("fontStretch" in g) g.fontStretch = "normal"; y += t.lines.length * t.s * 1.05 + t.s * .3;
      if (Rm.text) { const n = wrap(g, Rm.text, w, big * .48, 500, 4); g.font = H().font(500, n.s); g.fillStyle = c.fg; H().track(n.s); n.lines.forEach((l, i) => g.fillText(l, align === "center" ? x + w / 2 : x, y + i * n.s * 1.3)); y += n.lines.length * n.s * 1.3 + n.s * .6; }
      g.globalAlpha = 1; return y; };
    if (lay === "sinematik") { img(g, f.img, 0, F.y, W, F.h, c, f.focus, f.fx, true);
      if (port || sq) { fade(g, 0, Hh * .25, W, Hh * .75 + (F.h + F.y - Hh) + 1, c); fade(g, 0, F.y, W, pad * 3 - F.y, c, "up", .6); let y = Hh * (port ? .42 : .3); y = head(pad, y, W - 2 * pad); y += nameBlock(g, S, f, pad, y, W - 2 * pad, big * .62, c, acc); body(g, S, f, false, pad, y + pad * .2, W - 2 * pad, Hh - y - pad, c, acc, big * .75); }
      else { fade(g, W * .62, 0, -W * .62, Hh, c, "right"); g.fillStyle = H().rgba(c.bg, .85); g.fillRect(0, 0, W * .3, Hh); let y = head(pad, pad, W * .5); y += nameBlock(g, S, f, pad, y, W * .5, big * .62, c, acc); body(g, S, f, false, pad, y + pad * .2, W * .5, Hh - y - pad, c, acc, big * .75); }
      return; }
    if (lay === "kart") return floating(g, S, W, Hh, { f, konu: false, label: up(Rm.title || "HATIRLATMA"), lh: m * .052, pad, port, sq, c, acc, m, F, note: Rm.text });
    if (lay === "tipo") { let y = pad * (port ? 2 : 1.4); y = head(pad * 1.2, y, W - pad * 2.4); if (!f) return; y += nameBlock(g, S, f, pad * 1.2, y, W - pad * 2.4, big * .7, c, acc); body(g, S, f, false, pad * 1.2, y + pad * .2, W - pad * 2.4, Hh - y - pad, c, acc, big * .85); return; }
    let y = head(pad, pad + (f ? 0 : Hh * .12), W - 2 * pad);
    if (!f) return;
    const left = Hh - y - pad, pw = f.img ? Math.min(left * .68, (W - 2 * pad) * (port ? .42 : .3)) : 0, ph = pw * 1.48 > left ? left : pw * 1.48;
    if (pw) img(g, f.img, pad, y, pw, ph, c, f.focus, f.fx, true);
    const x = pad + (pw ? pw + pad * .6 : 0), w = W - x - pad; let yy = y + nameBlock(g, S, f, x, y, w, big * .62, c, acc);
    body(g, S, f, false, x, yy + pad * .2, w, Hh - yy - pad * 1.2, c, acc, big * .75);
  }
  /** v5.6: kaydırmalı setin kapağı: afiş kolajı, başlık ve tarih */
  function kapak(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, rrect, wrap } = H(), L = S.films.filter(f => f.img).slice(0, 6), port = Hh > W * 1.05, pad = Math.round(Math.min(W, Hh) * .05), m = Math.min(W, Hh), F = full(S, Hh);
    // v5.9 D19: afişler kırpılmadan 2:3 (kare / dikeyde 3 × 2, yatayda 6 × 1). SM1: yelpaze ve büyük afiş + liste çeşitleri
    const n = L.length, wide = W > Hh * 1.3, gh = Hh * (port ? .58 : .6), gap = pad * .35, kl = (cfg.soc.lay || {}).kapak || "izgara";
    if (kl === "yelpaze" && n) { const ph = gh - pad * 1.2, pw = ph / 1.5, cx = W / 2, sp = Math.min(pw * .55, (W - 2 * pad - pw) / Math.max(1, n - 1));
      L.forEach((f, i) => { const k = i - (n - 1) / 2; g.globalAlpha = ap(i * .12, .5); g.save(); g.translate(cx + k * sp, pad + ph / 2 + Math.abs(k) * pad * .25); g.rotate(k * .07); H().floatImg(g, f.img, ...H().srcRect(f.img), -pw / 2, -ph / 2, pw, ph); g.restore(); g.globalAlpha = 1; }); }
    else if (kl === "buyuk" && n) { const ph = gh - pad * 1.2, pw = ph / 1.5; g.globalAlpha = ap(0, .5); H().floatImg(g, L[0].img, ...H().srcRect(L[0].img), pad, pad, pw, ph);
      const sx = pad * 2 + pw, sw = W - sx - pad, k2 = L.slice(1), sh = Math.min(ph / Math.max(1, k2.length) - gap, ph * .3), tw = sh / 1.5;
      k2.forEach((f, i) => { const y = pad + i * (sh + gap); g.globalAlpha = ap(.2 + i * .1, .5); g.save(); rrect(g, sx, y, tw, sh, m * .01); g.clip(); img(g, f.img, sx, y, tw, sh, c, f.focus, f.fx, true); g.restore(); text(g, f.nu || up(f.name), sx + tw + gap, y + sh / 2, { size: Math.min(sh * .36, m * .055), weight: 900, color: c.fg, base: "middle", maxW: sw - tw - gap, disp: true }); });
      g.globalAlpha = 1; }
    else { const cols = !n ? 1 : wide ? n : Math.min(3, n), rows = Math.max(1, Math.ceil(n / cols));
      const cw = Math.min((W - 2 * pad - (cols - 1) * gap) / cols, ((gh - pad) - (rows - 1) * gap) / rows / 1.5), ch = cw * 1.5, gw = cols * cw + (cols - 1) * gap, x0 = (W - gw) / 2;
      L.forEach((f, i) => { const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols), off = (cols - inRow) * (cw + gap) / 2, x = x0 + off + k * (cw + gap), y = pad + r * (ch + gap);
        g.globalAlpha = ap(i * .15, .5); g.save(); rrect(g, x, y, cw, ch, m * .015); g.clip(); img(g, f.img, x, y, cw, ch, c, f.focus, f.fx, true); g.restore(); g.globalAlpha = 1; }); }
    fade(g, 0, gh * .6, W, gh * .4 + 1, c);
    const vz = cfg.soc.cover || cfg.vz || {}, t = wrap(g, up(vz.title || cfg.soc.title || "VİZYON PROGRAMI"), W - 2 * pad, m * .11, 900, 2, true); let y = gh + pad * .2;
    g.globalAlpha = ap(.4, .6); H().setF(g, 900, t.s, true); g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "top"; H().track(t.s); t.lines.forEach((l, i) => g.fillText(l, pad, y + i * t.s * 1.04)); if ("fontStretch" in g) g.fontStretch = "normal"; g.globalAlpha = 1;
    y += t.lines.length * t.s * 1.04 + pad * .3; g.fillStyle = acc; g.fillRect(pad, y, W * .12, Math.max(3, m * .006)); y += pad * .6;
    if (vz.sub) text(g, SOS().title(vz.sub), pad, y + m * .03, { size: m * .045, weight: 600, color: c.mute, base: "middle", maxW: W - 2 * pad });
    text(g, "Kaydırın  →", W - pad, Hh - pad, { size: m * .04, weight: 800, color: acc, align: "right", base: "bottom" });
  }
  /** v5.9 SM2: fragmanlı Reels / hikâye: üstte başlık, ortada fragman (16:9 tam genişlik), altta saatler */
  function reels(g, S, W, Hh, L) {
    const { f, label, lh, pad, c, acc, m, konu } = L, src = f.vid && f.vid.readyState >= 2 ? f.vid : f.img, vh = Math.min(W * 9 / 16, Hh * .42);
    if (f.img) { const [sx, sy, sw, sh] = H().srcRect(f.img), cv = g.canvas; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); H().blurBg(g, f.img, sx, sy, sw, sh, 0, 0, cv.width, cv.height); g.fillStyle = H().rgba(c.bg, .6); g.fillRect(0, 0, cv.width, cv.height); g.restore(); }
    let y = pad * 1.4; pill(g, up(label), pad, y, lh, c, acc); y += lh + pad * .5; y += nameBlock(g, S, f, pad, y, W - 2 * pad, m * .085, c, acc);
    const vy = Math.max(y + pad * .3, (Hh - vh) / 2 - pad); g.globalAlpha = ap(.3, .5); if (!H().drawFit(g, src, 0, vy, W, vh, "doldur", 50, f.crop)) img(g, f.img, 0, vy, W, vh, c, f.focus, f.fx, true); g.globalAlpha = 1;
    g.fillStyle = acc; g.fillRect(0, vy + vh, W, Math.max(3, m * .006));
    body(g, S, f, konu, pad, vy + vh + pad * .8, W - 2 * pad, Hh - (vy + vh + pad * .8) - pad, c, acc, m * .13, true);
  }
  /* ---------- v5.9: yeni gönderiler ---------- */
  /** SM4 / SM5: afiş kolajı + sıra numarası (en çok izlenenlerde) */
  function girenler(g, S, W, Hh, rank) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, rrect, wrap } = H(), L = S.films.filter(f => f.img).slice(0, rank ? 5 : 6), pad = Math.round(Math.min(W, Hh) * .06), m = Math.min(W, Hh), port = Hh > W * 1.05;
    const t = up(cfg.soc.title || (rank ? "EN ÇOK İZLENENLER" : "BU HAFTA VİZYONDA")); kicker(g, rank ? "SON 7 GÜN" : "VİZYONA GİRENLER", pad, pad * 1.1, m * .03, acc);
    const tw = wrap(g, t, W - 2 * pad, m * .09, 900, 2, true); g.globalAlpha = ap(.2, .5); H().setF(g, 900, tw.s, true); g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "top"; H().track(tw.s);
    tw.lines.forEach((l, i) => H().ttl(g, l, pad, pad * 1.7 + i * tw.s * 1.04, tw.s, c.fg, acc)); g.globalAlpha = 1; const y0 = pad * 2 + tw.lines.length * tw.s * 1.04 + pad * .3;
    if (!L.length) return text(g, rank ? "Satış verisi yok" : "Bu hafta yeni film yok", W / 2, Hh / 2, { size: m * .04, weight: 700, color: c.mute, align: "center", base: "middle" });
    const n = L.length, cols = rank ? n : port ? Math.min(2, n) : Math.min(3, n), rows = Math.ceil(n / cols), gap = pad * .4, bot = Hh - pad * (rank ? 2.2 : 1.6);
    const cw = Math.min((W - 2 * pad - gap * (cols - 1)) / cols, ((bot - y0) - gap * (rows - 1)) / rows / 1.5), ch = cw * 1.5, x0 = (W - (cols * cw + (cols - 1) * gap)) / 2, yc = y0 + Math.max(0, ((bot - y0) - (rows * ch + (rows - 1) * gap)) / 2);
    L.forEach((f, i) => { const r = Math.floor(i / cols), k = i % cols, inRow = Math.min(cols, n - r * cols), x = x0 + (cols - inRow) * (cw + gap) / 2 + k * (cw + gap), y = yc + r * (ch + gap);
      g.globalAlpha = ap(.4 + i * .12, .5); g.save(); rrect(g, x, y, cw, ch, m * .012); g.clip(); img(g, f.img, x, y, cw, ch, c, f.focus, f.fx, true); g.restore();
      if (rank) { const rr = cw * .2; g.fillStyle = acc; g.beginPath(); g.arc(x + rr * .9, y + rr * .9, rr * .75, 0, Math.PI * 2); g.fill(); text(g, String(i + 1), x + rr * .9, y + rr * .95, { size: rr * .9, weight: 900, color: c.ink, align: "center", base: "middle" });
        text(g, f.nu || up(f.name), x + cw / 2, y + ch + pad * .45, { size: Math.min(cw * .1, m * .03), weight: 800, color: c.fg, align: "center", base: "middle", maxW: cw, disp: true }); }
      g.globalAlpha = 1; });
  }
  /** SM3: kampanya / halk günü */
  function kampanya(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, wrap, rrect } = H(), K = cfg.soc.kamp || {}, pad = Math.round(Math.min(W, Hh) * .07), m = Math.min(W, Hh);
    kicker(g, K.kick || "KAMPANYA", W / 2, Hh * .2, m * .032, acc, "center");
    const t = wrap(g, up(K.title || "HALK GÜNÜ"), W - 2 * pad, m * .16, 900, 2, true); g.globalAlpha = ap(.2, .5); H().setF(g, 900, t.s, true); g.textAlign = "center"; g.textBaseline = "middle"; H().track(t.s);
    const cy = Hh * .4; t.lines.forEach((l, i) => H().ttl(g, l, W / 2, cy + (i - (t.lines.length - 1) / 2) * t.s * 1.04, t.s, c.fg, acc)); g.globalAlpha = 1; let y = cy + t.lines.length * t.s * .55 + pad * .5;
    if (K.sub) { text(g, K.sub, W / 2, y, { size: m * .05, weight: 800, color: acc, align: "center", base: "middle", maxW: W - 2 * pad }); y += m * .09; }
    if (K.price) { g.globalAlpha = ap(.6, .4); g.font = H().font(900, m * .1); const pw = g.measureText(K.price).width + m * .08; rrect(g, W / 2 - pw / 2, y, pw, m * .14, m * .03); g.fillStyle = acc; g.fill(); text(g, K.price, W / 2, y + m * .072, { size: m * .1, weight: 900, color: c.ink, align: "center", base: "middle" }); y += m * .2; g.globalAlpha = 1; }
    if (K.txt) text(g, K.txt, W / 2, y + m * .02, { size: m * .034, weight: 600, color: c.mute, align: "center", base: "middle", maxW: W - 2 * pad });
  }
  /** SM6: replik kartı (tırnaklı, büyük) */
  function replik(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text, wrap } = H(), R = cfg.soc.rep || {}, pad = Math.round(Math.min(W, Hh) * .09), m = Math.min(W, Hh);
    text(g, "“", pad, Hh * .26, { size: m * .3, weight: 900, color: acc, base: "middle" });
    let size = m * .085, r; for (let i = 0; i < 20; i++) { r = wrap(g, R.q || "Güç seninle olsun.", W - 2 * pad, size, 700, 5); if (r.lines.length * r.s * 1.25 < Hh * .5) break; size *= .92; }
    g.globalAlpha = ap(.2, .6); g.font = `italic 700 ${r.s}px Georgia,Cambria,serif`; g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "top"; H().track(r.s); const y0 = Hh * .32; r.lines.forEach((l, i) => g.fillText(l, pad, y0 + i * r.s * 1.25)); g.globalAlpha = 1;
    const y = y0 + r.lines.length * r.s * 1.25 + pad * .4; g.fillStyle = acc; g.fillRect(pad, y, m * .08, Math.max(3, m * .006));
    text(g, up(R.film || ""), pad, y + pad * .55, { size: m * .04, weight: 800, color: c.mute, base: "middle", maxW: W - 2 * pad, spacing: m * .006 });
  }
  /** SM7: bitiş kartı */
  function bitis(g, S, W, Hh) {
    const cfg = S.cfg, c = H().C(cfg), acc = H().A(cfg), { text } = H(), E2 = cfg.soc.end || {}, m = Math.min(W, Hh);
    if (S.logo) { const lw = m * .3, lh = lw * S.logo.height / S.logo.width; g.drawImage(S.logo, W / 2 - lw / 2, Hh * .2, lw, lh); }
    g.globalAlpha = ap(.2, .5); H().setF(g, 900, m * .1, true); g.textAlign = "center"; g.textBaseline = "middle"; H().ttl(g, up(E2.title || "BİLETLER GİŞEDE"), W / 2, Hh * .5, m * .1, c.fg, acc); g.globalAlpha = 1;
    let y = Hh * .62; for (const t of [E2.phone, E2.addr, E2.cinema].filter(Boolean)) { text(g, t, W / 2, y, { size: m * .042, weight: 700, color: c.mute, align: "center", base: "middle", maxW: W * .86 }); y += m * .07; }
  }
  function draw(g, S, W0, H0) {
    AT = S.cfg.anim && S.t != null ? S.t : null;
    const I = H().inset(S.cfg, W0, H0); g.save(); g.translate(I.x, I.y); const W = W0 - 2 * I.x, Hh = H0 - 2 * I.y, k = (S.cfg.soc || {}).kind;
    if (k === "film") film(g, S, W, Hh, false); else if (k === "konu") film(g, S, W, Hh, true); else if (k === "yakinda") yakinda(g, S, W, Hh);
    else if (k === "etkinlik") etkinlik(g, S, W, Hh); else if (k === "bayram") bayram(g, S, W, Hh); else if (k === "hatirlatma") hatirlatma(g, S, W, Hh); else if (k === "kapak") kapak(g, S, W, Hh);
    else if (k === "kampanya") kampanya(g, S, W, Hh); else if (k === "replik") replik(g, S, W, Hh); else if (k === "girenler") girenler(g, S, W, Hh, false); else if (k === "enler") girenler(g, S, W, Hh, true); else if (k === "bitis") bitis(g, S, W, Hh);
    sweep(g, W, Hh); g.restore(); g.globalAlpha = 1;
  }
  return { draw };
})();
