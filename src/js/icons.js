/* ===== Tek ikon ailesi: 24×24, tek renk (currentColor), 2 px çizgi =====
   HTML'de: <i class="ic" data-ic="ad"></i>  ·  JS'de: ic("ad")  */
const ICONS = {
  cup: '<path d="M6 8h12l-1.6 12.2a1 1 0 0 1-1 .8H8.6a1 1 0 0 1-1-.8z"/><path d="M5 8h14"/><path d="m12 8 1.5-5H17"/>',
  ticket: '<path d="M4 6h16v4a2 2 0 0 0 0 4v4H4v-4a2 2 0 0 0 0-4z"/><path d="M14 7v2M14 11v2M14 15v2"/>',
  list: '<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.5 6h.01M4.5 12h.01M4.5 18h.01" stroke-width="3"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8 12.5 2.6 2.6L16 9.6"/>',
  archive: '<rect x="3" y="4" width="18" height="4.5" rx="1"/><path d="M5 8.5V19a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8.5M10 12.5h4"/>',
  tasks: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 3h6v3H9zM8.5 12l2 2 4-4M8.5 17.5h7"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18.2 6.5a8 8 0 0 1 0 11"/>',
  chart: '<path d="M4 20h16M7 16.5v-5M12 16.5V7M17 16.5v-8"/>',
  settings: '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.8h.01"/>',
  more: '<path d="M5.5 12h.01M12 12h.01M18.5 12h.01" stroke-width="3.2"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  folder: '<path d="M3.5 6.5a1.5 1.5 0 0 1 1.5-1.5h4.5l2 2.5H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 20H5a1.5 1.5 0 0 1-1.5-1.5z"/>',
  printer: '<path d="M7 9V4h10v5"/><rect x="3.5" y="9" width="17" height="7.5" rx="1.5"/><path d="M7 14h10v6H7z"/>',
  eye: '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>',
  repeat: '<path d="M4.5 11a7.5 7.5 0 0 1 13.2-4.6M19 4v4h-4M19.5 13a7.5 7.5 0 0 1-13.2 4.6M5 20v-4h4"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  minus: '<path d="M5 12h14"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  trash: '<path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 13h10l1-13M10 11v5M14 11v5"/>',
  note: '<path d="M5 4h14v11l-5 5H5z"/><path d="M14 20v-5h5M8.5 9h7M8.5 12.5h4"/>',
  pointer: '<path d="M6 3.5 18 12l-5.2 1.3 3 6-2.6 1.2-3-6L6 17.5z"/>',
  slash: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8.5 15.5 7-7"/>',
  calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  users: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M15.5 5.2a3.5 3.5 0 0 1 0 6.6M18 14.5a6.5 6.5 0 0 1 3.5 5.5"/>',
  film: '<rect x="3.5" y="4" width="17" height="16" rx="2"/><path d="M7.5 4v16M16.5 4v16M3.5 9h4M3.5 15h4M16.5 9h4M16.5 15h4"/>',
  music: '<path d="M9 17.5V6l10-2v11.5"/><circle cx="6.5" cy="17.5" r="2.5"/><circle cx="16.5" cy="15.5" r="2.5"/>',
  play: '<path d="M8 5.5 18.5 12 8 18.5z"/>',
  x: '<circle cx="12" cy="12" r="9"/><path d="m9 9 6 6M15 9l-6 6"/>',
  warn: '<path d="M12 4 21 19.5H3z"/><path d="M12 10v4.5M12 17.2h.01"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.2 2"/>',
  star: '<path d="m12 3.5 2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.8l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
  access: '<circle cx="11" cy="4.6" r="1.6"/><path d="M11 7.5v6h5l2.2 5.5"/><path d="M8 10.5a5.2 5.2 0 1 0 7.2 6.7"/>',
  reset: '<path d="M4 12a8 8 0 1 0 2.4-5.7M4 4.5v4h4"/>',
  tick: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  update: '<path d="M12 4v10M8 10l4 4 4-4"/><path d="M4.5 15v3.5a1.5 1.5 0 0 0 1.5 1.5h12a1.5 1.5 0 0 0 1.5-1.5V15"/>',
  bed: '<path d="M3 18.5V7M3 14h18v4.5M21 14v-1.5a3 3 0 0 0-3-3h-7.5V14"/><circle cx="6.8" cy="11.2" r="1.8"/>',
  pair: '<rect x="2.5" y="8" width="19" height="9" rx="2.5"/><path d="M12 8v9M4.5 17v2M19.5 17v2"/>',
  shield: '<path d="M12 3.5 19 6v5.5c0 4.5-3 7.6-7 9-4-1.4-7-4.5-7-9V6z"/><path d="m9 12 2 2 4-4"/>',
  home: '<path d="M4 11 12 4.5 20 11"/><path d="M6 9.5V20h12V9.5M10 20v-5.5h4V20"/>',
  monitor: '<rect x="3" y="4.5" width="18" height="12" rx="1.5"/><path d="M9 20.5h6M12 16.5v4"/>',
  cash: '<rect x="2.5" y="6.5" width="19" height="11" rx="1.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v5M18 9.5v5"/>',
  search: '<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>',
  chat: '<path d="M4 5h16v11H9l-5 4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  sign: '<rect x="3" y="4" width="18" height="11" rx="1.5"/><path d="M12 15v6M8.5 21h7M7 8h10M7 11h6"/>',
  video: '<rect x="3" y="6" width="13" height="12" rx="1.5"/><path d="m16 10 5-3v10l-5-3"/>',
  image: '<rect x="3" y="4.5" width="18" height="15" rx="1.5"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="m4 18 5.5-5 4 3.5 2.5-2 4.5 3.5"/>',
  help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.4 2.4c-.7.3-1 .9-1 1.6v.4M12 17h.01"/>',
  circle: '<circle cx="12" cy="12" r="7.5"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>',
  dn: '<path d="M12 5v14M6 13l6 6 6-6"/>',
  key: '<circle cx="8" cy="14" r="4"/><path d="m11 11 9-9M16 6l3 3M14 8l2 2"/>',
};
/* "Klasik" tema: v2/v3'teki emoji ikonları */
const EMOJI = { cup: "🍿", ticket: "🎟", list: "📋", mail: "➕", check: "✔", archive: "🗂", tasks: "🧹", sound: "🔊", chart: "📊", settings: "⚙", info: "ⓘ", more: "⋯", down: "▾",
  printer: "🖨", eye: "👁", repeat: "↻", plus: "＋", minus: "－", download: "⬇", trash: "🗑", note: "📝", pointer: "👆", slash: "／", calendar: "📅", users: "👥",
  film: "🎬", music: "🎵", play: "▶", x: "✖", warn: "⚠", clock: "⌛", star: "★", access: "♿", reset: "↺", tick: "✓", update: "⟳", shield: "🛡", bed: "🛏", pair: "🛋",
  home: "🏠", monitor: "🖥", cash: "💵", search: "🔍", chat: "💬", sign: "🪧", video: "🎞", image: "🖼", help: "❓", key: "🔑", circle: "○", up: "▲", dn: "▼" };
let ICONSET = "svg";
const icInner = (name, cls = "") => ICONSET === "emoji" && EMOJI[name] ? `<span class="emo ${cls}" aria-hidden="true">${EMOJI[name]}</span>`
  : `<svg class="svgi ${cls}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[name] || ""}</svg>`;
/* her ikon bir kapta durur; tema değişince kabın içi yeniden çizilir */
const ic = (name, cls = "") => `<span class="icx" data-ic="${name}" data-c="${cls}">${icInner(name, cls)}</span>`;
function hydrateIcons(root = document) { root.querySelectorAll("i.ic[data-ic]").forEach(el => { el.outerHTML = ic(el.dataset.ic, el.className.replace(/\bic\b/, "").trim()); }); }
function setIconSet(set) { ICONSET = set; document.querySelectorAll(".icx[data-ic]").forEach(el => { el.innerHTML = icInner(el.dataset.ic, el.dataset.c || ""); }); }
/** CSS maskeleri için (koltuk üstündeki VIP / engelli işareti) data-URI */
const icURI = name => `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="black" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ICONS[name]}</svg>`)}")`;
hydrateIcons();
/** v5.7: durum işareti — metindeki ✓ yerine her yerde aynı yeşil hap içinde SVG onay */
const okMark = () => `<span class="okm" aria-label="tamam">${icInner("tick")}</span>`;
document.documentElement.style.setProperty("--ic-star", icURI("star"));
document.documentElement.style.setProperty("--ic-access", icURI("access"));
document.documentElement.style.setProperty("--ic-bed", icURI("bed"));
