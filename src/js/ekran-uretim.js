/* ===== EKRAN → üretim (v5.7'de ekran.js'ten ayrıldı): video / görsel kodlama, canlı ekran, sistem testi, vizyon programı şablonu ve PDF ===== */
/* ---------- üretim ---------- */
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function pickCodec(W, H, old) {
  const mbs = Math.ceil(W / 16) * Math.ceil(H / 16), lv = mbs <= 3600 ? "1F" : mbs <= 8192 ? "28" : "32";   // 720p: 3.1 · 1080p: 4.0 · 1200p ve üstü: 5.0
  const list = old ? ["avc1.42E01F", "avc1.42E028"] : [`avc1.4D40${lv}`, `avc1.6400${lv}`, `avc1.42E0${lv}`];
  for (const codec of list) for (const hw of ["no-preference", "prefer-software"]) {
    const c = { codec, width: W, height: H, bitrate: (W * H > 1e6 ? 8e6 : 4.5e6), framerate: 30, hardwareAcceleration: hw, avc: { format: "avc" } };
    try { if ((await VideoEncoder.isConfigSupported(c)).supported) return c; } catch (e) {} }
  return null;
}
/** fragman sesini 48 kHz stereo AAC'ye çevirir (süreye göre döngü) */
let EAUD = null;
async function eAudio(url, dur, fadeIn = 0, from = 0, to = 0) {   // v5.9.2: from / to (sn): fragman sesi görüntüyle aynı yerden başlar ve aynı aralıkta döner
  const buf = await (await fetch(url)).arrayBuffer(), ab = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(buf);
  const cfg = { codec: "mp4a.40.2", sampleRate: 48000, numberOfChannels: 2, bitrate: 128000 }; if (!(await AudioEncoder.isConfigSupported(cfg)).supported) return null;
  const out = []; let asc = null, err = null;
  const enc = new AudioEncoder({ output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) asc = new Uint8Array(meta.decoderConfig.description); const b = new Uint8Array(ch.byteLength); ch.copyTo(b); out.push({ data: b, ts: ch.timestamp }); }, error: e => err = e });
  enc.configure(cfg);
  const total = Math.round(dur * 48000), L = ab.getChannelData(0), R = ab.numberOfChannels > 1 ? ab.getChannelData(1) : L, n = ab.length, blk = 4800;
  const sr = ab.sampleRate || 48000, a0 = Math.min(n - 1, Math.max(0, Math.round(from * sr))), b0 = to > from ? Math.min(n, Math.round(to * sr)) : n, span = Math.max(1, b0 - a0), rk = sr / 48000;
  for (let p = 0; p < total; p += blk) { const len = Math.min(blk, total - p), d = new Float32Array(len * 2);
    for (let i = 0; i < len; i++) { const s = a0 + Math.floor((p + i) * rk) % span, fade = Math.min(1, (total - p - i) / (fadeIn ? 72000 : 24000), fadeIn ? (p + i) / (fadeIn * 48000) : 1); d[i] = L[s] * fade; d[len + i] = R[s] * fade; }
    const a = new AudioData({ format: "f32-planar", sampleRate: 48000, numberOfFrames: len, numberOfChannels: 2, timestamp: Math.round(p / 48 * 1000), data: d }); enc.encode(a); a.close(); }
  await enc.flush(); enc.close(); if (err || !asc) return null;
  return { sampleRate: 48000, channels: 2, asc, bitrate: 128000, samples: out };
}
async function eVideo(cfg, dur, prog, cancel) {
  const S = await EM.scene(cfg, eHost()), d = S.dims, old = cfg.res === "720" && (cfg.tpl === "sosyal" ? EST().soc.fmt : EST().fmt) === "mp4eski";
  try {
    const vc = await pickCodec(d.W, d.H, old); if (!vc) throw new Error("Bu bilgisayarda H.264 kodlayıcı bulunamadı");
    const frames = []; let avcC = null, err = null;
    const enc = new VideoEncoder({ output: (ch, meta) => { if (meta && meta.decoderConfig && meta.decoderConfig.description) avcC = new Uint8Array(meta.decoderConfig.description); const b = new Uint8Array(ch.byteLength); ch.copyTo(b); frames.push({ data: b, ts: ch.timestamp, dur: ch.duration, key: ch.type === "key" }); }, error: e => err = e });
    enc.configure(vc);
    const fps = 30, N = Math.round(dur * fps), FD = Math.round(1e6 / fps); await S.start();
    // v5.9.2: fragman başlatıldıktan sonra bir an takılır (~0,3 sn); kayıt fragman gerçekten akmaya başlayınca başlar
    { const v = (S.films.find(x => x.vid) || {}).vid; if (v) { const c0 = v.currentTime, w0 = performance.now(); while (performance.now() - w0 < 2000 && v.currentTime < c0 + .15) await sleep(10); } }
    const t0 = performance.now(); let i = 0, behind = 0;
    // v5.9 PF2: fragman yoksa beklemeden kodlanır; hiç hareket yoksa kare bir kez çizilir (15 sn'lik program videosu birkaç saniyede biter)
    const fast = !S.films.some(f => f.vid); let still = false, n = 0, m0 = null;
    const put = (k, key) => { const f = new VideoFrame(S.canvas, { timestamp: Math.round(k * 1e6 / fps), duration: FD }); enc.encode(f, { keyFrame: key }); f.close(); n++; };
    if (fast) while (i < N) {
      if (cancel.on) throw new Error("İptal edildi"); if (err) throw err;
      if (!still) { S.draw(i / fps); if (i === 0 && !S.animated && !cfg.anim) still = true; } put(i, i % 60 === 0); i++;
      while (enc.encodeQueueSize > 12) await sleep(2);
      if (i % 15 === 0) { prog(i / N * .9, `${Math.round(i / fps)} / ${dur} sn`); await sleep(0); }
    }
    else {
      // v5.9.2: fragman gerçek zamanda oynar; kare, çizildiği andaki zaman diliminin damgasını alır. Bilgisayar yetişemezse kare atlanır
      // (önceki kare biraz uzun kalır) ama fragman hızlanmaz ve ses görüntüyle aynı kalır
      let last = -1, lastKey = -60; const v0 = (S.films.find(x => x.vid) || {}).vid, offs = [];
      while (true) {
        if (cancel.on) throw new Error("İptal edildi"); if (err) throw err;
        const k = Math.floor((performance.now() - t0) / 1000 * fps); if (k >= N) break;
        if (k <= last) { await sleep(3); continue; }
        if (k - last > 1) behind += k - last - 1;
        S.draw(k / fps); if (v0 && offs.length < 45) { offs.push(v0.currentTime - k / fps); if (offs.length === 45) m0 = [...offs].sort((x, y) => x - y)[22]; }   // ses: fragmanın kayıttaki gerçek yeri (ilk 1,5 sn'nin ortancası)
        put(k, k - lastKey >= 60 || last < 0); if (k - lastKey >= 60 || last < 0) lastKey = k; last = k;
        while (enc.encodeQueueSize > 12) await sleep(2);
        if (n % 15 === 0) prog(k / N * .9, `${Math.round(k / fps)} / ${dur} sn`);
      }
      if (m0 == null && offs.length) m0 = [...offs].sort((x, y) => x - y)[offs.length >> 1];
      if (last < N - 1) { S.draw((N - 1) / fps); put(N - 1, false); }   // video tam süre olsun
    }
    const A0 = (() => { const f = S.films.find(x => x.vid); if (!f) return null; const v = f.vid, a0 = f.t0 ? f.t0() : 0, a = m0 != null && Math.abs(m0 - a0) < 3 ? Math.max(0, m0) : a0, b = +f.tOut || 0; return { a, b: b > a ? b : 0, d: v.duration || 0 }; })();
    await enc.flush(); enc.close(); S.stop();
    let audio = null; const mus = cfg.tpl === "sosyal" && EST().soc.music;
    if (mus) { prog(.93, "müzik ekleniyor"); try { audio = await eAudio(medyaURL(mus), dur, .8); } catch (e) { audio = null; } if (!audio) toast("Müzik eklenemedi; video sessiz kaydedildi", 5000); }
    else if (EST().audio && (cfg.tpl === "dikey" || cfg.tpl === "yatay") && cfg.films[0] && cfg.films[0].trailer) { prog(.93, "ses hazırlanıyor"); try { audio = await eAudio(cfg.films[0].trailer, dur, 0, A0 ? A0.a : 0, A0 ? A0.b : 0); } catch (e) { audio = null; } }
    prog(.97, "dosya yazılıyor");
    return { data: MANTIK.mp4.mux({ width: d.W, height: d.H, video: frames, avcC, audio }), slow: behind > N * .15, codec: vc.codec, hw: vc.hardwareAcceleration, d };
  } finally { S.stop(); }
}
async function eImage(cfg, fmt) {
  const S = await EM.scene(cfg, eHost()); try { await S.seek(.25); S.draw(3);
    const b = await new Promise(r => S.canvas.toBlob(r, fmt === "jpg" ? "image/jpeg" : "image/png", .92)); return { data: new Uint8Array(await b.arrayBuffer()), d: S.dims }; } finally { S.stop(); }
}
const eDur = cfg => cfg.tpl === "sosyal" ? +EST().soc.dur || 12 : cfg.tpl === "vitrin" ? Math.max(1, cfg.films.length) * (+cfg.slide || 8) : +EST().dur || 30;
const eSocName = cfg => { const c = cfg.soc, k = c.kind, x = k === "film" || k === "konu" ? (cfg.films[0] || {}).name : k === "etkinlik" ? c.ev.title : k === "haftalik" || k === "bugun" ? (cfg.vz || {}).label : "", kn = k === "kapak" ? "Kapak" : (MANTIK.sosyal.KINDS[k] || [k])[0];
  return [cfg.seq != null ? "Set_" + String(cfg.seq).padStart(2, "0") : "Sosyal", kn, x].map(MANTIK.sosyal.slug).filter(Boolean).join("_"); };
const eName = (cfg, ext) => cfg.tpl === "sosyal" ? `${eSocName(cfg)}_${EM.dims(cfg).W}x${EM.dims(cfg).H}.${ext}` : cfg.tpl === "program" ? `Vizyon_programi_${((cfg.vz || {}).label || "").replace(/[^\wğüşıöçĞÜŞİÖÇ]+/g, "_")}_${EM.dims(cfg).W}x${EM.dims(cfg).H}.${ext}` : `${ETPL[cfg.tpl][0].replace(/\s+/g, "_")}_${cfg.tpl === "izgara" || cfg.tpl === "vitrin" ? cfg.films.length + "_film" : (cfg.films[0] || {}).name || "film"}_${EM.dims(cfg).W}x${EM.dims(cfg).H}.${ext}`;
async function eProduce(cfgs) {
  if (EBUSY) return; cfgs = cfgs.filter(eHas); if (!cfgs.length) return toast(EST().tpl === "program" ? "Vizyon programında seans yok (Vizyon sekmesi)" : "Film seçin ve afiş / fragman ekleyin");
  const socl = cfgs[0].tpl === "sosyal", fmt = socl ? EST().soc.fmt : EST().fmt, video = fmt.startsWith("mp4");
  if (video && typeof VideoEncoder === "undefined") return toast("Bu bilgisayarda video kodlayıcı yok; PNG / JPG seçin", 5000);
  if (EPV) { EPV.stopped = true; if (EPV.S) EPV.S.stop(); EPV = null; }
  EBUSY = true; const cancel = { on: false }, box = $("#ek_prog"), files = [];
  const prog = (k, msg, n) => { if (!box) return; box.innerHTML = `<div class="ekbar" role="progressbar" aria-valuenow="${Math.round(k * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.round(k * 100)}%"></i></div><div class="inl small" style="margin-top:6px"><span>${n || ""} ${esc(msg || "")}</span><span style="flex:1"></span><button class="btn sm" id="ek_cx">İptal</button></div>`; const c = $("#ek_cx"); if (c) c.onclick = () => { cancel.on = true; }; };
  try {
    // paylaşım metni: sosyal medya şablonu (televizyon kullanımı hariç) ya da sosyal medya boyutundaki Ekran şablonu (v5.9.1)
    const capOn = socl ? EST().soc.use !== "tv" && (cfgs[0].seq == null || cfgs[0].seq === 0) : !!cfgs[0].ssz;
    if (capOn) { const cap = ($("#ek_cap") || {}).value || eCaption(cfgs[0]), w = await window.db.outWrite(EST().outDir || "", (socl ? eSocName(cfgs[0]) : eName(cfgs[0], "x").replace(/\.x$/, "")) + "_metin.txt", new TextEncoder().encode("\ufeff" + cap.replace(/\n/g, "\r\n")), false);
      if (!w.ok) throw new Error(`Dosya yazılamadı (${w.err}). Seçilen klasör / USB bellek takılı ve yazılabilir mi, yer var mı kontrol edin.`); files.push(w.file); }
    for (let i = 0; i < cfgs.length; i++) { const cfg = cfgs[i], tag = cfgs.length > 1 ? `(${i + 1}/${cfgs.length}) ${(cfg.films[0] || {}).name || ""}:` : "";
      prog(0, "hazırlanıyor", tag);
      const r = video ? await eVideo(cfg, eDur(cfg), (k, m) => prog(k, m, tag), cancel) : await eImage(cfg, fmt === "pdf" ? "jpg" : fmt);
      const w = fmt === "pdf" ? await ePdf(r, eName(cfg, "pdf").replace(/\.pdf$/, "")) : await window.db.outWrite(EST().outDir || "", eName(cfg, video ? "mp4" : fmt), r.data, i === cfgs.length - 1);
      if (!w.ok) throw new Error(`Dosya yazılamadı (${w.err}). Seçilen klasör / USB bellek takılı ve yazılabilir mi, yer var mı kontrol edin.`); files.push(w.file);
      if (r.slow) toast("Bilgisayar gerçek zamana yetişemedi; bazı kareler tekrarlandı. 720p deneyin.", 6000); }
    if (typeof pyProduced === "function") pyProduced();
    logAct("ekran", `${files.length} dosya üretildi: ${files.map(f => f.split(/[\\/]/).pop()).join(", ")}`);
    if (box) box.innerHTML = `<div class="small ok" style="margin-top:6px" role="status">${files.length} dosya kaydedildi: ${esc(files.map(f => f.split(/[\\/]/).pop()).join(", "))}</div>`;
    toast("Hazır: " + files[files.length - 1].split(/[\\/]/).pop(), 5000);
  } catch (e) { if (box) box.innerHTML = `<div class="small warn" style="margin-top:6px" role="alert">${esc(errText(e, "video"))}</div>`; if (!cancel.on) { toast("Üretilemedi: " + errText(e, "video"), 8000); try { window.db.logError("ekran", e.stack || String(e)); } catch (x) {} } }
  finally { EBUSY = false; }
}
/** canlı ekran: PC'ye bağlı ikinci monitörde video üretmeden oynatır; saatler dakikada bir yenilenir */
let ESEQ = null;
async function eLive() {
  clearTimeout(ESEQ); const Q = EST().seq; if (Q && Q.on && (Q.items || []).length) return eLiveSeq(0, true);
  const cfg = eCfg(); if (!(cfg.films.length || (cfg.vz && cfg.vz.films.length))) return toast(cfg.tpl === "program" ? "Vizyon programında seans yok" : "Film seçin");
  cfg.live = true; const r = await window.db.liveOpen(cfg); toast(r.ext ? "Canlı ekran ikinci monitörde açıldı (Esc: tam ekrandan çık)" : "İkinci monitör yok; pencere bu ekranda açıldı (F11: tam ekran)", 5000);
  clearInterval(ELIVE); ELIVE = setInterval(async () => { if (!(await window.db.liveIsOpen())) return clearInterval(ELIVE); window.db.liveUpdate(eCfg({ live: true })); }, 60000);
}
/** v5.9 CE5: canlı ekran sırası; her adımda tek sahne açılır (önceki kapanır), saatler dakikada bir yenilenir */
async function eLiveSeq(i, first) {
  const Q = EST().seq, L = eSeqActive((Q && Q.items) || []); if (!Q || !Q.on || !L.length) return;
  if (!first && !(await window.db.liveIsOpen())) return; const x = L[i % L.length], cfg = eSeqCfg(x);
  const r = await window.db.liveOpen(cfg); if (first) toast(`Canlı ekran sırası başladı (${L.length} adım)` + (r.ext ? " · ikinci monitörde" : " · F11: tam ekran"), 5000);
  clearInterval(ELIVE); ELIVE = setInterval(async () => { if (!(await window.db.liveIsOpen())) { clearInterval(ELIVE); clearTimeout(ESEQ); return; } window.db.liveUpdate(eSeqCfg(x)); }, 60000);
  ESEQ = setTimeout(() => eLiveSeq(i + 1), Math.max(10, +x.sec || 60) * 1000);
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
    // v5.9 PF5: seçili tasarımın çizim hızı (60 kare, fragmanlar oynarken)
    let sp = null; try { const c = eCfg(); if (eHas(c)) { const S = await EM.scene(c, eHost()); await S.start(); const t1 = performance.now(); for (let i = 0; i < 60; i++) S.draw(i / 30); sp = (performance.now() - t1) / 60; S.stop(); } } catch (e) { sp = null; }
    const rec = !a ? "Bu bilgisayarda video üretilemez; PNG / JPG afiş üretebilirsiniz." : a.fps >= 75 ? "1080p rahat: fragman ızgarası dahil tüm şablonlar." : a.fps >= 40 ? "1080p olur; 9'lu ızgarada 720p önerilir." : b && b.fps >= 40 ? "720p önerilir; video gerçek süresinde hazırlanır." : "Bu bilgisayar video için yavaş; afiş (PNG / JPG) ya da başka bilgisayar önerilir.";
    box.innerHTML = `<div class="sbox" style="margin-top:8px"><b>Sistem testi</b><div class="small">${esc(info.cpu || "")} · ${info.cores || "?"} çekirdek · ${info.mem || "?"} GB bellek</div>
      <div class="small">1080p kodlama: <b>${a ? a.fps + " kare/sn" : "yok"}</b> · 720p: <b>${b ? b.fps + " kare/sn" : "yok"}</b> (gerçek zaman için 30 kare/sn + fragman çözme payı gerekir)</div><div style="margin-top:6px"><b>Öneri:</b> ${rec}</div>${sp != null ? `<div class="small" style="margin-top:4px">Bu tasarımın çizimi: <b>${sp.toFixed(1)} ms / kare</b> · ${sp < 20 ? "rahat (30 kare/sn için 33 ms sınır)" : sp < 33 ? "sınırda; video yavaş üretilebilir" : "ağır: daha az fragman ya da 720p deneyin"}</div>` : ""}</div>`;
    logAct("ekran", `Sistem testi: 1080p ${a ? a.fps : 0} kare/sn, 720p ${b ? b.fps : 0} kare/sn`);
  } catch (e) { box.innerHTML = `<div class="small warn">Test yapılamadı: ${esc(e.message || e)}</div>`; } finally { EBUSY = false; }
}
/* ---------- v5.3: vizyon programı şablonu ve PDF ---------- */
function eVzOpts(E, seg) {
  const ext = E.src === "ext" && E.ext && E.ext.vizyon, L = ext ? [...E.ext.vizyon].sort((a, b) => b.a.localeCompare(a.a)) : vzProgs(), v = vzPoster(E), cur = v ? v.id : "";
  if (!L.length) return `<span>Program</span><span class="small">Vizyon programı yok. <a class="lnk" id="ek_vzo">Vizyon sekmesini aç</a></span>`;
  const p = L.find(x => x.id === cur) || L[0], days = []; for (let d = p.a; d <= p.b && days.length < 31; d = addDays(d, 1)) days.push(d);
  return `<span>Program</span><span class="inl"><select id="ek_vzp" style="max-width:240px">${L.slice(0, 30).map(x => `<option value="${x.id}" ${x.id === cur ? "selected" : ""}>${esc(vzShort(x))} ${x.a.slice(0, 4)}${x.active ? " · satışta" : ""}</option>`).join("")}</select>${ext ? "" : `<a class="lnk" id="ek_vzo">Düzenle</a>`}</span>
    <span>Gösterim</span>${seg("ek_vzm", [["hafta", "Bütün program"], ["gun", "Tek gün"]], E.vzDay === "gun" ? "gun" : "hafta")}
    ${E.vzDay === "gun" ? `<span>Gün</span><select id="ek_vzd" style="max-width:240px">${days.map(d => `<option value="${d}" ${(E.vzD && MV.covers(p, E.vzD) ? E.vzD : MV.covers(p, today()) ? today() : p.a) === d ? "selected" : ""}>${esc(longDate(d))}</option>`).join("")}</select>` : ""}
    <span class="small" style="grid-column:1/-1">Filmler, salonlar ve saatler Vizyon sekmesindeki programdan gelir; afiş / fragman gerekmez. Bütün programda gece seansları * ile işaretlenir.</span>`;
}
/** durağan görüntüyü tam sayfa PDF yapar (sayfa en boy oranı görüntüyle aynı) */
async function ePdf(r, label) {
  const W = r.d.W, H = r.d.H, wmm = W >= H ? 297 : 210, hmm = Math.round(wmm * H / W * 10) / 10;
  let bin = ""; const u = r.data; for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode.apply(null, u.subarray(i, i + 32768));
  const html = `<!doctype html><html><head><meta charset="utf-8"><style>@page{size:${wmm}mm ${hmm}mm;margin:0}html,body{margin:0}img{width:${wmm}mm;height:${hmm}mm;display:block}</style></head><body><img src="data:image/jpeg;base64,${btoa(bin)}"></body></html>`;
  return window.db.signPdf(html, label, EST().outDir || "");
}

/** v5.5: sosyal medya seçeneklerinin olayları */
function eSocBind(E, save1, pick) {
  const so = E.soc, M = E_MEDIA(), on = (sel, ev, fn) => { const el = $(sel); if (el) el[ev] = e => save1(() => fn(e.target)); };
  pick("#ek_sk", v => { so.kind = v; }); pick("#ek_ssz", v => { so.size = v; }); pick("#ek_sfm", v => { so.fmt = v; });
  // v5.9.1: televizyon kullanımı
  pick("#ek_suse", v => { so.use = v === "tv" ? "tv" : "sosyal"; if (so.use === "tv") { if (so.fmt === "pdf") so.fmt = "png"; if (so.size === "dikey" || so.size === "kare") so.size = "hikaye"; if (MANTIK.sosyal.isPortrait(so.size) && !so.rot) so.rot = "cw"; } else if (so.fmt === "mp4eski") so.fmt = "mp4"; });
  pick("#ek_srot", v => { so.rot = v; }); pick("#ek_stvs", v => { so.tvSafe = +v; }); pick("#ek_sdu", v => { so.dur = +v; });
  // v5.8.2: arka plan müziği (isteğe bağlı)
  if ($("#ek_smu")) $("#ek_smu").onclick = async () => { const r = await window.db.mediaChoose("muzik", "sosyal"); if (!r) return; if (!r.ok) return toast("Müzik alınamadı: " + errText(r.err, "disa"), 6000); save1(() => { so.music = { name: r.name, size: r.size, orig: r.orig }; }); };
  if ($("#ek_smx")) $("#ek_smx").onclick = () => { if (EAUD) { EAUD.pause(); EAUD = null; } save1(() => { so.music = null; }); };
  if ($("#ek_smp")) $("#ek_smp").onclick = () => { if (EAUD) { EAUD.pause(); EAUD = null; return; } EAUD = new Audio(medyaURL(so.music)); EAUD.play().catch(() => toast("Müzik çalınamadı")); setTimeout(() => { if (EAUD) { EAUD.pause(); EAUD = null; } }, 15000); };
  on("#ek_stt", "onchange", t => { so.title = t.value.trim().toLocaleUpperCase("tr-TR"); }); on("#ek_sbr", "onchange", t => { so.brand = t.checked; }); on("#ek_stg", "onchange", t => { so.tags = t.value.trim(); });
  on("#ek_vzp", "onchange", t => { E.vzProg = t.value; }); on("#ek_sfi", "onchange", t => { so.film = t.value; });
  on("#ek_sko", "onchange", t => { const k = $("#ek_sfi").value; if (k) (M[k] = M[k] || {}).konu = t.value.trim(); });
  // v5.9: kampanya, replik, bitiş
  const kp = () => (so.kamp = so.kamp || {}); on("#ek_kpk", "onchange", t => { kp().kick = t.value.trim(); }); on("#ek_kpt", "onchange", t => { kp().title = t.value.trim(); }); on("#ek_kps", "onchange", t => { kp().sub = t.value.trim(); });
  on("#ek_kpp", "onchange", t => { kp().price = t.value.trim(); }); on("#ek_kpx", "onchange", t => { kp().txt = t.value.trim(); }); on("#ek_ent", "onchange", t => { (so.end = so.end || {}).title = t.value.trim(); });
  if ($("#ek_rpn")) $("#ek_rpn").onclick = () => save1(() => { so.repI = (+so.repI || 0) + 1 + Math.floor(Math.random() * 37); });
  // yakında
  bind("[data-syn]", "onchange", e => save1(() => { so.soon[+e.dataset.syn].name = e.value.trim(); }));
  bind("[data-syd]", "onchange", e => save1(() => { so.soon[+e.dataset.syd].date = e.value.trim(); }));
  bind("[data-syx]", "onclick", e => save1(() => { so.soon.splice(+e.dataset.syx, 1); }));
  bind("[data-syp]", "onclick", e => { const x = so.soon[+e.dataset.syp]; if (x && x.name) eChoose(fkey(x.name), "poster"); });
  if ($("#ek_sya")) $("#ek_sya").onclick = () => save1(() => { so.soon.push({ name: "", date: "" }); });
  // etkinlik
  const ev = so.ev; on("#ek_evk", "onchange", t => { ev.kind = t.value; }); on("#ek_evt", "onchange", t => { ev.title = t.value.trim(); }); on("#ek_evs", "onchange", t => { ev.sub = t.value.trim(); });
  on("#ek_evp", "onchange", t => { ev.place = t.value.trim(); }); on("#ek_evn", "onchange", t => { ev.note = t.value.trim(); });
  bind("[data-evd]", "onchange", e => save1(() => { ev.dates[+e.dataset.evd].d = e.value; }));
  bind("[data-evh]", "onchange", e => save1(() => { const ts = String(e.value).split(/[\s,;/]+/).filter(Boolean), ok = ts.map(normT).filter(Boolean); if (ts.length > ok.length) toast("Saat biçimi: 15:00"); ev.dates[+e.dataset.evh].t = eSortT(ok).join(" "); }));
  bind("[data-evx]", "onclick", e => save1(() => { ev.dates.splice(+e.dataset.evx, 1); }));
  if ($("#ek_eva")) $("#ek_eva").onclick = () => save1(() => { const L = ev.dates[ev.dates.length - 1]; ev.dates.push({ d: L && L.d ? addDays(L.d, 1) : today(), t: L ? L.t : "" }); });
  if ($("#ek_evi")) $("#ek_evi").onclick = async () => { const r = await window.db.mediaChoose("poster", "etkinlik"); if (!r) return; if (!r.ok) return toast("Görsel alınamadı: " + errText(r.err, "disa"), 6000); save1(() => { ev.img = { name: r.name, size: r.size, orig: r.orig }; }); };
  if ($("#ek_evr")) $("#ek_evr").onclick = async () => { if (ev.img) await window.db.mediaRemove(ev.img.name); save1(() => { ev.img = null; }); };
  // v5.6: etkinlik arşivi, Yakında önerisi
  on("#ek_evl", "onchange", t => { const x = (so.evs || []).find(y => y.id === t.value); if (x) so.ev = clone(x); });
  if ($("#ek_evsv")) $("#ek_evsv").onclick = () => save1(() => { if (!so.ev.id) so.ev.id = uid("ev"); const c = clone(so.ev); so.evs = [...(so.evs || []).filter(x => x.id !== c.id), c].slice(-40); logAct("ekran", "Etkinlik arşive kaydedildi: " + c.title); toast("Etkinlik arşive kaydedildi"); });
  if ($("#ek_evnw")) $("#ek_evnw").onclick = () => save1(() => { so.ev = { ...MANTIK.sosyal.SOC_DEF().ev }; });
  if ($("#ek_evdl")) $("#ek_evdl").onclick = () => confirmBox(`"${so.ev.title}" arşivden silinsin mi?`, () => save1(() => { so.evs = (so.evs || []).filter(x => x.id !== so.ev.id); so.ev = { ...MANTIK.sosyal.SOC_DEF().ev }; }), { yes: "Sil" });
  if ($("#ek_syv")) $("#ek_syv").onclick = () => { const L = typeof pySoon === "function" ? pySoon() : []; if (!L.length) return toast("Vizyonda gelecek haftalara girilmiş yeni film yok", 4000);
    save1(() => { const have = new Set(so.soon.map(x => fkey(x.name))); so.soon = [...so.soon.filter(x => x.name), ...L.filter(x => !have.has(fkey(x.name)))].slice(0, 6); }); };
  // bayram, hatırlatma
  on("#ek_bp", "onchange", t => { so.bay.preset = t.value; so.bay.msg = ""; }); on("#ek_bm", "onchange", t => { so.bay.msg = t.value.trim(); }); on("#ek_bs", "onchange", t => { so.bay.sub = t.value.trim(); });
  on("#ek_rt", "onchange", t => { so.rem.title = t.value.trim(); }); on("#ek_rx", "onchange", t => { so.rem.text = t.value.trim(); }); on("#ek_rf", "onchange", t => { so.rem.film = t.value; });
}
