/* ===== DAVETİYE ===== */
let lastCreated = null, lastUsed = null, DFILTER = "", PERS = 1, LIMD = [], LIMH = [], CUR = null, USEN = 1;
const invByCode = c => D.invites.tickets.find(t => t.code === normCode(c));
function newCode() { const used = new Set(D.invites.tickets.map(t => t.code)), r = new Uint32Array(7);
  for (;;) { crypto.getRandomValues(r); const c = [...r].map(x => ALPHA[x % ALPHA.length]).join(""); if (!used.has(c)) return c; } }

/* ---------- oluştur ---------- */
function setPers(n) { PERS = Math.max(1, Math.min(50, n)); $("#f_persons").textContent = PERS; }
$("#pm1").onclick = () => setPers(PERS - 1); $("#pp1").onclick = () => setPers(PERS + 1);
/** n: gün sayısı ya da "m1"/"m3"/"m6" (ay; ay sonu taşmaz) ; 0 = süresiz */
function setExp(n) { if (!n || n === "0") { $("#f_expires").value = ""; return; } const m = /^m(\d+)$/.exec(n); $("#f_expires").value = m ? addMonths(today(), +m[1]) : addDays(today(), +n); }
$$("#expchips button").forEach(b => b.onclick = () => setExp(b.dataset.d));
function drawKvkkNote() { const d = ST().privacy.phoneDays; $("#kvkknote").innerHTML = ic("shield") + `<span>Telefonu yalnızca gerekliyse alın (KVKK). ${d ? `Davetiyenin işi bittikten <b>${d} gün</b> sonra telefon numarası kendiliğinden silinir.` : "Otomatik silme kapalı (Ayarlar → Yedek & Veri)."}</span>`; }
$$("#reasonchips button").forEach(b => b.onclick = () => { $("#f_reason").value = b.textContent; });
function drawLimits() {
  $("#f_days").innerHTML = `<span class="small" style="align-self:center;width:58px">Günler:</span>` + WEEK.map(d => `<button data-d="${d}" class="${LIMD.includes(d) ? "on" : ""}">${DSH[d]}</button>`).join("");
  $("#f_halls").innerHTML = `<span class="small" style="align-self:center;width:58px">Salonlar:</span>` + ST().halls.map(h => `<button data-h="${h.id}" class="${LIMH.includes(h.id) ? "on" : ""}">${esc(h.name)}</button>`).join("");
  $$("#f_days button").forEach(b => b.onclick = () => { const d = +b.dataset.d; LIMD = LIMD.includes(d) ? LIMD.filter(x => x !== d) : [...LIMD, d]; drawLimits(); });
  $$("#f_halls button").forEach(b => b.onclick = () => { const h = b.dataset.h; LIMH = LIMH.includes(h) ? LIMH.filter(x => x !== h) : [...LIMH, h]; drawLimits(); });
}
function clearForm() { ["f_name", "f_phone", "f_reason", "f_note"].forEach(i => $("#" + i).value = ""); setPers(1); setExp("m1"); LIMD = []; LIMH = []; drawLimits(); }
$("#b_clear").onclick = clearForm;
$("#b_create").onclick = () => {
  const name = $("#f_name").value.trim(), exp = $("#f_expires").value;
  if (!name) { toast("Kim adına alanını doldurun"); $("#f_name").focus(); return; }
  if (exp && exp < today()) return toast("Son kullanım tarihi geçmişte olamaz");
  D.invites.seq += 1;
  const t = { no: "DV-" + String(D.invites.seq).padStart(5, "0"), code: newCode(), name, phone: $("#f_phone").value.trim(), persons: PERS, remaining: PERS, expires: exp,
    reason: $("#f_reason").value.trim(), note: $("#f_note").value.trim(), issuedBy: $("#f_by").value.trim(), createdAt: new Date().toISOString(),
    uses: [], limit: { days: [...LIMD], halls: [...LIMH] }, cancelledAt: null, cancelReason: "" };
  D.invites.tickets.push(t); save("invites", true); logAct("davetiye", `Oluşturuldu ${t.no} ${t.code} · ${t.name} · ${t.persons} kişi`);
  lastCreated = t; $("#pv").innerHTML = invHTML(t); $("#b_print").disabled = false; $("#b_copy").disabled = false;
  toast(`Davetiye oluşturuldu · Kod: ${t.code}`); clearForm();
};
$("#b_print").onclick = () => lastCreated && printInv(lastCreated);
$("#b_copy").onclick = () => { if (lastCreated) { navigator.clipboard.writeText(lastCreated.code); toast("Kod kopyalandı: " + lastCreated.code); } };

/* ---------- kullan ---------- */
function usesHTML(t) { return (t.uses || []).length ? `<div class="uses"><b style="color:var(--mute);font-size:12px">KULLANIM GEÇMİŞİ</b>${t.uses.map(u => `<div>${dt(u.at)} · <b>${u.n} kişi</b>${u.hall ? ` · ${esc(u.hall)}` : ""}${u.time ? ` ${u.time}` : ""}${u.seats && u.seats.length ? ` · ${u.seats.join(" ")}` : ""}${u.by ? ` · ${esc(u.by)}` : ""}</div>`).join("")}</div>` : ""; }
function details(t) {
  const lim = invLimitText(t);
  return `<div class="det"><b>Bilet No</b><span>${esc(t.no)}</span><b>Kod</b><span style="font-family:monospace;font-weight:700">${esc(t.code)}</span>
<b>Kim adına</b><span>${esc(t.name)}${t.phone ? " · " + esc(t.phone) : ""}</span><b>Kişi hakkı</b><span><b style="color:inherit;font-size:20px">${t.remaining}</b>${t.remaining !== t.persons ? ` / ${t.persons} (kalan / toplam)` : ""}</span>
<b>Son kullanım</b><span>${dd(t.expires)}</span>${lim ? `<b>Kısıt</b><span>${esc(lim)}</span>` : ""}<b>Neden</b><span>${esc(t.reason) || "—"}</span>
${t.note ? `<b>Not</b><span>${esc(t.note)}</span>` : ""}<b>Oluşturma</b><span>${dt(t.createdAt)}${t.issuedBy ? " · " + esc(t.issuedBy) : ""}</span>
${t.cancelledAt ? `<b>İptal</b><span>${dt(t.cancelledAt)}${t.cancelReason ? " · " + esc(t.cancelReason) : ""}</span>` : ""}</div>${usesHTML(t)}`;
}
function showRes(cls, icon, title, why, t, extra) { const r = $("#res"); r.className = "result show " + cls; r.innerHTML = `<div class="rbig">${ic(icon)} ${title}</div>${why ? `<div class="why">${why}</div>` : ""}${t ? details(t) : ""}${extra || ""}`; }
function check(code) {
  lastUsed = null; $("#b_uprint").disabled = true; const c = normCode(code ?? $("#u_code").value);
  const t = c.length >= 4 && invByCode(c); CUR = t || null;
  if (!t) { $("#upv").innerHTML = '<div class="small c">—</div>'; return showRes("bad", "x", "GEÇERSİZ KOD", "Bu kodla oluşturulmuş bir davetiye bulunamadı. Kodu kontrol edin ya da isim/telefonla arayın."); }
  const st = invStatus(t); $("#upv").innerHTML = t.uses.length && t.remaining <= 0 ? usedHTML(t) : invHTML(t);
  if (st === "kullanildi") return showRes("bad", "x", "BİLET DAHA ÖNCE KULLANILMIŞ", `Son kullanım: ${dt(t.uses[t.uses.length - 1].at)}`, t);
  if (st === "suresi_doldu") return showRes("warnr", "clock", "KULLANIM SÜRESİ DOLMUŞ", `Son kullanım tarihi ${dd(t.expires)} idi.`, t);
  if (st === "iptal") return showRes("bad", "x", "BİLET İPTAL EDİLMİŞ", `${dt(t.cancelledAt)} tarihinde iptal edildi.`, t);
  const L = t.limit || {}, dayBad = L.days && L.days.length && !L.days.includes(dow(today()));
  USEN = t.remaining;
  showRes(dayBad ? "warnr" : "info", dayBad ? "warn" : "check", dayBad ? "BUGÜN İÇİN GEÇERLİ DEĞİL" : "GEÇERLİ BİLET", dayBad ? `Bu davetiye yalnızca şu günlerde geçerli: ${WEEK.filter(d => L.days.includes(d)).map(d => DAYS[d]).join(", ")}. Yine de kullanabilirsiniz.` : "Bilgileri müşteriyle kontrol edin, kaç kişinin gireceğini seçin.", t,
    `<div class="usebox"><span style="font-weight:700">Kaç kişi giriyor?</span><div class="pers"><button id="un_m" aria-label="Azalt">−</button><b id="un_v">${USEN}</b><button id="un_p" aria-label="Artır">+</button></div><span class="small">(kalan ${t.remaining})</span></div>
     <div class="actions"><button class="btn green" id="b_seat" style="height:52px;font-size:17px">${ic("ticket")}<span id="b_seat_t"></span></button><button class="btn" id="b_use" style="height:52px">Sadece kullan (fişsiz)</button><button class="btn" id="b_cancelChk">Vazgeç</button></div>
     <div class="hint">"Koltuk fişi kes" ile hak, satış ekranında fiş basılınca düşülür; vazgeçerseniz davetiye kullanılmamış kalır. "Sadece kullan" hakkı hemen düşer.</div>`);
  const upd = () => { $("#un_v").textContent = USEN; $("#b_seat_t").textContent = `Koltuk fişi kes (${USEN} kişi)`; }; upd();
  $("#un_m").onclick = () => { USEN = Math.max(1, USEN - 1); upd(); }; $("#un_p").onclick = () => { USEN = Math.min(t.remaining, USEN + 1); upd(); };
  $("#b_seat").onclick = () => toSeat(t, Math.min(USEN, t.remaining));
  $("#b_use").onclick = () => useInv(t);
  $("#b_cancelChk").onclick = () => { $("#res").className = "result"; $("#u_code").value = ""; $("#u_code").focus(); };
}
/** koltuk fişine geç: hak henüz düşülmez (bekleyen davetiye) */
function toSeat(t, n) {
  S.sel.clear(); resetCounts(); S.dav = n; S.davCode = t.code; S.davPend = { code: t.code, by: $("#u_by").value.trim() };
  if (t.limit && t.limit.halls && t.limit.halls.length && !t.limit.halls.includes(S.hall)) { S.hall = t.limit.halls[0]; S.time = nextTime(); }
  fixCounts(); $("#res").className = "result"; $("#u_code").value = ""; go("satis"); toast(`Davetiye ${t.code}: ${n} koltuk seçin`);
}
function useInv(t) {
  if (invStatus(t) === "kullanildi" || invStatus(t) === "iptal") return check(t.code);
  const n = Math.min(USEN, t.remaining), u = { at: new Date().toISOString(), by: $("#u_by").value.trim(), n, hall: "", time: "", seats: [] };
  t.uses.push(u); t.remaining -= n; save("invites", true); logAct("davetiye", `Kullanıldı ${t.code} · ${n} kişi (koltuk fişsiz)${t.remaining ? ` (kalan ${t.remaining})` : ""}`);
  lastUsed = t; $("#upv").innerHTML = usedHTML(t); $("#b_uprint").disabled = false;
  showRes("ok", "check", "BİLET BAŞARIYLA KULLANILDI", t.remaining ? `${n} kişilik giriş onaylandı. Kalan hak: ${t.remaining} kişi — kod kalan hak için geçerli.` : `${n} kişilik giriş onaylandı. Kod artık geçersiz.`, t);
  $("#u_code").value = ""; if ($("#u_find").value.trim()) $("#u_find").oninput();
}
$("#b_check").onclick = () => check(); $("#u_code").onkeydown = e => { if (e.key === "Enter") check(); };
$("#b_uprint").onclick = () => lastUsed && printInv(lastUsed, true);
$("#u_find").oninput = () => {
  const q = trLow($("#u_find").value.trim()), qd = q.replace(/\D/g, "");
  const r = q.length < 2 ? [] : D.invites.tickets.filter(t => trLow(t.name).includes(q) || (qd.length >= 3 && String(t.phone || "").replace(/\D/g, "").includes(qd))).slice(-30).reverse();
  $("#u_found").innerHTML = `<div class="found">${r.map(t => `<button data-c="${t.code}"><b>${esc(t.name)}</b>${t.phone ? " · " + esc(t.phone) : ""} · ${t.code} · ${t.remaining}/${t.persons} kişi · <span class="pill p-${invStatus(t)}">${STL[invStatus(t)]}</span></button>`).join("") || (q.length >= 2 ? `<span class="small">Bulunamadı</span>` : "")}</div>`;
  $$("#u_found button").forEach(b => b.onclick = () => { $("#u_code").value = b.dataset.c; check(b.dataset.c); });
};

/* ---------- kayıt ---------- */
function drawInv() {
  const L = D.invites.tickets, c = { all: L.length, gecerli: 0, kismi: 0, kullanildi: 0, suresi_doldu: 0, iptal: 0 }; L.forEach(t => c[invStatus(t)]++);
  $("#dstats").innerHTML = [["", "Toplam", c.all], ["gecerli", "Geçerli", c.gecerli], ["kismi", "Kısmen kullanıldı", c.kismi], ["kullanildi", "Kullanıldı", c.kullanildi], ["suresi_doldu", "Süresi doldu", c.suresi_doldu], ["iptal", "İptal", c.iptal]]
    .map(([k, l, n]) => `<div data-f="${k}" class="click ${DFILTER === k ? "on" : ""}"><b>${n}</b><span>${l}</span></div>`).join("");
  $$("#dstats div").forEach(d => d.onclick = () => { DFILTER = d.dataset.f; drawInv(); });
  const q = trLow($("#q").value.trim());
  const rows = [...L].reverse().filter(t => (!DFILTER || invStatus(t) === DFILTER) && (!q || trLow([t.no, t.code, t.name, t.phone, t.reason, t.note, t.issuedBy].join(" ")).includes(q)));
  $("#dcnt").textContent = `${rows.length} kayıt`;
  $("#dtb").innerHTML = rows.slice(0, 600).map(t => { const st = invStatus(t), lim = invLimitText(t), lu = t.uses[t.uses.length - 1];
    return `<tr><td>${esc(t.no)}</td><td class="code">${esc(t.code)}</td><td>${esc(t.name)}${t.phone ? `<div class="small">${esc(t.phone)}</div>` : ""}</td><td>${t.remaining !== t.persons ? `${t.remaining}/` : ""}${t.persons}</td><td>${dd(t.expires)}</td>
<td>${esc(t.reason)}${lim ? `<div class="small">${esc(lim)}</div>` : ""}${t.note ? `<div class="small">${esc(t.note)}</div>` : ""}</td><td>${dt(t.createdAt)}${t.issuedBy ? `<div class="small">${esc(t.issuedBy)}</div>` : ""}</td>
<td><span class="pill p-${st}">${STL[st]}</span>${lu ? `<div class="small">${dt(lu.at)}</div>` : ""}</td>
<td style="white-space:nowrap">${t.uses.length ? `<a class="lnk" data-h="${t.code}">Geçmiş</a>` : ""}${st !== "iptal" ? `<a class="lnk" data-p="${t.code}">Yazdır</a>` : ""}${st === "gecerli" || st === "kismi" ? `<a class="lnk" data-x="${t.code}" style="color:#c8102e">İptal</a>` : ""}</td></tr>`; }).join("")
    || `<tr><td colspan="9" class="small" style="padding:20px;text-align:center">Kayıt yok</td></tr>`;
  $$("#dtb [data-p]").forEach(a => a.onclick = () => { const t = invByCode(a.dataset.p); printInv(t, t.remaining <= 0); });
  $$("#dtb [data-h]").forEach(a => a.onclick = () => { const t = invByCode(a.dataset.h); modal(`<div class="mh"><b>${esc(t.no)} · ${esc(t.code)} · ${esc(t.name)}</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>${details(t)}`, 680); });
  $$("#dtb [data-x]").forEach(a => a.onclick = () => confirmBox(`${a.dataset.x} kodlu davetiye iptal edilsin mi?`, why => { const t = invByCode(a.dataset.x); t.cancelledAt = new Date().toISOString(); t.cancelReason = why || ""; save("invites", true);
    logAct("davetiye", `İptal ${t.code}${why ? " — " + why : ""}`); toast("Davetiye iptal edildi"); drawInv(); }, { yes: "İptal et", input: true, placeholder: "İptal nedeni (isteğe bağlı)" }));
}
$("#q").oninput = drawInv;
