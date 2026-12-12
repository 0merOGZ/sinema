/* ===== v5.9: Program panosu — sıradaki seanslar, zaman çizelgesi, gün ızgarası, salon panosu, afişli program, bugün, lobi 70/30,
   salon kapısı, A4 broşür, yakında, kampanya, özel gösterim. Çizim ekran-motor.js'in ortak araçlarıyla (EM.H) yapılır ===== */
const EPANO = (() => {
  const H = () => EM.H, T = () => MANTIK.tasarim;
  const NAMES = () => T().BOARDS;
  /** canlı ekranda hareket gerektiren panolar (lobi döner, kayan yazı akar); diğerleri saniyede bir çizilir */
  const animated = cfg => { const P = cfg.pano || {}; return cfg.board === "lobi" || !!P.ticker; };
  const imgOf = (S, key, url) => { const f = S.films.find(x => x.key === key) || S.films.find(x => url && x.poster === url); return (f && f.img) || (S.pimg && S.pimg[url]) || null; };
  const nowM = () => H().now();
  const clockTxt = () => { const d = new Date(); return String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); };

  /** başlık bandı: başlık solda, tarih ve (canlıda) saat sağda */
  function head(g, S, W, title, sub, c, acc, u) {
    const { text, ttl, setF } = H(), hh = u * 1.9, I = S._I; g.fillStyle = c.band; g.fillRect(-I.x, -I.y, W + 2 * I.x, hh + I.y); g.fillStyle = acc; g.fillRect(-I.x, hh, W + 2 * I.x, Math.max(3, u * .07));
    setF(g, 900, u * .95, true); g.textAlign = "left"; g.textBaseline = "middle"; let s = u * .95; while (s > 12 && g.measureText(title).width > W * .58) { s *= .94; setF(g, 900, s, true); }
    ttl(g, title, u * .6, hh / 2, s, c.fg, acc);
    let rx = W - u * .6; if (S.cfg.live && (S.cfg.pano || {}).tz !== false) { const ck = clockTxt(); text(g, ck, rx, hh / 2, { size: u * .95, weight: 800, color: acc, align: "right", base: "middle" }); g.font = `800 ${u * .95}px Segoe UI`; rx -= g.measureText(ck).width + u * .6; }
    if (sub) text(g, sub, rx, hh / 2, { size: u * .5, weight: 700, color: c.mute, align: "right", base: "middle", maxW: W * .36 });
    return hh + u * .5;
  }
  /** alt kayan duyuru şeridi; döner: yüksekliği */
  function ticker(g, S, W, H0, c, acc, u) {
    const P = S.cfg.pano || {}; if (!P.ticker) return 0; const { text } = H(), th = u * 1.15, y = H0 - th, I = S._I; g.fillStyle = c.band; g.fillRect(-I.x, y, W + 2 * I.x, th + I.y); g.fillStyle = acc; g.fillRect(-I.x, y, W + 2 * I.x, Math.max(2, u * .05));
    const msg = P.ticker + "   ◆   "; g.font = `700 ${u * .52}px Segoe UI`; const mw = g.measureText(msg).width, off = ((S.t || 0) * u * 2.2) % mw;
    g.save(); g.beginPath(); g.rect(0, y, W, th); g.clip(); for (let x = -off; x < W; x += mw) text(g, msg, x, y + th / 2, { size: u * .52, weight: 700, color: c.fg, base: "middle" }); g.restore();
    return th;
  }
  /** durum etiketi: Giriş başladı / Başladı / X dk sonra / AZ YER / DOLU */
  function statusOf(it, P) { const n = nowM(), out = []; if (n != null) { const s = T().status(n, T().ordM(it.t), { open: P.open || 15 });
      if (s.k === "giris") out.push(["Giriş başladı", "acc"]); else if (s.k === "basladi") out.push(["Başladı", "mute"]); else if (s.k === "yakin") out.push([s.d + " dk sonra", "fg"]); }
    if (it.occ) out.push([T().OCC_TXT[it.occ], it.occ === "dolu" ? "red" : "amber"]); return out; }
  function pill(g, x, cy, txt, kind, u, c, acc, align = "left") {
    const { text, rrect } = H(), s = u * .4; g.font = `800 ${s}px Segoe UI`; const w = g.measureText(txt).width + s * 1.3, h = s * 1.75, x0 = align === "right" ? x - w : x;
    const bg = kind === "acc" ? acc : kind === "red" ? "#c62828" : kind === "amber" ? "#f2a900" : kind === "mute" ? H().rgba(c.mute, .25) : H().rgba(c.fg, .12), fg = kind === "acc" ? c.ink : kind === "red" ? "#fff" : kind === "amber" ? "#1a1300" : c.fg;
    g.fillStyle = bg; rrect(g, x0, cy - h / 2, w, h, h / 2); g.fill(); text(g, txt, x0 + w / 2, cy, { size: s, weight: 800, color: fg, align: "center", base: "middle" }); return w;
  }
  const visible = (items, P) => { const n = nowM(); return T().upcoming(items, n, P.n || 8); };
  const pseudo = (times, lang) => ({ groups: [{ hall: "", lang: lang || "", times: times.filter(t => !String(t).endsWith("*")), late: [] }] });
  const thumb = (g, S, it, x, y, w, h, c) => { const im = imgOf(S, it.key, it.poster); const { drawFit, placeholder, rrect } = H(); g.save(); rrect(g, x, y, w, h, Math.min(w * .08, 10)); g.clip(); if (!drawFit(g, im, x, y, w, h, "doldur", 30)) placeholder(g, x, y, w, h, c, ""); g.restore(); };

  /* ---------- YŞ3: sıradaki seanslar ---------- */
  function siradaki(g, S, W, Hh, c, acc, u) {
    const { text, timeChip, ageBadge, tdisp } = H(), P = S.cfg.pano, L = visible(P.items, P); let y = head(g, S, W, "SIRADAKİ SEANSLAR", P.today, c, acc, u); const bot = Hh - ticker(g, S, W, Hh, c, acc, u) - u * .3;
    if (!L.length) return text(g, "Bugün başka seans yok", W / 2, (y + bot) / 2, { size: u * .9, weight: 800, color: c.mute, align: "center", base: "middle" });
    const two = W > Hh * 1.2 && L.length > 5, cols = two ? 2 : 1, per = Math.ceil(L.length / cols), rh = Math.min((bot - y) / per, u * 3.4), cw = (W - u * (cols + .2)) / cols, ex = (S.cfg.info || {}).exit;
    L.forEach((it, i) => { const col = Math.floor(i / per), row = i % per, x = u * .6 + col * (cw + u * .4), yy = y + row * rh, cy = yy + rh / 2, ts = Math.min(rh * .46, u * 1.5);
      g.fillStyle = row % 2 ? H().rgba(c.fg, .04) : "rgba(0,0,0,0)"; g.fillRect(x - u * .2, yy, cw, rh);
      const tx = timeChip(g, it.t + (it.late ? "*" : ""), x, cy, ts, u, c, acc, it.late, null, i === 0 && nowM() != null) + u * .2;
      const th = rh * .82, tw = th * 2 / 3; thumb(g, S, it, tx, cy - th / 2, tw, th, c); const nx = tx + tw + u * .35;
      const meta = [it.short + (it.lang ? " · " + H().langS(it.lang) : ""), it.format, ex && it.exit ? "çıkış " + it.exit : ""].filter(Boolean).join("  ·  ");
      const st = statusOf(it, P); let sw = 0; st.forEach(([t, k]) => { sw += pill(g, x + cw - u * .4 - sw, cy, t, k, u, c, acc, "right") + u * .2; });
      const ns = text(g, it.nu, nx, cy - rh * .14, { size: Math.min(rh * .32, u * 1.05), weight: 900, color: c.fg, base: "middle", maxW: x + cw - nx - sw - u * .9, disp: true });
      text(g, meta, nx, cy + rh * .2, { size: Math.min(rh * .2, u * .55), weight: 700, color: c.mute, base: "middle", maxW: x + cw - nx - sw - u * .6 });
      if (it.age) { const ar = Math.min(rh * .14, u * .4); g.font = `900 ${ns}px Segoe UI`; } });
  }
  /* ---------- YŞ4: zaman çizelgesi (salon × saat) ---------- */
  const PAL = ["#e8604c", "#3fa7d6", "#59cd90", "#fac05e", "#9b5de5", "#f15bb5", "#00bbf9", "#00c2a8", "#ff8c42", "#c0d461"];
  function cizelge(g, S, W, Hh, c, acc, u) {
    const { text, rrect } = H(), P = S.cfg.pano; let y = head(g, S, W, "SEANS AKIŞI", P.today, c, acc, u); const bot = Hh - ticker(g, S, W, Hh, c, acc, u) - u * .5;
    const hs = P.halls.filter(h => P.items.some(i => i.hid === h.id)); if (!hs.length) return;
    const st = Math.min(...P.items.map(i => T().ordM(i.t))), en = Math.max(...P.items.map(i => T().ordM(i.t) + (i.dur || 100) + 10)), a = Math.floor(st / 60) * 60, b = Math.ceil(en / 60) * 60;
    const lw = u * 3.2, x0 = u * .6 + lw, x1 = W - u * .6, sc = (x1 - x0) / (b - a), rh = Math.min((bot - y - u * 1.2) / hs.length, u * 3), yy0 = y + u * 1.1;
    g.font = `700 ${u * .42}px Segoe UI`; for (let m = a; m <= b; m += 60) { const x = x0 + (m - a) * sc; g.fillStyle = H().rgba(c.fg, .12); g.fillRect(x, yy0 - u * .2, 1, rh * hs.length + u * .2); text(g, T().hm(m), x, yy0 - u * .55, { size: u * .42, weight: 700, color: c.mute, align: "center", base: "middle" }); }
    const films = [...new Set(P.items.map(i => i.name))];
    hs.forEach((h, k) => { const ry = yy0 + k * rh; g.fillStyle = k % 2 ? H().rgba(c.fg, .035) : "rgba(0,0,0,0)"; g.fillRect(u * .4, ry, W - u * .8, rh);
      text(g, H().upper(h.short || h.name), u * .7, ry + rh / 2, { size: Math.min(rh * .34, u * .8), weight: 900, color: c.fg, base: "middle", maxW: lw - u * .4 });
      for (const it of P.items.filter(i => i.hid === h.id)) { const m = T().ordM(it.t), dur = (it.dur || 100) + (+P.pre || 0), bx = x0 + (m - a) * sc, bw = Math.max(u * .6, dur * sc - 3), col = PAL[films.indexOf(it.name) % PAL.length];
        g.fillStyle = H().rgba(col, .85); rrect(g, bx, ry + rh * .12, bw, rh * .76, Math.min(8, rh * .12)); g.fill(); const past = nowM() != null && m + dur < nowM(); if (past) { g.fillStyle = "rgba(0,0,0,.45)"; rrect(g, bx, ry + rh * .12, bw, rh * .76, Math.min(8, rh * .12)); g.fill(); }
        text(g, it.t, bx + u * .25, ry + rh * .34, { size: Math.min(rh * .24, u * .55), weight: 900, color: "#111", base: "middle", maxW: bw - u * .4 });
        text(g, it.nu, bx + u * .25, ry + rh * .64, { size: Math.min(rh * .22, u * .5), weight: 800, color: "#111", base: "middle", maxW: bw - u * .4 }); } });
    const n = nowM(); if (n != null && n >= a && n <= b) { const x = x0 + (n - a) * sc; g.fillStyle = acc; g.fillRect(x - 1.5, yy0 - u * .3, 3, rh * hs.length + u * .3); pill(g, x, yy0 - u * .55, "ŞİMDİ", "acc", u * .9, c, acc, "left"); }
  }
  /* ---------- YŞ5: haftalık gün ızgarası ---------- */
  function gunlu(g, S, W, Hh, c, acc, u) {
    const { text, ageBadge, tfont, tdisp } = H(), P = S.cfg.pano, Wk = P.week; let y = head(g, S, W, "HAFTALIK PROGRAM", Wk ? Wk.range : "", c, acc, u); const bot = Hh - ticker(g, S, W, Hh, c, acc, u) - u * .4;
    if (!Wk || !Wk.rows.length) return text(g, "Vizyon programı yok (Vizyon sekmesinden)", W / 2, (y + bot) / 2, { size: u * .7, weight: 700, color: c.mute, align: "center", base: "middle" });
    const nc = Wk.cols.length, fw = Math.min(W * .32, u * 8.5), cw = (W - u * 1.2 - fw) / nc, hh = u * 1.1, rh = (bot - y - hh) / Wk.rows.length;
    Wk.cols.forEach((col, i) => { const x = u * .6 + fw + i * cw; g.fillStyle = i % 2 ? H().rgba(c.fg, .05) : H().rgba(c.fg, .02); g.fillRect(x, y, cw, bot - y);
      text(g, col.label.toLocaleUpperCase("tr-TR"), x + cw / 2, y + hh / 2, { size: Math.min(u * .55, cw * .2), weight: 900, color: acc, align: "center", base: "middle", maxW: cw * .92 }); });
    Wk.rows.forEach((r, k) => { const ry = y + hh + k * rh; g.fillStyle = H().rgba(c.fg, .1); g.fillRect(u * .6, ry, W - u * 1.2, 1);
      const ar = r.age ? Math.min(rh * .2, u * .42) : 0, nmw = H().wrap(g, r.nu || H().upper(r.name), fw - u * .5 - ar * 2.6, Math.min(rh * .3, u * .72), 900, 2, true); H().setF(g, 900, nmw.s, true); g.fillStyle = c.fg; g.textAlign = "left"; g.textBaseline = "middle"; H().track(nmw.s);
      nmw.lines.forEach((l, li) => H().ttl(g, l, u * .7, ry + rh / 2 + (li - (nmw.lines.length - 1) / 2) * nmw.s * 1.05, nmw.s, c.fg, acc));
      if (ar) ageBadge(g, r.age, u * .6 + fw - ar * 1.4, ry + rh / 2, ar, r.cw);
      r.cells.forEach((ts, i) => { const x = u * .6 + fw + i * cw; if (!ts.length) { text(g, "—", x + cw / 2, ry + rh / 2, { size: u * .45, weight: 700, color: H().rgba(c.mute, .6), align: "center", base: "middle" }); return; }
        const per = Math.max(1, Math.min(ts.length, Math.floor(cw / (u * 1.9)))), lines = Math.ceil(ts.length / per), sz = Math.min(rh / lines * .55, cw / per / 3.1, u * .7);
        ts.forEach((t, j) => { const li = Math.floor(j / per), cj = j % per, nIn = Math.min(per, ts.length - li * per); g.font = tfont(sz); g.fillStyle = c.fg; g.textAlign = "center"; g.textBaseline = "middle"; H().track(sz); H().trackT(sz);
          H().tfillT(g, tdisp(t), x + cw / 2 + (cj - (nIn - 1) / 2) * cw / per, ry + rh / 2 + (li - (lines - 1) / 2) * sz * 1.35); }); }); });
  }
  /* ---------- YŞ6: salon panosu ---------- */
  function salon(g, S, W, Hh, c, acc, u) {
    const { text, tagDraw, tagInk, rrect, timeChip } = H(), P = S.cfg.pano; let y = head(g, S, W, "SALONLAR", P.today, c, acc, u); const bot = Hh - ticker(g, S, W, Hh, c, acc, u) - u * .3;
    const hs = P.halls.filter(h => P.items.some(i => i.hid === h.id)); if (!hs.length) return; const n = hs.length, cols = W > Hh ? Math.min(n, n <= 3 ? n : Math.ceil(n / 2)) : Math.min(2, n), rows = Math.ceil(n / cols), gp = u * .35;
    const cw = (W - u * 1.2 - gp * (cols - 1)) / cols, ch = (bot - y - gp * (rows - 1)) / rows;
    hs.forEach((h, k) => { const x = u * .6 + (k % cols) * (cw + gp), yy = y + Math.floor(k / cols) * (ch + gp); g.fillStyle = c.card; rrect(g, x, yy, cw, ch, u * .3); g.fill();
      const th = Math.min(u * 1.3, ch * .18); tagDraw(g, x + u * .3, yy + u * .3, Math.min(cw * .5, u * 4.2), th, 8, acc, c); text(g, H().upper(h.name), x + u * .55, yy + u * .3 + th / 2, { size: th * .5, weight: 900, color: tagInk(c), base: "middle", maxW: Math.min(cw * .5, u * 4.2) - u * .5 });
      if (h.feat.length) text(g, h.feat.join(" · "), x + cw - u * .3, yy + u * .3 + th / 2, { size: th * .34, weight: 700, color: c.mute, align: "right", base: "middle", maxW: cw * .45 });
      const L = P.items.filter(i => i.hid === h.id), ly = yy + u * .6 + th, rh = Math.min((yy + ch - ly - u * .2) / Math.max(1, L.length), u * 1.4);
      L.forEach((it, i) => { const cy = ly + rh * (i + .5), past = nowM() != null && T().ordM(it.t) + (it.dur || 0) < nowM(); g.globalAlpha = past ? .35 : 1;
        const tx = timeChip(g, it.t + (it.late ? "*" : ""), x + u * .4, cy, rh * .5, u, c, acc, it.late);
        text(g, it.nu, tx + u * .1, cy, { size: rh * .4, weight: 800, color: c.fg, base: "middle", maxW: x + cw - tx - u * 2.6, disp: true });
        if (it.lang) text(g, H().langS(it.lang), x + cw - u * .4, cy, { size: rh * .28, weight: 700, color: c.mute, align: "right", base: "middle", maxW: u * 2.4 }); g.globalAlpha = 1; }); });
  }
  /** filmlere göre gruplanmış bugünün seansları */
  function byFilm(items) { const m = new Map(); for (const it of items) { const k = it.name; if (!m.has(k)) m.set(k, { ...it, groups: [] }); const f = m.get(k), gk = it.short + "|" + it.lang;
      let gr = f.groups.find(x => x.k === gk); if (!gr) f.groups.push(gr = { k: gk, hall: it.hall, short: it.short, lang: it.lang, times: [], late: [] }); (it.late ? gr.late : gr.times).push(it.t); } return [...m.values()]; }
  /* ---------- YŞ7: afişli program kartları ---------- */
  function afisli(g, S, W, Hh, c, acc, u, title = "BUGÜN VİZYONDA", noTick) {
    const { text, rrect, ageBadge, flowTimes, metaLine } = H(), P = S.cfg.pano, F = byFilm(P.items).map(f => S.cfg.noHall ? { ...f, groups: MV_merge(f.groups) } : f); let y = head(g, S, W, title, noTick ? "" : P.today, c, acc, u); const bot = Hh - (noTick ? 0 : ticker(g, S, W, Hh, c, acc, u)) - u * .3;
    if (!F.length) return; const n = F.length, cols = W > Hh ? (n > 4 ? 3 : n > 1 ? 2 : 1) : (n > 4 ? 2 : 1), rows = Math.ceil(n / cols), gp = u * .35, cw = (W - u * 1.2 - gp * (cols - 1)) / cols, ch = (bot - y - gp * (rows - 1)) / rows;
    F.forEach((f, k) => { const x = u * .6 + (k % cols) * (cw + gp), yy = y + Math.floor(k / cols) * (ch + gp); g.save(); rrect(g, x, yy, cw, ch, u * .3); g.clip(); g.fillStyle = c.card; g.fillRect(x, yy, cw, ch);
      const pw = Math.min(ch * 2 / 3, cw * .38); thumb(g, S, f, x, yy, pw, ch, c); if (f.age) { const ar = Math.min(pw, ch) * .1; ageBadge(g, f.age, x + pw - ar * 1.35, yy + ar * 1.35, ar, f.cw); }
      const tx = x + pw + u * .4, tw = cw - pw - u * .7; const ns = text(g, f.nu, tx, yy + Math.min(ch * .14, u * .9), { size: Math.min(ch * .14, u * .95), weight: 900, color: c.fg, base: "middle", maxW: tw, disp: true });
      const mt = [f.format, f.dur ? f.dur + " dk" : ""].filter(Boolean).join(" · "); let ty = yy + Math.min(ch * .14, u * .9) + ns * .8; if (mt) { metaLine(g, mt, tx, ty, Math.max(11, ns * .42), c, "left", tw); ty += ns * .55; }
      flowTimes(g, f, tx, ty, tw, yy + ch - ty - u * .25, c, acc, "left"); g.restore(); });
  }
  const MV_merge = gs => (typeof MANTIK !== "undefined" && MANTIK.vizyon && MANTIK.vizyon.mergeHalls) ? MANTIK.vizyon.mergeHalls(gs) : gs;
  /* ---------- YŞ9: lobi 70/30 (solda program, sağda dönen afiş) ---------- */
  function lobi(g, S, W, Hh, c, acc, u) {
    const { text, drawFit, blurBg, srcRect, rrect, timeChip } = H(), P = S.cfg.pano, rw = W * .34, lw = W - rw; const tk = ticker(g, S, W, Hh, c, acc, u), H2 = Hh - tk;
    g.save(); g.beginPath(); g.rect(0, 0, lw, H2); g.clip(); afisliMini(g, S, lw, H2, c, acc, u); g.restore();
    const F = byFilm(P.items).filter(f => imgOf(S, f.key, f.poster)); if (!F.length) return; const sl = 8, t = S.t || 0, i = Math.floor(t / sl) % F.length, p = (t % sl) / sl, nx = (i + 1) % F.length, fade = p > .9 ? (p - .9) / .1 : 0;
    const x = lw + u * .3, w = rw - u * .6, y = u * .4, h = H2 - u * .8;
    const one = (f, a) => { if (a <= 0) return; g.save(); g.globalAlpha = a; const im = imgOf(S, f.key, f.poster); rrect(g, x, y, w, h, u * .35); g.clip(); const [sx, sy, sw, sh] = srcRect(im); blurBg(g, im, sx, sy, sw, sh, x, y, w, h);
      const ph = Math.min(h * .74, w * 1.5), pw = ph / 1.5; drawFit(g, im, x + (w - pw) / 2, y + u * .4, pw, ph, "doldur", 30);
      const by = y + u * .4 + ph + u * .3; text(g, f.nu, x + w / 2, by + u * .5, { size: u * .8, weight: 900, color: "#fff", align: "center", base: "middle", maxW: w - u * .6, disp: true });
      const nt = T().upcoming(f.groups.flatMap(gq => gq.times.map(tt => ({ t: tt }))), nowM(), 3); let tx0 = x + w / 2; g.font = `800 ${u * .7}px Segoe UI`;
      const tot = nt.reduce((s2, e) => s2 + g.measureText(e.t).width + u * .7, 0); let tx = tx0 - tot / 2; for (const e of nt) tx = timeChip(g, e.t, tx, by + u * 1.55, u * .7, u, { ...c, fg: "#fff" }, acc, false); g.restore(); };
    one(F[i], 1 - fade); one(F[nx], fade);
  }
  function afisliMini(g, S, W, Hh, c, acc, u) { afisli(g, S, W, Hh, c, acc, u * .92, "VİZYONDA", true); }
  /* ---------- YŞ8: bugün (canlı: geçen saatler gizlenir, sıradaki vurgulanır) ---------- */
  function bugun(g, S, W, Hh, c, acc, u) { afisli(g, S, W, Hh, c, acc, u, "BUGÜN"); }
  /* ---------- YŞ10: salon kapısı ---------- */
  function kapi(g, S, W, Hh, c, acc, u) {
    const { text, drawFit, blurBg, srcRect, ageBadge, timeChip, tagDraw, tagInk, ttl, setF } = H(), P = S.cfg.pano, h = P.halls.find(x => x.id === P.kapi) || P.halls[0]; if (!h) return;
    const L = P.items.filter(i => i.hid === h.id), n = nowM(), cur = (n == null ? L[0] : L.find(i => T().ordM(i.t) + 10 >= n)) || L[L.length - 1];
    const port = Hh > W, hh = u * 2.6; g.fillStyle = acc; g.fillRect(-S._I.x, -S._I.y, W + 2 * S._I.x, hh + S._I.y);
    text(g, H().upper(h.name), u * .7, hh / 2, { size: u * 1.6, weight: 900, color: c.ink, base: "middle", maxW: W * .55, disp: true });
    if (h.feat.length) text(g, h.feat.join(" · ").toLocaleUpperCase("tr-TR"), W - u * .7, hh / 2, { size: u * .55, weight: 800, color: c.ink, align: "right", base: "middle", maxW: W * .4 });
    if (!cur) return text(g, "Bugün bu salonda seans yok", W / 2, Hh / 2, { size: u, weight: 800, color: c.mute, align: "center", base: "middle" });
    const im = imgOf(S, cur.key, cur.poster), y0 = hh + u * .6, bot = Hh - ticker(g, S, W, Hh, c, acc, u) - u * .5;
    const ph = port ? Math.min((bot - y0) * .55, (W - u * 1.4) * 1.5) : bot - y0, pw = ph / 1.5, px = port ? (W - pw) / 2 : u * .7;
    if (im) { drawFit(g, im, px, y0, pw, ph, "doldur", 30); if (cur.age) { const ar = pw * .08; ageBadge(g, cur.age, px + pw - ar * 1.35, y0 + ar * 1.35, ar, cur.cw); } }
    const tx = port ? u * .7 : px + pw + u * .9, tw = port ? W - u * 1.4 : W - tx - u * .7; let ty = port ? y0 + ph + u * .9 : y0 + u * .6;
    const ns = text(g, cur.nu, port ? W / 2 : tx, ty, { size: u * 1.5, weight: 900, color: c.fg, align: port ? "center" : "left", base: "middle", maxW: tw, disp: true }); ty += ns * .9;
    text(g, [H().langS(cur.lang), cur.format, cur.dur ? cur.dur + " dk" : ""].filter(Boolean).join("  ·  "), port ? W / 2 : tx, ty, { size: u * .6, weight: 700, color: c.mute, align: port ? "center" : "left", base: "middle", maxW: tw }); ty += u * 2.4;
    g.font = `800 ${u * 2.2}px Segoe UI`; const tw2 = g.measureText(cur.t).width; timeChip(g, cur.t, port ? W / 2 - tw2 / 2 - u * .7 : tx, ty, u * 2.2, u, c, acc, cur.late, null, true); ty += u * 1.9;
    const st = statusOf(cur, P); let sx = port ? W / 2 - u * 2 : tx; st.forEach(([t2, k]) => { sx += pill(g, sx, ty, t2, k, u * 1.4, c, acc) + u * .3; }); if (st.length) ty += u * 1.2;
    const rest = L.filter(i => i !== cur && (n == null || T().ordM(i.t) > (n || 0))); if (rest.length && ty < bot - u) { text(g, "SONRAKİ SEANSLAR", port ? W / 2 : tx, ty, { size: u * .45, weight: 900, color: c.mute, align: port ? "center" : "left", base: "middle" }); ty += u * .9;
      let x2 = port ? u * .7 : tx; for (const it of rest.slice(0, 6)) { x2 = timeChip(g, it.t, x2, ty, u * .85, u, c, acc, it.late); text(g, it.nu === cur.nu ? "" : it.nu, x2, ty, { size: u * .38, weight: 700, color: c.mute, base: "middle", maxW: u * 3 }); x2 += it.nu === cur.nu ? 0 : u * .4; } }
  }
  /* ---------- YŞ23: A4 broşür programı ---------- */
  function brosur(g, S, W, Hh, c, acc, u) {
    const { text, ttl, setF, diamond } = H(), P = S.cfg.pano, Wk = P.week; const cn = (P.cinema || "").toLocaleUpperCase("tr-TR");
    setF(g, 900, u * 1.3, true); g.textAlign = "center"; g.textBaseline = "middle"; ttl(g, cn || "VİZYON PROGRAMI", W / 2, u * 1.4, u * 1.3, c.fg, acc);
    text(g, (Wk ? "VİZYON PROGRAMI · " + Wk.range : P.today).toLocaleUpperCase("tr-TR"), W / 2, u * 2.6, { size: u * .5, weight: 700, color: c.mute, align: "center", base: "middle" });
    g.fillStyle = acc; g.fillRect(W * .3, u * 3.2, W * .4, 2); diamond(g, W / 2, u * 3.2 + 1, u * .18);
    const rows = Wk ? Wk.rows : byFilm(P.items).map(f => ({ name: f.name, nu: f.nu, age: f.age, cells: [f.groups.flatMap(gq => gq.times)] })), cols = Wk ? Wk.cols : [{ label: "Bugün" }];
    const y0 = u * 4, bot = Hh - u * .8, nc = W > Hh ? 2 : 1, per = Math.ceil(rows.length / nc), cw = (W - u * 1.6 - u * .8 * (nc - 1)) / nc;
    const need = r => 1.25 + r.cells.filter(x => x.length).length * .78, totU = Math.max(...Array.from({ length: nc }, (_, i) => rows.slice(i * per, i * per + per).reduce((a, r) => a + need(r), 0))), k = Math.min(1, (bot - y0) / (totU * u));
    for (let ci = 0; ci < nc; ci++) { let y = y0; const x = u * .8 + ci * (cw + u * .8);
      for (const r of rows.slice(ci * per, ci * per + per)) { text(g, r.nu || r.name, x, y + u * .5 * k, { size: u * .72 * k, weight: 900, color: c.fg, base: "middle", maxW: cw - u, disp: true }); if (r.age) text(g, r.age, x + cw, y + u * .5 * k, { size: u * .42 * k, weight: 800, color: acc, align: "right", base: "middle" }); y += u * 1.05 * k;
        r.cells.forEach((ts, i) => { if (!ts.length) return; const lb = cols[i].label, tt = ts.map(H().tdisp).join("  "); text(g, lb, x + u * .2, y + u * .35 * k, { size: u * .42 * k, weight: 700, color: c.mute, base: "middle" });
          g.font = `700 ${u * .42 * k}px Segoe UI`; const lw = g.measureText(lb).width; g.font = `800 ${u * .5 * k}px Segoe UI`; const tw = Math.min(g.measureText(tt).width, cw * .7);
          g.fillStyle = H().rgba(c.mute, .6); for (let dx = x + u * .4 + lw; dx < x + cw - tw - u * .3; dx += u * .22) g.fillRect(dx, y + u * .42 * k, 2, 2);
          text(g, tt, x + cw, y + u * .35 * k, { size: u * .5 * k, weight: 800, color: c.fg, align: "right", base: "middle", maxW: cw * .7 }); y += u * .78 * k; });
        y += u * .2 * k; } }
  }
  /* ---------- YŞ18: yakında (geri sayım) ---------- */
  function yakinda(g, S, W, Hh, c, acc, u) {
    const { text, drawFit, rrect, placeholder } = H(), P = S.cfg.pano, L = P.soon || []; let y = head(g, S, W, "YAKINDA", "", c, acc, u); const bot = Hh - ticker(g, S, W, Hh, c, acc, u) - u * .4;
    if (!L.length) return text(g, "Sosyal medya → Yakında listesine film ekleyin", W / 2, (y + bot) / 2, { size: u * .6, weight: 700, color: c.mute, align: "center", base: "middle" });
    const n = L.length, gp = u * .5, cw = Math.min((W - u * 1.2 - gp * (n - 1)) / n, (bot - y - u * 2.4) / 1.5), x0 = (W - (cw * n + gp * (n - 1))) / 2;
    L.forEach((f, i) => { const x = x0 + i * (cw + gp), ph = cw * 1.5, im = S.pimg && S.pimg[f.poster]; g.save(); rrect(g, x, y, cw, ph, u * .25); g.clip(); if (!drawFit(g, im, x, y, cw, ph, "doldur", 30)) placeholder(g, x, y, cw, ph, c, ""); g.restore();
      text(g, f.nu, x + cw / 2, y + ph + u * .55, { size: Math.min(u * .6, cw * .12), weight: 900, color: c.fg, align: "center", base: "middle", maxW: cw, disp: true });
      const lt = f.left == null ? (f.date || "") : f.left === 0 ? "BUGÜN" : f.left === 1 ? "YARIN" : f.left + " GÜN SONRA"; if (lt) pill(g, x + cw / 2, y + ph + u * 1.4, lt, "acc", Math.min(u, cw * .2), c, acc, "left") && 0; });
  }
  /* ---------- YŞ19: kampanya ---------- */
  function kampanya(g, S, W, Hh, c, acc, u) {
    const { text, ttl, setF, wrap } = H(), K = S.cfg.pano.kamp || {}; const cy = Hh * .44;
    text(g, (S.cfg.pano.cinema || "").toLocaleUpperCase("tr-TR"), W / 2, Hh * .14, { size: u * .6, weight: 800, color: c.mute, align: "center", base: "middle", spacing: u * .1 });
    const w = wrap(g, K.title || "KAMPANYA", W * .86, u * 3, 900, 2, true); setF(g, 900, w.s, true); g.textAlign = "center"; g.textBaseline = "middle"; w.lines.forEach((l, i) => ttl(g, l, W / 2, cy + (i - (w.lines.length - 1) / 2) * w.s * 1.05, w.s, c.fg, acc));
    let y = cy + w.lines.length * w.s * .55 + u * .6; if (K.sub) { text(g, K.sub, W / 2, y, { size: u * .9, weight: 800, color: acc, align: "center", base: "middle", maxW: W * .86 }); y += u * 1.3; }
    if (K.price) { g.font = `900 ${u * 2.2}px Segoe UI`; const pw = g.measureText(K.price).width + u * 1.4; H().rrect(g, W / 2 - pw / 2, y, pw, u * 2.6, u * .5); g.fillStyle = acc; g.fill(); text(g, K.price, W / 2, y + u * 1.3, { size: u * 2, weight: 900, color: c.ink, align: "center", base: "middle" }); y += u * 3.2; }
    if (K.txt) text(g, K.txt, W / 2, y + u * .4, { size: u * .6, weight: 600, color: c.mute, align: "center", base: "middle", maxW: W * .8 });
  }
  /* ---------- YŞ20: özel gösterim / etkinlik ---------- */
  function etkinlik(g, S, W, Hh, c, acc, u) {
    const { text, wrap, setF, ttl } = H(), E = S.cfg.pano.ev || {}; const y0 = Hh * .2;
    text(g, "ÖZEL GÖSTERİM", W / 2, y0, { size: u * .7, weight: 900, color: acc, align: "center", base: "middle", spacing: u * .15 });
    const w = wrap(g, H().upper(E.title || "Etkinlik adı"), W * .86, u * 2.4, 900, 2, true); setF(g, 900, w.s, true); g.textAlign = "center"; g.textBaseline = "middle"; w.lines.forEach((l, i) => ttl(g, l, W / 2, y0 + u * 1.6 + w.s * .55 + i * w.s * 1.05, w.s, c.fg, acc));
    let y = y0 + u * 1.6 + w.lines.length * w.s * 1.05 + u * .5; for (const t of [E.sub, E.guest].filter(Boolean)) { text(g, t, W / 2, y, { size: u * .75, weight: 700, color: c.mute, align: "center", base: "middle", maxW: W * .8 }); y += u * 1.1; }
    for (const d of (E.dates || []).slice(0, 4)) { const dt = d.d ? new Date(d.d + "T12:00").toLocaleDateString("tr-TR", { weekday: "long", day: "numeric", month: "long" }) : ""; text(g, [dt, d.t].filter(Boolean).join(" · ").toLocaleUpperCase("tr-TR"), W / 2, y + u * .4, { size: u * .9, weight: 900, color: c.fg, align: "center", base: "middle" }); y += u * 1.3; }
  }
  const DRAW = { siradaki, cizelge, gunlu, salon, afisli: (g, S, W, H0, c, a, u) => afisli(g, S, W, H0, c, a, u), bugun, lobi, kapi, brosur, yakinda, kampanya, etkinlik };
  function draw(g, S, W, Hh) {
    const { C, A, inset, decoTop } = H(), c = C(S.cfg), acc = A(S.cfg), I = inset(S.cfg, W, Hh), b = S.cfg.board || "siradaki", fn = DRAW[b] || siradaki;
    const u = Math.min(W, Hh) / (W > Hh ? 18 : 16); S._I = { x: 0, y: 0 }; S.empty = 0;
    g.save(); g.translate(I.x, I.y); fn(g, S, W - 2 * I.x, Hh - 2 * I.y, c, acc, u); g.restore();
  }
  return { draw, animated, NAMES, byFilm };
})();
