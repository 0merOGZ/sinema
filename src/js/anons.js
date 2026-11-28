/* ===== ANONS (seans saatlerinde otomatik "film başlıyor" anonsu) ===== */
const AN = { played: new Set(), queue: [], busy: false, urls: {}, logs: [] };
const LATE_MIN = 3;
const ANS = () => ST().anons;
const anSalon = hid => ANS().salons[hid] || (ANS().salons[hid] = { active: true, fileName: "", off: [] });
const anTime = t => fromMin(toMin(t) - (ANS().offset || 0));
/* anonsun iş günü içindeki sırası: seansın sırasından "dk önce" çıkarılır (04:00 seansının 03:55 anonsu günün başında kalır) */
/* iş gününün başından öne taşamaz: 04:00 seansının "5 dk önce" anonsu 04:00'te çalar */
const anOrder = t => Math.max((ST().businessDayHour ?? 4) * 60, seansOrder(t) - (ANS().offset || 0));
/* çalınan anonslar ayarlarda saklanır: program gün içinde yeniden açılırsa aynı anons tekrar çalmaz */
function anRestore() { const A = ANS(); AN.played = new Set(A.playedDay === today() ? A.played || [] : []); }
function anMark(id) { AN.played.add(id); const A = ANS(), day = today(); if (A.playedDay !== day) { A.playedDay = day; A.played = []; } A.played = [...AN.played].filter(x => x.startsWith(day + "|")); saveST(); }
function anLog(msg) { const d = new Date(); AN.logs.unshift(`${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}  ${msg}`); AN.logs = AN.logs.slice(0, 200); if ($("#anlog")) $("#anlog").textContent = AN.logs.join("\n"); }
async function anUrl(hid) { if (AN.urls[hid] === undefined) AN.urls[hid] = await window.db.anonsUrl("salon_" + hid); return AN.urls[hid]; }
function anEnqueue(hid, label) { AN.queue.push({ hid, label }); if (!AN.busy) anNext(); }
async function anNext() {
  const it = AN.queue.shift(); if (!it) { AN.busy = false; return; } AN.busy = true;
  const h = hallById(it.hid), url = await anUrl(it.hid), p = $("#anplayer");
  if (!url) { anLog(`⚠ ${h ? h.name : it.hid} ${it.label}: ses dosyası seçilmemiş`); return anNext(); }
  p.src = url; p.volume = ANS().volume ?? 1;
  p.onended = p.onerror = () => setTimeout(anNext, 1500);
  try { await p.play(); anLog(`▶ ${h ? h.name : ""} anonsu çalındı (${it.label})`); } catch (e) { anLog(`⚠ ${h ? h.name : ""}: ses çalınamadı (${e && e.name || "hata"})`); setTimeout(anNext, 500); }
}
function anTick() {
  if (!D) return; const now = nowOrder() + new Date().getSeconds() / 60, day = today();
  let best = null;
  for (const h of ST().halls) { const s = anSalon(h.id); if (!s.active) continue;
    for (const x of seansList(h.id)) { if ((s.off || []).includes(x.t)) continue; const m = anOrder(x.t), id = `${day}|${h.id}|${x.t}`, diff = now - m;
      if (ANS().master && diff >= 0 && diff < LATE_MIN && !AN.played.has(id)) { anMark(id); anEnqueue(h.id, x.t); }
      if (m >= Math.floor(now) && !AN.played.has(id) && (!best || m < best.m)) best = { m, h, t: x.t }; } }
  if ($("#an_next")) $("#an_next").textContent = !ANS().master ? "Anons kapalı" : best ? `${best.h.name} · ${best.t}${ANS().offset ? ` (anons ${anTime(best.t)})` : ""} — ${best.m - Math.floor(now) <= 0 ? "şimdi" : best.m - Math.floor(now) < 60 ? best.m - Math.floor(now) + " dk sonra" : Math.floor((best.m - Math.floor(now)) / 60) + " sa " + ((best.m - Math.floor(now)) % 60) + " dk sonra"}` : "Bugün başka anons yok";
  if ($("#anons.on") && new Date().getSeconds() === 0) drawAnonsChips();
}
function drawAnonsChips() {
  const day = today(), now = nowOrder();
  for (const h of ST().halls) { const el = $(`#anc_${h.id}`); if (!el) continue; const s = anSalon(h.id);
    el.innerHTML = seansList(h.id).map(x => { const id = `${day}|${h.id}|${x.t}`, off = (s.off || []).includes(x.t), done = AN.played.has(id) || anOrder(x.t) < now - LATE_MIN;
      return `<button data-t="${x.t}" class="${off ? "off" : done ? "done" : ""}" title="${off ? "Kapalı — açmak için dokunun" : "Kapatmak için dokunun"}">${x.t}</button>`; }).join("") || `<span class="small">Seans yok (Ayarlar → Film & Seans)</span>`;
    el.querySelectorAll("button").forEach(b => b.onclick = () => { const t = b.dataset.t, o = s.off = s.off || []; const i = o.indexOf(t); if (i >= 0) o.splice(i, 1); else o.push(t); saveST(); drawAnonsChips(); }); }
}
function drawAnons() {
  const A = ANS(); $("#an_vol").value = A.volume ?? 1;
  $("#an_off").innerHTML = [0, 1, 2, 3, 5, 10].map(m => `<option value="${m}" ${(A.offset || 0) === m ? "selected" : ""}>${m ? m + " dk önce" : "tam saatinde"}</option>`).join("");
  $("#an_master").textContent = A.master ? "ANONS AÇIK" : "ANONS KAPALI"; $("#an_master").classList.toggle("on", !!A.master);
  $("#angrid").innerHTML = ST().halls.map(h => { const s = anSalon(h.id); return `<div class="card"><div class="ch"><h2>${esc(h.name)}</h2><label class="small" style="display:flex;gap:6px;align-items:center"><input type="checkbox" data-aa="${h.id}" ${s.active ? "checked" : ""}> Etkin</label></div>
    <div class="file"><span class="fn">${s.fileName ? ic("music") + " " + esc(s.fileName) : "Ses dosyası seçilmedi"}</span><button class="btn sm" data-af="${h.id}">${ic("music")}Ses seç</button><button class="btn sm" data-at="${h.id}">${ic("play")}Dene</button></div>
    <div class="lbl" style="margin-bottom:6px">Anons saatleri <span style="text-transform:none;letter-spacing:0;font-weight:500">(dokun: aç/kapat)</span></div><div class="tchips" id="anc_${h.id}"></div></div>`; }).join("") || `<div class="small">Salon yok.</div>`;
  bind("[data-aa]", "onchange", e => { anSalon(e.dataset.aa).active = e.checked; saveST(); });
  bind("[data-af]", "onclick", async e => { const r = await window.db.anonsChoose("salon_" + e.dataset.af); if (r) { anSalon(e.dataset.af).fileName = r.name; AN.urls[e.dataset.af] = r.url; saveST(); anLog(`${hallById(e.dataset.af).name} için ses kaydedildi: ${r.name}`); drawAnons(); } });
  bind("[data-at]", "onclick", e => anEnqueue(e.dataset.at, "deneme"));
  drawAnonsChips(); $("#anlog").textContent = AN.logs.join("\n") || "—"; anTick();
}
$("#an_master").onclick = () => { ANS().master = !ANS().master; saveST(); anLog(ANS().master ? "Anons otomasyonu AÇILDI" : "Anons otomasyonu kapatıldı"); drawAnons(); };
$("#an_vol").oninput = e => { ANS().volume = +e.target.value; $("#anplayer").volume = ANS().volume; saveST(); };
$("#an_off").onchange = e => { ANS().offset = +e.target.value; saveST(); drawAnons(); };
