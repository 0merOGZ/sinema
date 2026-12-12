/* ===== v5.8: Menü stüdyosu — çizim motoru (canvas). Menü panosu, büyük + küçük, tek menü, fiyat listesi; t verilirse hafif canlılık (video / önizleme) =====
   S = { m (menü verisi), W, H, kind, T (tema), badge, combos: [menü], big, small, imgs: Map(url → Image), logo: Image|null } */
const MN = (() => {
  const FONT = '"Segoe UI",Bahnschrift,Arial,sans-serif', CACHE = new Map();
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const upper = s => String(s || "").toLocaleUpperCase("tr-TR");
  function loadImg(url) {
    if (!url) return Promise.resolve(null); if (CACHE.has(url)) return CACHE.get(url);
    const p = new Promise(res => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => res(i); i.onerror = () => res(null); i.src = url; }); CACHE.set(url, p); return p;
  }
  const forget = url => CACHE.delete(url);
  function rrect(g, x, y, w, h, r) { r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  /** yazı: maxW'ye sığmazsa küçülür; döner: kullanılan boyut */
  function text(g, t, x, y, { size = 40, weight = 800, color = "#fff", align = "left", base = "alphabetic", maxW, shadow } = {}) {
    t = String(t ?? ""); if (!t) return size; g.font = `${weight} ${size}px ${FONT}`;
    if (maxW && g.measureText(t).width > maxW) { size = Math.max(6, size * maxW / g.measureText(t).width); g.font = `${weight} ${size}px ${FONT}`; }
    g.textAlign = align; g.textBaseline = base; g.fillStyle = color;
    if (shadow) { g.save(); g.shadowColor = shadow; g.shadowBlur = size * .25; g.shadowOffsetY = size * .05; g.fillText(t, x, y); g.restore(); } else g.fillText(t, x, y);
    return size;
  }
  const tw = (g, t, size, weight = 800) => { g.font = `${weight} ${size}px ${FONT}`; return g.measureText(String(t)).width; };
  /** sözcük kaydırma (en çok n satır) */
  function wrapL(g, t, size, weight, maxW, n = 2) {
    const words = String(t || "").split(/\s+/).filter(Boolean), L = []; let cur = "";
    for (const w of words) { const nx = cur ? cur + " " + w : w; if (cur && tw(g, nx, size, weight) > maxW) { L.push(cur); cur = w; } else cur = nx; }
    if (cur) L.push(cur); if (L.length > n) { L.length = n; L[n - 1] += "…"; } return L;
  }

  /* ---------- zemin ---------- */
  const STARS = Array.from({ length: 70 }, (_, i) => ({ x: (Math.sin(i * 12.9898) * 43758.5453 % 1 + 1) % 1, y: (Math.sin(i * 78.233) * 12543.123 % 1 + 1) % 1, r: .5 + (i * 37 % 10) / 10, p: i * .7 }));
  const KERN = Array.from({ length: 16 }, (_, i) => ({ x: ((i * 0.6180339) % 1), s: .6 + (i * 53 % 7) / 10, sp: .018 + (i % 5) * .004, ph: (i * 0.37) % 1 }));
  function bg(g, S, t) {
    const { W, H, T } = S, gr = g.createRadialGradient(W * .5, H * .38, 0, W * .5, H * .5, Math.hypot(W, H) * .62);
    gr.addColorStop(0, T.bg[0]); gr.addColorStop(.55, T.bg[1]); gr.addColorStop(1, T.bg[2]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    if (S.bgImg) { const im = S.bgImg, k = Math.max(W / im.width, H / im.height); g.globalAlpha = T.light ? .18 : .32; g.drawImage(im, (W - im.width * k) / 2, (H - im.height * k) / 2, im.width * k, im.height * k); g.globalAlpha = 1; }
    if (T.stars) { const u = Math.min(W, H) / 400; g.fillStyle = "#fff";
      for (const s of STARS) { const a = t == null ? .55 : .35 + .45 * (.5 + .5 * Math.sin(t * 1.6 + s.p)); g.globalAlpha = a * .8; g.beginPath(); g.arc(s.x * W, s.y * H, s.r * u, 0, 7); g.fill(); }
      g.globalAlpha = 1; }
    if (T.chalk) { const u = Math.min(W, H) / 500; g.fillStyle = "#fff"; for (const s of STARS) { g.globalAlpha = .05 + (s.p % 1) * .05; g.beginPath(); g.ellipse(s.x * W, s.y * H, s.r * u * 9, s.r * u * 2, s.p, 0, 7); g.fill(); } g.globalAlpha = 1;
      g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = Math.max(2, u * 3); g.setLineDash([u * 14, u * 6]); g.strokeRect(u * 18, u * 18, W - u * 36, H - u * 36); g.setLineDash([]); }
    if (T.checker) { const q = Math.max(8, Math.min(W, H) * .014); for (const y0 of [0, H - q * 2]) for (let r = 0; r < 2; r++) for (let x = 0; x * q < W; x++) { g.fillStyle = (x + r) % 2 ? "#ffffff" : "#141414"; g.fillRect(x * q, y0 + r * q, q, q); } }
    if (t != null && !T.light) { const u = Math.min(W, H) / 100;           // yavaşça yükselen mısır taneleri
      for (const k of KERN) { const y = H * (1.05 - ((t * k.sp + k.ph) % 1) * 1.15), x = k.x * W + Math.sin(t * .7 + k.ph * 6) * u * 1.5; g.globalAlpha = .22; kernel(g, x, y, u * 1.1 * k.s, t * .5 + k.ph * 9); }
      g.globalAlpha = 1; }
  }
  function kernel(g, x, y, r, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.fillStyle = "#fff6d8";
    for (const [dx, dy, rr] of [[0, 0, 1], [.7, -.3, .75], [-.6, -.4, .7], [.1, .65, .7]]) { g.beginPath(); g.arc(dx * r, dy * r, rr * r, 0, 7); g.fill(); }
    g.fillStyle = "#e9b54a"; g.beginPath(); g.arc(.15 * r, .2 * r, .32 * r, 0, 7); g.fill(); g.restore();
  }
  function shelf(g, x, y, w, h, T) {
    const gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, T.shelf[0]); gr.addColorStop(1, T.shelf[1]);
    g.fillStyle = gr; rrect(g, x, y, w, h, h * .18); g.fill();
    g.fillStyle = "rgba(255,255,255,.18)"; g.fillRect(x + h * .1, y + h * .12, w - h * .2, Math.max(1, h * .07));
    g.fillStyle = "rgba(0,0,0,.25)"; for (let i = 1; i < 6; i++) g.fillRect(x + w * i / 6, y + h * .3, Math.max(1, h * .03), h * .55);
  }

  /* ---------- görsel yoksa çizilen ürün simgeleri ---------- */
  function iconProduct(g, cat, x, y, w, h, T, n = 0, icon = "") {
    g.save(); g.translate(x, y);
    // v5.9 MN14: yeni ürün çizimleri (ürüne simge seçilirse)
    if (icon === "kahve") { const cw = w * .56, cx = (w - cw) / 2, top = h * .3; g.fillStyle = "#f4efe6"; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx + cw, top); g.lineTo(cx + cw * .88, h); g.lineTo(cx + cw * .12, h); g.closePath(); g.fill();
      g.fillStyle = "#7a4a2a"; g.fillRect(cx + cw * .06, top + (h - top) * .38, cw * .88, (h - top) * .24); g.fillStyle = "#3b2416"; rrect(g, cx - cw * .06, top - h * .07, cw * 1.12, h * .08, h * .02); g.fill();
      g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = w * .03; g.lineCap = "round"; for (let i = 0; i < 3; i++) { const sx = cx + cw * (.25 + i * .25); g.beginPath(); g.moveTo(sx, top - h * .1); g.bezierCurveTo(sx - w * .05, top - h * .17, sx + w * .05, top - h * .22, sx, top - h * .29); g.stroke(); } }
    else if (icon === "su") { const bw = w * .36, bx = (w - bw) / 2; g.fillStyle = "rgba(160,215,255,.85)"; rrect(g, bx, h * .22, bw, h * .78, bw * .25); g.fill(); g.fillStyle = "#1e6fd6"; rrect(g, bx + bw * .3, h * .08, bw * .4, h * .16, bw * .08); g.fill();
      g.fillStyle = "#ffffff"; g.fillRect(bx, h * .5, bw, h * .18); g.fillStyle = "#1e6fd6"; g.fillRect(bx, h * .55, bw, h * .08); }
    else if (icon === "cikolata") { g.save(); g.translate(w / 2, h * .6); g.rotate(-.25); const bw = w * .8, bh = h * .34; g.fillStyle = "#5a3220"; rrect(g, -bw / 2, -bh / 2, bw, bh, bh * .12); g.fill(); g.fillStyle = "#c8102e"; g.fillRect(-bw / 2, -bh / 2, bw * .55, bh);
      g.fillStyle = "#f5c542"; g.fillRect(-bw / 2 + bw * .55, -bh / 2, bw * .03, bh); g.strokeStyle = "rgba(0,0,0,.25)"; g.lineWidth = w * .012; for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(-bw / 2 + bw * .58 + i * bw * .13, -bh / 2); g.lineTo(-bw / 2 + bw * .58 + i * bw * .13, bh / 2); g.stroke(); } g.restore(); }
    else if (icon === "sosisli") { const bw = w * .9, bx = (w - bw) / 2, cy = h * .66; g.fillStyle = "#e3a35a"; rrect(g, bx, cy - h * .1, bw, h * .26, h * .12); g.fill(); g.fillStyle = "#b4442a"; rrect(g, bx - w * .03, cy - h * .13, bw + w * .06, h * .13, h * .065); g.fill();
      g.strokeStyle = "#ffd23f"; g.lineWidth = w * .03; g.beginPath(); for (let i = 0; i <= 8; i++) { const xx = bx + bw * (i / 8); g[i ? "lineTo" : "moveTo"](xx, cy - h * .07 + (i % 2 ? -1 : 1) * h * .025); } g.stroke(); g.fillStyle = "#e3a35a"; rrect(g, bx, cy - h * .02, bw, h * .1, h * .05); g.fill(); }
    else if (icon === "buzlu") { const cw = w * .58, cx = (w - cw) / 2, top = h * .26, gr = g.createLinearGradient(0, top, 0, h); gr.addColorStop(0, "#5ad1ff"); gr.addColorStop(1, "#b04cff");
      g.beginPath(); g.moveTo(cx, top); g.lineTo(cx + cw, top); g.lineTo(cx + cw * .86, h); g.lineTo(cx + cw * .14, h); g.closePath(); g.fillStyle = gr; g.fill(); g.fillStyle = "rgba(255,255,255,.85)"; g.beginPath(); g.ellipse(w / 2, top, cw * .55, h * .1, 0, Math.PI, 0); g.fill();
      g.strokeStyle = "#ff4d8a"; g.lineWidth = w * .045; g.lineCap = "round"; g.beginPath(); g.moveTo(w * .56, top - h * .02); g.lineTo(w * .7, 0); g.stroke(); }
    else if (cat === "misir") {             // çizgili kova + mısır
      const bw = w * .78, bx = (w - bw) / 2, top = h * .3, gr = g.createLinearGradient(bx, 0, bx + bw, 0);
      gr.addColorStop(0, "#d62828"); gr.addColorStop(1, "#9b1414");
      g.beginPath(); g.moveTo(bx, top); g.lineTo(bx + bw, top); g.lineTo(bx + bw * .86, h); g.lineTo(bx + bw * .14, h); g.closePath(); g.fillStyle = gr; g.fill(); g.save(); g.clip();
      g.fillStyle = "#fff"; for (let i = 0; i < 5; i++) { const sx = bx + bw * (i * .22 + .08); g.beginPath(); g.moveTo(sx, top); g.lineTo(sx + bw * .1, top); g.lineTo(sx + bw * .1 - bw * .02, h); g.lineTo(sx + bw * .02, h); g.closePath(); g.fill(); }
      g.restore(); for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI, rx = bx + bw * (.5 + .46 * Math.cos(a) * ((i % 3) / 3 + .6)), ry = top - h * (.05 + .17 * Math.sin(a)) - (i % 2) * h * .04; kernel(g, rx, ry, w * .07, i); }
    } else if (cat === "icecek") {     // kapaklı bardak ya da kutu
      if (n % 2) { const cw = w * .5, cx = (w - cw) / 2, ch = h * .78, cy = h - ch, gr = g.createLinearGradient(cx, 0, cx + cw, 0); gr.addColorStop(0, "#e11d2e"); gr.addColorStop(.5, "#ff4d5a"); gr.addColorStop(1, "#a50f1c");
        g.fillStyle = gr; rrect(g, cx, cy, cw, ch, cw * .16); g.fill(); g.fillStyle = "#d9d9d9"; rrect(g, cx + cw * .06, cy - h * .03, cw * .88, h * .05, h * .02); g.fill();
        g.fillStyle = "rgba(255,255,255,.85)"; g.fillRect(cx + cw * .12, cy + ch * .35, cw * .76, ch * .08); }
      else { const cw = w * .58, cx = (w - cw) / 2, top = h * .2; g.beginPath(); g.moveTo(cx, top); g.lineTo(cx + cw, top); g.lineTo(cx + cw * .86, h); g.lineTo(cx + cw * .14, h); g.closePath();
        const gr = g.createLinearGradient(cx, 0, cx + cw, 0); gr.addColorStop(0, T.acc); gr.addColorStop(1, T.star); g.fillStyle = gr; g.fill();
        g.fillStyle = "#f2f2f2"; rrect(g, cx - cw * .05, top - h * .06, cw * 1.1, h * .07, h * .03); g.fill(); g.strokeStyle = "#f2f2f2"; g.lineWidth = w * .045; g.lineCap = "round";
        g.beginPath(); g.moveTo(w * .55, top - h * .05); g.lineTo(w * .66, 0); g.stroke(); g.fillStyle = "rgba(255,255,255,.9)"; g.beginPath(); g.arc(w / 2, top + (h - top) * .45, cw * .17, 0, 7); g.fill(); }
    } else if (cat === "atistirma") {  // nachos
      g.fillStyle = "#2b2b2b"; rrect(g, w * .08, h * .62, w * .84, h * .38, h * .06); g.fill();
      for (let i = 0; i < 7; i++) { const cx = w * (.18 + i * .11), cy = h * (.58 - (i % 2) * .1); g.beginPath(); g.moveTo(cx, cy - h * .2); g.lineTo(cx + w * .12, cy + h * .08); g.lineTo(cx - w * .1, cy + h * .08); g.closePath(); g.fillStyle = i % 2 ? "#f2b632" : "#e89a1c"; g.fill(); }
    } else if (cat === "tatli") {      // külah dondurma
      g.beginPath(); g.moveTo(w * .32, h * .45); g.lineTo(w * .68, h * .45); g.lineTo(w * .5, h); g.closePath(); g.fillStyle = "#d9a05b"; g.fill();
      [["#ffd1dc", .5, .36], ["#fff3d6", .38, .26], ["#7a4a2a", .6, .22]].forEach(([c, cx, cy]) => { g.fillStyle = c; g.beginPath(); g.arc(w * cx, h * cy, w * .17, 0, 7); g.fill(); });
    } else { g.fillStyle = T.acc; rrect(g, w * .2, h * .3, w * .6, h * .7, w * .08); g.fill(); g.fillStyle = "rgba(255,255,255,.8)"; star(g, w / 2, h * .62, w * .16, w * .07, 0); g.fill(); }
    g.restore();
  }
  function star(g, cx, cy, R, r, rot, n = 5) { g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; g.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr); } g.closePath(); }
  /** görsel (PNG saydam önerilir) kutuya sığar, alta oturur */
  function fitImg(g, im, x, y, w, h) { const k = Math.min(w / im.width, h / im.height), iw = im.width * k, ih = im.height * k; g.drawImage(im, x + (w - iw) / 2, y + h - ih, iw, ih); }
  const itemOf = (S, id) => S.m.items.find(x => x.id === id);
  const imgOf = (S, o) => o && o.img ? S.imgs.get(o.img.url) : null;
  /** menünün ürün görseli: kendi görseli ya da içindeki ürünler yan yana (mısır önde ve büyük) */
  function composite(g, S, c, x, y, w, h, t, i) {
    const own = imgOf(S, c); if (own) { const k = Math.min(w / own.width, h / own.height); fitImg(g, own, x, y, w, h); return y + h - own.height * k; }
    const objs = []; for (const p of c.parts || []) { const it = itemOf(S, p.i); if (it) for (let k = 0; k < p.n; k++) objs.push(it); }
    if (!objs.length) { const hh = Math.min(h, w * .8); iconProduct(g, "misir", x + (w - hh * .78) / 2, y + h - hh, hh * .78, hh, S.T); return y + h - hh; }
    const ord = { misir: 0, atistirma: 1, tatli: 2, diger: 3, icecek: 4 }; objs.sort((a, b) => ord[a.cat] - ord[b.cat]); objs.length = Math.min(objs.length, 5);
    const hk = o => o.cat === "misir" || o.cat === "atistirma" ? 1 : .74, sum = objs.reduce((a, o) => a + hk(o) * .78, 0), sc = Math.min(1, w / (sum * h * .92));
    let cx = x + (w - sum * h * sc * .92) / 2;
    objs.forEach((o, j) => { const oh = h * hk(o) * sc, ow = oh * .78, bob = t == null ? 0 : Math.sin(t * 1.3 + j + i) * h * .006, im = imgOf(S, o);
      if (im) fitImg(g, im, cx - ow * .1, y + h - oh + bob, ow * 1.2, oh); else iconProduct(g, o.cat, cx, y + h - oh + bob, ow, oh, S.T, j, o.icon);
      cx += ow * .92; });
    return y + h - h * sc;
  }
  /** fiyat rozeti; t verilirse hafifçe nefes alır ve üzerinden parlama geçer */
  function badge(g, S, cx, cy, r, price, t, i = 0) {
    const T = S.T, k = t == null ? 1 : 1 + .035 * Math.sin(t * 2.2 + i * 1.3), txt = MANTIK.menu.fmtP(price, S.m.cur) || "—", kind = S.badge || "yildiz"; r *= k;
    const rot = kind === "etiket" ? -.1 : t == null ? 0 : Math.sin(t * .8 + i) * .05;
    const outer = () => { if (kind === "daire") { g.beginPath(); g.arc(0, 0, r * .78, 0, 7); } else if (kind === "etiket") rrect(g, -r * 1.05, -r * .48, r * 2.1, r * .96, r * .2); else star(g, 0, 0, r, r * .62, 0); };
    g.save(); g.translate(cx, cy); g.rotate(rot);
    g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = r * .25; g.shadowOffsetY = r * .06; g.fillStyle = kind === "yildiz" ? T.star : T.badge; outer(); g.fill(); g.restore();
    if (kind === "yildiz") { g.fillStyle = T.badge; g.beginPath(); g.ellipse(0, r * .04, r * .62, r * .4, 0, 0, 7); g.fill(); }
    if (kind === "daire") { g.lineWidth = r * .05; g.strokeStyle = "rgba(255,255,255,.7)"; g.beginPath(); g.arc(0, 0, r * .68, 0, 7); g.stroke(); }
    text(g, txt, 0, r * .05, { size: r * (kind === "yildiz" ? .42 : .5), weight: 900, color: T.badgeInk, align: "center", base: "middle", maxW: kind === "yildiz" ? r * 1.12 : kind === "etiket" ? r * 1.9 : r * 1.25 });
    if (t != null) { const ph = (t * .2 + i * .27) % 1; if (ph < .25) { const sx = -r * 1.2 + ph / .25 * r * 2.4, gr = g.createLinearGradient(sx - r * .3, 0, sx + r * .3, 0);
      gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.5, "rgba(255,255,255,.4)"); gr.addColorStop(1, "rgba(255,255,255,0)"); outer(); g.clip(); g.fillStyle = gr; g.fillRect(-r * 1.2, -r * 1.2, r * 2.4, r * 2.4); } }
    g.restore();
  }
  /* ---------- menü kartı ---------- */
  function card(g, S, c, x, y, w, h, t, i, { hl = false, big = true, row = false } = {}) {
    const T = S.T, u = Math.min(w, h) / 100, pad = clamp(w * .05, 8, 60);
    g.save(); rrect(g, x, y, w, h, u * 4); g.fillStyle = T.card; g.fill();
    if (hl || T.light) { g.lineWidth = Math.max(2, u * (hl ? .9 : .4)); g.strokeStyle = hl ? T.acc : "rgba(0,0,0,.12)"; if (hl) { g.shadowColor = T.acc; g.shadowBlur = u * 6; } g.stroke(); }
    g.restore();
    // v5.9 MN6: geniş ve alçak kart (kahraman menünün yanındakiler): solda görsel, ortada ad ve içerik, sağda fiyat
    if (row && w > h * 1.6) { const p2 = h * .1, iw2 = Math.min(w * .34, h * 1.25); composite(g, S, c, x + p2, y + p2, iw2, h - p2 * 2, t, i);
      const r = Math.min(h * .3, w * .1), tx = x + p2 * 2 + iw2, tw2 = w - (tx - x) - r * 2.4 - p2, ns = Math.min(h * .2, tw2 * .12);
      text(g, upper(c.name), tx, y + h * .42, { size: ns, weight: 900, color: T.acc, maxW: tw2, shadow: T.light ? null : "rgba(0,0,0,.5)" });
      if (c.desc) text(g, upper(c.desc), tx, y + h * .42 + ns * 1.1, { size: ns * .5, weight: 800, color: T.fg, maxW: tw2 });
      const adv = S.m.out && S.m.out.adv ? MANTIK.menu.advOf(c, S.m.items) : 0; if (adv) text(g, `${MANTIK.menu.fmtP(adv, S.m.cur)} avantaj`, tx, y + h * .42 + ns * 1.85, { size: ns * .42, weight: 800, color: T.acc, maxW: tw2 });
      badge(g, S, x + w - p2 - r * 1.05, y + h / 2, r, c.price, t, i); if (c.ribbon) ribbon(g, S, c.ribbon, x, y, w, h); return; }
    const ix = x + pad, iw = w - 2 * pad; let cy = y + pad * .9;
    const ts = Math.min(h * (big ? .1 : .085), iw * .14);
    text(g, upper(c.name), x + w / 2, cy + ts * .82, { size: ts, weight: 900, color: T.light ? T.acc : T.acc, align: "center", maxW: iw, shadow: T.light ? null : "rgba(0,0,0,.5)" }); cy += ts * 1.05;
    if (c.desc) { const ds = ts * .5, L = wrapL(g, upper(c.desc), ds, 800, iw, 2); L.forEach(l => { cy += ds * 1.18; text(g, l, x + w / 2, cy, { size: ds, weight: 800, color: T.fg, align: "center", maxW: iw }); }); }
    const adv = S.m.out && S.m.out.adv ? MANTIK.menu.advOf(c, S.m.items) : 0; if (adv) { const as = ts * .42; cy += as * 1.5; text(g, `Tekli fiyatlara göre ${MANTIK.menu.fmtP(adv, S.m.cur)} avantaj`, x + w / 2, cy, { size: as, weight: 800, color: T.acc, align: "center", maxW: iw }); }
    if (c.ribbon) ribbon(g, S, c.ribbon, x, y, w, h);
    cy += pad * .5;
    const shH = Math.max(6, h * .05), shY = y + h - pad * .6 - shH, pH = shY - cy - h * .01;
    if (!T.light) shelf(g, x + pad * .4, shY, w - pad * .8, shH, T);
    // v5.9 MN4: uzun (dikey) kartta görsel ortada büyük, fiyat rozeti altta büyük
    if (h > w * 1.3) { const r = Math.min(w * .26, pH * .17), boxH = Math.min(pH - r * 2.3, iw * 1.15), by = cy + Math.max(0, (pH - r * 2.3 - boxH) / 2);
      composite(g, S, c, ix, by, iw, boxH, t, i); badge(g, S, x + w / 2, by + boxH + r * 1.15, r, c.price, t, i); return; }
    const top = composite(g, S, c, ix, cy, iw, pH, t, i), room = top - cy;
    if (room > Math.min(w, h) * .3) { const r = clamp(room * .46, w * .14, Math.min(w * .3, h * .2)); badge(g, S, x + w / 2, cy + room / 2, r, c.price, t, i); }
    else { const r = Math.min(w * .19, pH * .3, h * .17); badge(g, S, x + w - pad - r * .9, cy + r * .95, r, c.price, t, i); }
  }
  /** v5.9 MN6: köşe kurdelesi ("En çok tercih edilen", "Aile boyu", "Yeni") */
  function ribbon(g, S, t, x, y, w, h) {
    // kartın üst kenarına oturan hap: başlığın üstüne binmez
    const T = S.T, fs = Math.max(10, Math.min(w * .065, Math.min(S.W, S.H) * .022)), lab = upper(t); g.font = `900 ${fs}px ${FONT}`; const pw = Math.min(w * .9, g.measureText(lab).width + fs * 1.6), ph = fs * 1.55, px = x + (w - pw) / 2, py = y - ph * .5;
    g.save(); g.shadowColor = "rgba(0,0,0,.35)"; g.shadowBlur = fs * .5; rrect(g, px, py, pw, ph, ph / 2); g.fillStyle = T.badge; g.fill(); g.restore();
    text(g, lab, x + w / 2, py + ph * .54, { size: fs, weight: 900, color: T.badgeInk, align: "center", base: "middle", maxW: pw - fs });
  }
  /** v5.9 MN11: kampanya bandı (fiyatlar kıpırdamaz; yalnızca bant hafifçe parlar) */
  function band(g, S, y, h, t) {
    const T = S.T, txt = S.m.out.band; g.fillStyle = T.badge; g.fillRect(0, y, S.W, h); text(g, txt, S.W / 2, y + h * .56, { size: h * .48, weight: 900, color: T.badgeInk, align: "center", base: "middle", maxW: S.W * .92 });
    if (t != null) { const ph = (t * .15) % 1, sx = -S.W * .2 + ph * S.W * 1.4, gr = g.createLinearGradient(sx - S.W * .08, 0, sx + S.W * .08, 0); gr.addColorStop(0, "rgba(255,255,255,0)"); gr.addColorStop(.5, "rgba(255,255,255,.35)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, y, S.W, h); }
  }
  /** v5.9 MN12: vizyon şeridi (küçük afişler) */
  function vzStrip(g, S, y, h) {
    const T = S.T, L = S.vzImgs || []; if (!L.length) return; g.fillStyle = T.light ? "rgba(0,0,0,.06)" : "rgba(0,0,0,.35)"; g.fillRect(0, y, S.W, h);
    const lab = "ŞİMDİ VİZYONDA"; text(g, lab, h * .4, y + h / 2, { size: h * .2, weight: 900, color: T.acc, base: "middle" }); g.font = `900 ${h * .2}px ${FONT}`; let x = h * .4 + g.measureText(lab).width + h * .35;
    const ph = h * .82, pw = ph / 1.5; for (const im of L) { if (x + pw > S.W - h * .3) break; g.save(); rrect(g, x, y + (h - ph) / 2, pw, ph, ph * .05); g.clip(); const k = Math.max(pw / im.width, ph / im.height); g.drawImage(im, x + (pw - im.width * k) / 2, y + (h - ph) / 2 + (ph - im.height * k) / 2, im.width * k, im.height * k); g.restore(); x += pw + h * .18; }
  }
  function header(g, S, x, y, w, h) {
    const T = S.T; let lx = x + h * .3;
    if (S.logo) { const k = h * .7 / S.logo.height, lw = S.logo.width * k; g.drawImage(S.logo, lx, y + h * .15, lw, h * .7); lx += lw + h * .3; }
    text(g, upper(S.m.title || "MENÜ"), x + w / 2, y + h * .66, { size: h * .56, weight: 900, color: T.fg, align: "center", maxW: w - 2 * (lx - x), shadow: T.light ? null : "rgba(0,0,0,.4)" });
    if (S.m.sub) text(g, S.m.sub, x + w / 2, y + h * .95, { size: h * .2, weight: 700, color: T.mute, align: "center", maxW: w * .8 });
  }
  function footer(g, S, x, y, w, h) {
    const T = S.T, note = S.m.drink.note; if (!note && !S.dimgs.length) return;
    g.fillStyle = T.light ? "rgba(0,0,0,.05)" : "rgba(0,0,0,.28)"; g.fillRect(x, y, w, h);
    let ix = x + h * .4; for (const im of S.dimgs.slice(0, 8)) { const k = h * .82 / im.height, iw = im.width * k; fitImg(g, im, ix, y + h * .09, iw, h * .82); ix += iw + h * .12; }
    if (note) text(g, note, S.dimgs.length ? ix + h * .3 : x + w / 2, y + h * .62, { size: h * .42, weight: 800, color: T.fg, align: S.dimgs.length ? "left" : "center", maxW: (S.dimgs.length ? x + w - ix - h * .6 : w * .92) });
  }
  /* ---------- düzenler ---------- */
  function drawCards(g, S, t) {
    const { W, H } = S, port = H > W, u = Math.min(W, H) / 100, hasHead = !!S.m.title && S.kind !== "tek", hasFoot = !!(S.m.drink.note || S.dimgs.length);
    const bnd = S.m.out && S.m.out.band ? (port ? H * .045 : H * .07) : 0, vzh = (S.vzImgs || []).length ? (port ? H * .09 : H * .14) : 0;
    const hh = hasHead ? (port ? H * .085 : H * .12) : 0, fh = (hasFoot ? (port ? H * .055 : H * .085) : 0) + bnd + vzh, m = u * 3, gap = u * 2.4;
    if (hasHead) header(g, S, 0, u * 1.2, W, hh);
    const ax = m, ay = hh + m * (hasHead ? .6 : 1), aw = W - 2 * m, ah = H - ay - fh - m;
    const L = S.combos, n = L.length; if (!n) { text(g, "Menü seçilmedi", W / 2, H / 2, { size: u * 5, color: S.T.mute, align: "center", base: "middle" }); }
    const hl = t == null || n < 2 ? -1 : Math.floor(t / 6) % n;
    if (S.kind === "ikili" && n >= 2) {
      const [a, b] = L; if (!port) { const bw = aw * .6 - gap / 2; card(g, S, a, ax, ay, bw, ah, t, 0, { hl: hl === 0 }); card(g, S, b, ax + bw + gap, ay + ah * .12, aw - bw - gap, ah * .76, t, 1, { hl: hl === 1, big: false }); }
      else { const bh = ah * .58 - gap / 2; card(g, S, a, ax, ay, aw, bh, t, 0, { hl: hl === 0 }); card(g, S, b, ax + aw * .08, ay + bh + gap, aw * .84, ah - bh - gap, t, 1, { hl: hl === 1, big: false }); }
    } else if (S.kind === "kahraman" && n >= 2) {   // v5.9 MN6: biri büyük, diğerleri yanında / altında küçük
      const [a, ...R] = L, k = R.length;
      if (!port) { const bw = aw * .52 - gap / 2, rw = aw - bw - gap, rh = (ah - gap * (k - 1)) / k; card(g, S, a, ax, ay, bw, ah, t, 0, { hl: hl === 0 }); R.forEach((c, i) => card(g, S, c, ax + bw + gap, ay + i * (rh + gap), rw, rh, t, i + 1, { hl: hl === i + 1, big: false, row: true })); }
      else { const bh = ah * .56 - gap / 2, rw = (aw - gap * (k - 1)) / k; card(g, S, a, ax, ay, aw, bh, t, 0, { hl: hl === 0 }); R.forEach((c, i) => card(g, S, c, ax + i * (rw + gap), ay + bh + gap, rw, ah - bh - gap, t, i + 1, { hl: hl === i + 1, big: false })); }
    } else if (n) {
      const G = MANTIK.menu.gridOf(n, aw, ah), cw = (aw - gap * (G.c - 1)) / G.c, ch = (ah - gap * (G.r - 1)) / G.r;
      L.forEach((c, i) => { const col = port ? i % G.c : i % G.c, row = Math.floor(i / G.c), lastRow = row === G.r - 1, inRow = lastRow ? n - row * G.c : G.c, off = (G.c - inRow) * (cw + gap) / 2;
        card(g, S, c, ax + off + col * (cw + gap), ay + row * (ch + gap), cw, ch, t, i, { hl: hl === i, big: n <= 2 }); });
    }
    extras(g, S, t, H - fh, hasFoot ? fh - bnd - vzh : 0, vzh, bnd);
  }
  /** alt bölüm: içecek notu, vizyon şeridi, kampanya bandı (yukarıdan aşağı) */
  function extras(g, S, t, y, fh0, vzh, bnd) { if (fh0) footer(g, S, 0, y, S.W, fh0); if (vzh) vzStrip(g, S, y + fh0, vzh); if (bnd) band(g, S, y + fh0 + vzh, bnd, t); }
  /** fiyat listesi: başlık, kategoriler sütunlarda (boy başlıklarıyla), menüler, içecek notu */
  function drawList(g, S, t) {
    const { W, H, T, m } = S, port = H > W, u = Math.min(W, H) / 100, M = u * 4.2, secs = MANTIK.menu.sections(m);
    const nrow = secs.reduce((x, c) => x + 2 + (c.items ? c.items.length : c.combos.length * 1.4), 0), ncol = W / H > 1.6 ? 3 : W > H ? 2 : nrow > 26 ? 2 : 1, hh = (port ? H * .085 : H * .11);
    header(g, S, 0, M * .5, W, hh);
    g.fillStyle = T.acc; g.fillRect(W * .3, M * .5 + hh + u * .6, W * .4, Math.max(2, u * .35));
    const top = M * .5 + hh + u * 3, fh = m.drink.note || S.dimgs.length ? H * .06 : 0, bot = H - M * .6 - fh, cols = MANTIK.menu.balance(secs, ncol), gap = u * 4, cw = (W - 2 * M - gap * (cols.length - 1)) / Math.max(1, cols.length);
    // yükseklik ölçeği: en uzun sütun sığana kadar
    // yazı boyu: önce çizmeden ölçülür (sahte bağlam), en uzun sütun sığana kadar küçülür
    const G0 = g, dry = { measureText: t => G0.measureText(t), set font(v) { G0.font = v; }, get font() { return G0.font; }, fillText() {}, fillRect() {}, drawImage() {}, save() {}, restore() {} };
    const run = (fs, g) => { let maxY = 0; cols.forEach((col, ci) => { const x0 = M + ci * (cw + gap); let y = top;
      for (const sec of col) {
        y += fs * 1.25; text(g, upper(sec.title), x0, y, { size: fs * 1.15, weight: 900, color: T.acc, maxW: cw }); y += fs * .45; g.fillStyle = T.light ? "rgba(0,0,0,.18)" : "rgba(255,255,255,.25)"; g.fillRect(x0, y, cw, Math.max(1, fs * .06)); y += fs * .5;
        if (sec.items) { const C = sec.cols, one = C.length === 1 && !C[0], cur = run.cur, gp = fs * .9;
          // v5.9 MN1: her boy sütunu kendi en geniş fiyatına göre ölçülür; aralarında sabit boşluk
          const pws = C.map((n, i) => Math.max(tw(g, upper(n || ""), fs * .62, 800), ...sec.items.map(it => { const z = one ? it.sizes[0] : it.sizes.find(q => q.n.trim() === n); return tw(g, (z && MANTIK.menu.fmtP(z.p, cur)) || "—", fs, 900); })) + gp);
          const pwT = pws.reduce((a, b) => a + b, 0), px = i => x0 + cw - pws.slice(i + 1).reduce((a, b) => a + b, 0) - pws[i] / 2 - gp * 0;
          run.over = Math.max(run.over || 0, pwT / cw);
          if (C.length > 1 || C[0]) { y += fs * .9; C.forEach((n, i) => text(g, upper(n), px(i), y, { size: fs * .62, weight: 800, color: T.mute, align: "center", maxW: pws[i] - gp * .3 })); y += fs * .2; }
          for (const it of sec.items) { y += fs * 1.55; let nx = x0; const im = imgOf(S, it);
            if (im) { const s = fs * 1.35; fitImg(g, im, x0, y - s * .9, s, s); nx += s * 1.15; }
            const room = cw - (nx - x0) - pwT - fs * .3, lab = one && it.sizes[0] ? it.sizes[0].n.trim() : "", nmW = tw(g, it.name, fs, 700);
            const nw = text(g, it.name, nx, y, { size: fs, weight: 700, color: T.fg, maxW: room });
            if (lab) { const ew = Math.min(nmW, room) * nw / fs, lw = tw(g, lab, fs * .62, 700), left = room - ew - fs * .45; if (left > lw * .7) text(g, lab, nx + ew + fs * .45, y, { size: fs * .62, weight: 700, color: T.mute, maxW: left }); }
            C.forEach((n, i) => { const s = one ? it.sizes[0] : it.sizes.find(z => z.n.trim() === n), v = s ? MANTIK.menu.fmtP(s.p, cur) : ""; text(g, v || "—", px(i), y, { size: fs, weight: 900, color: v ? T.fg : T.mute, align: "center", maxW: pws[i] - gp * .4 }); }); }
          y += fs * 1; }
        else for (const c of sec.combos) { y += fs * 1.5; const pv = MANTIK.menu.fmtP(c.price, run.cur), pwid = tw(g, pv || "—", fs * 1.1, 900);
          text(g, upper(c.name), x0, y, { size: fs * 1.02, weight: 900, color: T.fg, maxW: cw - pwid - fs });
          text(g, pv || "—", x0 + cw, y, { size: fs * 1.1, weight: 900, color: T.acc, align: "right" });
          if (c.desc) { y += fs * .78; text(g, c.desc, x0, y, { size: fs * .66, weight: 600, color: T.mute, maxW: cw - pwid - fs }); } y += fs * .2; }
      } maxY = Math.max(maxY, y); }); return maxY; };
    // v5.9 MN3: yazı alana göre büyür ya da küçülür (ikili arama); fiyat sütunları satırın yarısını aşarsa önce birim düşer (sütun başlığına yazılır)
    run.cur = m.cur; let lo = u * 1.2, hi = u * (port ? 6.2 : 5.4);
    for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; run.over = 0; if (run(mid, dry) > bot - u) hi = mid; else lo = mid; }
    run.over = 0; run(lo, dry); if (run.over > .5 && m.cur) { run.cur = ""; lo = u * 1.2; hi = u * (port ? 6.2 : 5.4); for (let k = 0; k < 18; k++) { const mid = (lo + hi) / 2; if (run(mid, dry) > bot - u) hi = mid; else lo = mid; } }
    const fs = lo; run(fs, g);
    if (!run.cur && m.cur) text(g, `Fiyatlar ${MANTIK.menu.curUnit(m.cur)}`, W - M, top - u * .6, { size: Math.max(u * 1.4, fs * .55), weight: 700, color: T.mute, align: "right" });
    if (fh) footer(g, S, 0, H - fh, W, fh);
  }
  /* ---------- v5.9: yeni düzenler ---------- */
  const priced = it => it.sizes.filter(z => +z.p > 0);
  /** tekli ürünler kısa liste (hibrit pano sağ sütunu): ad solda, boy + fiyatlar sağda */
  function miniList(g, S, x, y, w, h) {
    const T = S.T, L = S.m.items.filter(it => it.on && it.name.trim() && priced(it).length), u = Math.min(S.W, S.H) / 100; if (!L.length) return;
    const rows = L.length + MANTIK.menu.CATS.filter(([k]) => L.some(it => it.cat === k)).length * .9, fs = Math.min(h / (rows * 1.9), u * 4.4); let yy = y + fs;
    for (const [k, n] of MANTIK.menu.CATS) { const C = L.filter(it => it.cat === k); if (!C.length) continue; text(g, upper(n), x, yy, { size: fs * .8, weight: 900, color: T.acc, maxW: w }); yy += fs * 1.55;
      for (const it of C) { const P = priced(it), pr = P.map(z => (P.length > 1 && z.n.trim() ? z.n.trim().slice(0, 1).toLocaleUpperCase("tr-TR") + " " : "") + MANTIK.menu.fmtP(z.p, S.m.cur)).join("   "), pw = tw(g, pr, fs, 900);
        text(g, pr, x + w, yy, { size: fs, weight: 900, color: T.fg, align: "right", maxW: w * .55 }); text(g, it.name, x, yy, { size: fs, weight: 700, color: T.fg, maxW: w - Math.min(pw, w * .55) - fs }); yy += fs * 1.7; } yy += fs * .3; }
  }
  /** MN7: görselli menüler + tekli fiyatlar */
  function drawHibrit(g, S, t) {
    const { W, H } = S, port = H > W, u = Math.min(W, H) / 100, hh = S.m.title ? (port ? H * .08 : H * .11) : 0, bnd = S.m.out.band ? H * .06 : 0, vzh = (S.vzImgs || []).length ? H * .12 : 0, fh = (S.m.drink.note ? H * .06 : 0);
    if (hh) header(g, S, 0, u, W, hh); const top = hh + u * 2.5, bot = H - fh - bnd - vzh - u * 2, L = S.combos.slice(0, port ? 2 : 3), gap = u * 2;
    const cardsW = port ? W - u * 6 : W * .6, cardsH = port ? (bot - top) * .55 : bot - top, n = Math.max(1, L.length), cw = port ? (cardsW - gap * (n - 1)) / n : (cardsW - gap * (n - 1)) / n;
    L.forEach((c, i) => card(g, S, c, u * 3 + i * (cw + gap), top, cw, cardsH, t, i, { big: false }));
    const lx = port ? u * 4 : u * 3 + cardsW + u * 3, ly = port ? top + cardsH + u * 3 : top, lw = port ? W - u * 8 : W - lx - u * 4, lh = port ? bot - ly : bot - top;
    g.fillStyle = T_card(S); rrect(g, lx - u * 1.5, ly - u * .5, lw + u * 3, lh + u, u * 2); g.fill(); miniList(g, S, lx, ly + u, lw, lh - u * 2);
    extras(g, S, t, bot + u * 2, fh, vzh, bnd);
  }
  const T_card = S => S.T.card;
  /** MN5: boy merdiveni */
  function drawLadder(g, S, t) {
    const { W, H, T } = S, u = Math.min(W, H) / 100, Ld = MANTIK.menu.ladder(S.m); if (!Ld) return text(g, "Boy merdiveni için iki ya da daha çok boyu fiyatlı bir ürün girin (ör. Mısır: Küçük, Orta, Büyük)", W / 2, H / 2, { size: u * 3, color: T.mute, align: "center", base: "middle", maxW: W * .9 });
    const hh = H * .14; text(g, upper(S.m.title && S.m.title !== "BÜFE" ? S.m.title : Ld.it.name), W / 2, hh * .7, { size: hh * .5, weight: 900, color: T.fg, align: "center", maxW: W * .9, shadow: T.light ? null : "rgba(0,0,0,.4)" });
    const n = Ld.sizes.length, bnd = S.m.out.band ? H * .07 : 0, vzh = (S.vzImgs || []).length ? H * .12 : 0, bot = H - bnd - vzh - u * 3, cw = (W - u * 8) / n, base = bot - H * .22, im = Ld.it.img ? S.imgs.get(Ld.it.img.url) : null;
    Ld.sizes.forEach((z, i) => { const cx = u * 4 + cw * (i + .5), k = .55 + .45 * (n > 1 ? i / (n - 1) : 1), ih = (base - hh * 1.2) * k, iw = ih * .78;
      if (!T.light) shelf(g, cx - cw * .42, base, cw * .84, Math.max(6, H * .02), T);
      if (im) fitImg(g, im, cx - iw / 2, base - ih, iw, ih); else iconProduct(g, Ld.it.cat, cx - iw / 2, base - ih, iw, ih, T, i, Ld.it.icon);
      text(g, upper(z.n || ""), cx, base + H * .07, { size: H * .045, weight: 900, color: T.acc, align: "center", maxW: cw * .9 }); badge(g, S, cx, base + H * .15, Math.min(cw * .2, H * .075), z.p, t, i);
      if (i && Ld.diffs[i - 1] > 0) text(g, `+${MANTIK.menu.fmtP(Ld.diffs[i - 1], S.m.cur)} ›`, cx - cw / 2, base + H * .15, { size: H * .034, weight: 800, color: T.mute, align: "center", base: "middle", maxW: cw * .3 }); });
    if (Ld.diffs.some(d => d > 0)) text(g, "Küçük farkla bir boy büyütün", W / 2, hh * 1.18, { size: H * .03, weight: 700, color: T.mute, align: "center", maxW: W * .8 });
    extras(g, S, t, bot + u * 3, 0, vzh, bnd);
  }
  /** MN8: rafsız kartlar (bento) */
  function drawBento(g, S, t) {
    const { W, H, T } = S, port = H > W, u = Math.min(W, H) / 100, hh = S.m.title ? (port ? H * .08 : H * .11) : 0, L = S.combos.slice(0, 6), n = L.length; if (hh) header(g, S, 0, u, W, hh);
    if (!n) return; const bnd = S.m.out.band ? H * .06 : 0, vzh = (S.vzImgs || []).length ? H * .12 : 0, fh = S.m.drink.note ? H * .06 : 0, cols = port ? (n > 3 ? 2 : 1) : (n <= 4 ? 2 : 3), rows = Math.ceil(n / cols), gap = u * 2.2, top = hh + u * 2.5, bot = H - fh - bnd - vzh - u * 2;
    const cw = (W - u * 6 - gap * (cols - 1)) / cols, ch = (bot - top - gap * (rows - 1)) / rows;
    L.forEach((c, i) => { const x = u * 3 + (i % cols) * (cw + gap), y = top + Math.floor(i / cols) * (ch + gap), r = u * 2.5; g.save(); rrect(g, x, y, cw, ch, r); g.fillStyle = T.card; g.fill(); g.lineWidth = Math.max(1, u * .2); g.strokeStyle = T.light ? "rgba(0,0,0,.1)" : "rgba(255,255,255,.14)"; g.stroke(); g.restore();
      const iw = Math.min(cw * .42, ch * .95); composite(g, S, c, x + u, y + ch * .08, iw, ch * .84, t, i); const tx = x + iw + u * 2.5, tw2 = cw - iw - u * 4, ns = Math.min(ch * .15, tw2 * .13);
      text(g, upper(c.name), tx, y + ch * .24, { size: ns, weight: 900, color: T.acc, maxW: tw2 }); let yy = y + ch * .24 + ns * .5;
      for (const ln of String(c.desc || "").split(/\s*\+\s*/).filter(Boolean).slice(0, 4)) { yy += ns * .78; text(g, "•  " + ln, tx, yy, { size: ns * .5, weight: 700, color: T.fg, maxW: tw2 }); }
      const adv = S.m.out.adv ? MANTIK.menu.advOf(c, S.m.items) : 0; if (adv) text(g, `${MANTIK.menu.fmtP(adv, S.m.cur)} avantaj`, tx, y + ch * .74, { size: ns * .45, weight: 800, color: T.mute, maxW: tw2 });
      const pv = MANTIK.menu.fmtP(c.price, S.m.cur) || "—", ps = ns * .75; g.font = `900 ${ps}px ${FONT}`; const pw = g.measureText(pv).width + ps * 1.2; rrect(g, tx, y + ch * .8, pw, ps * 1.45, ps * .72); g.fillStyle = T.badge; g.fill();
      text(g, pv, tx + pw / 2, y + ch * .8 + ps * .76, { size: ps, weight: 900, color: T.badgeInk, align: "center", base: "middle" }); if (c.ribbon) ribbon(g, S, c.ribbon, x, y, cw, ch); });
    extras(g, S, t, bot + u * 2, fh, vzh, bnd);
  }
  /** MN9: kafe listesi (noktalı hizalama, ince çerçeve) */
  function drawKafe(g, S, t) {
    const { W, H, T, m } = S, u = Math.min(W, H) / 100, M = u * 7, secs = MANTIK.menu.sections(m), ncol = W > H * 1.2 ? 2 : 1;
    g.strokeStyle = T.light ? "rgba(0,0,0,.35)" : "rgba(255,255,255,.4)"; g.lineWidth = Math.max(1, u * .25); g.strokeRect(M * .5, M * .5, W - M, H - M); g.strokeRect(M * .5 + u, M * .5 + u, W - M - u * 2, H - M - u * 2);
    g.save(); g.font = `400 ${u * 7}px Georgia,"Palatino Linotype",serif`; g.fillStyle = T.fg; g.textAlign = "center"; g.fillText(m.title && m.title !== "BÜFE" ? m.title : "MENÜ", W / 2, M + u * 6, W * .8); g.restore();
    g.fillStyle = T.acc; g.fillRect(W / 2 - u * 6, M + u * 8, u * 12, Math.max(1, u * .3));
    const cols = MANTIK.menu.balance(secs, ncol), gap = u * 6, cw = (W - M * 2 - gap * (cols.length - 1)) / Math.max(1, cols.length), top = M + u * 12, bot = H - M - (m.drink.note ? u * 6 : 0);
    const rowsOf = sec => sec.items ? sec.items.map(it => [it.name + (priced(it).length > 1 ? "" : (priced(it)[0] && priced(it)[0].n.trim() ? " · " + priced(it)[0].n.trim() : "")), priced(it).map(z => MANTIK.menu.fmtP(z.p, m.cur)).join(" / ")]) : sec.combos.map(c => [c.name, MANTIK.menu.fmtP(c.price, m.cur)]);
    const need = cols.map(col => col.reduce((a, sec) => a + 2.9 + rowsOf(sec).length * 1.5, 0)), fs = Math.min(u * 3.6, (bot - top) / Math.max(...need, 1));
    cols.forEach((col, ci) => { const x0 = M + ci * (cw + gap); let y = top;
      for (const sec of col) { y += fs * 1.6; text(g, upper(sec.title), x0, y, { size: fs * 1.05, weight: 800, color: T.acc, maxW: cw }); y += fs * .4;
        for (const [nm, pr] of rowsOf(sec)) { y += fs * 1.5; const pw = tw(g, pr || "—", fs, 800); g.font = `600 ${fs}px Georgia,"Segoe UI",serif`; const nw = Math.min(g.measureText(nm).width, cw - pw - fs * 2);
          text(g, nm, x0, y, { size: fs, weight: 600, color: T.fg, maxW: cw - pw - fs * 2 }); text(g, pr || "—", x0 + cw, y, { size: fs, weight: 800, color: T.fg, align: "right" });
          g.fillStyle = T.mute; for (let dx = x0 + nw + fs * .5; dx < x0 + cw - pw - fs * .5; dx += fs * .45) g.fillRect(dx, y - fs * .12, Math.max(1, fs * .08), Math.max(1, fs * .08)); } y += fs * .4; } });
    if (m.drink.note) text(g, m.drink.note, W / 2, H - M - u * 2, { size: u * 2.4, weight: 600, color: T.mute, align: "center", maxW: W * .8 });
  }
  function draw(g, S, t = null) {
    g.save(); g.clearRect(0, 0, S.W, S.H); bg(g, S, t);
    if (S.kind === "liste") drawList(g, S, t); else if (S.kind === "hibrit") drawHibrit(g, S, t); else if (S.kind === "merdiven") drawLadder(g, S, t); else if (S.kind === "bento") drawBento(g, S, t); else if (S.kind === "kafe") drawKafe(g, S, t); else drawCards(g, S, t);
    g.restore();
  }
  /** görselleri yükler ve çizim nesnesini kurar */
  async function scene(spec) {
    const urls = new Set(); const add = o => { if (o && o.img && o.img.url) urls.add(o.img.url); };
    spec.m.items.forEach(add); spec.combos.forEach(add); for (const d of spec.m.drink.imgs || []) if (d.url) urls.add(d.url); if (spec.bg) urls.add(spec.bg); if (spec.logoUrl) urls.add(spec.logoUrl);
    const imgs = new Map(); await Promise.all([...urls].map(async u => imgs.set(u, await loadImg(u))));
    const vzImgs = []; for (const u of spec.vz || []) { const im = await loadImg(u); if (im) vzImgs.push(im); }
    const S = { ...spec, vzImgs, imgs, bgImg: spec.bg ? imgs.get(spec.bg) : null, logo: spec.logoUrl ? imgs.get(spec.logoUrl) : null, dimgs: (spec.m.drink.imgs || []).map(d => imgs.get(d.url)).filter(Boolean) };
    const cv = document.createElement("canvas"); cv.width = S.W; cv.height = S.H; S.canvas = cv; S.g = cv.getContext("2d");
    S.draw = t => draw(S.g, S, t); return S;
  }
  return { scene, draw, loadImg, forget };
})();
