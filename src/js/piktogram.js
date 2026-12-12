/* ===== v5: tabela piktogramları (kendi çizimimiz, 100×100, tek renk = currentColor) ===== */
const P_S = 'fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"';
const P_F = 'fill="currentColor"';
const MAN = `<circle cx="50" cy="16" r="9" ${P_F}/><path d="M37 30h26a6 6 0 0 1 6 6v26h-9v32h-8V68h-4v26h-8V62h-9V36a6 6 0 0 1 6-6z" ${P_F}/>`;
const WOMAN = `<circle cx="50" cy="16" r="9" ${P_F}/><path d="M42 30h16c4 0 6 2 7 5l9 30h-12v29h-8V72h-4v22h-8V65H30l9-30c1-3 3-5 3-5z" ${P_F}/>`;
const SLASH = `<circle cx="50" cy="50" r="42" fill="none" stroke="#c8102e" stroke-width="9"/><path d="M21 21l58 58" stroke="#c8102e" stroke-width="9"/>`;
const PICTO = {
  ok_sag: ["Ok sağ", `<path d="M12 50h66M56 26l24 24-24 24" ${P_S} stroke-width="11"/>`],
  ok_sol: ["Ok sol", `<path d="M88 50H22M44 26 20 50l24 24" ${P_S} stroke-width="11"/>`],
  ok_yukari: ["Ok yukarı", `<path d="M50 88V22M26 44l24-24 24 24" ${P_S} stroke-width="11"/>`],
  ok_asagi: ["Ok aşağı", `<path d="M50 12v66M26 56l24 24 24-24" ${P_S} stroke-width="11"/>`],
  ok_sagyukari: ["Ok sağ yukarı", `<path d="M20 80 76 24M38 22h40v40" ${P_S} stroke-width="11"/>`],
  ok_solyukari: ["Ok sol yukarı", `<path d="M80 80 24 24M62 22H22v40" ${P_S} stroke-width="11"/>`],
  ok_sagasagi: ["Ok sağ aşağı", `<path d="M20 20 76 76M38 78h40V38" ${P_S} stroke-width="11"/>`],
  ok_solasagi: ["Ok sol aşağı", `<path d="M80 20 24 76M62 78H22V38" ${P_S} stroke-width="11"/>`],
  cift_sag: ["Çift ok sağ", `<path d="M22 18l32 32-32 32h18l32-32-32-32z" ${P_F}/><path d="M50 18l32 32-32 32h12l32-32-32-32z" ${P_F} opacity=".45"/>`],
  cift_sol: ["Çift ok sol", `<path d="M78 18 46 50l32 32H60L28 50l32-32z" ${P_F}/><path d="M50 18 18 50l32 32H38L6 50l32-32z" ${P_F} opacity=".45"/>`],
  wc: ["WC", `<rect x="6" y="22" width="88" height="56" rx="10" ${P_S} stroke-width="7"/><text x="50" y="63" text-anchor="middle" font-family="Segoe UI,Arial" font-weight="800" font-size="34" fill="currentColor">WC</text>`],
  erkek: ["Erkek", MAN],
  kadin: ["Kadın", WOMAN],
  erkek_kadin: ["Erkek / kadın", `<g transform="translate(-22 0)">${MAN}</g><path d="M50 8v86" stroke="currentColor" stroke-width="4"/><g transform="translate(22 0)">${WOMAN}</g>`],
  engelli: ["Engelli", `<circle cx="44" cy="14" r="8" ${P_F}/><path d="M42 26v28h24l10 24" ${P_S}/><path d="M42 40h18" ${P_S}/><path d="M30 46a24 24 0 1 0 32 30" ${P_S}/>`],
  bebek: ["Bebek bakım", `<circle cx="36" cy="30" r="10" ${P_F}/><path d="M26 46h26l18 14-6 8-14-10v30H30z" ${P_F}/><path d="M60 76h30" ${P_S}/>`],
  bilgi: ["Bilgi", `<circle cx="50" cy="50" r="42" ${P_S}/><circle cx="50" cy="29" r="6" ${P_F}/><path d="M50 44v30" ${P_S} stroke-width="10"/>`],
  uyari: ["Uyarı", `<path d="M50 8 94 88H6z" fill="#c8102e" stroke="#c8102e" stroke-width="6" stroke-linejoin="round"/><path d="M50 36v26" stroke="#fff" stroke-width="9" stroke-linecap="round"/><circle cx="50" cy="75" r="5.5" fill="#fff"/>`],
  dur: ["Giriş yasak (çember içinde eksi)", `<circle cx="50" cy="50" r="44" fill="#c8102e"/><rect x="20" y="41" width="60" height="18" rx="3" fill="#fff"/>`],
  yasak: ["Yasak", SLASH],
  personel: ["Yalnızca personel", `<rect x="22" y="12" width="56" height="76" rx="6" ${P_S}/><circle cx="50" cy="38" r="10" ${P_F}/><path d="M34 70c2-10 9-14 16-14s14 4 16 14" ${P_S}/><path d="M42 12v8h16v-8" ${P_S} stroke-width="6"/>`],
  sigara_yok: ["Sigara içilmez", `<rect x="18" y="46" width="52" height="12" ${P_F}/><rect x="72" y="46" width="10" height="12" ${P_F}/><path d="M76 40c0-8-8-8-8-16" ${P_S} stroke-width="5"/>${SLASH}`],
  sigara: ["Sigara alanı", `<rect x="12" y="52" width="58" height="14" ${P_F}/><rect x="73" y="52" width="12" height="14" ${P_F}/><path d="M78 44c0-9-9-9-9-19M89 44c0-9-8-9-8-19" ${P_S} stroke-width="5"/>`],
  yiyecek_yok: ["Yiyecek-içecek yok", `<path d="M30 30h26l-4 50H34z" ${P_S} stroke-width="6"/><path d="M46 30l8-16" ${P_S} stroke-width="5"/><path d="M60 54h22M62 54a10 10 0 0 1 18 0" ${P_S} stroke-width="6"/>${SLASH}`],
  telefon_yok: ["Telefon kapalı", `<rect x="34" y="16" width="32" height="68" rx="6" ${P_S} stroke-width="6"/><path d="M46 74h8" ${P_S} stroke-width="5"/>${SLASH}`],
  kamera_yok: ["Kayıt yasak", `<rect x="16" y="34" width="50" height="36" rx="5" ${P_S} stroke-width="6"/><path d="m66 46 18-10v32l-18-10" ${P_S} stroke-width="6"/>${SLASH}`],
  sessiz: ["Sessiz olun", `<path d="M18 40h14l18-16v52L32 60H18z" ${P_F}/><path d="M62 38l22 24M84 38 62 62" ${P_S} stroke-width="7"/>`],
  cikis: ["Çıkış", `<rect x="52" y="12" width="36" height="76" ${P_S} stroke-width="6"/><circle cx="28" cy="20" r="7" ${P_F}/><path d="M34 32 22 50l12 8-4 26M26 32l-12 14M22 50l-8 34M34 40l12 10" ${P_S} stroke-width="7"/>`],
  yangin: ["Yangın tüpü", `<rect x="34" y="30" width="30" height="60" rx="8" fill="#c8102e"/><path d="M42 30v-8h14v8M56 22h14l6 10" stroke="#c8102e" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="40" y="46" width="18" height="16" fill="#fff"/>`],
  merdiven: ["Merdiven", `<path d="M10 86h20V68h20V50h20V32h20" ${P_S}/>`],
  asansor: ["Asansör", `<rect x="18" y="10" width="64" height="80" rx="4" ${P_S} stroke-width="6"/><path d="M38 34 50 22l12 12M38 66l12 12 12-12" ${P_S} stroke-width="6"/><path d="M50 40v20" ${P_S} stroke-width="5"/>`],
  yuruyen: ["Yürüyen merdiven", `<path d="M8 82h20l44-44h20" ${P_S} stroke-width="9"/><circle cx="56" cy="24" r="7" ${P_F}/><path d="M56 32v18l-8 8" ${P_S} stroke-width="6"/>`],
  koltuk: ["Koltuk", `<path d="M26 20h48v34H26z" ${P_S} stroke-width="7"/><path d="M16 46v28h68V46M26 74v12M74 74v12" ${P_S} stroke-width="7"/>`],
  koltuk_ariza: ["Koltuk arızalı", `<path d="M26 20h48v34H26z" ${P_S} stroke-width="7"/><path d="M16 46v28h68V46M26 74v12M74 74v12" ${P_S} stroke-width="7"/><path d="M12 12l76 76" stroke="#c8102e" stroke-width="9" stroke-linecap="round"/>`],
  bilet: ["Bilet", `<path d="M10 30h80v12a8 8 0 0 0 0 16v12H10V58a8 8 0 0 0 0-16z" ${P_S} stroke-width="6"/><path d="M64 32v8M64 46v8M64 60v8" ${P_S} stroke-width="5"/>`],
  misir: ["Patlamış mısır", `<path d="M26 40h48l-8 50H34z" ${P_S} stroke-width="6"/><path d="M42 40l2 50M58 40l-2 50" ${P_S} stroke-width="4"/><circle cx="34" cy="32" r="9" ${P_F}/><circle cx="50" cy="26" r="10" ${P_F}/><circle cx="66" cy="32" r="9" ${P_F}/>`],
  icecek: ["İçecek", `<path d="M30 30h40l-6 60H36z" ${P_S} stroke-width="6"/><path d="M26 30h48M52 30l6-20h10" ${P_S} stroke-width="6"/>`],
  film: ["Film", `<rect x="10" y="22" width="80" height="56" rx="4" ${P_S} stroke-width="6"/><path d="M26 22v56M74 22v56M10 40h16M10 60h16M74 40h16M74 60h16" ${P_S} stroke-width="5"/>`],
  perde: ["Salon / perde", `<path d="M10 20h80v44H10z" ${P_S} stroke-width="6"/><path d="M24 80h12M44 80h12M64 80h12M30 90h12M58 90h12" ${P_S} stroke-width="6"/>`],
  saat: ["Saat", `<circle cx="50" cy="50" r="40" ${P_S}/><path d="M50 26v24l16 10" ${P_S}/>`],
  takvim: ["Takvim", `<rect x="14" y="20" width="72" height="66" rx="6" ${P_S} stroke-width="6"/><path d="M14 38h72M32 12v14M68 12v14" ${P_S} stroke-width="6"/><path d="M30 54h8M48 54h8M66 54h4M30 70h8M48 70h8" ${P_S} stroke-width="7"/>`],
  wifi: ["Wi-Fi", `<path d="M14 40a52 52 0 0 1 72 0M26 54a34 34 0 0 1 48 0M38 68a16 16 0 0 1 24 0" ${P_S}/><circle cx="50" cy="80" r="6" ${P_F}/>`],
  otopark: ["Otopark", `<rect x="12" y="12" width="76" height="76" rx="12" fill="#1d4ed8"/><path d="M38 76V26h16a14 14 0 0 1 0 28H38" fill="none" stroke="#fff" stroke-width="10" stroke-linejoin="round"/>`],
  teras: ["Teras / açık alan", `<circle cx="50" cy="30" r="12" ${P_S} stroke-width="6"/><path d="M50 6v6M50 48v6M26 30h-6M80 30h-6M33 13l4 4M67 13l-4 4" ${P_S} stroke-width="5"/><path d="M12 72h76M22 72v18M78 72v18M30 72l6-12h28l6 12" ${P_S} stroke-width="6"/>`],
  temizlik: ["Temizlik", `<path d="M60 10 46 52" ${P_S} stroke-width="7"/><path d="M30 52h32l8 38H22z" ${P_S} stroke-width="6"/><path d="M36 64v20M46 64v20M56 64v20" ${P_S} stroke-width="4"/>`],
  islak: ["Islak zemin", `<path d="M50 8 94 88H6z" fill="#f5b800" stroke="#111" stroke-width="5" stroke-linejoin="round"/><circle cx="50" cy="36" r="5" fill="#111"/><path d="M50 44l-6 16 14 4M44 60l-10 14M58 64l8 10" stroke="#111" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M26 80h48" stroke="#111" stroke-width="4"/>`],
  kart: ["Kartla ödeme", `<rect x="10" y="24" width="80" height="52" rx="6" ${P_S} stroke-width="6"/><path d="M10 40h80" ${P_S} stroke-width="9"/><path d="M22 62h18" ${P_S} stroke-width="6"/>`],
  telefon: ["Telefon", `<path d="M30 12h14l6 18-10 8a50 50 0 0 0 22 22l8-10 18 6v14a8 8 0 0 1-8 8A70 70 0 0 1 22 20a8 8 0 0 1 8-8z" ${P_F}/>`],
  kilit: ["Kilitli", `<rect x="22" y="44" width="56" height="44" rx="6" ${P_F}/><path d="M34 44V32a16 16 0 0 1 32 0v12" ${P_S}/>`],
  soru: ["Soru", `<circle cx="50" cy="50" r="42" ${P_S}/><path d="M38 38a12 12 0 1 1 17 11c-3 2-5 4-5 8v3" ${P_S} stroke-width="8"/><circle cx="50" cy="74" r="5.5" ${P_F}/>`],
  // v5.9 TB8
  gozluk: ["3D gözlük", `<path d="M4 34h92v10l-8 30H60L50 56 40 74H12L4 44z" ${P_F}/><path d="M16 44h26l-6 20H20zM58 44h26l-4 20H64z" fill="#fff"/>`],
  kulak: ["İşitme desteği", `<path d="M34 70c0 12 18 14 22 2 3-9 16-14 16-30a22 22 0 0 0-44 0" ${P_S} stroke-width="8"/><path d="M44 44a8 8 0 0 1 16 0c0 6-6 8-6 14" ${P_S} stroke-width="6"/><path d="M12 88 30 70" ${P_S} stroke-width="7"/>`],
  kamera_cctv: ["Güvenlik kamerası", `<path d="M14 30 70 18l6 22-56 12z" ${P_F}/><path d="M70 40l14 22h-12" ${P_S} stroke-width="6"/><path d="M42 50l6 18H30v18" ${P_S} stroke-width="6"/>`],
  ilkyardim: ["İlk yardım", `<rect x="10" y="10" width="80" height="80" rx="10" ${P_F}/><path d="M42 24h16v18h18v16H58v18H42V58H24V42h18z" fill="#fff"/>`],
  kayip: ["Kayıp eşya", `<rect x="16" y="36" width="68" height="50" rx="6" ${P_S} stroke-width="7"/><path d="M38 36v-8a12 12 0 0 1 24 0v8" ${P_S} stroke-width="7"/><path d="M42 54a8 8 0 1 1 11 7c-2 1-3 3-3 5" ${P_S} stroke-width="6"/><circle cx="50" cy="76" r="4" ${P_F}/>`],
  cocuk: ["Çocuk", `<circle cx="50" cy="22" r="11" ${P_F}/><path d="M34 40h32l-4 26h-6l-2 24h-8l-2-24h-6z" ${P_F}/>`],
  kahve: ["Kahve", `<path d="M18 40h52v18a24 24 0 0 1-24 24h-4a24 24 0 0 1-24-24z" ${P_F}/><path d="M70 46h6a10 10 0 0 1 0 20h-8" ${P_S} stroke-width="6"/><path d="M32 30c-4-6 4-8 0-16M46 30c-4-6 4-8 0-16" ${P_S} stroke-width="5"/>`],
  kimlik: ["Kimlik", `<rect x="8" y="22" width="84" height="56" rx="8" ${P_S} stroke-width="6"/><circle cx="32" cy="46" r="9" ${P_F}/><path d="M18 68c2-8 8-11 14-11s12 3 14 11" ${P_F}/><path d="M56 40h26M56 52h26M56 64h16" ${P_S} stroke-width="5"/>`],
  tik: ["Onay", `<circle cx="50" cy="50" r="42" fill="#1b8a3d"/><path d="m30 51 14 14 27-28" fill="none" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>`],
};
/* v5.6: piktogramdaki kırmızı tabelanın ana rengini izler (--pc; tabela dışında kırmızı kalır) */
const PRED = "var(--pc,#c8102e)";
for (const v of Object.values(PICTO)) v[1] = v[1].replace(/fill="#c8102e" stroke="#c8102e"/g, `style="fill:${PRED};stroke:${PRED}"`).replace(/fill="#c8102e"/g, `style="fill:${PRED}"`).replace(/stroke="#c8102e"/g, `style="stroke:${PRED}"`);
/** tabela rengi koyu (siyaha yakın) ise yasak / uyarı kırmızısı korunur */
const pictoRed = c => { const n = parseInt(String(c || "").slice(1), 16); return isNaN(n) || ((n >> 16 & 255) + (n >> 8 & 255) + (n & 255)) < 150 ? "#c8102e" : c; };
/** tabela ve önizleme için SVG (renk: currentColor) */
const pictoSVG = (k, size = "100%") => PICTO[k] ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}">${PICTO[k][1]}</svg>` : "";
/** Windows'ta her bilgisayarda bulunan renkli emojiler (Segoe UI Emoji) */
const SIGN_EMOJI = "🚻 🚹 🚺 ♿ 🚼 🚭 🚫 ⛔ 📵 🔇 🎦 🍿 🥤 ☕ 🎬 🎟️ ⚠️ ℹ️ ❗ ❓ ✅ ❌ ➡️ ⬅️ ⬆️ ⬇️ ↗️ ↖️ ↘️ ↙️ 🔥 🧯 🚪 🛗 🅿️ 🕐 📶 🌳 ☀️ 🌙 🧹 💳 💵 📞 🔒 👶 🎂 🎉 ❤️ ⭐".split(" ");
/** piktogramı PNG'ye çevirir (Word için): SVG resmi tuvale çizilir */
function pictoPNG(k, color, px = 300, red = "#c8102e") {
  return new Promise(res => {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${px}" height="${px}" style="color:${color}" color="${color}">${PICTO[k][1].replace(/currentColor/g, color).split(PRED).join(red)}</svg>`;
    const im = new Image(); im.onload = () => { const c = document.createElement("canvas"); c.width = c.height = px; c.getContext("2d").drawImage(im, 0, 0, px, px); c.toBlob(b => b.arrayBuffer().then(a => res(new Uint8Array(a))), "image/png"); };
    im.onerror = () => res(null); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  });
}

/** v5.6: emoji → PNG (Word çıktısı için; Segoe UI Emoji renkli çizilir) */
function emojiPNG(e, px = 300) {
  return new Promise(res => { const c = document.createElement("canvas"); c.width = c.height = px; const g = c.getContext("2d"); g.font = `${Math.round(px * .8)}px "Segoe UI Emoji","Noto Color Emoji",sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(e, px / 2, px * .54);
    c.toBlob(b => b ? b.arrayBuffer().then(a => res(new Uint8Array(a))) : res(null), "image/png"); });
}

/* v5.5: içerik simgeleri (şiddet / korku, cinsellik / çıplaklık, olumsuz örnek) — afiş çizimindeki ile aynı vektör */
function cwSVG(k, size = 22, vec = false) {
  const I = MANTIK.sosyal.CW[k]; if (!I) return ""; const u = ST().studio && (ST().studio.icons || {})[k];
  if (!vec && u && u.name) return `<img src="medya://f/${encodeURIComponent(u.name)}?v=${u.size || 0}" width="${size}" height="${size}" alt="" style="flex:none;object-fit:contain">`;
  const part = ([d, m, w]) => m === "ws" ? `<path d="${d}" fill="none" stroke="#fff" stroke-width="${w || 7}"/>` : `<path d="${d}" fill="${m === "w" ? "#fff" : "#141414"}"${m === "kw" ? ` stroke="#fff" stroke-width="${w || 3}"` : ""}/>`;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true" style="flex:none"><circle cx="50" cy="50" r="50" fill="#fff"/><circle cx="50" cy="50" r="46.5" fill="#141414"/><g stroke-linecap="round" stroke-linejoin="round"${I.rot ? ` transform="rotate(${I.rot} 50 50)"` : ""}>${I.p.map(part).join("")}</g></svg>`;
}
/** v5.6: yaş işareti (Bakanlık biçimi: beyaz daire, siyah halka, sayı ve A / +); seçilmiş resmî görsel varsa o */
function ageSVG(a, size = 24, vec = false) {
  const s = String(a || "").trim(), u = !vec && ST().studio && (ST().studio.icons || {})["yas:" + s]; if (!s) return "";
  if (u && u.name) return `<img src="medya://f/${encodeURIComponent(u.name)}?v=${u.size || 0}" width="${size}" height="${size}" alt="Yaş ${esc(s)}" style="flex:none;object-fit:contain">`;
  const m = /^(\d+)\s*([A+]?)$/i.exec(s), gen = /genel/i.test(s); if (!m && !gen) return `<span class="agebd">${esc(s)}</span>`;
  const F = 'font-family="Rockwell Extra Bold,Rockwell,Arial Black,Segoe UI Black,sans-serif" font-weight="900" fill="#141414" text-anchor="middle"';
  const t = gen ? `<text x="50" y="59" ${F} font-size="25">GENEL</text>` : `<text x="50" y="${m[1].length > 1 ? 64 : 66}" ${F} font-size="${m[1].length > 1 ? 40 : 48}" textLength="${m[1].length > 1 ? (m[2] ? 62 : 50) : (m[2] ? 46 : 30)}" lengthAdjust="spacingAndGlyphs">${m[1]}<tspan font-size="${m[2] === "+" ? 30 : 24}">${m[2].toUpperCase()}</tspan></text>`;
  return `<svg viewBox="0 0 100 100" width="${size}" height="${size}" role="img" aria-label="Yaş ${esc(s)}" style="flex:none"><circle cx="50" cy="50" r="50" fill="#fff"/><circle cx="50" cy="50" r="44" fill="#fff" stroke="#141414" stroke-width="8"/>${t}</svg>`;
}
/** v5.6: yaş + içerik işaretleri yan yana (satış başlığı, seans panosu) */
const marksHTML = (f, size = 24, vec = false) => !f || !(f.age || (f.cw || []).length) ? "" : `<span class="mkrow">${ageSVG(f.age, size, vec)}${(f.cw || []).map(k => cwSVG(k, size, vec)).join("")}</span>`;
/** film için içerik simgesi seçimi; attr: data-… adı (sayfada benzersiz olmalı), names: yazılı etiket */
const cwChecks = (f, attr, names) => `<span class="cwck">${MANTIK.sosyal.CW_KEYS.map(k => `<label title="${MANTIK.sosyal.CW[k].n}"><input type="checkbox" data-${attr}="${f.id}|${k}" ${(f.cw || []).includes(k) ? "checked" : ""} aria-label="${MANTIK.sosyal.CW[k].n}">${cwSVG(k, names ? 26 : 22)}${names ? `<span>${MANTIK.sosyal.CW[k].n}</span>` : ""}</label>`).join("")}</span>`;
/** seçim kutusundan film.cw güncellenir */
function cwToggle(f, k, on) { const L = new Set(f.cw || []); if (on) L.add(k); else L.delete(k); f.cw = MANTIK.sosyal.CW_KEYS.filter(x => L.has(x)); }
