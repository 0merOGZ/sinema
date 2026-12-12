/* ===== v5.8: MENÜ stüdyosu — büfe fiyat listesi, TV menü panosu, büyük + küçük, tek menü; PNG / JPG / PDF / MP4 =====
   Veri: ST().menu (biçim: src/mantik/menu.js). Ürün ve içecek görselleri Medya klasöründe (yedeğe girmez). */
let MNREF = null, MNPV = null, MNRUN = false, MNBUSY = false;
const MNM = () => MANTIK.menu;
const MNU = () => { const s = ST(); if (!s.menu || s.menu !== MNREF) { s.menu = MNM().normMenu(s.menu); MNREF = s.menu; } return s.menu; };
const mnSave = (log) => { saveST(); if (log) logAct("menu", log); };
const mnImgURL = o => o ? medyaURL(o) : "";
/** çıktı seçimine göre gösterilecek menüler */
function mnPick(o, m) {
  const on = m.combos.filter(c => c.on && c.name.trim()), byId = id => on.find(c => c.id === id);
  if (o.kind === "ikili") { const a = byId(o.big) || on[0], b = byId(o.small) || on.find(c => c !== a); return [a, b].filter(Boolean); }
  if (o.kind === "tek") return [byId(o.one) || on[0]].filter(Boolean);
  if (o.kind === "kahraman") { const a = byId(o.big) || on[0], L = (o.sel || []).map(byId).filter(c => c && c !== a); return [a, ...(L.length ? L : on.filter(c => c !== a))].filter(Boolean).slice(0, 4); }
  if (o.kind === "liste" || o.kind === "kafe") return on;
  if (o.kind === "bento") { const L = (o.sel || []).map(byId).filter(Boolean); return (L.length ? L : on).slice(0, 6); }
  const L = (o.sel || []).map(byId).filter(Boolean); return (L.length ? L : on).slice(0, 4);
}
function mnSpec(job = {}) {
  const m = MNU(), o = { ...m.out, ...job }, sz = MNM().SIZES[o.size] || MNM().SIZES.tv, T = o.theme === "ekran" ? "ekran" : MNM().THEMES[o.theme] || MNM().THEMES.mor;
  const wu = x => x.img ? { ...x, img: { ...x.img, url: mnImgURL(x.img) } } : x;
  const mm = { ...m, items: m.items.map(wu), combos: m.combos.map(wu), drink: { ...m.drink, imgs: m.drink.imgs.map(d => ({ ...d, url: mnImgURL(d) })) } };
  // v5.9 MN10: çoklu TV setinde liste yalnızca seçilen kategorileri gösterir
  if (job.cats) { mm.items = mm.items.map(x => ({ ...x, on: x.on && job.cats.includes(x.cat) })); mm.combos = mm.combos.map(c => ({ ...c, on: false })); if (job.title) mm.title = job.title; }
  mm.out = o; const combos = (job.combos || mnPick(o, m).map(c => c.id)).map(id => mm.combos.find(c => c.id === id) || m.combos.find(c => c.id === id)).filter(Boolean);
  return { m: mm, W: sz[0], H: sz[1], kind: o.kind, T: T === "ekran" ? mnEkranTheme() : T, badge: o.badge, combos, bg: m.bgImg ? mnImgURL(m.bgImg) : "", size: o.size, vz: o.vz ? mnVzPosters() : [] };
}
/** v5.9 MN12: vizyon şeridi için bu haftanın afişleri (Ekran'daki film medyası) */
function mnVzPosters() { try { return (typeof eFilms === "function" ? eFilms() : []).filter(f => f.groups && f.groups.length && f.m && f.m.poster).slice(0, 8).map(f => medyaURL(f.m.poster)); } catch (e) { return []; } }
/** v5.9 MN2: Ekran'da seçili temanın renkleriyle menü teması */
function mnEkranTheme() {
  const E = typeof EST === "function" ? EST() : {}, th = MANTIK.sosyal.THEMES[E.theme] || Object.values(MANTIK.sosyal.THEMES)[0], c = th, B = (th.bg && th.bg.c) || ["#222", "#111", "#000"], acc = c.acc || "#e11d48", light = !!th.light;
  return { n: "Ekran teması", bg: [B[0], B[1] || B[0], B[2] || B[1] || B[0]], fg: c.fg || (light ? "#141414" : "#fff"), mute: c.mute || (light ? "#555" : "rgba(255,255,255,.75)"), acc, badge: acc, badgeInk: c.ink || (light ? "#fff" : "#111"), star: acc, shelf: light ? ["#e8e4dc", "#d6d0c4"] : ["#3a3328", "#15120d"], card: light ? "rgba(0,0,0,.04)" : "rgba(255,255,255,.06)", stars: false, light };
}
/** logo: Ekran'daki kimlik logosu (koyu zeminde istenirse beyaza çevrilir) */
async function mnLogo(T) {
  if (!MNU().logo || typeof eBrand !== "function") return ""; const b = eBrand(); if (!b.logo) return "";
  if (!b.white || T.light || typeof boardLogo !== "function") return b.logo;
  const im = await MN.loadImg(b.logo); return im ? boardLogo(im, true) : "";
}
async function mnScene(job) { const sp = mnSpec(job); sp.logoUrl = await mnLogo(sp.T); return MN.scene(sp); }

/* ---------- çizim ---------- */
function drawMenu() {
  const m = MNU(), o = m.out, C = MNM().CATS, TH = MNM().THEMES, body = $("#mbody");
  const seg = (id, opts, cur) => `<div class="seg mini" id="${id}">${opts.map(([k, l]) => `<button data-v="${k}" class="${String(cur) === String(k) ? "on" : ""}">${l}</button>`).join("")}</div>`;
  const step = (n, t, inner, extra = "") => `<div class="card ekstep"><div class="lbl"><span><b class="ekno">${n}</b>${t}</span>${extra}</div>${inner}</div>`;
  const thumb = (img, attr, label) => `<button class="mnth" ${attr} title="${esc(label)}" aria-label="${esc(label)}">${img ? `<img src="${mnImgURL(img)}" alt="">` : ic("image")}</button>`;
  const iss = MNM().issues(m), on = m.combos.filter(c => c.on && c.name.trim());
  // 1 · ürünler
  const items = !m.items.length && !m.combos.length ? `<div class="sbox"><p>Büfede satılan ürünleri ve boy fiyatlarını girin; menüler (ör. 1 küçük mısır + 1 içecek) ikinci adımda. Hızlı başlangıç ürün ve menü adlarını hazırlar, fiyatları siz yazarsınız.</p>
      <div class="row2" style="max-width:460px"><button class="btn dark" id="mn_st">Hızlı başlangıç</button><button class="btn" id="mn_e0">Boş başla</button></div></div>`
    : C.map(([k, n]) => { const L = m.items.map((x, i) => ({ x, i })).filter(o => o.x.cat === k); return `<div class="mncat"><div class="inl"><b>${n}</b><span style="flex:1"></span><button class="btn sm" data-mna="${k}">${ic("plus")}Ürün</button></div>
      ${L.map(({ x, i }) => `<div class="mnit ${x.on ? "" : "off"}"><input type="checkbox" data-mno="${i}" ${x.on ? "checked" : ""} title="Listede göster" aria-label="${esc(x.name)} listede göster">${thumb(x.img, `data-mni="${i}"`, "Ürün görseli (PNG, saydam zemin önerilir)")}
        <input class="mnn" data-mnn="${i}" value="${esc(x.name)}" placeholder="Ürün adı" aria-label="Ürün adı">${x.img ? "" : `<select data-mnic="${i}" aria-label="Çizim" title="Görsel yoksa çizilen simge" style="max-width:110px">${[["", "Çizim: oto"], ["kahve", "Kahve"], ["su", "Su"], ["cikolata", "Çikolata"], ["sosisli", "Sosisli"], ["buzlu", "Buzlu içecek"]].map(([v, n]) => `<option value="${v}" ${(x.icon || "") === v ? "selected" : ""}>${n}</option>`).join("")}</select>`}
        <span class="mnsz">${x.sizes.map((s, j) => `<span class="mnsc"><input data-mzn="${i}.${j}" value="${esc(s.n)}" placeholder="boy" aria-label="Boy" style="width:64px"><input data-mzp="${i}.${j}" type="number" min="0" step="0.5" value="${s.p || ""}" placeholder="fiyat" aria-label="${esc(x.name)} ${esc(s.n)} fiyat" style="width:74px">${x.sizes.length > 1 ? `<button data-mzx="${i}.${j}" aria-label="Boyu sil" title="Boyu sil">×</button>` : ""}</span>`).join("")}<button class="btn sm" data-mzb="${i}" title="Boy ekle (ör. Küçük / Orta / Büyük)">+ boy</button></span>
        <button class="btn sm danger" data-mnx="${i}" aria-label="Ürünü sil" title="Ürünü sil">×</button></div>`).join("") || `<div class="small muted">Ürün yok</div>`}</div>`; }).join("");
  // 2 · menüler
  const itemOpt = `<option value="">+ içine ekle…</option>${m.items.map(x => `<option value="${x.id}">${esc(x.name || "?")}</option>`).join("")}`;
  const combos = m.combos.map((c, i) => `<div class="mncb ${c.on ? "" : "off"}"><div class="inl"><input type="checkbox" data-mco="${i}" ${c.on ? "checked" : ""} aria-label="${esc(c.name)} göster" title="Çıktılarda göster">${thumb(c.img, `data-mci="${i}"`, "Menünün kendi görseli (yoksa içindeki ürünlerden oluşur)")}
      <input data-mcn="${i}" value="${esc(c.name)}" placeholder="Menü adı (ör. KÜÇÜK MENÜ)" style="flex:1" aria-label="Menü adı"><input data-mcp="${i}" type="number" min="0" step="0.5" value="${c.price || ""}" placeholder="fiyat" style="width:90px;flex:none" aria-label="${esc(c.name)} fiyat">
      <button class="btn sm" data-mcu="${i}" ${i ? "" : "disabled"} aria-label="Yukarı">↑</button><button class="btn sm danger" data-mcx="${i}" aria-label="Menüyü sil">×</button></div>
    <div class="inl" style="margin-top:4px"><input data-mcd="${i}" value="${esc(c.desc)}" placeholder="İçerik yazısı (ör. 1 küçük mısır + 1 içecek)" aria-label="İçerik"><input data-mcr="${i}" value="${esc(c.ribbon || "")}" list="mn_rbl" placeholder="Kurdele (isteğe bağlı)" maxlength="24" style="width:150px;flex:none" aria-label="Kurdele"><button class="btn sm" data-mcw="${i}" title="İçindeki ürünlerden yaz">İçerikten yaz</button></div>
    <div class="mnparts">${c.parts.map((p, j) => { const it = m.items.find(x => x.id === p.i); return it ? `<span class="mnp"><button data-mpm="${i}.${j}" aria-label="Azalt">−</button><b>${p.n}</b> ${esc(it.name)}<button data-mpp="${i}.${j}" aria-label="Artır">+</button><button data-mpx="${i}.${j}" aria-label="Çıkar">×</button></span>` : ""; }).join("")}
      <select data-mca="${i}" aria-label="Menüye ürün ekle" style="max-width:170px">${itemOpt}</select><span class="small muted">görselde gösterilir</span></div></div>`).join("");
  // 5 · çıktı seçenekleri
  const K = MNM().KINDS, sizes = MNM().sizesFor(o.kind).map(k => [k, MNM().SIZES[k][2]]);
  const selUI = o.kind === "pano" ? `<span>Menüler</span><span class="inl" style="flex-wrap:wrap">${on.map(c => `<label class="small"><input type="checkbox" data-mos="${c.id}" ${(o.sel || []).includes(c.id) ? "checked" : ""}> ${esc(c.name)}</label>`).join("") || `<span class="small">Menü yok</span>`}<span class="small muted">(en çok 4; seçilmezse ilk 4)</span></span>`
    : o.kind === "ikili" ? `<span>Büyük</span><select id="mn_big" style="max-width:220px">${on.map(c => `<option value="${c.id}" ${c.id === (mnPick(o, m)[0] || {}).id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select><span>Küçük</span><select id="mn_small" style="max-width:220px">${on.map(c => `<option value="${c.id}" ${c.id === (mnPick(o, m)[1] || {}).id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>`
    : o.kind === "kahraman" ? `<span>Büyük</span><select id="mn_big" style="max-width:220px">${on.map(c => `<option value="${c.id}" ${c.id === (mnPick(o, m)[0] || {}).id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select><span>Yanında</span><span class="inl" style="flex-wrap:wrap">${on.map(c => `<label class="small"><input type="checkbox" data-mos="${c.id}" ${(o.sel || []).includes(c.id) ? "checked" : ""}> ${esc(c.name)}</label>`).join("")}</span>`
    : o.kind === "tek" ? `<span>Menü</span><select id="mn_one" style="max-width:240px">${on.map(c => `<option value="${c.id}" ${c.id === (mnPick(o, m)[0] || {}).id ? "selected" : ""}>${esc(c.name)}</option>`).join("")}</select>` : "";
  const fmts = [["png", "PNG"], ["jpg", "JPG"], ["pdf", "PDF"], ["mp4", "MP4 · hafif hareketli"]];
  body.innerHTML = `<div class="ekl"><div class="ekf">
    ${step(1, "Ürünler ve fiyatlar", items, m.items.length ? `<button class="btn sm" id="mn_bulk">Toplu fiyat değiştir…</button>` : "")}
    ${m.items.length || m.combos.length ? step(2, "Menüler", `${combos || `<div class="small">Menü yok.</div>`}<div class="inl" style="margin-top:8px"><button class="btn" id="mn_cadd">${ic("plus")}Menü ekle</button></div>
      <div class="hint">Menünün görseli seçilmezse içindeki ürünlerin görselleri yan yana dizilir (mısır önde). Ürün görseli de yoksa sade bir mısır kovası / bardak çizilir. PNG ve saydam zeminli görseller en iyi sonucu verir.</div>`) : ""}
    ${step(3, "Başlık, içecek notu ve görseller", `<div class="ekopts"><span>Başlık</span><input id="mn_t" value="${esc(m.title)}" maxlength="40" placeholder="ör. BÜFE · MENÜLER" style="max-width:260px">
      <span>Alt yazı</span><input id="mn_s" value="${esc(m.sub)}" maxlength="80" placeholder="ör. Fiyatlara KDV dahildir" style="max-width:320px">
      <span>Para birimi</span>${seg("mn_cur", [["TL", "310 TL"], ["₺s", "310 ₺"], ["₺", "₺310"], ["", "310"]], m.cur)}
      <span>İçecek notu</span><input id="mn_dn" value="${esc(m.drink.note)}" maxlength="90" placeholder="ör. Menülerde içecek: kola ya da dolaptan dilediğiniz içecek" style="max-width:420px">
      <span>İçecek görselleri</span><span class="inl" style="flex-wrap:wrap">${m.drink.imgs.map((d, i) => `<span class="mnthw">${thumb(d, `data-mdi="${i}"`, "Değiştir")}<button class="lnk danger" data-mdx="${i}" aria-label="Görseli kaldır">×</button></span>`).join("")}<button class="btn sm" id="mn_dadd">${ic("plus")}Görsel</button><span class="small muted">altta not şeridinde</span></span>
      <span>Zemin görseli</span><span class="inl">${m.bgImg ? `${thumb(m.bgImg, `id="mn_bg"`, "Zemin görseli")}<a class="lnk danger" id="mn_bgx">Kaldır</a>` : `<button class="btn sm" id="mn_bg">Seç…</button><span class="small muted">isteğe bağlı, soluk görünür</span>`}</span>
      <label><input type="checkbox" id="mn_lg" ${m.logo ? "checked" : ""}> Başlıkta logo (Ekran → Sinema kimliği)</label></div>`)}
    ${step(4, "Tasarım", `<div class="thsws">${Object.entries(TH).map(([k, t]) => `<button class="thsw ${o.theme === k ? "on" : ""}" data-mth="${k}" title="${esc(t.n)}"><i style="background:linear-gradient(135deg,${t.bg[0]},${t.bg[2]})"></i><em style="background:${t.badge}"></em><span>${esc(t.n)}</span></button>`).join("")}</div>
      <div class="ekopts" style="margin-top:10px"><span>Fiyat rozeti</span>${seg("mn_bd", Object.entries(MNM().BADGES), o.badge)}
        <span>Ekran teması</span><label class="small"><input type="checkbox" id="mn_eth" ${o.theme === "ekran" ? "checked" : ""}> Ekran sekmesinde seçili temanın renkleri (Ekran ve menü aynı görünür)</label>
        <span title="Yalnızca menüdeki ürünlerin tekli fiyatları girilmişse ve menü daha ucuzsa yazar">Avantaj notu</span><label class="small"><input type="checkbox" id="mn_adv" ${o.adv ? "checked" : ""}> "Tekli fiyatlara göre 20 TL avantaj" (hesaplanır; veri eksikse yazmaz)</label>
        <span>Kampanya bandı</span><input id="mn_band" value="${esc(o.band || "")}" maxlength="80" placeholder="ör. Her Çarşamba büyük menüde içecek bizden" style="max-width:380px">
        <span>Vizyon şeridi</span><label class="small"><input type="checkbox" id="mn_vz" ${o.vz ? "checked" : ""}> Altta "Şimdi vizyonda" ve küçük afişler (Ekran'daki film medyası)</label></div>
      <datalist id="mn_rbl"><option value="EN ÇOK TERCİH EDİLEN"><option value="AİLE BOYU"><option value="YENİ"><option value="AVANTAJLI"></datalist>`)}
    ${step(5, "Çıktı", `<div class="seg" id="mn_k" style="grid-template-columns:repeat(auto-fit,minmax(140px,1fr))">${Object.entries(K).map(([k, [a, b]]) => `<button data-v="${k}" class="${o.kind === k ? "on" : ""}">${a}<small>${b}</small></button>`).join("")}</div>
      <div class="ekopts" style="margin-top:10px"><span>Ölçü</span>${seg("mn_sz", sizes, o.size)}${selUI}
        <span>Biçim</span>${seg("mn_fm", fmts, o.fmt)}
        ${o.fmt === "mp4" ? `<span>Süre</span>${seg("mn_du", [[30, "30 sn"], [60, "1 dk"], [120, "2 dk"], [180, "3 dk"]], o.dur)}<span title="İsteğe bağlı; televizyon sesi kapalıysa duyulmaz">Arka plan müziği</span><span class="inl" style="flex-wrap:wrap">${o.music ? `<b class="small">${esc(o.music.orig || o.music.name)}</b><button class="btn sm" id="mn_mu">Değiştir…</button><a class="lnk danger" id="mn_mux">Kaldır</a>` : `<button class="btn sm" id="mn_mu">MP3 seç…</button><span class="small">yok · sessiz video</span>`}</span><span class="small" style="grid-column:1/-1">Sabit görüntü, hafif canlılık: fiyat rozetleri nefes alır ve parlar, menüler sırayla vurgulanır, arkada mısır taneleri yavaşça süzülür. USB'den döngüde oynatılabilir.</span>` : ""}
        <span>Kayıt yeri</span><span class="inl" style="flex-wrap:wrap"><b class="small">${esc(o.dir || "Masaüstü")}</b><button class="btn sm" id="mn_dir">Klasör seç (USB)…</button>${o.dir ? `<button class="btn sm" id="mn_dirr">Masaüstü</button>` : ""}</span></div>`)}
  </div>
  <div class="ekp"><div class="card"><div class="lbl"><span>Önizleme</span><span class="small">${esc(MNM().SIZES[o.size][2])}</span></div><div class="mnpv"><canvas id="mn_cv"></canvas></div>
    ${iss.length ? `<ul class="ekw" style="margin-top:8px">${iss.slice(0, 6).map(x => `<li class="info">${ic("info")}<span>${esc(x)}</span></li>`).join("")}${iss.length > 6 ? `<li class="info"><span>… ${iss.length - 6} eksik daha</span></li>` : ""}</ul>` : ""}
    <div class="row2 wrap" style="margin-top:10px"><button class="btn" id="mn_play">${ic("play")}${MNRUN ? "Durdur" : "Hareketi oynat"}</button><button class="btn dark" id="mn_go">${ic("download")}${o.fmt === "mp4" ? "Video üret" : "Üret"}</button>
      ${o.kind !== "liste" && on.length > 1 ? `<button class="btn" id="mn_each">Her menü ayrı görsel</button>` : ""}<button class="btn" id="mn_set3" title="Yan yana 2–3 televizyon için uyumlu dosyalar: mısır ve atıştırmalık · menüler · içecek ve tatlı">Çoklu TV seti</button><button class="btn" id="mn_live">${ic("monitor")}Canlı ekranda oynat</button><button class="btn" id="mn_all" title="Fiyat listesi (A4 PDF), menü panosu (TV PNG) ve her menü için ayrı görsel tek klasöre">Hepsini üret</button></div>
    <div id="mn_prog"></div>
    <div class="hint">Fiyat değişince ürün ve menü fiyatlarını güncelleyip "Hepsini üret"e basın: fiyat listesi, TV panosu ve her menünün görseli tarihli tek klasöre yeniden üretilir.</div></div></div></div>`;
  mnBind(); mnPreview();
}

/* ---------- önizleme ---------- */
async function mnPreview() {
  const cv = $("#mn_cv"); if (!cv) return; if (MNPV) MNPV.stop = true; const me = MNPV = { stop: false };
  const S = await mnScene(); if (me.stop) return; const box = cv.parentElement, k = Math.min(1, (box.clientWidth || 600) / S.W);
  cv.width = Math.round(S.W * k); cv.height = Math.round(S.H * k); cv.style.aspectRatio = `${S.W} / ${S.H}`; const g = cv.getContext("2d");
  const paint = t => { S.draw(t); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(S.canvas, 0, 0, cv.width, cv.height); };
  if (!MNRUN) return paint(null);
  const t0 = performance.now(); let last = 0;
  const loop = now => { if (me.stop || !MNRUN || !document.body.contains(cv) || !$("#menu").classList.contains("on")) { MNRUN = MNRUN && !me.stop && document.body.contains(cv) && $("#menu").classList.contains("on"); return; }
    if (now - last > 66) { last = now; paint((now - t0) / 1000); } requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
}
const mnStop = () => { MNRUN = false; if (MNPV) MNPV.stop = true; };

/* ---------- olaylar ---------- */
function mnBind() {
  const m = MNU(), o = m.out, re = () => drawMenu(), sv = (fn, log) => { fn(); mnSave(log); re(); };
  const pick = (sel, fn) => $$(sel + " button").forEach(b => b.onclick = () => sv(() => fn(b.dataset.v)));
  const choose = async (id, cb) => { const r = await window.db.mediaChoose("urun", id); if (!r) return; if (!r.ok) return toast("Görsel alınamadı: " + errText(r.err, "disa"), 6000); MN.forget(medyaURL({ name: r.name, size: r.size })); sv(() => cb({ name: r.name, size: r.size, orig: r.orig }), `Menü görseli: ${r.orig}`); };
  if ($("#mn_st")) $("#mn_st").onclick = () => sv(() => { const s = MNM().starter(); m.items = s.items; m.combos = s.combos; }, "Menü: hızlı başlangıç");
  if ($("#mn_e0")) $("#mn_e0").onclick = () => sv(() => { m.items.push({ id: uid("u"), cat: "misir", name: "", sizes: [{ n: "", p: 0 }], img: null, on: true }); });
  if ($("#mn_bulk")) $("#mn_bulk").onclick = mnBulkDlg;
  // ürünler
  const I = e => m.items[+String(e).split(".")[0]];
  bind("[data-mna]", "onclick", e => sv(() => { m.items.push({ id: uid("u"), cat: e.dataset.mna, name: "", sizes: [{ n: "", p: 0 }], img: null, on: true }); }));
  bind("[data-mno]", "onchange", e => sv(() => { I(e.dataset.mno).on = e.checked; }));
  bind("[data-mnn]", "onchange", e => sv(() => { I(e.dataset.mnn).name = e.value.trim(); }));
  bind("[data-mzn]", "onchange", e => sv(() => { const [i, j] = e.dataset.mzn.split(".").map(Number); m.items[i].sizes[j].n = e.value.trim(); }));
  bind("[data-mzp]", "onchange", e => sv(() => { const [i, j] = e.dataset.mzp.split(".").map(Number), it = m.items[i], s = it.sizes[j], v = Math.max(0, +e.value || 0); if (v !== s.p) logAct("menu", `Fiyat: ${it.name} ${s.n} ${s.p || "—"} → ${v}`); s.p = v; }));
  bind("[data-mzx]", "onclick", e => sv(() => { const [i, j] = e.dataset.mzx.split(".").map(Number); m.items[i].sizes.splice(j, 1); }));
  bind("[data-mzb]", "onclick", e => sv(() => { const it = I(e.dataset.mzb), nx = ["Küçük", "Orta", "Büyük"]; if (it.sizes.length === 1 && !it.sizes[0].n) it.sizes[0].n = "Küçük"; it.sizes.push({ n: nx[it.sizes.length] || "", p: 0 }); }));
  bind("[data-mnx]", "onclick", e => { const it = I(e.dataset.mnx); confirmBox(`"${it.name || "Ürün"}" silinsin mi?`, () => sv(() => { m.items = m.items.filter(x => x !== it); for (const c of m.combos) c.parts = c.parts.filter(p => p.i !== it.id); }, `Menü ürünü silindi: ${it.name}`), { yes: "Sil" }); });
  bind("[data-mni]", "onclick", e => { const it = I(e.dataset.mni); choose("menu_" + it.id, v => { it.img = v; }); });
  // menüler
  const Cb = e => m.combos[+String(e).split(".")[0]];
  if ($("#mn_cadd")) $("#mn_cadd").onclick = () => sv(() => { m.combos.push({ id: uid("m"), name: "", desc: "", price: 0, img: null, parts: [], on: true }); });
  bind("[data-mco]", "onchange", e => sv(() => { Cb(e.dataset.mco).on = e.checked; }));
  bind("[data-mcn]", "onchange", e => sv(() => { Cb(e.dataset.mcn).name = e.value.trim().toLocaleUpperCase("tr-TR"); }));
  bind("[data-mcd]", "onchange", e => sv(() => { Cb(e.dataset.mcd).desc = e.value.trim(); }));
  bind("[data-mcp]", "onchange", e => sv(() => { const c = Cb(e.dataset.mcp), v = Math.max(0, +e.value || 0); if (v !== c.price) logAct("menu", `Fiyat: ${c.name} ${c.price || "—"} → ${v}`); c.price = v; }));
  bind("[data-mcw]", "onclick", e => sv(() => { const c = Cb(e.dataset.mcw), d = MNM().descOf(c, m.items); if (d) c.desc = d; else toast("Önce menüye ürün ekleyin"); }));
  bind("[data-mcu]", "onclick", e => sv(() => { const i = +e.dataset.mcu; [m.combos[i - 1], m.combos[i]] = [m.combos[i], m.combos[i - 1]]; }));
  bind("[data-mcx]", "onclick", e => { const c = Cb(e.dataset.mcx); confirmBox(`"${c.name || "Menü"}" silinsin mi?`, () => sv(() => { m.combos = m.combos.filter(x => x !== c); }, `Menü silindi: ${c.name}`), { yes: "Sil" }); });
  bind("[data-mci]", "onclick", e => { const c = Cb(e.dataset.mci); choose("menu_" + c.id, v => { c.img = v; }); });
  bind("[data-mca]", "onchange", e => { if (!e.value) return; sv(() => { const c = Cb(e.dataset.mca), p = c.parts.find(x => x.i === e.value); if (p) p.n++; else c.parts.push({ i: e.value, n: 1 }); }); });
  const P = e => { const [i, j] = e.split(".").map(Number); return { c: m.combos[i], j }; };
  bind("[data-mpp]", "onclick", e => sv(() => { const { c, j } = P(e.dataset.mpp); c.parts[j].n = Math.min(6, c.parts[j].n + 1); }));
  bind("[data-mpm]", "onclick", e => sv(() => { const { c, j } = P(e.dataset.mpm); if (c.parts[j].n > 1) c.parts[j].n--; else c.parts.splice(j, 1); }));
  bind("[data-mpx]", "onclick", e => sv(() => { const { c, j } = P(e.dataset.mpx); c.parts.splice(j, 1); }));
  // başlık, içecek, görseller
  const tx = (id, fn) => { const el = $(id); if (el) el.onchange = () => sv(() => fn(el.value.trim())); };
  tx("#mn_t", v => { m.title = v.toLocaleUpperCase("tr-TR"); }); tx("#mn_s", v => { m.sub = v; }); tx("#mn_dn", v => { m.drink.note = v; });
  pick("#mn_cur", v => { m.cur = v; });
  if ($("#mn_dadd")) $("#mn_dadd").onclick = () => choose("menu_icecek_" + uid(""), v => { m.drink.imgs.push(v); });
  bind("[data-mdi]", "onclick", e => { const i = +e.dataset.mdi; choose("menu_icecek_" + i + "_" + uid(""), v => { const old = m.drink.imgs[i]; if (old) window.db.mediaRemove(old.name); m.drink.imgs[i] = v; }); });
  bind("[data-mdx]", "onclick", e => { const i = +e.dataset.mdx, d = m.drink.imgs[i]; if (d) window.db.mediaRemove(d.name); sv(() => { m.drink.imgs.splice(i, 1); }); });
  if ($("#mn_bg")) $("#mn_bg").onclick = () => choose("menu_zemin", v => { m.bgImg = v; });
  if ($("#mn_bgx")) $("#mn_bgx").onclick = () => { if (m.bgImg) window.db.mediaRemove(m.bgImg.name); sv(() => { m.bgImg = null; }); };
  $("#mn_lg").onchange = e => sv(() => { m.logo = e.target.checked; });
  // tasarım ve çıktı
  bind("[data-mth]", "onclick", e => sv(() => { o.theme = e.dataset.mth; }));
  pick("#mn_bd", v => { o.badge = v; });
  pick("#mn_k", v => { o.kind = v; if (!MNM().sizesFor(v).includes(o.size)) o.size = MNM().sizesFor(v)[0]; if (v === "liste" && o.fmt === "mp4") o.fmt = "pdf"; });
  pick("#mn_sz", v => { o.size = v; }); pick("#mn_fm", v => { o.fmt = v; }); pick("#mn_du", v => { o.dur = +v; });
  if ($("#mn_mu")) $("#mn_mu").onclick = async () => { const r = await window.db.mediaChoose("muzik", "menu"); if (!r) return; if (!r.ok) return toast("Müzik alınamadı: " + errText(r.err, "disa"), 6000); sv(() => { o.music = { name: r.name, size: r.size, orig: r.orig }; }); };
  if ($("#mn_mux")) $("#mn_mux").onclick = () => sv(() => { o.music = null; });
  bind("[data-mos]", "onchange", e => sv(() => { const id = e.dataset.mos, L = o.sel || []; o.sel = e.checked ? [...L.filter(x => x !== id), id].slice(-4) : L.filter(x => x !== id); }));
  const sel = (id, k) => { if ($(id)) $(id).onchange = e => sv(() => { o[k] = e.target.value; }); }; sel("#mn_big", "big"); sel("#mn_small", "small"); sel("#mn_one", "one");
  $("#mn_dir").onclick = async () => { const d = await window.db.outDir(); if (d) sv(() => { o.dir = d; }); }; if ($("#mn_dirr")) $("#mn_dirr").onclick = () => sv(() => { o.dir = ""; });
  $("#mn_play").onclick = () => { if (MNRUN) mnStop(); else MNRUN = true; drawMenu(); };
  $("#mn_go").onclick = () => mnProduce([{}]);
  if ($("#mn_each")) $("#mn_each").onclick = () => mnProduce(mnPick({ ...o, kind: "pano", sel: [] }, m).map(c => ({ kind: "tek", combos: [c.id], label: c.name })));
  $("#mn_all").onclick = () => mnAll();
  // v5.9
  bind("[data-mnic]", "onchange", e => sv(() => { I(e.dataset.mnic).icon = e.value; }));
  bind("[data-mcr]", "onchange", e => sv(() => { Cb(e.dataset.mcr).ribbon = e.value.trim().toLocaleUpperCase("tr-TR"); }));
  if ($("#mn_eth")) $("#mn_eth").onchange = e => sv(() => { o.theme = e.target.checked ? "ekran" : "mor"; });
  if ($("#mn_adv")) $("#mn_adv").onchange = e => sv(() => { o.adv = e.target.checked; });
  if ($("#mn_vz")) $("#mn_vz").onchange = e => sv(() => { o.vz = e.target.checked; });
  tx("#mn_band", v => { o.band = v; });
  $("#mn_set3").onclick = () => { const img = o.fmt === "jpg" ? "jpg" : "png", on2 = m.combos.filter(c => c.on && c.name.trim()), J = [];
    J.push({ kind: "liste", size: "tv", fmt: img, label: "TV1_Misir_atistirmalik", cats: ["misir", "atistirma"], title: "MISIR & ATIŞTIRMALIK" });
    if (on2.length) J.push({ kind: on2.length > 4 ? "bento" : "pano", size: "tv", fmt: img, label: "TV2_Menuler", combos: on2.slice(0, 6).map(c => c.id) });
    J.push({ kind: "liste", size: "tv", fmt: img, label: "TV3_Icecek_tatli", cats: ["icecek", "tatli", "diger"], title: "İÇECEK & TATLI" });
    mnProduce(J, { sub: `Menu_TV_seti_${today()}` }); };
  $("#mn_live").onclick = mnLive;
}
/** toplu fiyat değişikliği: önizleyip uygular */
function mnBulkDlg() {
  const m = MNU();
  modal(`<div class="mh"><b>Toplu fiyat değiştir</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <div class="ekopts"><span>Değişim</span><span class="inl"><input id="mb_v" type="number" step="0.5" value="10" style="width:90px"><select id="mb_m" style="width:120px"><option value="pct">% artır</option><option value="tl">TL ekle</option></select><span class="small">(indirim için eksi yazın)</span></span>
      <span>Kapsam</span><select id="mb_s" style="max-width:220px"><option value="hepsi">Ürünler ve menüler</option><option value="urun">Yalnızca ürünler</option><option value="menu">Yalnızca menüler</option></select>
      <span>Yuvarla</span><select id="mb_r" style="max-width:220px"><option value="5">5'in katına</option><option value="10">10'un katına</option><option value="1">tam sayıya</option><option value="0">yuvarlama yok</option></select></div>
    <div id="mb_out" style="margin-top:10px"></div><div class="row2" style="margin-top:12px;max-width:380px"><button class="btn" id="mb_pv">Önizle</button><button class="btn dark" id="mb_ok">Uygula</button></div>`, 620);
  const calc = () => MNM().bulkPrice(m, { mode: $("#mb_m").value, v: +$("#mb_v").value || 0, round: +$("#mb_r").value, scope: $("#mb_s").value });
  const show = () => { const L = calc(); $("#mb_out").innerHTML = L.length ? `<div class="tscroll" style="max-height:260px"><table class="ed"><thead><tr><th>Ürün / menü</th><th>Şimdi</th><th>Yeni</th></tr></thead><tbody>${L.map(x => `<tr><td>${esc(x.what)}</td><td>${MNM().fmtP(x.from, m.cur)}</td><td><b>${MNM().fmtP(x.to, m.cur)}</b></td></tr>`).join("")}</tbody></table></div>` : `<div class="small">Değişecek fiyat yok (fiyatı girilmiş ürün yok ya da değişim 0).</div>`; };
  $("#mb_pv").onclick = show; ["#mb_v", "#mb_m", "#mb_s", "#mb_r"].forEach(s => $(s).onchange = show); show();
  $("#mb_ok").onclick = () => { const L = calc(); if (!L.length) return toast("Değişecek fiyat yok"); L.forEach(x => x.apply()); mnSave(`Menü fiyatları toplu değişti: ${L.length} fiyat (${$("#mb_v").value} ${$("#mb_m").value === "pct" ? "%" : "TL"})`); closeModal(); drawMenu(); toast(`${L.length} fiyat güncellendi; "Hepsini üret" ile çıktıları yenileyin`, 5000); };
}

/* ---------- üretim ---------- */
const mnSlug = s => String(s || "").replace(/[^\wğüşıöçĞÜŞİÖÇ]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 40);
const mnName = (j, S, ext) => `Menu_${mnSlug(j.label || MNM().KINDS[S.kind][0])}_${S.W}x${S.H}.${ext}`;
async function mnImage(S, fmt) { S.draw(null); const b = await new Promise(r => S.canvas.toBlob(r, fmt === "png" ? "image/png" : "image/jpeg", .93)); return new Uint8Array(await b.arrayBuffer()); }
async function mnPdf(S, label, dir, sub) {
  const u = await mnImage(S, "jpg"), W = S.W, H = S.H, wmm = W >= H ? 297 : 210, hmm = Math.round(wmm * H / W * 10) / 10; let bin = "";
  for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  return window.db.signPdf(`<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${wmm}mm ${hmm}mm;margin:0}html,body{margin:0}img{width:${wmm}mm;height:${hmm}mm;display:block}</style></head><body><img src="data:image/jpeg;base64,${btoa(bin)}"></body></html>`, label, dir, sub, true);
}
/** gerçek zaman beklemeden kodlar (sahnede oynayan video yok); düşük bit hızı: görüntü çoğunlukla durağan */
async function mnVideo(S, dur, prog, cancel) {
  if (typeof VideoEncoder === "undefined") throw new Error("Bu bilgisayarda video kodlayıcı yok; PNG / JPG seçin");
  const vc = await pickCodec(S.W, S.H, false); if (!vc) throw new Error("Bu bilgisayarda H.264 kodlayıcı bulunamadı"); vc.bitrate = S.W * S.H > 1e6 ? 3.5e6 : 2e6;
  const frames = []; let avcC = null, err = null;
  const enc = new VideoEncoder({ output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) avcC = new Uint8Array(meta.decoderConfig.description); const b = new Uint8Array(ch.byteLength); ch.copyTo(b); frames.push({ data: b, ts: ch.timestamp, dur: ch.duration, key: ch.type === "key" }); }, error: e => err = e });
  enc.configure(vc); const fps = 30, N = Math.round(dur * fps);
  for (let i = 0; i < N; i++) { if (cancel.on) { try { enc.close(); } catch (e) {} throw new Error("İptal edildi"); } if (err) throw err;
    S.draw(i / fps); const f = new VideoFrame(S.canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: i % 60 === 0 }); f.close();
    while (enc.encodeQueueSize > 8) await sleep(2); if (i % 30 === 0) { prog(i / N * .95, `${Math.round(i / fps)} / ${dur} sn`); await sleep(0); } }
  await enc.flush(); enc.close(); prog(.97, "dosya yazılıyor");
  let audio = null; const mu = MNU().out.music; if (mu) { prog(.97, "müzik ekleniyor"); try { audio = await eAudio(medyaURL(mu), dur, .8); } catch (e) { audio = null; } if (!audio) toast("Müzik eklenemedi; video sessiz kaydedildi", 5000); }
  return MANTIK.mp4.mux({ width: S.W, height: S.H, video: frames, avcC, audio });
}
async function mnProduce(jobs, { sub = "", fmtOf } = {}) {
  if (MNBUSY) return; const m = MNU(), o = m.out; if (!m.combos.some(c => c.on && c.name.trim()) && !m.items.some(x => x.on && x.name.trim())) return toast("Önce ürün ya da menü ekleyin");
  MNBUSY = true; mnStop(); const box = $("#mn_prog"), cancel = { on: false }, files = [];
  const prog = (k, msg) => { if (!box) return; box.innerHTML = `<div class="ekbar" role="progressbar" aria-valuenow="${Math.round(k * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(k * 100)}%"></i></div><div class="inl small" style="margin-top:6px"><span>${esc(msg || "")}</span><span style="flex:1"></span><button class="btn sm" id="mn_cx">İptal</button></div>`; const c = $("#mn_cx"); if (c) c.onclick = () => { cancel.on = true; }; };
  try {
    for (let i = 0; i < jobs.length; i++) { if (cancel.on) throw new Error("İptal edildi"); const j = jobs[i], fmt = (fmtOf && fmtOf(j)) || j.fmt || o.fmt, tag = jobs.length > 1 ? `(${i + 1}/${jobs.length}) ` : "";
      prog(i / jobs.length, tag + "hazırlanıyor"); const S = await mnScene(j), name = mnName(j, S, fmt === "jpg" ? "jpg" : fmt);
      let w;
      if (fmt === "pdf") w = await mnPdf(S, name.replace(/\.pdf$/, ""), o.dir || "", sub);
      else { const data = fmt === "mp4" ? await mnVideo(S, +o.dur || 120, (k, msg) => prog((i + k) / jobs.length, tag + msg), cancel) : await mnImage(S, fmt); w = await window.db.outWrite(o.dir || "", name, data, !sub && i === jobs.length - 1, sub); }
      if (!w || !w.ok) throw new Error(`Dosya yazılamadı (${(w && w.err) || "?"}). Seçilen klasör / USB bellek takılı ve yazılabilir mi kontrol edin.`); files.push(w.file); }
    logAct("menu", `${files.length} menü dosyası üretildi: ${files.map(f => f.split(/[\\/]/).pop()).join(", ")}`);
    if (box) box.innerHTML = `<div class="small ok" style="margin-top:6px" role="status">${files.length} dosya kaydedildi: ${esc(files.map(f => f.split(/[\\/]/).pop()).join(", "))}${sub ? ` <a class="lnk" id="mn_rv">Klasörü aç</a>` : ""}</div>`;
    if ($("#mn_rv")) $("#mn_rv").onclick = () => window.db.revealFile(files[files.length - 1]);
    toast("Hazır: " + files[files.length - 1].split(/[\\/]/).pop(), 5000);
  } catch (e) { if (box) box.innerHTML = `<div class="small warn" style="margin-top:6px" role="alert">${esc(errText(e, "video"))}</div>`; if (!cancel.on) { toast("Üretilemedi: " + errText(e, "video"), 8000); try { window.db.logError("menu", e.stack || String(e)); } catch (x) {} } }
  finally { MNBUSY = false; }
}
/** v5.9 MN17: menü canlı ekranı (ikinci monitörde video üretmeden oynar; fiyat değişince en geç 1 dk içinde yenilenir) */
let MNLIVE = null;
async function mnLive() {
  const spec = async () => { const sp = mnSpec(); sp.logoUrl = await mnLogo(sp.T); return { menu: sp, live: true }; };
  const r = await window.db.liveOpen(await spec()); toast(r.ext ? "Menü ikinci monitörde açıldı (Esc: tam ekrandan çık)" : "İkinci monitör yok; pencere bu ekranda açıldı (F11: tam ekran)", 5000);
  clearInterval(MNLIVE); MNLIVE = setInterval(async () => { if (!(await window.db.liveIsOpen())) return clearInterval(MNLIVE); window.db.liveUpdate(await spec()); }, 60000);
}
/** fiyat değişince bütün çıktılar: fiyat listesi A4 PDF, TV panosu, büyük + küçük, her menü ayrı (seçili biçim video ise panolar MP4) */
function mnAll() {
  const m = MNU(), o = m.out, on = m.combos.filter(c => c.on && c.name.trim()), vid = o.fmt === "mp4", img = vid ? "mp4" : o.fmt === "jpg" ? "jpg" : "png", J = [];
  if (m.items.some(x => x.on && x.name.trim()) || on.length) J.push({ kind: "liste", size: "a4d", fmt: "pdf", label: "Fiyat_listesi", combos: on.map(c => c.id) });
  if (on.length) J.push({ kind: "pano", size: "tv", fmt: img, label: "Pano", combos: on.slice(0, 4).map(c => c.id) });
  if (on.length > 4) J.push({ kind: "pano", size: "tv", fmt: img, label: "Pano_2", combos: on.slice(4, 8).map(c => c.id) });
  if (on.length >= 2) J.push({ kind: "ikili", size: "tv", fmt: img, label: "Buyuk_kucuk", combos: mnPick({ ...o, kind: "ikili" }, m).map(c => c.id) });
  for (const c of on) J.push({ kind: "tek", size: "tv", fmt: vid ? "png" : img, label: c.name, combos: [c.id] });
  mnProduce(J, { sub: `Menu_${today()}` });
}
