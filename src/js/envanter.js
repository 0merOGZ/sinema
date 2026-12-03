/* ===== VERİ ENVANTERİ ve GÜVENLİ SİLME (Ayarlar → Yedek & Veri, Satış Kayıt → "Bu dönemi kalıcı sil")
   Silme kuralları: yalnızca geçmiş günler (bugün ve ileri tarihli kayıtlar silinmez) · önce tam kopya (Yedek\Silme_oncesi_…)
   · ikinci onay: silinecek kayıt sayısı yazılır · işlem geçmişine yazılır · işlem geçmişi (log) silinemez. */
const DEL_CATS = {
  sales: { name: "Satışlar (iade ve değişimler dahil)", why: "Kasa, rapor, iade ve değişim için; muhasebe denetiminde istenebilir." },
  fb: { name: "Çözülmüş şikayet ve tavsiyeler", why: "Çözüm takibi ve rapor için. Açık şikayetler silinmez." },
  inv: { name: "İşi biten davetiyeler (kullanıldı, süresi doldu, iptal)", why: "Davetiye kullanım raporu ve kod doğrulaması için. Geçerli davetiyeler silinmez." },
  closes: { name: "Kapanış kayıtları (kasa sayımı)", why: "Gün / vardiya kapanışlarının ve kasa farklarının geçmişi." },
  lists: { name: "Bitmiş görev listeleri", why: "Adil dağıtımın geçmişi. Süren ve gelecek listeler silinmez." },
};
const invEnd = t => (t.cancelledAt ? bdayOf(new Date(t.cancelledAt)) : "") || ((t.uses || []).length ? bdayOf(new Date(t.uses[t.uses.length - 1].at)) : "") || t.expires || String(t.createdAt || "").slice(0, 10);
/** silinecekler: kategori + gün aralığı (bitiş en geç dün) → { list, n, extra } */
function delPick(cat, a, b) {
  const last = addDays(today(), -1); b = !b || b > last ? last : b; a = a || "0000-00-00"; const inR = d => !!d && d >= a && d <= b;
  if (a > b) return { list: [], n: 0, a, b };
  if (cat === "sales") { const list = SALES().filter(s => inR(s.bday) && (!s.at || bdayOf(new Date(s.at)) <= b)); return { list, n: list.length, a, b, sum: list.filter(s => !s.refundedAt).reduce((x, s) => x + (+s.total || 0), 0) }; }
  if (cat === "fb") { const list = (D.sales.fb || []).filter(f => f.status === "cozuldu" && inR(fbDay(f))); return { list, n: list.length, a, b }; }
  if (cat === "inv") { const list = D.invites.tickets.filter(t => ["kullanildi", "suresi_doldu", "iptal"].includes(invStatus(t)) && inR(invEnd(t))); return { list, n: list.length, a, b }; }
  if (cat === "closes") { const list = (D.sales.closes || []).filter(c => inR(c.day)); return { list, n: list.length, a, b }; }
  if (cat === "lists") { const T = D.tasks || {}; const list = (T.lists || []).filter(L => L.to <= b && L.from >= a); return { list, n: list.length, a, b }; }
  return { list: [], n: 0, a, b };
}
/** seçilenleri siler; döner: kaydedilecek bölümler */
function delApply(cat, P) {
  const rm = new Set(P.list);
  if (cat === "sales") {
    D.sales.sales = SALES().filter(s => !rm.has(s)); const days = new Set(P.list.map(s => s.bday));
    for (const o of [D.sales.occupied, D.sales.occHist]) if (o && typeof o === "object") for (const k of Object.keys(o)) if (days.has(k.slice(0, 10)) && k.slice(0, 10) <= P.b) delete o[k];
    return ["sales"];
  }
  if (cat === "fb") { D.sales.fb = D.sales.fb.filter(f => !rm.has(f)); return ["sales"]; }
  if (cat === "closes") { D.sales.closes = D.sales.closes.filter(c => !rm.has(c)); return ["sales"]; }
  if (cat === "inv") { D.invites.tickets = D.invites.tickets.filter(t => !rm.has(t)); return ["invites"]; }
  if (cat === "lists") { D.tasks.lists = D.tasks.lists.filter(L => !rm.has(L)); return ["tasks"]; }
  return [];
}
const rangeTxt = (a, b) => `${a && a > "0000-00-00" ? dd(a) : "ilk kayıt"} – ${dd(b)}`;

function deleteDialog(o = {}) {
  let cat = o.cat || "sales", a = o.a || "", b = o.b || addDays(today(), -1);
  const draw = () => {
    const P = delPick(cat, a, b);
    modal(`<div class="mh"><b>Kayıt sil</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
      ${alertBox("warn", `Silme kalıcıdır. Önce tüm kayıtların bir kopyası <b>Yedek</b> klasörüne alınır; yanlışlıkla silinirse Ayarlar → Yedek & Veri → Yedekten geri yükle ile dönülebilir. Bugünün ve ileri tarihli kayıtlar silinmez; işlem geçmişi silinemez.`)}
      <div class="det" style="grid-template-columns:150px 1fr;margin-top:12px"><b>Ne silinsin</b><select id="dl_c" aria-label="Silinecek kayıt türü">${Object.entries(DEL_CATS).map(([k, c]) => `<option value="${k}" ${k === cat ? "selected" : ""}>${c.name}</option>`).join("")}</select>
        <b>Gün aralığı</b><span class="inl"><input type="date" id="dl_a" value="${a}" aria-label="Başlangıç günü (boşsa ilk kayıttan)" style="width:170px;flex:none"><span>–</span><input type="date" id="dl_b" value="${P.b}" max="${addDays(today(), -1)}" aria-label="Bitiş günü (en geç dün)" style="width:170px;flex:none"><span class="small">boş başlangıç = ilk kayıttan</span></span></div>
      <div class="small" style="margin-top:6px">${esc(DEL_CATS[cat].why)}</div>
      ${alertBox(P.n ? "err" : "info", `${P.n ? `<b>${P.n}</b> kayıt silinecek (${esc(rangeTxt(P.a, P.b))})${P.sum ? ` · satış tutarı ${money(P.sum)}` : ""}${cat === "sales" ? ". Bu günlerin kapanış raporları artık bu satışları göstermez." : "."}` : P.a > P.b ? "Bugünün ve ileri tarihli kayıtlar silinmez; geçmiş bir aralık seçin." : "Bu aralıkta silinecek kayıt yok."}`, 'style="margin-top:12px"')}
      <div class="row2" style="margin-top:12px"><button class="btn danger" id="dl_go" ${P.n ? "" : "disabled"}>${ic("trash")}Sil…</button></div>`, 760);
    $("#dl_c").onchange = e => { cat = e.target.value; draw(); };
    $("#dl_a").onchange = e => { a = e.target.value; draw(); }; $("#dl_b").onchange = e => { b = e.target.value; draw(); };
    $("#dl_go").onclick = () => confirm2(P);
  };
  const confirm2 = P => {
    modal(`<div class="mh"><b>Silmeyi onaylayın</b></div>
      ${alertBox("err", `${esc(DEL_CATS[cat].name)} · ${esc(rangeTxt(P.a, P.b))}: <b>${P.n}</b> kayıt kalıcı olarak silinecek.`)}
      <label style="display:block;margin-top:12px">Onaylamak için silinecek kayıt sayısını yazın (<b>${P.n}</b>):<input id="dl_n" inputmode="numeric" autocomplete="off" style="width:140px;margin-left:8px" aria-describedby="dl_h"></label>
      <div class="small" id="dl_h" style="margin-top:6px">Silmeden önce Yedek klasörüne tam kopya alınır.</div>
      <div class="row2" style="margin-top:14px"><button class="btn" id="dl_back">Vazgeç</button><button class="btn danger" id="dl_ok" disabled>${ic("trash")}Kalıcı olarak sil</button></div>`, 620);
    const inp = $("#dl_n"); inp.focus();
    inp.oninput = () => { $("#dl_ok").disabled = inp.value.trim() !== String(P.n); };
    inp.onkeydown = e => { if (e.key === "Enter" && !$("#dl_ok").disabled) $("#dl_ok").click(); };
    $("#dl_back").onclick = draw;
    $("#dl_ok").onclick = async () => { $("#dl_ok").disabled = true;
      await flushAll(); const s = await window.db.safetyCopy("Silme_oncesi");
      if (!s || !s.ok) { toast("Silinmedi: önce alınacak kopya oluşturulamadı" + (s && s.err ? `: ${errText(s.err, "kayit")}` : ""), 7000); return draw(); }
      const parts = delApply(cat, P); for (const p of parts) await save(p, true);
      logAct("silme", `${DEL_CATS[cat].name} · ${rangeTxt(P.a, P.b)}: ${P.n} kayıt silindi (önceki hâl: Yedek\\${s.name})`); await save("log", true);
      closeModal(); toast(`${P.n} kayıt silindi. Önceki hâlin kopyası Yedek klasöründe.`, 6000);
      if ($("#skayit.on") && typeof drawRec === "function") drawRec(); if (typeof ATAB !== "undefined" && ATAB === "yedek" && $("#ayar.on")) AT.yedek(); };
  };
  draw();
}

/** Ayarlar → Yedek & Veri: hangi kayıt nerede, ne kadar, neden tutuluyor */
function inventoryBox(inv, arc, er) {
  const kb = n => n >= 1048576 ? (n / 1048576).toLocaleString("tr-TR", { maximumFractionDigits: 1 }) + " MB" : Math.max(n ? 1 : 0, Math.round(n / 1024)).toLocaleString("tr-TR") + " KB";
  const span = arr => { const L = arr.filter(Boolean).sort(); return L.length ? (L[0] === L[L.length - 1] ? dd(L[0]) : `${dd(L[0])} – ${dd(L[L.length - 1])}`) : "—"; };
  const F = inv.files || {}, fz = k => F[k] ? kb(F[k].size) : "", T = D.tasks || {}, fb = D.sales.fb || [], cl = D.sales.closes || [];
  const used = D.invites.tickets.filter(t => ["kullanildi", "suresi_doldu", "iptal"].includes(invStatus(t))).length;
  const R = [
    ["Satışlar", `${SALES().length} (${SALES().filter(s => s.refundedAt).length} iade)`, fz("sales"), span(SALES().map(s => s.bday)), DEL_CATS.sales.why, "Data\\sales.json", "sales"],
    ["Şikayet ve tavsiye", `${fb.length} (${fb.filter(f => f.status !== "cozuldu").length} açık)`, "sales.json içinde", span(fb.map(fbDay)), DEL_CATS.fb.why, "Data\\sales.json", "fb"],
    ["Kapanış kayıtları", cl.length, "sales.json içinde", span(cl.map(c => c.day)), DEL_CATS.closes.why, "Data\\sales.json", "closes"],
    ["Davetiyeler", `${D.invites.tickets.length} (${used} işi bitmiş)`, fz("invites"), span(D.invites.tickets.map(t => String(t.createdAt || "").slice(0, 10))), "Ad, kişi sayısı, kullanım; telefon KVKK süresinde silinir. " + DEL_CATS.inv.why, "Data\\invites.json", "inv"],
    ["Görev listeleri", (T.lists || []).length, fz("tasks"), span((T.lists || []).flatMap(L => [L.from, L.to])), DEL_CATS.lists.why, "Data\\tasks.json", "lists"],
    ["Personel", (T.staff || []).length, "tasks.json içinde", "—", "Görev dağıtımı için ad ve grup. Ayarlar → Görevler'den çıkarılır.", "Data\\tasks.json", ""],
    ["Notlar", Object.keys(D.notes || {}).length, fz("notes"), span(Object.keys(D.notes || {}).filter(k => k.startsWith("G:")).map(k => k.slice(2))), "Gün ve seans notları.", "Data\\notes.json", ""],
    ["Vizyon programları", VZD().progs.length, fz("vizyon"), span(VZD().progs.flatMap(p => [p.a, p.b])), "Haftalık / tek günlük vizyon: filmler, salonlar, seanslar, dosya işaretleri ve vardiya notları.", "Data\\vizyon.json", ""],
    ["İşlem geçmişi", (D.log || []).length, fz("log"), span((D.log || []).map(l => String(l.at || "").slice(0, 10))), "Kim, ne zaman, ne yaptı. Denetim için silinemez; 8000 kaydı geçince en eskiler kendiliğinden çıkar.", "Data\\log.json", ""],
    ["Ayarlar", "—", fz("settings"), "—", "Salonlar, fiyatlar, filmler, yazıcı ve ekran ayarları.", "Data\\settings.json", ""],
    ["Arşiv (geçmiş yıllar)", `${arc.reduce((x, y) => x + y.n, 0)} satış · ${arc.length} yıl`, kb(inv.arsiv ? inv.arsiv.size : 0), arc.length ? arc.map(y => y.year).sort().join(", ") : "—", "Arşivlenmiş yılların satışları. Bu ekrandan geri alınabilir.", "Data\\Arsiv", ""],
    ["Yedekler", `${inv.backup ? inv.backup.files : 0} dosya`, kb(inv.backup ? inv.backup.size : 0), "son 14 gün + 12 hafta", "Bozulma ve yanlış silmeye karşı. Kendiliğinden yenilenir.", inv.backup ? inv.backup.dir : "", ""],
    ["Bilgisayar içi yedek", `${inv.pc ? inv.pc.files : 0} dosya`, kb(inv.pc ? inv.pc.size : 0), "güncel · önceki gün · hafta", "Bellek kaybolursa diye bu bilgisayarda.", inv.pc ? inv.pc.dir : "", ""],
    ["Ekran medyası", `${inv.medya ? inv.medya.files : 0} dosya`, kb(inv.medya ? inv.medya.size : 0), "—", "Ekran stüdyosundaki afiş, fragman ve logolar.", "Medya", ""],
    ["Hata günlüğü", er.count, kb(inv.err ? inv.err.size : 0), "—", "Sorun çözmek için; kişisel kayıt içermez. Yukarıdan temizlenir.", "Data\\_hata", ""],
  ];
  return box("Veri envanteri", `<div class="tw"><table class="ed inv"><caption class="sr">Programın tuttuğu kayıtlar</caption><thead><tr><th>Kayıt</th><th>Adet</th><th>Boyut</th><th>Tarih aralığı</th><th>Neden tutuluyor</th><th>Nerede</th><th></th></tr></thead><tbody>${R.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(String(r[1]))}</td><td>${esc(r[2])}</td><td style="white-space:nowrap">${esc(r[3])}</td><td class="small">${esc(r[4])}</td><td class="small" style="word-break:break-all">${esc(r[5])}</td><td>${r[6] ? `<button class="btn sm" data-dlc="${r[6]}" aria-label="${esc(r[0])} sil">${ic("trash")}Sil…</button>` : ""}</td></tr>`).join("")}</tbody></table></div>
    <div class="hint">Program internete bağlanmaz; kayıtlar yalnızca bu klasörlerde durur. Silme: yalnızca geçmiş günler, önce tam kopya alınır, kayıt sayısı yazılarak onaylanır ve işlem geçmişine yazılır.</div>`);
}
