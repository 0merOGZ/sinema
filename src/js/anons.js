/* ===== ANONS (seans saatlerinde otomatik "film başlıyor" anonsu) ===== */
const AN = { played: new Set(), queue: [], busy: false, urls: {}, logs: [] };
const LATE_MIN = 3;
const ANS = () => ST().anons;
const anSalon = hid => ANS().salons[hid] || (ANS().salons[hid] = { active: true, fileName: "", off: [] });
const anTime = t => fromMin(toMin(t) - (ANS().offset || 0));
/* anonsun iş günü içindeki sırası: seansın sırasından "dk önce" çıkarılır (04:00 seansının 03:55 anonsu günün başında kalır) */
/* iş gününün başından öne taşamaz: 04:00 seansının "5 dk önce" anonsu 04:00'te çalar */
/* anons seansın saatine ya da (reklam + fragman süresi girildiyse) filmin başlama saatine göre */
const anBase = t => seansOrder(t) + (ANS().basis === "film" ? +ST().preShow || 0 : 0);
const anOrder = (t, off = ANS().offset || 0) => Math.max((ST().businessDayHour ?? 4) * 60, anBase(t) - off);
/** ek anonslar: bütün salonlar için ortak ses, seanstan X dk önce (ör. "15 dakika sonra film başlıyor") */
const anExtras = () => ANS().extra = ANS().extra || [];
/* çalınan anonslar ayarlarda saklanır: program gün içinde yeniden açılırsa aynı anons tekrar çalmaz */
function anRestore() { const A = ANS(); AN.played = new Set(A.playedDay === today() ? A.played || [] : []); }
function anMark(id) { AN.played.add(id); const A = ANS(), day = today(); if (A.playedDay !== day) { A.playedDay = day; A.played = []; } A.played = [...AN.played].filter(x => x.startsWith(day + "|")); saveST(); }
function anLog(msg) { const d = new Date(); AN.logs.unshift(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}  ${msg}`); AN.logs = AN.logs.slice(0, 200); if ($("#anlog")) $("#anlog").textContent = AN.logs.join("\n"); }
async function anUrl(key) { if (AN.urls[key] === undefined) AN.urls[key] = await window.db.anonsUrl(key); return AN.urls[key]; }
function anEnqueue(hid, label, key) { AN.queue.push({ hid, label, key: key || "salon_" + hid }); if (!AN.busy) anNext(); }
async function anNext() {
  const it = AN.queue.shift(); if (!it) { AN.busy = false; return; } AN.busy = true;
  const h = hallById(it.hid), url = await anUrl(it.key), p = $("#anplayer");
  if (!url) { anLog(`⚠ ${h ? h.name : it.hid} ${it.label}: ses dosyası seçilmemiş`); return anNext(); }
  p.src = url; p.volume = ANS().volume ?? 1;
  p.onended = p.onerror = () => setTimeout(anNext, 1500);
  try { await p.play(); anLog(`▶ ${h ? h.name : ""} anonsu çalındı (${it.label})`); } catch (e) { anLog(`⚠ ${h ? h.name : ""}: ses çalınamadı (${e && e.name || "hata"})`); setTimeout(anNext, 500); }
}
function anTick() {
  if (!D) return; const now = nowOrder() + new Date().getSeconds() / 60, day = today();
  let best = null;
  for (const h of ST().halls) { const s = anSalon(h.id); if (!s.active) continue;
    for (const x of seansList(h.id, day)) { if ((s.off || []).includes(x.t)) continue; const m = anOrder(x.t), id = `${day}|${h.id}|${x.t}`, diff = now - m;
      if (ANS().master && diff >= 0 && diff < LATE_MIN && !AN.played.has(id)) { anMark(id); anEnqueue(h.id, x.t); }
      if (m >= Math.floor(now) && !AN.played.has(id) && (!best || m < best.m)) best = { m, h, t: x.t };
      for (const e of anExtras()) { if (!e.active || !e.file) continue; const me = anOrder(x.t, +e.min || 0), ide = `${id}|e${e.id}`, de = now - me;
        if (ANS().master && de >= 0 && de < LATE_MIN && !AN.played.has(ide)) { anMark(ide); anEnqueue(h.id, `${x.t} · ${e.min} dk önce`, "ek_" + e.id); } } } }
  if ($("#an_next")) $("#an_next").textContent = !ANS().master ? "Anons kapalı" : best ? `${best.h.name} · ${best.t}${ANS().offset ? ` (anons ${anTime(best.t)})` : ""} — ${best.m - Math.floor(now) <= 0 ? "şimdi" : best.m - Math.floor(now) < 60 ? best.m - Math.floor(now) + " dk sonra" : Math.floor((best.m - Math.floor(now)) / 60) + " sa " + ((best.m - Math.floor(now)) % 60) + " dk sonra"}` : "Bugün başka anons yok";
  if ($("#anons.on") && new Date().getSeconds() === 0) drawAnonsChips();
}
function drawAnonsChips() {
  const day = today(), now = nowOrder();
  for (const h of ST().halls) { const el = $(`#anc_${h.id}`); if (!el) continue; const s = anSalon(h.id);
    el.innerHTML = seansList(h.id, day).map(x => { const id = `${day}|${h.id}|${x.t}`, off = (s.off || []).includes(x.t), done = AN.played.has(id) || anOrder(x.t) < now - LATE_MIN;
      return `<button data-t="${x.t}" class="${off ? "off" : done ? "done" : ""}" title="${off ? "Kapalı — açmak için dokunun" : "Kapatmak için dokunun"}">${x.t}</button>`; }).join("") || `<span class="small">Seans yok (Vizyon sekmesi)</span>`;
    el.querySelectorAll("button").forEach(b => b.onclick = () => { const t = b.dataset.t, o = s.off = s.off || []; const i = o.indexOf(t); if (i >= 0) o.splice(i, 1); else o.push(t); saveST(); drawAnonsChips(); }); }
}
function drawAnons() {
  const A = ANS(); $("#an_vol").value = A.volume ?? 1;
  $("#an_off").innerHTML = [0, 1, 2, 3, 5, 10].map(m => `<option value="${m}" ${(A.offset || 0) === m ? "selected" : ""}>${m ? m + " dk önce" : "tam saatinde"}</option>`).join("");
  $("#an_master").textContent = A.master ? "ANONS AÇIK" : "ANONS KAPALI"; $("#an_master").classList.toggle("on", !!A.master);
  const E = anExtras();
  $("#anextra").innerHTML = `<div class="ch"><h2>Ek anonslar <span class="small">(bütün salonlar için ortak ses)</span></h2><span style="flex:1"></span><button class="btn sm" id="an_beep">${ic("sound")}Ses cihazı testi</button></div>
    <div class="inl" style="margin:4px 0 10px"><span class="small">Anons zamanı:</span><select id="an_basis" aria-label="Anons neye göre"><option value="seans" ${ANS().basis !== "film" ? "selected" : ""}>seans saatine göre</option><option value="film" ${ANS().basis === "film" ? "selected" : ""}>film başlangıcına göre (seans + ${+ST().preShow || 0} dk reklam)</option></select></div>
    ${E.length ? `<table class="ed"><thead><tr><th>Etkin</th><th>Zaman</th><th>Ses</th><th></th></tr></thead><tbody>${E.map((e, i) => `<tr><td><input type="checkbox" data-ea="${i}" ${e.active ? "checked" : ""} aria-label="Etkin"></td>
      <td><select data-em="${i}" aria-label="Kaç dakika önce">${[1, 2, 3, 5, 10, 15, 20, 30].map(m => `<option value="${m}" ${+e.min === m ? "selected" : ""}>seanstan ${m} dk önce</option>`).join("")}</select></td>
      <td>${e.fileName ? ic("music") + " " + esc(e.fileName) : `<span class="small">ses seçilmedi</span>`}</td><td style="white-space:nowrap"><button class="btn sm" data-ef="${i}">${ic("music")}Ses seç</button><button class="btn sm" data-et="${i}">${ic("play")}Dene</button><button class="btn sm danger" data-exd="${i}">Sil</button></td></tr>`).join("")}</tbody></table>`
      : `<div class="small">Ek anons yok. Örneğin "Filmimiz 15 dakika sonra başlıyor" gibi genel bir kayıt ekleyebilirsiniz.</div>`}
    <div class="row2" style="margin-top:8px;max-width:360px"><button class="btn" id="an_eadd">＋ Ek anons ekle</button></div>`;
  $("#an_basis").onchange = e => { ANS().basis = e.target.value; saveST(); drawAnons(); };
  $("#an_beep").onclick = anBeep;
  $("#an_eadd").onclick = () => { E.push({ id: uid(""), min: 15, active: true, file: "", fileName: "" }); saveST(); drawAnons(); };
  bind("[data-ea]", "onchange", e => { E[+e.dataset.ea].active = e.checked; saveST(); });
  bind("[data-em]", "onchange", e => { E[+e.dataset.em].min = +e.value; saveST(); });
  bind("[data-exd]", "onclick", e => { E.splice(+e.dataset.exd, 1); saveST(); drawAnons(); });
  bind("[data-et]", "onclick", e => { const x = E[+e.dataset.et]; anEnqueue(ST().halls[0] && ST().halls[0].id, "deneme", "ek_" + x.id); });
  bind("[data-ef]", "onclick", async e => { const x = E[+e.dataset.ef], r = await window.db.anonsChoose("ek_" + x.id); if (r) { x.file = "ek_" + x.id; x.fileName = r.name; AN.urls["ek_" + x.id] = r.url; saveST(); anLog(`Ek anons sesi kaydedildi: ${r.name}`); drawAnons(); } });
  $("#angrid").innerHTML = ST().halls.map(h => { const s = anSalon(h.id); return `<div class="card"><div class="ch"><h2>${esc(h.name)}</h2><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-aa="${h.id}" ${s.active ? "checked" : ""}> Etkin</label></div>
    <div class="file"><span class="fn">${s.fileName ? ic("music") + " " + esc(s.fileName) : "Ses dosyası seçilmedi"}</span><button class="btn sm" data-af="${h.id}">${ic("music")}Ses seç</button><button class="btn sm" data-at="${h.id}">${ic("play")}Dene</button></div>
    <div class="lbl" style="margin-bottom:6px">Anons saatleri <span style="text-transform:none;letter-spacing:0;font-weight:500">(dokun: aç/kapat)</span></div><div class="tchips" id="anc_${h.id}"></div></div>`; }).join("") || `<div class="small">Salon yok.</div>`;
  bind("[data-aa]", "onchange", e => { anSalon(e.dataset.aa).active = e.checked; saveST(); });
  bind("[data-af]", "onclick", async e => { const r = await window.db.anonsChoose("salon_" + e.dataset.af); if (r) { anSalon(e.dataset.af).fileName = r.name; AN.urls["salon_" + e.dataset.af] = r.url; saveST(); anLog(`${hallById(e.dataset.af).name} için ses kaydedildi: ${r.name}`); drawAnons(); } });
  bind("[data-at]", "onclick", e => anEnqueue(e.dataset.at, "deneme"));
  drawAnonsChips(); $("#anlog").textContent = AN.logs.join("\n") || "—"; anTick();
}
/** ses cihazı testi: 1 saniyelik bip (hoparlör / ses seviyesi denemesi) */
function anBeep() {
  try { const A = new (window.AudioContext || window.webkitAudioContext)(), o = A.createOscillator(), g = A.createGain(); o.frequency.value = 880; g.gain.value = 0.25 * (ANS().volume ?? 1);
    o.connect(g); g.connect(A.destination); o.start(); setTimeout(() => { o.stop(); A.close(); }, 900); anLog("Ses cihazı testi (bip)"); } catch (e) { toast("Ses çalınamadı"); }
}
$("#an_master").onclick = () => { ANS().master = !ANS().master; saveST(); anLog(ANS().master ? "Anons otomasyonu AÇILDI" : "Anons otomasyonu kapatıldı"); drawAnons(); };
$("#an_vol").oninput = e => { ANS().volume = +e.target.value; $("#anplayer").volume = ANS().volume; saveST(); };
$("#an_off").onchange = e => { ANS().offset = +e.target.value; saveST(); drawAnons(); };
