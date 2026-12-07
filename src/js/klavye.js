/* ===== KLAVYE, EKRAN OKUYUCU ve YAZI BOYUTU (v5.2) =====
   · Düğme gruplarında yön tuşları (salon, seans, gün, tarife, ödeme, sayaçlar, sekmeler…): odak taşınır, Enter / Boşluk seçer
   · Sayaçta + / − tuşları · Ctrl+1…9 sekmeler · F6 / Shift+F6 satış ekranında bölgeler arası
   · Ctrl + / Ctrl − / Ctrl 0 yazı boyutu (%90–130) · announce(): ekran okuyucuya kısa bildirim */
const ARROW_SEL = "#salons, #times, #sdays, #dayb, #payseg, #nseg, .seg, .modes, #kper, .chips, .allt, #counters, #nav, .blkbar, [data-arrows]";
const btnVisible = b => !b.disabled && b.getClientRects().length > 0 && getComputedStyle(b).visibility !== "hidden";
/** yön tuşuyla gidilecek düğme: sol / sağ sırayla, yukarı / aşağı en yakın alt / üst satırdaki */
function arrowNext(cur, list, key) {
  const i = list.indexOf(cur), n = list.length; if (!n) return null;
  if (key === "Home") return list[0]; if (key === "End") return list[n - 1];
  if (key === "ArrowLeft") return list[(i - 1 + n) % n]; if (key === "ArrowRight") return list[(i + 1) % n];
  const r = cur.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2, dir = key === "ArrowDown" ? 1 : -1;
  const C = list.filter(b => b !== cur).map(b => { const q = b.getBoundingClientRect(); return { b, dy: (q.top + q.height / 2 - cy) * dir, dx: Math.abs(q.left + q.width / 2 - cx) }; }).filter(x => x.dy > r.height / 2);
  if (!C.length) return list[(i + dir + n) % n];
  const row = Math.min(...C.map(x => x.dy)); return C.filter(x => x.dy <= row + r.height / 2).sort((a, b) => a.dx - b.dx)[0].b;
}
document.addEventListener("keydown", e => {
  const t = e.target; if (e.ctrlKey || e.altKey || e.metaKey || !t || t.tagName !== "BUTTON" || t.closest("#mapbox")) return;
  const box = t.closest(ARROW_SEL); if (!box) return;
  if (box.id === "counters" && (e.key === "+" || e.key === "-")) {          // sayaç: + / − odaktaki satırı değiştirir
    const row = t.closest(".cnt"); if (!row) return; e.preventDefault();
    const b = row.querySelector(`button[data-d="${e.key === "+" ? 1 : -1}"]`), c = b && b.dataset.c; if (!b) return; b.click();
    const again = $(`#counters button[data-c="${c}"][data-d="${t.dataset.d}"]`); if (again) again.focus();
    const v = $("#v_" + c); if (v) announce(`${row.querySelector(".nm").firstChild.textContent.trim()}: ${v.textContent}`); return;
  }
  if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(e.key)) return;
  const list = [...box.querySelectorAll("button")].filter(b => btnVisible(b) && b.closest(ARROW_SEL) === box);
  const nx = arrowNext(t, list, e.key); if (!nx || nx === t) return;
  e.preventDefault(); nx.focus();
});
/* Ctrl+1…9: görünen sekmeler sırayla */
document.addEventListener("keydown", e => {
  if (!e.ctrlKey || e.altKey || e.shiftKey || e.metaKey || !/^[1-9]$/.test(e.key) || $$(".modal.on").length) return;
  const tabs = [...$$("#nav button[data-tab]")].filter(b => b.style.display !== "none"), b = tabs[+e.key - 1]; if (!b) return;
  e.preventDefault(); go(b.dataset.tab); announce(`${b.textContent.trim()} açıldı`);
});
/* F6 / Shift+F6: satış ekranında bölgeler arası */
const SALE_REGIONS = [["#salons", "Salon"], ["#times", "Seans"], ["#mapbox", "Koltuk haritası"], ["#counters", "Bilet sayısı"], ["#payseg", "Ödeme"], ["#print", "Fiş yazdır"]];
function focusRegion(sel) {
  const el = $(sel); if (!el || !el.getClientRects().length) return false;
  if (el.tagName === "BUTTON") { if (el.disabled) return false; el.focus(); return true; }
  const f = el.querySelector('[tabindex="0"]') || el.querySelector("button.on") || [...el.querySelectorAll("button")].find(btnVisible);
  if (!f) return false; f.focus(); return true;
}
document.addEventListener("keydown", e => {
  if (e.key !== "F6" || !$("#satis.on") || $$(".modal.on").length) return; e.preventDefault();
  const a = document.activeElement, n = SALE_REGIONS.length, cur = SALE_REGIONS.findIndex(([s]) => a && a.closest && a.closest(s));
  for (let k = 1; k <= n; k++) { const j = ((cur < 0 ? (e.shiftKey ? 0 : -1) : cur) + (e.shiftKey ? -k : k) + n * 2) % n; if (focusRegion(SALE_REGIONS[j][0])) { announce(SALE_REGIONS[j][1]); return; } }
});
/* yazı boyutu: pencere yakınlaştırması (%90–130), ayarlarla saklanır */
const TEXT_SCALES = [90, 100, 110, 120, 130];
function applyTextScale() { const v = (D && D.settings && ST().ui.textScale) || 100; try { window.db.setZoom(v / 100); } catch (e) {} }
function setTextScale(v) { v = Math.max(90, Math.min(130, Math.round(v / 10) * 10)); if (ST().ui.textScale === v) return; ST().ui.textScale = v; saveST(); applyTextScale(); toast(`Yazı boyutu %${v}`); }
document.addEventListener("keydown", e => {
  if (!e.ctrlKey || e.altKey || e.metaKey || !D || !D.settings) return;
  const cur = ST().ui.textScale || 100;
  if (e.key === "+" || e.key === "=") { e.preventDefault(); setTextScale(cur + 10); }
  else if (e.key === "-") { e.preventDefault(); setTextScale(cur - 10); }
  else if (e.key === "0") { e.preventDefault(); setTextScale(100); }
});

/* ---------- v5.7: kısayol kartı — üst çubuktaki "Kısayollar" ya da F12 ---------- */
const KEYS = [
  ["Satış ekranı", [["F1", "Fiş yazdır"], ["F2", "Yeni satış"], ["F3", "Seçimi temizle"], ["F4", "Fiş önizleme"], ["F5", "Son fişi tekrar yazdır"], ["F6 / Shift+F6", "Bölgeler arası geç (salon, seans, koltuk, bilet, ödeme, yazdır)"]]],
  ["Koltuk haritası", [["Yön tuşları", "Koltuklar arasında gez"], ["Enter / Boşluk", "Koltuğu seç ya da bırak"], ["Fareyle sürükle", "Birden çok koltuğu seç; Dolu işaretle modunda dolu / boş yap"]]],
  ["Düğme grupları ve sayaçlar", [["Yön tuşları", "Salon, seans, gün, tarife, ödeme ve sekmelerde gez"], ["Home / End", "Grubun ilk / son düğmesi"], ["+ / −", "Odaktaki bilet sayacını artır / azalt"]]],
  ["Genel", [["Ctrl+1 … Ctrl+9", "Üst menüdeki sekmeler sırayla"], ["Ctrl + / Ctrl − / Ctrl 0", "Yazı boyutu büyüt / küçült / %100"], ["Enter", "Yazı kutusunun yanındaki işlemi yap (Ekle, Kaydet…)"], ["Esc", "Pencereyi ya da menüyü kapat"], ["F11", "Tam ekran"], ["F12", "Bu kısayol kartı"]]]];
function showKeys() {
  closeMore();
  modal(`<div class="mh"><b>${ic("key")} Klavye kısayolları</b><button class="btn sm" onclick="closeModal()">Kapat</button></div>
    <div class="keysg">${KEYS.map(([h, L]) => `<div><h3>${esc(h)}</h3><table class="keyst">${L.map(([k, d]) => `<tr><td>${k.split(" / ").map(x => x.split(" … ").map(y => `<kbd>${esc(y)}</kbd>`).join(" … ")).join(" / ")}</td><td>${esc(d)}</td></tr>`).join("")}</table></div>`).join("")}</div>`, 860);
}
if ($("#keysBtn")) $("#keysBtn").onclick = showKeys;
document.addEventListener("keydown", e => { if (e.key !== "F12" || e.ctrlKey || e.altKey || e.shiftKey) return; e.preventDefault(); if ($("#mg.on") && $(".keysg")) return closeModal(); showKeys(); });

/* ---------- v5.4: yazı kutusunda Enter = yanındaki işlem (Ekle / Kaydet / Oluştur) ----------
   Kutunun kendi Enter davranışı varsa ona dokunulmaz. Satış ekranında, çok satırlı kutularda ve "Sil" gibi tehlikeli düğmelerde çalışmaz.
   Yerinde düzenlenen kutuda Enter değişikliği kaydeder. Diğerlerinde önce aynı satırdaki (inl / row2) kutudan sonra gelen ilk düğme; yoksa pencerede tek bir ana düğme (koyu / yeşil) varsa o. */
const ENTER_SKIP = /^(sil|kapat|vazgeç|iptal|temizle)/i;
function enterTarget(inp) {
  const ok = b => b && !b.disabled && b.offsetParent !== null && !b.classList.contains("danger") && /\p{L}/u.test(b.textContent) && !ENTER_SKIP.test(b.textContent.trim());
  if (inp.dataset.enter) { const b = document.querySelector(inp.dataset.enter); return ok(b) ? b : null; }
  const row = inp.closest(".inl, .row2");
  if (row) { const after = [...row.querySelectorAll("button")].filter(b => inp.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING); const b = after.find(ok); if (b) return b; }
  const md = inp.closest(".modal");
  if (md) { const main = [...md.querySelectorAll(".btn.dark, .btn.green")].filter(ok); if (main.length === 1) return main[0]; }
  return null;
}
document.addEventListener("keydown", e => {
  if (e.key !== "Enter" || e.shiftKey || e.ctrlKey || e.altKey || e.metaKey || e.isComposing || e.defaultPrevented) return;
  const t = e.target; if (!(t instanceof HTMLInputElement) || /^(checkbox|radio|button|submit|file|range|color)$/.test(t.type)) return;
  if (t.onkeydown || t.closest("#satis")) return;
  if (t.onchange && !t.dataset.enter) { e.preventDefault(); t.blur(); return; }   // yerinde düzenlenen kutu: Enter kaydeder
  const b = enterTarget(t); if (!b) return;
  e.preventDefault(); b.click();
});
