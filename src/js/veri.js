/* ===== VERİ TAŞIMA: ilk açılış seçimi, önizleme (veri sürümü ekranı), başka konuma kaydet / başka konumdan al ===== */
const DATA_VER = 4;                                   // bu programın kayıt biçimi
const dRange = s => s.firstDay ? `${dd(s.firstDay)} – ${dd(s.lastDay)}` : "—";
const srcLine = s => [s.version, s.cinema || s.appName, `${s.sales} satış`, `${s.invites} davetiye`, `${s.halls} salon`].filter(Boolean).join(" · ");
function lockModal(on) { $("#mg_box").dataset.lock = on ? "1" : ""; }

/** Kayıt önizleme / veri sürümü yükseltme ekranı. src: {kind, dir, name, summary}; cur: mevcut kayıt özeti (varsa). Onaylanırsa true. */
function previewData(src, cur) {
  const s = src.summary || {}, has = cur && (cur.sales || cur.invites || cur.halls);
  const vNum = parseInt(String(s.version).replace(/\D/g, ""), 10) || 0;
  const rows = [["Kayıt biçimi", x => x.version], ["Sinema", x => x.cinema || x.appName || "—"], ["Satış", x => `${x.sales}${x.refunds ? ` (${x.refunds} iade)` : ""}`], ["Satış tarihleri", dRange],
    ["Davetiye", x => x.invites], ["Salon · film", x => `${x.halls} · ${x.films}`], ["Personel · görev · liste", x => `${x.staff ?? 0} · ${x.tasks ?? 0} · ${x.lists ?? 0}`],
    ["Not · işlem kaydı", x => `${x.notes ?? 0} · ${x.log ?? 0}`], ["Anons sesi · logo", x => `${x.anons ?? 0} · ${x.logo ? "var" : "yok"}`], ["Son değişiklik", x => x.modified ? dt(x.modified) : "—"]];
  return new Promise(res => {
    modal(`<div class="mh"><b>Kayıt önizleme</b>${src.kind === "v2" ? "" : `<span class="small" style="word-break:break-all">${esc(src.dataDir || src.dir || "")}</span>`}</div>
     <table class="ed cmp"><thead><tr><th></th><th>Alınacak kayıtlar</th>${has ? "<th>Şu anki kayıtlar</th>" : ""}</tr></thead>
      <tbody>${rows.map(([l, f]) => `<tr><td class="small">${l}</td><td><b>${esc(f(s))}</b></td>${has ? `<td>${esc(f(cur))}</td>` : ""}</tr>`).join("")}</tbody></table>
     <div class="banner ${vNum && vNum < DATA_VER ? "" : "okb"}" style="margin-top:12px">${ic("update")} ${vNum && vNum < DATA_VER
       ? `Veri biçimi <b>${esc(s.version)} → v${DATA_VER}</b> olarak yükseltilecek. Satışlar, davetiyeler, ayarlar, salonlar, fiyatlar ve görevler korunur; yeni alanlar (KVKK süresi, anons kaydı, doluluk geçmişi) eklenir.`
       : vNum > DATA_VER ? `Bu kayıtlar daha yeni bir sürümle (${esc(s.version)}) oluşturulmuş. Açılabilir, ancak yeni sürümün bazı ayarları bu sürümde görünmeyebilir.`
       : `Kayıtlar aynı biçimde (v${DATA_VER}); dönüştürme gerekmiyor.`}</div>
     ${(s.broken || []).length ? `<div class="banner red" style="margin-top:8px">Okunamayan dosya: ${esc(s.broken.join(", "))}. Program açılışta bunları yedekten onarmayı dener.</div>` : ""}
     <div class="hint">${src.kind === "v2" ? "Bilgisayardaki v2 kaydına dokunulmaz; bir kopyası belleğe yazılır." : "Kaynak klasöre dokunulmaz; kayıtlar bu programın Data klasörüne kopyalanır."}
       ${has ? " <b>Şu anki kayıtların yerini alır.</b> Önce şu anki kayıtların tam kopyası Yedek klasörüne (Ice_aktarma_oncesi_…) alınır." : ""}</div>
     <div class="row2" style="margin-top:14px"><button class="btn dark big1" id="pv_ok">${ic("download")}Kayıtları al ve devam et</button><button class="btn big1" id="pv_no">Geri</button></div>`, 760);
    $("#pv_ok").onclick = () => res(true); $("#pv_no").onclick = () => res(false);
  });
}
async function doImport(src) {
  if (D && D.settings) await flushAll();
  toast("Kayıtlar aktarılıyor…", 8000);
  const r = await window.db.importData(src.kind, src.dir);
  if (!r || !r.ok) { toast("Aktarılamadı: " + errText((r && r.err) || "bilinmeyen hata", "kayit"), 6000); return false; }
  lockModal(false); closeModal(); setTimeout(() => location.reload(), 200); return true;
}

/** bulunan kayıtlar arasında en güncel (son değişiklik) ve en geniş (satış + davetiye) olan */
const srcAt = s => (s.summary && s.summary.modified) || s.at || "";
const srcSize = s => ((s.summary || {}).sales || 0) + ((s.summary || {}).invites || 0);
function bestSources(list) {
  if (!list.length) return { newest: null, widest: null };
  const newest = [...list].sort((a, b) => srcAt(b).localeCompare(srcAt(a)) || srcSize(b) - srcSize(a))[0];
  const widest = [...list].sort((a, b) => srcSize(b) - srcSize(a) || srcAt(b).localeCompare(srcAt(a)))[0];
  return { newest, widest: srcSize(widest) > srcSize(newest) ? widest : newest };
}
/** Kayıt klasörü boşken (v5.4): 1) bu bilgisayardaki kayıtla devam · 2) kayıt aktar · 3) sıfırdan · 4) sıfırdan, adım adım kurulum.
    Sıfırdan seçilince "quick" ya da "guide" ile çözülür; aktarımda sayfa yenilenir. v2 kayıtları burada sorulmaz. */
function startChooser(sources) {
  return new Promise(res => {
    const list = sources.filter(s => s.kind === "dir" || s.kind === "pc"), { newest, widest } = bestSources(list);
    const label = s => s.kind === "pc" ? `saatlik yedek: ${esc(s.name)}` : `"${esc(s.name)}" klasörü`;
    const card = (s, title, tag) => `<button class="sc ${tag ? "rec" : ""}" data-i="${list.indexOf(s)}">${ic("repeat")}<div><b>${title}</b>
      <span>${label(s)} · ${esc(srcLine(s.summary || {}))}${srcAt(s) ? ` · son değişiklik ${dt(srcAt(s))}` : ""}</span>${tag ? `<em>${tag}</em>` : ""}</div></button>`;
    const others = list.filter(s => s !== newest && s !== widest);
    const draw = () => {
      lockModal(true);
      modal(`<div class="mh"><b>Hoş geldiniz — nasıl başlayalım?</b></div>
       <div class="small">Bu programın kayıt klasörü (Data) boş. Bu bilgisayarda bulunan kayıtla devam edebilir, başka bir yerden kayıt aktarabilir ya da sıfırdan başlayabilirsiniz.</div>
       <div class="startc">
        ${newest ? (newest === widest ? card(newest, "Bu bilgisayardaki kayıtla devam et", "Önerilen")
          : card(newest, "Bu bilgisayardaki en güncel kayıtla devam et", "En güncel") + card(widest, "Bu bilgisayardaki en geniş kayıtla devam et", "En çok kayıt")) : ""}
        ${others.length ? `<details class="sco"><summary>Bulunan diğer kayıtlar (${others.length})</summary>${others.map(s => card(s, "Bu kayıtla devam et", "")).join("")}</details>` : ""}
        <button class="sc" id="st_pick">${ic("download")}<div><b>Kayıt aktar…</b><span>Ayarlar'daki "Başka konumdan kayıt al" ile aynı: dışa aktarılmış klasör, başka bellekteki program klasörü ya da Data klasörü</span></div></button>
        <button class="sc" id="st_new">${ic("plus")}<div><b>Sıfırdan başla</b><span>Kısa kurulum: sinema adı, örnek salonlar ve yazdırma tek ekranda sorulur</span></div></button>
        <button class="sc" id="st_guide">${ic("list")}<div><b>Sıfırdan, adım adım kurulum</b><span>Yeni işletme için 9 adım: işletme bilgileri, logo, salonlar, koltuk tipleri, fiyatlar, yazdırma, modüller, yedek ve ilk vizyon programı. Her adım sonraya bırakılabilir.</span></div></button>
       </div>`, 760);
      document.querySelectorAll("#mg .sc[data-i]").forEach(b => b.onclick = async () => { const s = list[+b.dataset.i]; if (await previewData(s)) { if (!await doImport(s)) draw(); } else draw(); });
      $("#st_pick").onclick = async () => { const s = await window.db.pickDataDir(); if (!s) return; if (s.err) return toast(s.err, 6000); if (await previewData(s)) { if (!await doImport(s)) draw(); } else draw(); };
      $("#st_new").onclick = () => { lockModal(false); closeModal(); res("quick"); };
      $("#st_guide").onclick = () => { lockModal(false); closeModal(); res("guide"); };
    };
    draw();
  });
}

/* ---------- Ayarlar → Yedek & Veri: başka konuma kaydet / başka konumdan al ---------- */
async function exportDataUI() {
  await flushAll(); await window.db.backupNow();
  const r = await window.db.exportData(); if (!r) return;
  if (r.ok) { toast("Kayıtlar kaydedildi: " + r.path, 6000); logAct("dışa aktarma", `Tüm kayıtlar kaydedildi: ${r.path}`); } else toast("Kaydedilemedi: " + errText(r.err, "disa"), 6000);
}
async function importDataUI() {
  const s = await window.db.pickDataDir(); if (!s) return; if (s.err) return toast(s.err, 6000);
  await flushAll(); const cur = await window.db.currentSummary();
  if (await previewData(s, cur)) await doImport(s); else closeModal();
}
