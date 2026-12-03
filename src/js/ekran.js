/* ===== v5: Ekran içerikleri — televizyon ve monitörler için video (MP4) / afiş (PNG, JPG) üretimi ===== */
const EST = () => ST().studio;
const ETPL = { dikey: ["Dikey film kartı", "Dikey monitör: üstte ad, ortada fragman, altta afiş, salon ve saatler"], yatay: ["Yatay film", "Afiş solda, fragman sağda, saatler altta"],
  izgara: ["Fragman ızgarası", "Televizyon: 3 / 6 / 9 fragman, adları ve kısa saatleri"], vitrin: ["Kaydırmalı vitrin", "Seçilen filmler sırayla yana kayarak gelir"] };
const EFMT = { mp4: ["MP4 · uyumlu", "H.264, 30 kare/sn — çoğu TV ve USB oynatıcı"], mp4eski: ["MP4 · eski TV", "720p, en basit profil"], png: ["PNG", "durağan afiş"], jpg: ["JPG", "durağan afiş (TV fotoğraf gösterici)"] };
let EBUSY = false, EPV = null, ELIVE = null;
const fkey = n => trLow(String(n || "").trim());
const medyaURL = m => m ? `medya://f/${encodeURIComponent(m.name)}?v=${m.size || 0}` : "";
const hallShort = n => { const m = /(\d+)/.exec(n || ""); return m ? "S" + m[1] : String(n || "").slice(0, 3).toLocaleUpperCase("tr-TR"); };
/** program kaynağı: bu bilgisayarın programı ya da gişeden alınan dosya */
function eProgram() {
  const E = EST(); if (E.src === "ext" && E.ext) return E.ext;
  return { films: ST().films, halls: ST().halls.map(h => ({ id: h.id, name: h.name })), schedule: ST().schedule };
}
function eFilms() {
  const P = eProgram(), M = E_MEDIA(), out = [];
  for (const f of P.films || []) {
    const groups = []; for (const h of P.halls || []) { const by = {};
      for (const x of (P.schedule[h.id] || [])) if (x.film === f.id) (by[x.lang || ""] = by[x.lang || ""] || []).push(x.t);
      for (const [lang, ts] of Object.entries(by)) groups.push({ hall: h.name, short: hallShort(h.name), lang, times: ts.sort((a, b) => seansOrder(a) - seansOrder(b)) }); }
    const k = fkey(f.name); out.push({ key: k, name: f.name, age: f.age || "", dur: f.dur || 0, groups, m: M[k] || {}, text: (EST().times || {})[k] || "" });
  }
  return out;
}
const E_MEDIA = () => EST().media || (EST().media = {});
function eCfg(over = {}) {
  const E = EST(), all = eFilms(), sel = (E.films || []).map(k => all.find(f => f.key === k)).filter(Boolean);
  const pool = E.tpl === "izgara" || E.tpl === "vitrin" ? (sel.length ? sel : all.filter(f => f.m.trailer || f.m.poster)) : [all.find(f => f.key === E.one) || all.find(f => f.m.trailer || f.m.poster) || all[0]].filter(Boolean);
  const fmt = over.fmt || E.fmt;
  return { tpl: E.tpl, res: fmt === "mp4eski" ? "720" : E.res, rot: E.tpl === "dikey" ? (E.rot === true ? "cw" : E.rot || "") : "", look: E.look, accent: E.accent, grid: +E.grid || 6, slide: +E.slide || 8, posterFit: E.posterFit, trailerFit: E.trailerFit,
    films: pool.map(f => ({ key: f.key, name: f.name, age: f.age, dur: f.dur, groups: f.groups, text: f.text, poster: medyaURL(f.m.poster), trailer: medyaURL(f.m.trailer), crop: f.m.crop, focus: f.m.focus ?? 30 })), ...over };
}
function drawEkran() {
  const E = EST(), F = eFilms(), P = eProgram(), sel = new Set(E.films || []), multi = E.tpl === "izgara" || E.tpl === "vitrin";
  const seg = (id, opts, cur) => `<div class="seg mini" id="${id}">${opts.map(([k, l]) => `<button data-v="${k}" class="${String(cur) === String(k) ? "on" : ""}">${l}</button>`).join("")}</div>`;
  $("#ebody").innerHTML = `<div class="ekl">
  <div class="ekf">
   <div class="card"><div class="lbl"><span>Program kaynağı</span><a id="ek_med">Medya klasörü</a></div>
     ${seg("ek_src", [["local", "Bu bilgisayar"], ["ext", E.ext ? `Alınan program (${dd(String(E.ext.at || "").slice(0, 10))})` : "Alınan program"]], E.src === "ext" && E.ext ? "ext" : "local")}
     <div class="row2 wrap" style="margin-top:8px"><button class="btn sm" id="ek_pex">${ic("download")}Programı dışa aktar</button><button class="btn sm" id="ek_pim">Program dosyası al…</button></div>
     <div class="hint">Gişede "Programı dışa aktar" ile USB'ye alın, ofis bilgisayarında "Program dosyası al" deyin: filmler, salonlar ve saatler gelir (satış kayıtları gelmez). Saatleri aşağıda film başına elle de yazabilirsiniz.</div></div>
   <div class="card"><div class="lbl"><span>Filmler · afiş ve fragman</span><span class="small" id="ek_msz"></span></div>
     ${F.length ? F.map(f => { const m = f.m, inf = m.info || {}, low = inf.h && inf.h < (E.res === "720" ? 700 : 1000);
       return `<div class="ekfilm ${sel.has(f.key) ? "on" : ""}">
       <div class="ekh">${multi ? `<input type="checkbox" data-es="${esc(f.key)}" ${sel.has(f.key) ? "checked" : ""} aria-label="Seç">` : `<input type="radio" name="ek_one" data-eo="${esc(f.key)}" ${E.one === f.key || (!E.one && f === F[0]) ? "checked" : ""}>`}<b>${esc(f.name)}</b>${f.age ? `<span class="pill">${esc(f.age)}</span>` : ""}</div>
       <div class="small">${f.text ? `<i>Elle:</i> ${esc(f.text)}` : f.groups.map(g => `${esc(g.hall)}${g.lang ? " · " + esc(g.lang) : ""}: ${g.times.join(" ")}`).join(" — ") || "Programda seansı yok"}</div>
       <div class="ekm"><button class="btn sm ${m.poster ? "ok" : ""}" data-ep="${esc(f.key)}">${ic("image")}${m.poster ? "Afiş ✓" : "Afiş seç"}</button>
         <button class="btn sm ${m.trailer ? "ok" : ""}" data-etr="${esc(f.key)}">${ic("video")}${m.trailer ? "Fragman ✓" : "Fragman seç"}</button>
         ${m.trailer ? `<span class="small ${low ? "warn" : ""}">${inf.w ? `${inf.w}×${inf.h}${inf.dur ? ` · ${Math.round(inf.dur)} sn` : ""}` : ""}${low ? " · düşük çözünürlük: çıktıda yumuşak görünür" : ""}${m.crop && (m.crop.t || m.crop.b) ? " · siyah bant kırpılıyor" : ""}</span>
           <label class="small"><input type="checkbox" data-ec="${esc(f.key)}" ${m.crop && (m.crop.t || m.crop.b) ? "checked" : ""}> Siyah bantları kırp</label>` : ""}
         ${m.poster || m.trailer ? `<a class="lnk danger" data-emx="${esc(f.key)}">Kaldır</a>` : ""}</div>
       <div class="ekm"><span class="small">Afiş odağı</span><input type="range" min="0" max="100" value="${m.focus ?? 30}" data-efo="${esc(f.key)}" style="max-width:140px"><input data-etx="${esc(f.key)}" value="${esc(f.text)}" placeholder="Saatleri elle yaz (boş = programdan)" style="flex:1"></div></div>`; }).join("")
       : `<div class="small">Programda film yok. Ayarlar → Film & Seans'tan ekleyin ya da gişeden program dosyası alın.</div>`}</div>
  </div>
  <div class="ekp">
   <div class="card"><div class="lbl"><span>Şablon</span></div>
     <div class="seg" id="ek_tpl" style="grid-template-columns:repeat(4,1fr)">${Object.entries(ETPL).map(([k, [a, b]]) => `<button data-v="${k}" class="${E.tpl === k ? "on" : ""}">${a}<small>${b}</small></button>`).join("")}</div>
     <div class="ekopts">
       ${E.tpl === "izgara" ? `<span>Fragman sayısı</span>${seg("ek_grid", [[3, "3"], [6, "6"], [9, "9"]], E.grid)}` : ""}
       ${E.tpl === "vitrin" ? `<span>Film başına</span>${seg("ek_sl", [[6, "6 sn"], [8, "8 sn"], [12, "12 sn"], [15, "15 sn"]], E.slide)}` : `<span>Süre</span>${seg("ek_dur", [[15, "15 sn"], [30, "30 sn"], [60, "60 sn"], [120, "2 dk"]], E.dur)}`}
       <span>Çıktı</span>${seg("ek_fmt", Object.entries(EFMT).map(([k, [a]]) => [k, a]), E.fmt)}
       ${E.fmt !== "mp4eski" ? `<span>Çözünürlük</span>${seg("ek_res", [["1080", "1080p"], ["720", "720p"]], E.res)}` : ""}
       ${E.tpl === "dikey" ? `<span title="Dikey video açmayan oynatıcılar için: dosya yatay kaydedilir, monitör dik durduğu için görüntü dik görünür">Döndür</span>${seg("ek_rot", [["", "Yok (dikey dosya)"], ["cw", "90° sağa"], ["ccw", "90° sola"]], E.rot === true ? "cw" : E.rot || "")}` : ""}
       ${(E.tpl === "dikey" || E.tpl === "yatay") && E.fmt.startsWith("mp4") ? `<label><input type="checkbox" id="ek_au" ${E.audio ? "checked" : ""}> Fragman sesi</label>` : ""}
       <span>Görünüm</span>${seg("ek_look", [["koyu", "Koyu"], ["acik", "Açık"]], E.look)}<input type="color" id="ek_acc" value="${E.accent}" title="Vurgu rengi">
       <span>Afiş</span>${seg("ek_pf", [["sigdir", "Sığdır"], ["doldur", "Doldur"]], E.posterFit)}<span>Fragman</span>${seg("ek_tf", [["doldur", "Doldur"], ["sigdir", "Sığdır"]], E.trailerFit)}</div>
     <div class="hint">Sığdır: görüntünün tamamı görünür, boş kenarlar aynı görüntünün bulanık hâliyle dolar. Doldur: kutuyu doldurur, taşan kenar kesilir (afişte odak kaydırıcısıyla). Görüntü hiçbir zaman sündürülmez.</div></div>
   <div class="card"><div class="lbl"><span>Önizleme</span><span class="small" id="ek_dim"></span></div><div class="ekpv" id="ek_pv"></div>
     <div class="row2 wrap" style="margin-top:10px"><button class="btn" id="ek_play">${ic("play")}Önizlemeyi oynat</button><button class="btn dark" id="ek_go">${ic("download")}${E.fmt.startsWith("mp4") ? "Video üret" : "Afiş üret"}</button>
       ${E.tpl === "dikey" || E.tpl === "yatay" ? `<button class="btn" id="ek_all">Tüm filmler için üret</button>` : ""}<button class="btn" id="ek_live">${ic("monitor")}Canlı ekranda oynat</button></div>
     <div class="row2 wrap" style="margin-top:8px"><span class="small">Kayıt yeri: <b id="ek_od">${esc(E.outDir || "Masaüstü")}</b></span><button class="btn sm" id="ek_odc">Klasör seç (USB)…</button>${E.outDir ? `<button class="btn sm" id="ek_odr">Masaüstü</button>` : ""}<span style="flex:1"></span><button class="btn sm" id="ek_test">Sistem testi</button></div>
     <div id="ek_prog"></div></div>
  </div></div>`;
  window.db.mediaInfo().then(r => { const el = $("#ek_msz"); if (el) el.textContent = r.total ? `Medya: ${(r.total / 1048576).toFixed(0)} MB (yedeğe girmez)` : ""; });
  const save1 = (fn, redraw = true) => { fn(); saveST(); if (redraw) drawEkran(); };
  const pick = (sel, fn) => $$(sel + " button").forEach(b => b.onclick = () => save1(() => fn(b.dataset.v)));
  pick("#ek_src", v => { if (v === "ext" && !E.ext) return toast("Önce program dosyası alın"); E.src = v; });
  pick("#ek_tpl", v => { E.tpl = v; if (v !== "dikey") E.rot = false; }); pick("#ek_grid", v => { E.grid = +v; }); pick("#ek_sl", v => { E.slide = +v; }); pick("#ek_dur", v => { E.dur = +v; });
  pick("#ek_fmt", v => { E.fmt = v; }); pick("#ek_res", v => { E.res = v; }); pick("#ek_look", v => { E.look = v; }); pick("#ek_pf", v => { E.posterFit = v; }); pick("#ek_tf", v => { E.trailerFit = v; });
  pick("#ek_rot", v => { E.rot = v; });
  if ($("#ek_au")) $("#ek_au").onchange = e => save1(() => { E.audio = e.target.checked; });
  $("#ek_acc").onchange = e => save1(() => { E.accent = e.target.value; });
  bind("[data-es]", "onchange", e => save1(() => { const k = e.dataset.es, L = E.films || []; E.films = e.checked ? [...L.filter(x => x !== k), k] : L.filter(x => x !== k); }));
  bind("[data-eo]", "onchange", e => save1(() => { E.one = e.dataset.eo; }));
  const M = E_MEDIA();
  bind("[data-ep]", "onclick", e => eChoose(e.dataset.ep, "poster")); bind("[data-etr]", "onclick", e => eChoose(e.dataset.etr, "trailer"));
  bind("[data-ec]", "onchange", async e => { const m = M[e.dataset.ec]; if (!m) return; if (!e.checked) { m.crop = null; saveST(); return drawEkran(); }
    toast("Siyah bantlar aranıyor…"); const r = await EM.detectBars(medyaURL(m.trailer)); m.crop = r && (r.t || r.b) ? { t: r.t, b: r.b } : null; saveST(); toast(m.crop ? `Kırpılacak: üst %${Math.round(m.crop.t * 100)}, alt %${Math.round(m.crop.b * 100)}` : "Siyah bant bulunamadı"); drawEkran(); });
  bind("[data-efo]", "onchange", e => save1(() => { (M[e.dataset.efo] = M[e.dataset.efo] || {}).focus = +e.value; }));
  bind("[data-etx]", "onchange", e => save1(() => { const T = E.times || (E.times = {}); const v = e.value.trim(); if (v) T[e.dataset.etx] = v; else delete T[e.dataset.etx]; }));
  bind("[data-emx]", "onclick", e => { const k = e.dataset.emx, m = M[k]; confirmBox("Bu filmin afiş ve fragmanı Medya klasöründen silinsin mi?", async () => { if (m.poster) await window.db.mediaRemove(m.poster.name); if (m.trailer) await window.db.mediaRemove(m.trailer.name); delete M[k]; saveST(); drawEkran(); }, { yes: "Sil" }); });
  $("#ek_med").onclick = () => window.db.mediaOpen();
  $("#ek_pex").onclick = async () => { const r = await window.db.progExport({ kind: "sinema-program", v: 1, at: new Date().toISOString(), from: [ST().brand.cinema, ST().brand.branch].filter(Boolean).join(" "),
    films: ST().films.map(f => ({ id: f.id, name: f.name, age: f.age || "", dur: f.dur || 0 })), halls: ST().halls.map(h => ({ id: h.id, name: h.name })), schedule: ST().schedule }); if (r && r.ok) toast("Program kaydedildi"); };
  $("#ek_pim").onclick = async () => { const r = await window.db.progImport(); if (!r) return; if (!r.ok) return toast(r.err, 5000);
    E.ext = { films: r.data.films || [], halls: r.data.halls || [], schedule: r.data.schedule || {}, at: r.data.at, from: r.data.from || "", file: r.file }; E.src = "ext"; saveST(); logAct("ekran", `Program dosyası alındı: ${r.file}`); toast(`${E.ext.films.length} film, ${E.ext.halls.length} salon alındı`); drawEkran(); };
  $("#ek_odc").onclick = async () => { const d = await window.db.outDir(); if (d) save1(() => { E.outDir = d; }); };
  if ($("#ek_odr")) $("#ek_odr").onclick = () => save1(() => { E.outDir = ""; });
  $("#ek_play").onclick = () => ePreview(!EPV || !EPV.live);
  $("#ek_go").onclick = () => eProduce([eCfg()]);
  if ($("#ek_all")) $("#ek_all").onclick = () => { const L = eFilms().filter(f => f.m.trailer || f.m.poster); if (!L.length) return toast("Afiş ya da fragmanı olan film yok");
    eProduce(L.map(f => ({ ...eCfg(), films: [eCfgFilm(f)] }))); };
  $("#ek_live").onclick = eLive;
  $("#ek_test").onclick = eSysTest;
  ePreview(false);
}
const eCfgFilm = f => ({ key: f.key, name: f.name, age: f.age, dur: f.dur, groups: f.groups, text: f.text, poster: medyaURL(f.m.poster), trailer: medyaURL(f.m.trailer), crop: f.m.crop, focus: f.m.focus ?? 30 });
async function eChoose(k, kind) {
  const r = await window.db.mediaChoose(kind, k.replace(/[^a-z0-9ğüşıöç]+/gi, "_").slice(0, 40) || "film"); if (!r) return; if (!r.ok) return toast("Dosya alınamadı: " + r.err, 5000);
  const M = E_MEDIA(), m = M[k] = M[k] || {}; m[kind] = { name: r.name, size: r.size, orig: r.orig };
  if (kind === "trailer") { toast("Fragman inceleniyor (çözünürlük, siyah bant)…", 4000); const d = await EM.detectBars(medyaURL(m.trailer));
    if (!d) toast("Bu video açılamadı. MP4 (H.264) olmalı; HEVC / H.265 eski bilgisayarlarda açılmayabilir.", 7000);
    else { m.info = { w: d.w, h: d.h, dur: d.dur }; m.crop = d.t || d.b ? { t: d.t, b: d.b } : null; } }
  saveST(); logAct("ekran", `${kind === "poster" ? "Afiş" : "Fragman"} eklendi: ${r.orig}`); drawEkran();
}
/** önizleme: oynatmadan durağan kare ya da canlı oynatma */
async function ePreview(live) {
  if (EPV) { EPV.stopped = true; if (EPV.S) EPV.S.stop(); EPV = null; }
  const box = $("#ek_pv"); if (!box) return; const cfg = eCfg(); if (!cfg.films.length) { box.innerHTML = `<div class="small c" style="padding:30px">Film seçin ve afiş / fragman ekleyin.</div>`; return; }
  const me = EPV = { live, stopped: false }; box.innerHTML = `<div class="small c" style="padding:30px">Hazırlanıyor…</div>`;
  const S = me.S = await EM.scene(cfg, eHost()); if (me.stopped) return S.stop();
  const d = S.dims, cv = S.canvas; box.innerHTML = ""; box.appendChild(cv); cv.style.cssText = `width:100%;max-height:520px;object-fit:contain;background:#000;display:block;aspect-ratio:${d.W}/${d.H}`;
  $("#ek_dim").textContent = `${d.W} × ${d.H}${cfg.rot ? " (döndürülmüş)" : ""}`;
  const b = $("#ek_play"); if (b) b.innerHTML = live ? `${ic("x")}Durdur` : `${ic("play")}Önizlemeyi oynat`;
  if (!live) { await S.seek(.25); if (!me.stopped) S.draw(3); return; }
  await S.start(); const t0 = performance.now(); const loop = () => { if (me.stopped || !document.body.contains(cv)) return S.stop(); S.draw((performance.now() - t0) / 1000); requestAnimationFrame(loop); }; loop();
}
/** fragman videoları DOM'da gizli bir kapta durur (tarayıcı oynatmayı durdurmasın) */
function eHost() { let h = $("#emhost"); if (!h) { h = document.createElement("div"); h.id = "emhost"; h.style.cssText = "position:fixed;left:0;top:0;width:2px;height:2px;overflow:hidden;opacity:.01;pointer-events:none"; document.body.appendChild(h); } return h; }

/* ---------- üretim ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pickCodec(W, H, old) {
  const list = old ? ["avc1.42E01F", "avc1.42E028"] : ["avc1.4D4028", "avc1.640028", "avc1.42E028"];
  for (const codec of list) for (const hw of ["no-preference", "prefer-software"]) {
    const c = { codec, width: W, height: H, bitrate: (W * H > 1e6 ? 8e6 : 4.5e6), framerate: 30, hardwareAcceleration: hw, avc: { format: "avc" } };
    try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) {} }
  return null;
}
/** fragman sesini 48 kHz stereo AAC'ye çevirir (süreye göre döngü) */
async function eAudio(url, dur) {
  const buf = await (await fetch(url)).arrayBuffer(), ab = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(buf);
  const cfg = { codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 }; if (!(await AudioEncoder.isConfigSupported(cfg)).supported) return null;
  const out = []; let asc = null, err = null;
  const enc = new AudioEncoder({ output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) asc = new Uint8Array(meta.decoderConfig.description); const b = new Uint8Array(ch.byteLength); ch.copyTo(b); out.push({ data: b, ts: ch.timestamp }); }, error: e => err = e });
  enc.configure(cfg);
  const total = Math.round(dur * 48000), L = ab.getChannelData(0), R = ab.numberOfChannels > 1 ? ab.getChannelData(1) : L, n = ab.length, blk = 4800;
  for (let p = 0; p < total; p += blk) { const len = Math.min(blk, total - p), d = new Float32Array(len * 2);
    for (let i = 0; i < len; i++) { const s = (p + i) % n, fade = Math.min(1, (total - p - i) / 24000); d[i] = L[s] * fade; d[len + i] = R[s] * fade; }
    const a = new AudioData({ format: "f32-planar", sampleRate: 48000, numberOfFrames: len, numberOfChannels: 2, timestamp: Math.round(p / 48 * 1000), data: d }); enc.encode(a); a.close(); }
  await enc.flush(); enc.close(); if (err || !asc) return null;
  return { sampleRate: 48000, channels: 2, asc, bitrate: 128000, samples: out };
}
async function eVideo(cfg, dur, prog, cancel) {
  const S = await EM.scene(cfg, eHost()), d = S.dims, old = cfg.res === "720" && EST().fmt === "mp4eski";
  try {
    const vc = await pickCodec(d.W, d.H, old); if (!vc) throw new Error("Bu bilgisayarda H.264 kodlayıcı bulunamadı");
    const frames = []; let avcC = null, err = null;
    const enc = new VideoEncoder({ output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) avcC = new Uint8Array(meta.decoderConfig.description); const b = new Uint8Array(ch.byteLength); ch.copyTo(b); frames.push({ data: b, ts: ch.timestamp, dur: ch.duration, key: ch.type === "key" }); }, error: e => err = e });
    enc.configure(vc);
    const fps = 30, N = Math.round(dur * fps); await S.start(); const t0 = performance.now(); let i = 0, behind = 0;
    while (i < N) {
      if (cancel.on) throw new Error("İptal edildi"); if (err) throw err;
      const target = Math.min(N, Math.floor((performance.now() - t0) / 1000 * fps) + 1);
      if (i >= target) { await sleep(4); continue; }
      if (target - i > 2) behind++;
      S.draw(i / fps); const f = new VideoFrame(S.canvas, { timestamp: Math.round(i * 1e6 / fps), duration: Math.round(1e6 / fps) }); enc.encode(f, { keyFrame: i % 60 === 0 }); f.close(); i++;
      while (enc.encodeQueueSize > 12) await sleep(2);
      if (i % 15 === 0) prog(i / N * .9, `${Math.round(i / fps)} / ${dur} sn`);
    }
    await enc.flush(); enc.close(); S.stop();
    let audio = null; if (EST().audio && (cfg.tpl === "dikey" || cfg.tpl === "yatay") && cfg.films[0] && cfg.films[0].trailer) { prog(.93, "ses hazırlanıyor"); try { audio = await eAudio(cfg.films[0].trailer, dur); } catch (e) { audio = null; } }
    prog(.97, "dosya yazılıyor");
    return { data: MANTIK.mp4.mux({ width: d.W, height: d.H, video: frames, avcC, audio }), slow: behind > N * .1, codec: vc.codec, hw: vc.hardwareAcceleration, d };
  } finally { S.stop(); }
}
async function eImage(cfg, fmt) {
  const S = await EM.scene(cfg, eHost()); try { await S.seek(.25); S.draw(3);
    const b = await new Promise(r => S.canvas.toBlob(r, fmt === "jpg" ? "image/jpeg" : "image/png", .92)); return { data: new Uint8Array(await b.arrayBuffer()), d: S.dims }; } finally { S.stop(); }
}
const eDur = cfg => cfg.tpl === "vitrin" ? Math.max(1, cfg.films.length) * (+cfg.slide || 8) : +EST().dur || 30;
const eName = (cfg, ext) => `${ETPL[cfg.tpl][0].replace(/\s+/g, "_")}_${cfg.tpl === "izgara" || cfg.tpl === "vitrin" ? cfg.films.length + "_film" : (cfg.films[0] || {}).name || "film"}_${EM.dims(cfg).W}x${EM.dims(cfg).H}.${ext}`;
async function eProduce(cfgs) {
  if (EBUSY) return; cfgs = cfgs.filter(c => c.films.length); if (!cfgs.length) return toast("Film seçin ve afiş / fragman ekleyin");
  const fmt = EST().fmt, video = fmt.startsWith("mp4");
  if (video && typeof VideoEncoder === "undefined") return toast("Bu bilgisayarda video kodlayıcı yok; PNG / JPG seçin", 5000);
  if (EPV) { EPV.stopped = true; if (EPV.S) EPV.S.stop(); EPV = null; }
  EBUSY = true; const cancel = { on: false }, box = $("#ek_prog"), files = [];
  const prog = (k, msg, n) => { if (!box) return; box.innerHTML = `<div class="ekbar"><i style="width:${Math.round(k * 100)}%"></i></div><div class="inl small" style="margin-top:6px"><span>${n || ""} ${esc(msg || "")}</span><span style="flex:1"></span><button class="btn sm" id="ek_cx">İptal</button></div>`; const c = $("#ek_cx"); if (c) c.onclick = () => { cancel.on = true; }; };
  try {
    for (let i = 0; i < cfgs.length; i++) { const cfg = cfgs[i], tag = cfgs.length > 1 ? `(${i + 1}/${cfgs.length}) ${cfg.films[0].name}:` : "";
      prog(0, "hazırlanıyor", tag);
      const r = video ? await eVideo(cfg, eDur(cfg), (k, m) => prog(k, m, tag), cancel) : await eImage(cfg, fmt);
      const w = await window.db.outWrite(EST().outDir || "", eName(cfg, video ? "mp4" : fmt), r.data, i === cfgs.length - 1);
      if (!w.ok) throw new Error(w.err); files.push(w.file);
      if (r.slow) toast("Bilgisayar gerçek zamana yetişemedi; bazı kareler tekrarlandı. 720p deneyin.", 6000); }
    logAct("ekran", `${files.length} dosya üretildi: ${files.map(f => f.split(/[\\/]/).pop()).join(", ")}`);
    if (box) box.innerHTML = `<div class="small ok" style="margin-top:6px">${files.length} dosya kaydedildi: ${esc(files.map(f => f.split(/[\\/]/).pop()).join(", "))}</div>`;
    toast("Hazır: " + files[files.length - 1].split(/[\\/]/).pop(), 5000);
  } catch (e) { if (box) box.innerHTML = `<div class="small warn" style="margin-top:6px">${esc(e.message || String(e))}</div>`; if (!cancel.on) { toast("Üretilemedi: " + (e.message || e), 6000); try { window.db.logError("ekran", e.stack || String(e)); } catch (x) {} } }
  finally { EBUSY = false; }
}
/** canlı ekran: PC'ye bağlı ikinci monitörde video üretmeden oynatır; saatler dakikada bir yenilenir */
async function eLive() {
  const cfg = eCfg(); if (!cfg.films.length) return toast("Film seçin");
  const r = await window.db.liveOpen(cfg); toast(r.ext ? "Canlı ekran ikinci monitörde açıldı (Esc: tam ekrandan çık)" : "İkinci monitör yok; pencere bu ekranda açıldı (F11: tam ekran)", 5000);
  clearInterval(ELIVE); ELIVE = setInterval(async () => { if (!(await window.db.liveIsOpen())) return clearInterval(ELIVE); window.db.liveUpdate(eCfg()); }, 60000);
}
/** sistem testi: bu bilgisayarda 1080p / 720p kodlama hızı */
async function eSysTest() {
  if (EBUSY) return; EBUSY = true; const box = $("#ek_prog"), info = await window.db.appInfo(); box.innerHTML = `<div class="small">Test ediliyor (yaklaşık 10 sn)…</div>`;
  const run = async (W, H) => { const vc = await pickCodec(W, H, false); if (!vc) return null; const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const g = cv.getContext("2d");
    let n = 0; const enc = new VideoEncoder({ output: () => n++, error: () => {} }); enc.configure(vc); const t0 = performance.now();
    for (let i = 0; i < 90; i++) { g.fillStyle = `hsl(${i * 4},60%,35%)`; g.fillRect(0, 0, W, H); for (let k = 0; k < 40; k++) { g.fillStyle = `hsl(${(i + k) * 9},70%,60%)`; g.fillRect((k * 97 + i * 11) % W, (k * 53) % H, W / 8, H / 8); }
      g.fillStyle = "#fff"; g.font = `900 ${H / 8}px Segoe UI`; g.fillText("SİNEMA " + i, W * .1 + i * 3, H / 2);
      const f = new VideoFrame(cv, { timestamp: i * 33333 }); enc.encode(f, { keyFrame: i % 60 === 0 }); f.close(); while (enc.encodeQueueSize > 8) await sleep(1); }
    await enc.flush(); enc.close(); return { fps: Math.round(90000 / (performance.now() - t0)), codec: vc.codec, hw: vc.hardwareAcceleration }; };
  try {
    const a = typeof VideoEncoder === "undefined" ? null : await run(1920, 1080), b = typeof VideoEncoder === "undefined" ? null : await run(1280, 720);
    const rec = !a ? "Bu bilgisayarda video üretilemez; PNG / JPG afiş üretebilirsiniz." : a.fps >= 75 ? "1080p rahat: fragman ızgarası dahil tüm şablonlar." : a.fps >= 40 ? "1080p olur; 9'lu ızgarada 720p önerilir." : b && b.fps >= 40 ? "720p önerilir; video gerçek süresinde hazırlanır." : "Bu bilgisayar video için yavaş; afiş (PNG / JPG) ya da başka bilgisayar önerilir.";
    box.innerHTML = `<div class="sbox" style="margin-top:8px"><b>Sistem testi</b><div class="small">${esc(info.cpu || "")} · ${info.cores || "?"} çekirdek · ${info.mem || "?"} GB bellek</div>
      <div class="small">1080p kodlama: <b>${a ? a.fps + " kare/sn" : "yok"}</b> · 720p: <b>${b ? b.fps + " kare/sn" : "yok"}</b> (gerçek zaman için 30 kare/sn + fragman çözme payı gerekir)</div><div style="margin-top:6px"><b>Öneri:</b> ${rec}</div></div>`;
    logAct("ekran", `Sistem testi: 1080p ${a ? a.fps : 0} kare/sn, 720p ${b ? b.fps : 0} kare/sn`);
  } catch (e) { box.innerHTML = `<div class="small warn">Test yapılamadı: ${esc(e.message || e)}</div>`; } finally { EBUSY = false; }
}
